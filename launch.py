"""Use the browser UI with a durable, local-only weights store. Python 3.8+, no packages."""
import base64
import getpass
import hashlib
import hmac
import json
import os
import re
import secrets
import stat
import struct
import sys
import tempfile
import threading
import time
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple, TypedDict, cast
from urllib.parse import unquote

Owner = Dict[str, str]
Record = Dict[str, Any]


class PendingUpload(TypedDict):
    temp: Path
    offset: int
    info: Record


SIZE = 285268020
STEP = 8*1024*1024
ORIGINAL = 'Best_translation_weights.pth'
ORIGINAL_SHA256 = '961e15adb2c5b39f823fe01949f94a142661bc7a5ff7eb492d01590cca1a5cbb'
ROOT = Path(__file__).resolve().parent
HOME = Path(os.environ.get('LOCALAPPDATA') or Path.home() / '.local' / 'share') / 'TransformerLab'
LOCK = threading.Lock()


def b64(value):
    return base64.b64encode(value).decode('ascii')


def reason(ok, message):
    if not ok:
        raise ValueError(message)


def derive(password, salt):
    return b64(hashlib.pbkdf2_hmac('sha256', password.encode(), base64.b64decode(salt), 600000))


def valid_owner(owner) -> Owner:
    reason(isinstance(owner, dict), 'Owner settings are missing or damaged. Updates are locked.')
    for field, size in (('salt', 16), ('proof', 32)):
        value = owner.get(field)
        reason(isinstance(value, str) and len(base64.b64decode(value, validate=True)) == size,
               'Owner settings are damaged. Updates are locked.')
    return owner


def metadata(reader) -> Record:
    header = reader.read(4)
    reason(len(header) == 4, 'Saved model metadata is incomplete.')
    length, = struct.unpack('<I', header)
    reason(0 < length <= 8192, 'Invalid model metadata.')
    info = json.loads(reader.read(length))
    if not isinstance(info, dict):
        raise ValueError('Invalid model metadata.')
    return info


def public(info: Record) -> Record:
    return dict(id=info.get('id', ''), name=info.get('name', ''),
                checksum=info.get('checksum', ''), locked=bool(info.get('auth')))


