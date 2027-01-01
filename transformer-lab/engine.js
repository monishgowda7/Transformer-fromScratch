'use strict';
// The browser version runs the exported graph in a worker. No text is sent to GitHub.
const ModelEngine=(()=>{
  let worker=null, serial=0, pending=null, loaded=false;
  function stop(){
    if(!pending)return;
    worker?.postMessage({id:++serial,stop:true});
    pending.resolve(null);pending=null;
  }
  function fail(message){
    loaded=false;
    worker?.terminate();worker=null;
    pending?.reject(new Error(message));pending=null;
  }
  function start(){
    worker=new Worker('./runtime/worker.mjs',{type:'module'});
    worker.onerror=e=>{e.preventDefault();fail('Model unavailable. Try the laptop version.')};
    worker.onmessage=({data:m})=>{
      if(m.type==='ready')loaded=true;
      if(!pending||(m.id!=null&&m.id!==pending.id))return;
      if(m.type==='error'){fail(m.message);return}
      if(m.type==='result'){pending.resolve(m.text);pending=null;return}
      pending.update(m);
    };
  }
  function run(input,update,file){
    stop();
    if(file){worker?.terminate();worker=null;loaded=false}
    if(!worker)start();
    return new Promise((resolve,reject)=>{
      const id=++serial;
      pending={id,resolve,reject,update};
      worker.postMessage({id,input,file});
    });
  }
  return {run,stop,native:false,get ready(){return loaded}};
})();
