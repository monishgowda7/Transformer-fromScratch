@goto windows
r"""
:windows
@echo off
setlocal EnableExtensions DisableDelayedExpansion
title Transformer Lab
pushd "%~dp0" || goto folder_error
if not exist "transformer-lab\index.html" goto folder_error

rem Python's -x skips the first line. The launcher code follows this batch section.
py -3 -I -c "import sys; sys.exit(sys.version_info < (3, 8))" >nul 2>&1
if not errorlevel 1 goto use_py
python -I -c "import sys; sys.exit(sys.version_info < (3, 8))" >nul 2>&1
if errorlevel 1 goto python_error
python -I -u -x "%~f0" %*
goto finished

:use_py
py -3 -I -u -x "%~f0" %*
:finished
if errorlevel 1 goto launch_error
popd
exit /b 0

:folder_error
echo Please extract the entire project ZIP first.
echo Keep Start.bat next to the transformer-lab folder and try again.
pause
exit /b 1

:python_error
echo This launcher needs Python 3.8 or newer.
echo Install Python from https://www.python.org/downloads/windows/ and reopen Start.bat.
pause
exit /b 1

:launch_error
echo Transformer Lab could not start. Check the message above.
pause
exit /b 1
"""
# Python section. Only the local web frontend is served.
import os
import subprocess
import sys
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
FRONTEND = ROOT / "transformer-lab"


class Frontend(SimpleHTTPRequestHandler):
    # Windows registry defaults for modules and WebAssembly vary by machine.
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".html": "text/html",
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".wasm": "application/wasm",
        ".onnx": "application/octet-stream",
        ".css": "text/css",
        ".svg": "image/svg+xml",
        ".webp": "image/webp",
        ".woff": "font/woff",
        ".json": "application/json",
    }

    def list_directory(self, path):
        self.send_error(404)
        return None

    def log_request(self, code="-", size="-"):
        if str(code) not in {"200", "304"}:
            super().log_request(code, size)


def local_server():
    handler = partial(Frontend, directory=str(FRONTEND))
    # A stable origin lets the browser reuse the 285 MB checkpoint.
    try:
        return ThreadingHTTPServer(("127.0.0.1", 8000), handler)
    except OSError:
        return ThreadingHTTPServer(("127.0.0.1", 0), handler)


def open_project():
    for variable, suffix in (
        ("LOCALAPPDATA", "Programs/Microsoft VS Code/Code.exe"),
        ("ProgramFiles", "Microsoft VS Code/Code.exe"),
        ("ProgramFiles(x86)", "Microsoft VS Code/Code.exe"),
    ):
        base = os.environ.get(variable)
        if not base:
            continue
        exe = Path(base) / suffix
        if exe.is_file():
            try:
                subprocess.Popen([str(exe), str(ROOT)])
                return
            except OSError:
                pass
    if os.name == "nt":
        try:
            os.startfile(str(ROOT))
        except OSError:
            print("Project folder:", ROOT)


def main():
    if not (FRONTEND / "index.html").is_file():
        sys.exit("Extract the full repository and keep Start.bat beside transformer-lab.")
    with local_server() as server:
        url = "http://127.0.0.1:{}/".format(server.server_port)
        print("\n  Transformer Lab  |  French to English\n")
        print("  Open", url, "if your browser does not open automatically.")
        print("  Keep this window open. Press Ctrl+C to stop the app.\n")
        if "--no-open" not in sys.argv:
            open_project()
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\n  Transformer Lab stopped.")


if __name__ == "__main__":
    main()
