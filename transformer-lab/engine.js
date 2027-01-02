'use strict';
// Load the graph and run every decoding step in one dedicated worker.
// Storage, owner checks, and the final commit stay in the launcher/UI.
const ModelEngine=(()=>{
  function workerMain(){
    let runtime, model, cancelled, current;
    function emit(type,fields={}){
      self.postMessage({id:current,type,...fields});
    }
    async function readSaved(source){
      const size=285268020,step=8*1024*1024;
      const bytes=new Uint8Array(size);
      let stream;
      if(source.url){
        const response=await fetch(source.url,{
          cache:'no-store',credentials:'omit',redirect:'error',
          headers:{'X-Lab-Request':'model'}
        });
        if(!response.ok)throw Error('Weights are unavailable. Reopen the launcher.');
        stream=response.body;
      }else stream=source.blob.stream();
      const reader=stream.getReader();
      let offset=0;
      for(;;){
        const part=await reader.read();
        if(part.done)break;
        bytes.set(part.value,offset);
        offset+=part.value.length;
      }
      if(offset!==size)throw Error('Weights were only partially loaded. Try again.');
      emit('progress',{label:'Checking weights…'});
      let hash='';
      for(let i=0;i<size;i+=step){
        const digest=await crypto.subtle.digest('SHA-256',bytes.subarray(i,i+step));
        hash+=btoa(String.fromCharCode(...new Uint8Array(digest)));
      }
      if(hash!==source.checksum)throw Error('Weights changed or could not be verified. Reopen the app or reapply your .pth.');
      return bytes;
    }
    async function prepare(base){
      const progress=(label,percent)=>emit('progress',{label,percent});
      const url=name=>new URL('runtime/'+name,base).href;
      const {digest,size,remote,loadSession,tokenizers,translate}=await import(url('inference.mjs'));
      const cacheKey=url('./weights-'+digest);

      async function getAsset(name,kind){
        const response=await fetch(url(name));
        if(!response.ok)throw Error('Could not open '+name+'. Reload the page and try again.');
        return response[kind]();
      }
      async function verify(data) {
        if(data.byteLength!==size || !self.crypto?.subtle)return false;
        const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',data));
        return Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('')===digest;
      }
      async function getWeights(file){
        if(!self.crypto?.subtle)throw Error('Open this project using Start.bat or localhost.');
        let cache;
        try{cache=await caches.open('transformer-lab-v1')}catch{}
        if(!file&&cache){
          try{
            const stored=await cache.match(cacheKey);
            if(stored){
              progress('Opening saved model…');
              const bytes=new Uint8Array(await stored.arrayBuffer());
              if(await verify(bytes))return bytes;
              await cache.delete(cacheKey);
            }
          }catch{}
        }
        let bytes;
        if(file){
          if(file.size!==size)throw Error('Choose the original 285 MB .pth file.');
          progress('Checking weights…');
          bytes=new Uint8Array(await file.arrayBuffer());
        }else{
          progress('Loading model',0);
          const controller=new AbortController();
          let timer;
          const watch=()=>{clearTimeout(timer);timer=setTimeout(()=>controller.abort(),60000)};
          try{
            watch();
            const data=await fetch(remote,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
            if(!data.ok || !data.body)throw Error('Unavailable');
            const reader=data.body.getReader();
            bytes=new Uint8Array(size);
            let pos=0,last=0;
            for(;;){
              const part=await reader.read();
              if(part.done)break;
              watch();bytes.set(part.value,pos);pos+=part.value.length;
              const current=Math.floor(100*pos/size);
              if(current!==last){progress('Loading model',current);last=current}
            }
            if(pos!==size)throw Error('Incomplete');
          }catch{
            throw Error('Download failed. Retry or select the original .pth file.');
          }finally{clearTimeout(timer)}
        }
        progress('Checking weights…');
        if(!await verify(bytes))throw Error('Wrong checkpoint. Choose the original .pth file.');
        // The original public checkpoint is cached only when browser storage permits.
        if(cache){try{await cache.put(cacheKey,new Response(bytes))}catch{}}
        return bytes;
      }
      async function init(file,provided){
        const [source,target,graph]=await Promise.all([
          getAsset('french_tokenizer.json','json'),getAsset('english_tokenizer.json','json'),
          getAsset('transformer.onnx','arrayBuffer')]);
        const weights=provided||await getWeights(file);
        progress('Starting model…');
        const session=await loadSession(new Uint8Array(graph),weights);
        const model={session,...tokenizers(source,target)};
        return model;
      }

      return {init,translate};
    }
    self.onmessage=async({data})=>{
      if(data.op==='cancel'){cancelled=data.id;return}
      const {id,op,input,file,bytes,base}=data;
      current=id;
      try{
        if(!runtime)runtime=await prepare(base);
        if(op==='load'||op==='test'){
          model=await runtime.init(file,data.source?await readSaved(data.source):bytes);
          if(op==='test'){
            // The session has ingested the tensors. Return the original buffer
            // for persistence only if the test translation succeeds.
            const text=await runtime.translate(model,'La vie est belle.');
            if(!text?.trim())throw Error('The checkpoint produced no translation. Choose another .pth file.');
            self.postMessage({id,type:'done',text,bytes},[bytes.buffer]);
          }else emit('done');
          return;
        }
        const text=await runtime.translate(model,input,
          (text,step)=>emit('partial',{text,step}),()=>cancelled===id);
        emit('done',{text});
      }catch(error){
        const reason=String(error?.message||'');
        const message=/^(Please |Choose |Download |Wrong |Invalid output |Open this |Weights |The checkpoint |Could not open )/.test(reason)?
          reason:'Model could not load. Try desktop Chrome or Edge.';
        emit('failure',{message});
      }
    };
  }
  let thread=null, pending=null, loaded=false, serial=0, active=0, queue=Promise.resolve();
  const base=new URL('.',location.href).href;
  function shutdown(){
    thread?.terminate();
    thread=null;loaded=false;
  }
  // The portable page embeds several MB of runtime assets in workerMain.
  // Encode in short slices so the browser can paint and handle input between
  // them. Reuse the script on later swaps, never the previous model session.
  let program;
  async function workerProgram(){
    if(program)return program;
    const source=workerMain.toString(),parts=['('];
    for(let pos=0;pos<source.length;){
      let end=Math.min(pos+256*1024,source.length);
      if(end<source.length&&(source.charCodeAt(end-1)&0xfc00)===0xd800)end++;
      parts.push(new Blob([source.slice(pos,end)]));
      pos=end;
      if(pos<source.length){
        if(globalThis.scheduler?.yield)await globalThis.scheduler.yield();
        else await new Promise(resolve=>setTimeout(resolve,0));
      }
    }
    parts.push(')();');
    program=new Blob(parts,{type:'text/javascript'});
    return program;
  }
  async function start(){
    if(thread)return;
    if(typeof Worker==='undefined'||typeof DecompressionStream==='undefined')
      throw Error('Please open in the latest Chrome or Edge.');
    const url=URL.createObjectURL(await workerProgram());
    try{thread=new Worker(url,{name:'French to English'})}
    finally{URL.revokeObjectURL(url)}
    const source=thread;
    thread.onerror=thread.onmessageerror=()=>{
      if(thread!==source)return;
      const job=pending;
      pending=null;shutdown();
      job?.reject(Error('Could not start background translation. Reopen in Chrome or Edge.'));
    };
    thread.onmessage=({data})=>{
      const job=pending;
      if(thread!==source||!job||data.id!==job.id)return;
      if(data.type==='done'||data.type==='failure'){
        pending=null;
        if(data.type==='done')job.resolve(data);
        else{shutdown();job.reject(Error(data.message))}
      }else job.notify(data);
    };
  }
  async function request(op,params,notify=()=>{}){
    if(pending)throw Error('A model operation is already in progress.');
    await start();
    return new Promise((resolve,reject)=>{
      const id=++serial;
      pending={id,op,resolve,reject,notify};
      try{
        thread.postMessage({id,op,base,...params},params.bytes?[params.bytes.buffer]:[]);
      }catch(error){
        pending=null;shutdown();reject(error);
      }
    });
  }
  function stop(){
    active++;
    if(pending?.op==='translate')thread.postMessage({op:'cancel',id:pending.id});
  }
  function enqueue(task){
    const job=queue.then(task);
    queue=job.catch(()=>{});
    return job;
  }
  function run(sentence,update,file){
    stop();
    const ticket=active;
    const notify=event=>{if(ticket===active)update(event)};
    return enqueue(async()=>{
      if(ticket!==active)return null;
      try{
        if(!loaded){
          const source=await Weights.source((label,percent)=>notify({type:'progress',label,percent}),file);
          await request('load',{source,file},notify);
          loaded=true;
        }
        if(ticket!==active)return null;
        notify({type:'ready'});
        notify({type:'progress',label:'Translating…'});
        const {text}=await request('translate',{input:sentence},notify);
        return ticket===active?text:null;
      }catch(error){
        if(ticket!==active)return null;
        throw error;
      }
    });
  }
  function forget(){
    stop();
    return enqueue(shutdown);
  }
  function replaceModel(bytes,commit){
    stop();
    return enqueue(async()=>{
      shutdown();
      try{
        const result=await request('test',{bytes});
        const saved=await commit(result.bytes);
        loaded=true;
        return {output:result.text,saved};
      }catch(error){
        shutdown();
        throw error;
      }
    });
  }
  return {run,stop,forget,replaceModel,native:false,get ready(){return loaded}};
})();