class Store:
    def __init__(self, directory, preset, root=ROOT):
        directory.mkdir(mode=0o700, parents=True, exist_ok=True)
        self.file = directory / 'active.model'
        self.owner_file = directory / 'owner.json'
        self.original = root / ORIGINAL
        self._checked: Tuple[Optional[Tuple[int, int, int]], str] = (None, '')
        self._check_lock = threading.Lock()
        self.preset = valid_owner(preset) if preset is not None else None
        # A private distribution provisions the owner's existing verifier once.
        # The public build contains no preset. Neither path rewrites model data.
        if self.preset and not self.owner_file.exists():
            self.create_owner(self.preset)
        self.approvals: Dict[str, Tuple[float, Optional[str], Owner, str]] = {}
        self.pending: Optional[PendingUpload] = None
        self.failures: List[float] = []

    def create_owner(self, owner):
        valid_owner(owner)
        fd = os.open(self.owner_file, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
        with os.fdopen(fd, 'w', encoding='utf-8') as f:
            json.dump(owner, f)
            f.flush()
            os.fsync(f.fileno())

    def stored_info(self) -> Record:
        if self.file.exists():
            with self.file.open('rb') as f:
                return metadata(f)
        return {}

    def owner(self) -> Optional[Owner]:
        if self.preset:
            return self.preset
        if self.owner_file.exists():
            with self.owner_file.open(encoding='utf-8') as f:
                return valid_owner(json.load(f))
        return None

    def read(self) -> Record:
        info = self.stored_info()
        # Passwords from old uploads can prove ownership for migration only.
        legacy = info.pop('auth', None)
        info['auth'] = self.owner()
        info['needsMigration'] = bool(legacy and not info['auth'])
        return info

    def setup(self):
        # Only the local terminal can create or rotate credentials.
        if self.preset:
            raise ValueError('Use the public project folder to change a local password.')
        configured = self.owner()
        legacy = self.stored_info().get('auth') if not configured else None
        current = configured or (valid_owner(legacy) if legacy is not None else None)
        if current:
            if not configured:
                print('An earlier upload has a password. Confirm it to set your local owner password.')
            prior = getpass.getpass('Current owner password: ')
            if not hmac.compare_digest(derive(prior, current['salt']), current['proof']):
                raise ValueError('Incorrect current password. Nothing changed.')
        password = getpass.getpass('New owner password: ')
        if not password.strip() or len(password) > 255:
            raise ValueError('Enter a non-empty password of up to 255 characters.')
        if password != getpass.getpass('Confirm new owner password: '):
            raise ValueError('Passwords do not match. Nothing changed.')
        salt = b64(secrets.token_bytes(16))
        updated = dict(salt=salt, proof=derive(password, salt))
        if configured is None:
            self.create_owner(updated)
        else:
            with tempfile.NamedTemporaryFile(dir=self.owner_file.parent, mode='w',
                                             encoding='utf-8', delete=False) as f:
                temp = Path(f.name)
                try:
                    json.dump(updated, f)
                    f.flush()
                    os.fsync(f.fileno())
                except Exception:
                    f.close()
                    temp.unlink(missing_ok=True)
                    raise
            try:
                if self.owner() != configured:
                    raise ValueError('Owner settings changed. Please try again.')
                os.replace(temp, self.owner_file)
            finally:
                temp.unlink(missing_ok=True)
        print('Owner password saved. Your model is unchanged. Reopen Weights.')

    def project_checksum(self):
        # Simultaneous startup and translation requests should read the file once.
        with self._check_lock:
            return self._project_checksum()

    def _project_checksum(self):
        try:
            meta = self.original.lstat()
            if not stat.S_ISREG(meta.st_mode) or meta.st_size != SIZE:
                return ''  # Includes Git LFS pointers in GitHub source ZIPs.
            stamp = (meta.st_ino, meta.st_mtime_ns, meta.st_ctime_ns)
            checked, checksum = self._checked
            if checked == stamp:
                return checksum
            digest = hashlib.sha256()
            parts = []
            with self.original.open('rb') as f:
                for chunk in iter(lambda: f.read(STEP), b''):
                    digest.update(chunk)
                    parts.append(b64(hashlib.sha256(chunk).digest()))
            # Reuse the browser's existing per-chunk verification after transfer.
            checksum = ''.join(parts) if digest.hexdigest() == ORIGINAL_SHA256 else ''
            self._checked = (stamp, checksum)
            return checksum
        except OSError:
            return ''

    def summary(self) -> Record:
        """Display metadata only. Never read or hash the original model for a dialog."""
        saved = self.read()
        info = public(saved)
        info.pop('checksum', None)
        info['needsMigration'] = saved['needsMigration']
        info['project'] = False
        if not info['name']:
            try:
                meta = self.original.lstat()
                info['project'] = stat.S_ISREG(meta.st_mode) and meta.st_size == SIZE
            except OSError:
                pass
        return info

    def status(self):
        # Translation still checks the full digest before using any project data.
        saved = self.read()
        info = public(saved)
        info['needsMigration'] = saved['needsMigration']
        if not info['name']:
            info['checksum'] = self.project_checksum()
        info['project'] = not info['name'] and bool(info['checksum'])
        return info

    def unlock(self, request):
        self.approvals.clear()
        self.discard()
        now = time.monotonic()
        self.failures = [t for t in self.failures if t > now - 60]
        reason(len(self.failures) < 5, 'Too many attempts. Wait one minute.')
        old = self.read()
        current = old.get('auth')
        if not current:
            raise ValueError('Run Set-Owner-Password.bat to configure your owner password.')
        action = request.get('action')
        reason(action in ('install', 'reset'), 'Choose a weight action.')
        reason(action != 'reset' or old.get('name'), 'Original weights are already active.')
        reason(old.get('id', '') == request.get('expected'), 'Model changed. Reopen Weights.')
        password = request.get('password')
        reason(isinstance(password, str) and 0 < len(password) <= 255, 'Enter the owner password.')
        proof = derive(password, current['salt'])
        if not hmac.compare_digest(proof, current['proof']):
            self.failures.append(now)
            raise ValueError('Incorrect password. No weights were changed.')
        self.failures.clear()
        token = secrets.token_urlsafe(32)
        self.approvals[token] = (now + 900, old.get('id'), current, action)
        return {'token': token}

    def discard(self):
        if self.pending:
            path = self.pending['temp']
            self.pending = None
            if path.exists():
                path.unlink()

    def replace(self, action, headers, stream):
        token = headers.get('X-Lab-Approval', '')
        grant = self.approvals.get(token)
        if not grant or grant[0] <= time.monotonic() or grant[3] != action:
            raise ValueError('Enter your password again.')
        reset = action == 'reset'
        try:
            offset = int(headers.get('X-Offset', '0'))
            expected = 0 if reset else min(STEP, SIZE-offset)
            reason(0 <= offset < SIZE and int(headers.get('Content-Length', '-1')) == expected,
                   'Incomplete checkpoint. No weights were changed.')
            if offset == 0:
                self.discard()
                name = unquote(headers.get('X-Model-Name', ''))
                checksum = headers.get('X-Model-Hash', '')
                if reset:
                    reason(not name and not checksum, 'Invalid restore request.')
                else:
                    reason(re.fullmatch(r'[^/\\\x00-\x1f]{1,255}\.pth', name, re.I), 'Choose a .pth file.')
                    reason(len(checksum) == 44*((SIZE+STEP-1)//STEP), 'Invalid model checksum.')
                info = dict(id=secrets.token_hex(16), name=name, checksum=checksum)
                header = json.dumps(info).encode()
                with tempfile.NamedTemporaryFile(dir=self.file.parent, delete=False) as f:
                    self.pending = PendingUpload(temp=Path(f.name), offset=0, info=info)
                    f.write(struct.pack('<I', len(header)) + header)
            job = self.pending
            if not job or job['offset'] != offset:
                raise ValueError('Incomplete checkpoint. Please retry.')
            with job['temp'].open('ab') as output:
                if not reset:
                    chunk = stream.read(expected)
                    reason(len(chunk) == expected, 'Transfer interrupted. Your previous model is unchanged.')
                    index = offset//STEP*44
                    proof = job['info']['checksum'][index:index+44]
                    reason(hmac.compare_digest(b64(hashlib.sha256(chunk).digest()), proof),
                           'Checkpoint verification failed. Your previous model is unchanged.')
                    output.write(chunk)
                    job['offset'] += len(chunk)
                    if job['offset'] < SIZE:
                        return {'saved': job['offset']}
                output.flush()
                os.fsync(output.fileno())
            current = self.read()
            reason(current.get('id') == grant[1] and current.get('auth') == grant[2],
                   'Owner or model changed. Reopen Weights.')
            os.replace(job['temp'], self.file)
            self.pending = None
            self.approvals.clear()
            return self.status()
        except Exception:
            self.discard()
            self.approvals.clear()
            raise


class LabServer(ThreadingHTTPServer):
    store: Store
    authority: str
    prefix: str
    page: bytes


class Handler(BaseHTTPRequestHandler):
    def log_message(self, format: str, *args: Any) -> None:
        pass

    def begin(self, kind, size, code=200):
        self.send_response(code)
        self.send_header('Content-Type', kind)
        self.send_header('Content-Length', str(size))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Referrer-Policy', 'no-referrer')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Cross-Origin-Resource-Policy', 'same-origin')
        self.end_headers()

    def reply(self, data, status=200):
        body = json.dumps(data).encode()
        self.begin('application/json', len(body), status)
        self.wfile.write(body)

    def handle_local(self):
        self.connection.settimeout(150)
        server = cast(LabServer, self.server)
        host = self.headers.get('Host', '')
        if host != server.authority or not self.path.startswith(server.prefix):
            return self.reply({'error': 'Open with Start.bat.'}, 404)
        action = self.path[len(server.prefix):]
        if self.command == 'GET' and not action:
            self.begin('text/html; charset=utf-8', len(server.page))
            self.wfile.write(server.page)
            return
        if self.headers.get('X-Lab-Request') != 'model' or (
                self.command == 'POST' and self.headers.get('Origin') != 'http://' + host):
            return self.reply({'error': 'Local requests only.'}, 403)
        store = server.store
        if self.command == 'GET' and action == 'summary':
            return self.reply(store.summary())
        if self.command == 'GET' and action == 'status':
            return self.reply(store.status())
        if self.command == 'GET' and (action == 'original' or action.startswith('data/')):
            project = action == 'original'
            if project:
                reason(store.status()['project'], 'Model changed. Reload the app.')
            with (store.original if project else store.file).open('rb') as f:
                if not project:
                    info = metadata(f)
                    reason(info['name'] and action == 'data/' + info['id'], 'Model changed. Reload the app.')
                reason(os.fstat(f.fileno()).st_size == f.tell()+SIZE, 'Weights are incomplete.')
                self.begin('application/octet-stream', SIZE)
                remaining = SIZE
                while remaining:
                    chunk = f.read(min(1024 * 1024, remaining))
                    if not chunk:
                        break
                    self.wfile.write(chunk)
                    remaining -= len(chunk)
            return
        if self.command == 'POST':
            with LOCK:
                if action == 'unlock':
                    n = int(self.headers.get('Content-Length', '0'))
                    reason(0 < n < 4096, 'Invalid password request.')
                    payload = json.loads(self.rfile.read(n))
                    reason(isinstance(payload, dict), 'Invalid password request.')
                    return self.reply(store.unlock(payload))
                if action == 'cancel':
                    token = self.headers.get('X-Lab-Approval', '')
                    if store.approvals.pop(token, None):
                        store.discard()
                    return self.reply({})
                if action in ('install', 'reset'):
                    return self.reply(store.replace(action, self.headers, self.rfile))
        return self.reply({'error': 'Unknown operation.'}, 404)

    def do_GET(self):
        try:
            self.handle_local()
        except (ConnectionError, TimeoutError):
            pass
        except (ValueError, KeyError, TypeError) as exc:
            self.reply({'error': str(exc)[:160]}, 400)
        except OSError:
            self.reply({'error': 'Weights could not be read or saved. Check local disk space.'}, 500)

    do_POST = do_GET


def read_page(root):
    page = (root/'Open-Transformer.html').read_text(encoding='utf-8')
    marker = 'const diskEndpoint=null;'
    if page.count(marker) != 1 or page.count('const preset=') != 1:
        raise RuntimeError('This launcher needs its matching Open-Transformer.html.')
    cfg = re.search(r'const preset=(null|\{[^\n]+?\});', page)
    if cfg is None:
        raise ValueError('Owner settings are missing or damaged.')
    preset = json.loads(cfg.group(1))
    return page.replace(cfg.group(0), 'const preset=null;'), preset


def create(directory=HOME, root=ROOT, port=0, handler=Handler):
    page, preset = read_page(root)
    store = Store(directory, preset, root)
    server = LabServer(('127.0.0.1', port), handler)
    server.store = store
    server.authority = '127.0.0.1:' + str(server.server_port)
    server.prefix = '/' + secrets.token_urlsafe(24) + '/'
    server.page = page.replace('const diskEndpoint=null;', 'const diskEndpoint='+json.dumps(server.prefix)+';').encode()
    return server


if __name__ == '__main__' and sys.argv[1:] == ['--setup-owner']:
    try:
        _, preset = read_page(ROOT)
        Store(HOME, preset).setup()
    except (OSError, ValueError, EOFError, KeyboardInterrupt) as exc:
        print(str(exc) or 'Password setup cancelled.')
        sys.exit(1)
elif __name__ == '__main__':
    with create() as app:
        url = 'http://' + app.authority + app.prefix
        print('Transformer Lab v7 is running locally. Keep this window open.')
        print('If the browser does not open, use', url)
        threading.Timer(0.25, lambda: webbrowser.open(url)).start()
        try:
            app.serve_forever()
        except KeyboardInterrupt:
            pass
        finally:
            app.store.discard()
