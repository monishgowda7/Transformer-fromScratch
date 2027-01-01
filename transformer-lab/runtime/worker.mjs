import {checkpoint,digest,size,remote,loadSession,tokenizers,translate} from './inference.mjs';

let model=null, loading=null, active=0, queue=Promise.resolve();
const progress=(label,percent)=>postMessage({type:'progress',label,percent});
const url=name=>new URL(name,import.meta.url).href;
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
  if(!self.crypto?.subtle)throw Error('Open the private HTTPS site to verify the weights.');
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
      throw Error('Download failed. Retry or select your .pth file.');
    }finally{clearTimeout(timer)}
  }
  progress('Checking weights…');
  if(!await verify(bytes))throw Error('Wrong checkpoint. Choose the original .pth file.');
  // The original public checkpoint is cached only when browser storage permits.
  if(cache){try{await cache.put(cacheKey,new Response(bytes))}catch{}}
  return bytes;
}
async function init(file){
  const [source,target,graph]=await Promise.all([
    getAsset('french_tokenizer.json','json'),getAsset('english_tokenizer.json','json'),
    getAsset('transformer.onnx','arrayBuffer')]);
  const weights=await getWeights(file);
  progress('Starting model…');
  const session=await loadSession(new Uint8Array(graph),weights);
  model={session,...tokenizers(source,target)};
  postMessage({type:'ready'});
  return model;
}
self.onmessage=({data:{id,input,file,stop}})=>{
  active=id;
  if(stop)return;
  if(!model&&!loading)loading=init(file).finally(()=>{loading=null});
  queue=queue.then(async()=>{
    const engine=model||await loading;
    if(active!==id)return;
    progress('Translating…');
    const result=await translate(engine,input,(text,step)=>postMessage({id,type:'partial',text,step}),()=>active!==id);
    if(id===active&&result!==null)postMessage({id,type:'result',text:result});
  }).catch(err=>{
    if(active!==id)return;
    const message=String(err?.message||'');
    const detail=/^(Choose |Download |Wrong |Could not open |Open the private )/.test(message)?message:'Could not start the model. Try a desktop browser.';
    postMessage({id,type:'error',message:detail});
  });
};
