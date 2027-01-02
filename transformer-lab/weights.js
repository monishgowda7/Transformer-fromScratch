'use strict';
// This storage layer also runs in the upload worker. It never receives the password.
function weightStorage(diskEndpoint){
  const size=285268020;
  const encode=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
  const step=8*1024*1024;
  async function hash(data){
    let value='';
    for(let offset=0;offset<data.length;offset+=step){
      value+=encode(await crypto.subtle.digest('SHA-256',data.subarray(offset,offset+step)));
    }
    return value;
  }
  const fail=msg=>{throw Error(msg)};
  async function request(path,body,extra={}){
    const headers={'X-Lab-Request':'model',...extra};
    const options={method:body===undefined?'GET':'POST',cache:'no-store',redirect:'error',credentials:'omit',headers,body};
    const response=await fetch(diskEndpoint+path,options).catch(()=>fail('Open the project with Start.bat again. The local storage window may have closed.'));
    const data=await response.json();
    if(!response.ok)fail(data.error||'Weights could not be saved on this laptop.');
    return data;
  }
  // Metadata and payload are committed in a single transaction, preserving the old model on failure.
  async function local(action,value){
    const failure='Weights could not be stored in this browser. Check free space or use Start.bat. Your previous model is unchanged.';
    return new Promise((resolve,reject)=>{
      const req=indexedDB.open('transformer-lab-local-v2',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('weights');
      req.onerror=req.onblocked=()=>reject(Error(failure));
      req.onsuccess=()=>{
        const db=req.result;
        try{
          const tx=db.transaction('weights',action==='save'?'readwrite':'readonly');
          const s=tx.objectStore('weights');let result;
          tx.oncomplete=()=>{db.close();resolve(result?.result||null)};
          tx.onerror=tx.onabort=()=>{db.close();reject(Error(failure))};
          if(action!=='save'){result=s.get(action);return}
          const prior=s.get('info');
          prior.onsuccess=()=>{
            if((prior.result?.id||'')!==value.parent){tx.abort();return}
            s.put(value.info,'info');
            if(value.bytes)s.put(new Blob([value.bytes]),'payload');
            else s.delete('payload');
          };
        }catch{db.close();reject(Error(failure))}
      };
    });
  }
  async function save(auth,name,bytes){
    if(bytes&&bytes.length!==size)fail('Invalid model size.');
    const checksum=bytes?await hash(bytes):'';
    if(diskEndpoint){
      const headers={'X-Lab-Approval':auth.token};
      if(!bytes)return request('reset',new Uint8Array(),headers);
      let result;
      for(let i=0;i<bytes.length;i+=step){
        const part=bytes.subarray(i,i+step);
        result=await request('install',part,{...headers,'X-Offset':String(i),
          ...(i===0?{'X-Model-Name':encodeURIComponent(name),'X-Model-Hash':checksum}:{})});
      }
      if(result.checksum!==checksum)fail('Weights could not be verified. Reopen the app.');
      return result;
    }
    const info={auth:auth.auth,locked:true,id:encode(crypto.getRandomValues(new Uint8Array(16))),name,checksum};
    await local('save',{info,bytes,parent:auth.parent});
    return info;
  }
  return {request,local,save,encode,fail};
}

// The large buffer moves between workers by transfer, never by copying it
// through the UI. Only a successful translation can trigger the second step.
function uploadWorker(){
  self.onmessage=async({data})=>{
    try{
      if(data.file){
        const bytes=await checkpointReader().normalize(data.file);
        self.postMessage({bytes},[bytes.buffer]);
      }else{
        const saved=await weightStorage(data.endpoint).save(data.auth,data.name,data.bytes);
        self.postMessage({saved});
      }
    }catch(error){
      self.postMessage({error:error.message||'Could not apply these weights.'});
    }
  };
}

// Start.bat can supply a local disk store. A standalone HTML file uses IndexedDB.
const Weights=(()=>{
  const diskEndpoint=null;
  const preset=null;
  const disk=!!diskEndpoint;
  const enc=new TextEncoder();
  const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const {request,local,save,encode,fail}=weightStorage(diskEndpoint);
  // The private owner's verifier takes priority over pre-update browser metadata.
  const owner=entry=>preset??entry?.auth;
  let approval=null;
  async function status(){
    if(disk)return request('status');
    const entry=await local('info');
    return {id:entry?.id||'',name:entry?.name||'',checksum:entry?.checksum||'',locked:!!owner(entry)};
  }
  // UI metadata never supplies bytes, authorization or a verified checksum.
  const summary=()=>disk?request('summary'):status();
  function cancel(){
    const old=approval;
    approval=null;
    if(disk&&old?.token)request('cancel',new Uint8Array(),{'X-Lab-Approval':old.token}).catch(()=>{});
  }
  async function authorize(password,action,expected){
    cancel();
    if(!password)fail('Enter the owner password.');
    if(!['install','reset'].includes(action))fail('Choose a weight action.');
    // The launcher checks the current owner, action and model ID on each unlock.
    if(disk){
      const result=await request('unlock',JSON.stringify({password,expected,action}));
      if(!result?.token)fail('Could not verify the owner. Reopen Weights.');
      approval={token:result.token,action};
    }else{
      const entry=await local('info'),auth=owner(entry);
      if(!auth||expected!==(entry?.id||''))fail('Owner or model changed. Reopen Weights.');
      const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
      const proof=encode(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:decode(auth.salt)},key,256));
      if(proof!==auth.proof)fail('Incorrect password. No weights were changed.');
      approval={parent:expected,auth,action};
    }
    approval.until=Date.now()+900000;
  }
  function consume(action){
    const auth=approval;
    if(!auth||auth.until<=Date.now()||auth.action!==action)fail('Enter your password again.');
    approval=null;
    return auth;
  }
  const reset=()=>save(consume('reset'),'',null);
  async function install(file,replaceModel){
    const source=new Blob([checkpointReader.toString(),'\n',weightStorage.toString(),
      '\n(',uploadWorker.toString(),')();'],{type:'text/javascript'});
    const url=URL.createObjectURL(source);
    let worker;
    try{
      worker=new Worker(url,{name:'Weight update'});
      function send(data){
        return new Promise((resolve,reject)=>{
          worker.onerror=worker.onmessageerror=()=>reject(Error('Could not process the checkpoint. Try again.'));
          worker.onmessage=({data})=>data.error?reject(Error(data.error)):resolve(data);
          worker.postMessage(data,data.bytes?[data.bytes.buffer]:[]);
        });
      }
      const {bytes}=await send({file});
      return await replaceModel(bytes,async verified=>{
        if(!disk&&navigator.storage?.persist)await navigator.storage.persist().catch(()=>false);
        const endpoint=disk?new URL(diskEndpoint,location.href).href:null;
        const {saved}=await send({bytes:verified,name:file.name,endpoint,auth:consume('install')});
        return saved;
      });
    }finally{
      worker?.terminate();
      URL.revokeObjectURL(url);
    }
  }
  // Select the active checkpoint here. The worker reads and verifies it.
  async function source(progress,file){
    const info=await status();
    if(!info.name&&!info.project)return null;
    if(file)fail('Use Weights to change your active checkpoint.');
    progress(info.project?'Opening project weights…':'Opening saved weights…');
    const {checksum}=info;
    if(disk){
      const path=info.project?'original':'data/'+info.id;
      return {url:new URL(diskEndpoint+path,location.href).href,checksum};
    }
    const blob=await local('payload');
    if(!blob)fail('Weights are missing. Reapply your .pth in Weights.');
    return {blob,checksum};
  }
  return {status,summary,authorize,cancel,install,reset,source,disk};
})();
