(()=>{
  const button=$('#weights');
  const svg=path=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
  const upload=svg('<path d="M12 15V3M7.5 7.5 12 3l4.5 4.5M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>');
  const disk=svg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>');
  const lock=svg('<rect x="5" y="10.5" width="14" height="10.5" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2"/>');
  button.innerHTML=upload+'<span>Weights</span>';
  let busy=false;
  function badge(info){
    button.classList.toggle('custom-model',!!info.name);
    button.title='Active weights · '+(info.name||'Best_translation_weights.pth');
  }
  Weights.status().then(badge).catch(()=>{button.title='Open model weights'});
  panel.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
  panel.addEventListener('click',e=>{if(busy&&e.target===panel)e.stopImmediatePropagation()},true);
  button.onclick=async()=>{
    if(busy)return;
    if(english.hasAttribute('aria-busy')){clearPending();textResult('Your translation','wait')}
    dialog('weights-panel','Model weights',
      '<section class="wbody"><div class="wactive"><i>'+disk+'</i><div><div class="wkicker">Active · '+(Weights.disk?'This laptop':'This browser')+
      '</div><strong id="wname">Checking…</strong><small id="wmeta"></small></div></div>'+
      '<div id="wcontrols"></div><div id="wwork" hidden><div class="wrow"><span id="wstage"></span><span id="wpercent"></span></div><progress max="100"></progress></div>'+
      '<p class="wmessage" role="status" aria-live="polite" hidden></p></section>');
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
    function progress(label,n){
      work.hidden=false;
      q('#wstage').textContent=label;q('#wpercent').textContent=n==null?'':n+'%';
      if(n==null)q('progress').removeAttribute('value');else q('progress').value=n;
    }
    async function run(label,fn){
      if(busy)return;
      busy=true;close.disabled=true;controls.inert=true;
      controls.classList.add('working');note.hidden=true;progress(label);
      try{await fn()}catch(e){
        note.hidden=false;note.className='wmessage werror';
        note.textContent=e.message||'Update failed. Your current model is unchanged.';
      }finally{
        busy=false;close.disabled=false;controls.inert=false;controls.classList.remove('working');work.hidden=true;idle();
      }
    }
    function form(reset=false){
      note.hidden=true;
      controls.innerHTML='<form class="wform" autocomplete="off">'+
        (reset?'<p>Switch back to the original weights? Your source .pth file stays on your laptop.</p>':
         '<label class="wpick">'+upload+'<span>Choose .pth file</span><input type="file" id="wfile" aria-label="Choose .pth file" accept=".pth" required></label>')+
        '<label class="wlabel" for="wpassword">'+(info.locked?'Owner password':'Set your owner password')+'</label>'+
        '<input id="wpassword" type="password" required maxlength="255" placeholder="Enter password" autocomplete="off">'+
        (info.locked?'':'<label class="wlabel" for="wconfirm">Confirm password</label><input id="wconfirm" type="password" required maxlength="255" placeholder="Repeat password" autocomplete="off">')+
        '<button type="submit" class="button primary">'+lock+(reset?'Restore original':'Apply weights')+'</button></form>'+
        (reset?'<button class="button source" id="wback" type="button">Cancel</button>':
        '<p class="whint">'+(Weights.disk?'Your selection stays active after restarting the project.':'Saved in this browser. Use Start.bat for a separate copy on disk.')+'</p>'+
        (info.name?'<button type="button" class="wreset">Restore original weights</button>':''));
      const picker=q('#wfile');
      if(picker)picker.onchange=()=>{q('.wpick span').textContent=picker.files[0]?.name||'Choose .pth file';note.hidden=true};
      if(q('.wreset'))q('.wreset').onclick=()=>form(true);
      if(q('#wback'))q('#wback').onclick=()=>form();
      q('form').onsubmit=e=>{
        e.preventDefault();
        run('Checking password',async()=>{
          const pass=q('#wpassword'),other=q('#wconfirm');
          const authorize=Weights.authorize(pass.value,other?.value);
          pass.value='';if(other)other.value='';
          const auth=await authorize;
          let output='';
          if(reset){
            await ModelEngine.forget();
            display(await Weights.save(auth,'',null));
          }else{
            const file=picker.files[0];
            const bytes=await Checkpoint.normalize(file,progress);
            progress('Testing the new weights');
            const result=await ModelEngine.replaceModel(bytes,async()=>{
              progress('Saving your model');
              return Weights.save(auth,file.name,bytes,progress);
            });
            output=result.output;display(result.saved);
          }
          textResult('Your translation','wait');
          controls.innerHTML='<p class="wsuccess">'+(reset?'Original weights restored.':'New weights saved and active.')+'</p>'+
            (reset?'':'<div class="wsample"><small>La vie est belle.</small><p class="wtranslation"></p></div>')+
            '<button type="button" class="button primary wfinish">Done</button>';
          if(output)q('.wtranslation').textContent=output;
          q('.wfinish').onclick=()=>panel.close();
        });
      };
    }
    panel.addEventListener('close',()=>controls.replaceChildren(),{once:true});
    await run('Reading model details',async()=>{display(await Weights.status());form()});
  };
})();
