(()=>{
  const button=$('#weights');
  const svg=path=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
  const upload=svg('<path d="M12 15V3M7.5 7.5 12 3l4.5 4.5M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>');
  const disk=svg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>');
  const lock=svg('<rect x="5" y="10.5" width="14" height="10.5" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2"/>');
  // The portable page embeds runtime data in large scripts. Once loaded,
  // keep it out of the live document inspected by browser form helpers.
  if(document.currentScript?.hasAttribute('data-lab-bundle')){
    document.querySelectorAll('script[data-lab-bundle]').forEach(node=>node.remove());
  }
  button.innerHTML=upload+'<span>Weights</span>';
  let latest=null,reading=null;
  function refresh(){
    if(!reading)reading=Weights.summary().finally(()=>{reading=null});
    return reading;
  }
  function badge(info){
    latest=info;
    button.classList.toggle('custom-model',!!info.name);
    button.title='Active weights · '+(info.name||'Best_translation_weights.pth');
  }
  refresh().then(badge).catch(()=>{button.title='Open model weights'});
  button.onclick=async()=>{
    if(panel.open)return;
    let busy=false;
    const session=new AbortController();
    const {signal}=session;
    // Browsing model details must never stop a translation.
    function beforeChange(){
      if(english.hasAttribute('aria-busy')){clearPending();textResult('Your translation','wait')}
    }
    dialog('weights-panel','Model weights · v7',
      '<section class="wbody"><div class="wactive"><i>'+disk+'</i><div><div class="wkicker">Active · '+(Weights.disk?'This laptop':'This browser')+
      '</div><strong id="wname">Checking…</strong><small id="wmeta"></small></div></div>'+
      '<div class="wslot"><div id="wcontrols"></div>'+
      '<div id="wwork" role="status" hidden><strong>Applying weights…</strong>'+
      '<span id="wfilename" dir="auto"></span><div class="wtrack" aria-hidden="true"></div></div></div>'+
      '<p class="wmessage" role="status" aria-live="polite" hidden></p></section>');
    panel.addEventListener('cancel',e=>{if(busy)e.preventDefault()},{capture:true,signal});
    panel.addEventListener('click',e=>{
      if(busy&&e.target===panel)e.stopImmediatePropagation();
    },{capture:true,signal});
    const body=$('.wbody',panel),q=selector=>$(selector,body);
    const controls=q('#wcontrols'),close=$('.close',panel),work=q('#wwork'),note=q('.wmessage');
    let info;
    function display(data){
      info=data;badge(info);
      q('#wname').textContent=info.name||'Best_translation_weights.pth';
      const source=info.name?(Weights.disk?'Saved on this laptop':'Saved in this browser'):
        info.project?'Original in project folder':'Original';
      q('#wmeta').textContent=source+' · 285 MB';
    }
    async function run(fn,file){
      if(busy)return;
      busy=true;close.disabled=true;controls.inert=true;
      note.hidden=true;
      const submit=q('.wform button');
      const original=submit.innerHTML;
      // Reserve the form's space so the panel doesn't jump or grow while busy.
      if(file){
        q('#wfilename').textContent=file.name;
        work.hidden=false;
        controls.classList.add('working');
      }else{
        submit.textContent='Verifying…';
      }
      controls.setAttribute('aria-busy','true');
      try{await fn()}catch(e){
        note.hidden=false;note.className='wmessage werror';
        note.textContent=e.message||'Update failed. Your current model is unchanged.';
      }finally{
        busy=false;close.disabled=false;controls.inert=false;
        controls.removeAttribute('aria-busy');
        controls.classList.remove('working');
        work.hidden=true;
        q('#wfilename').textContent='';
        if(!file&&submit.isConnected)submit.innerHTML=original;
        if(!english.hasAttribute('aria-busy'))idle();
        if(note.hidden)q('.wfinish')?.focus({preventScroll:true});
        if(!note.hidden){
          q('#wpassword')?.focus({preventScroll:true});
          note.scrollIntoView({block:'nearest'});
        }
      }
    }
    let lockTimer;
    function relock(){
      clearTimeout(lockTimer);
      Weights.cancel();
    }
    function finished(reset,output){
      relock();
      textResult('Your translation','wait');
      controls.innerHTML='<p class="wsuccess">'+(reset?'Original weights restored.':'New weights saved and active.')+'</p>'+
        (reset?'':'<div class="wsample"><small>La vie est belle.</small><p class="wtranslation"></p></div>')+
        '<button type="button" class="button primary wfinish">Done</button>';
      if(output)q('.wtranslation').textContent=output;
      q('.wfinish').onclick=closePanel;
    }
    function chooseFile(){
      controls.innerHTML='<p class="wsuccess">Choose your new weights.</p>'+
        '<form class="wform"><label class="wpick">'+upload+'<span>Choose .pth file</span>'+
        '<input type="file" id="wfile" aria-label="Choose .pth file" accept=".pth" required></label>'+
        '<button type="submit" class="button primary" disabled>Apply weights</button></form>'+
        '<button class="button source" id="wback" type="button">Cancel</button>';
      const picker=q('#wfile');
      picker.onchange=()=>{
        q('.wpick span').textContent=picker.files[0]?.name||'Choose .pth file';
        q('.wform button').disabled=!picker.files.length;
      };
      q('#wback').onclick=()=>form();
      lockTimer=setTimeout(()=>{if(panel.open&&!busy)form()},120000);
      q('form').onsubmit=e=>{
        e.preventDefault();
        const file=picker.files[0];
        if(!file||busy)return;
        clearTimeout(lockTimer);
        run(async()=>{
          try{
            const result=await Weights.install(file,(bytes,commit)=>{
              beforeChange();
              return ModelEngine.replaceModel(bytes,commit);
            });
            display(result.saved);
            finished(false,result.output);
          }catch(error){
            form();
            throw error;
          }
        },file);
      };
    }
    function form(reset=false){
      relock();
      note.hidden=true;
      if(!info.locked){
        controls.innerHTML='<p>Weight changes are locked.</p><p class="whint">'+
          (Weights.disk?(info.needsMigration?
            'An older upload has a password. Run <b>Set-Owner-Password.bat</b>, enter that password, then choose your new owner password. Your weights stay in place.':
            'Run <b>Set-Owner-Password.bat</b> once in your project folder, then reopen Weights.'):
            'Use your private copy or open the project with <b>Start.bat</b> to set up an owner password.')+'</p>';
        return;
      }
      controls.innerHTML='<form class="wform" autocomplete="off">'+
        (reset?'<p>Restore the original weights? This replaces your saved selection.</p>':'')+
        '<label class="wlabel" for="wpassword">Owner password</label>'+
        '<input id="wpassword" type="password" required maxlength="255" placeholder="Enter password" autocomplete="off">'+
        '<button type="submit" class="button primary">'+lock+(reset?'Restore original':'Unlock upload')+'</button></form>'+
        (reset?'<button class="button source" id="wback" type="button">Cancel</button>':
          info.name?'<button type="button" class="wreset">Restore original weights</button>':
          '<p class="whint">Unlock to choose a .pth file.</p>');
      if(q('.wreset'))q('.wreset').onclick=()=>form(true);
      if(q('#wback'))q('#wback').onclick=()=>form();
      const pass=q('#wpassword');
      // Typing normally has no JS work. Clear a previous error only once.
      pass.spellcheck=false;
      pass.autocapitalize='none';
      pass.focus({preventScroll:true});
      q('form').onsubmit=e=>{
        e.preventDefault();
        run(async()=>{
          const check=Weights.authorize(pass.value,reset?'reset':'install',info.id);
          pass.value='';
          try{
            await check;
          }catch(error){
            pass.setAttribute('aria-invalid','true');
            pass.oninput=()=>{
              pass.oninput=null;
              pass.removeAttribute('aria-invalid');
              note.hidden=true;
            };
            throw error;
          }
          if(!panel.open||!controls.isConnected){relock();return}
          if(!reset){chooseFile();return}
          beforeChange();
          await ModelEngine.forget();
          q('.wform button').textContent='Restoring…';
          display(await Weights.reset());
          finished(true);
        });
      };
    }
    releasePanel=()=>{
      session.abort();
      const pass=q('#wpassword'),file=q('#wfile');
      if(pass)pass.value='';
      if(file)file.value='';
      relock();
    };
    // Render known details synchronously. Never cache a password or an approval.
    if(latest){display(latest);form()}
    try{
      const next=await refresh();
      if(signal.aborted||busy)return;
      const changed=!info||info.id!==next.id||info.locked!==next.locked||
        info.needsMigration!==next.needsMigration;
      const changedLabel=changed||info.name!==next.name||info.project!==next.project;
      if(changedLabel)display(next);
      if(changed)form();
    }catch(error){
      if(signal.aborted||busy)return;
      note.textContent=error.message||'Could not refresh model details. Reopen Weights.';
      note.className='wmessage werror';
      note.hidden=false;
    }
  };
})();
