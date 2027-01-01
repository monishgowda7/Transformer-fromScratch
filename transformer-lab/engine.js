'use strict';
// The original GitHub model is the default until an owner-approved update is installed.
const ModelEngine=(()=>{
  let active=0, model=null, queue=Promise.resolve(), runtime=null, notify=()=>{};
  function stop(){active++;notify=()=>{}}
  async function prepare(){
    if(typeof DecompressionStream==='undefined')throw Error('Please open in the latest Chrome or Edge.');
    const progress=(label,percent)=>notify({type:'progress',label,percent});
    const postMessage=message=>notify(message);
    const {digest,size,remote,loadSession,tokenizers,translate}=await import('./runtime/inference.mjs');
    const url=name=>new URL('./runtime/'+name,location.href).href;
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
  const weights=provided||await Weights.getBytes(getWeights,progress,file);
  progress('Starting model…');
  const session=await loadSession(new Uint8Array(graph),weights);
  const model={session,...tokenizers(source,target)};
  
  return model;
}

    return {init,translate};
  }
  function run(sentence,update,file){
    const id=++active;
    const activeNow=()=>id===active;
    notify=message=>{if(activeNow())update(message)};
    async function translateCurrent(){
      if(!activeNow())return null;
      try{
        if(!runtime)runtime=await prepare();
        if(!model)model=await runtime.init(file);
        if(!activeNow())return null;
        notify({type:'ready'});
        notify({type:'progress',label:'Translating…'});
        return await runtime.translate(model,sentence,
          (text,step)=>notify({type:'partial',text,step}),()=>!activeNow());
      }catch(error){
        if(!activeNow())return null;
        console.error('Translation error',error);
        if(/^(Please |Choose |Download |Wrong |Open this |Use Weights |Open the project|Weights |Model changed)/.test(error.message))throw error;
        throw Error('Model could not load. Try desktop Chrome or Edge.');
      }
    }
    const pending=queue.then(translateCurrent);
    queue=pending.catch(()=>{});
    return pending;
  }
  async function forget(){
    stop();await queue;
    const old=model;model=null;
    if(old)await old.session.release();
  }
  // Keep the candidate isolated until validation and durable storage both succeed.
  async function replaceModel(data,commit){
    await forget();
    if(!runtime)runtime=await prepare();
    let candidate;
    try{
      candidate=await runtime.init(null,data);
      const output=await runtime.translate(candidate,'La vie est belle.');
      if(!output?.trim())throw Error('The checkpoint produced no translation. Choose another .pth file.');
      const saved=await commit();
      model=candidate;
      return {output,saved};
    }finally{
      if(candidate&&model!==candidate)await candidate.session.release();
    }
  }
  return {run,stop,forget,replaceModel,native:false,get ready(){return !!model}};
})();
