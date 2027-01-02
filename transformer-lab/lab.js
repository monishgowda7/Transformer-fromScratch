'use strict';
const $ = (s, root=document)=>root.querySelector(s);
const $$ = (s, root=document)=>Array.from(root.querySelectorAll(s));
const iconPaths={
  book:'<path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14"/>',
  code:'<path d="m7 6-6 6 6 6m10-12 6 6-6 6m-3-15-4 18"/>',
  shuffle:'<path d="M3 6h2c5 0 9 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1.5 4.5-3.6m5-5.1C15.8 7.5 17 6 18.5 6H21m-3-3 3 3-3 3"/>',
  speaker:'<path d="M11 4 5.5 9H2v6h3.5l5.5 5zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2.4"/><path d="M16 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h1"/>',
  play:'<path d="M5 4.8q0-2.6 2.3-1.4l13 7.5q1.8 1.1 0 2.2l-13 7.5Q5 22 5 19.2Z" stroke="none" fill="currentColor"/>',
  pause:'<rect x="5" y="4" width="4.8" height="16" rx="1.2" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4.8" height="16" rx="1.2" fill="currentColor" stroke="none"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
  fit:'<path d="M9 3H4q-1 0-1 1v5M15 3h5q1 0 1 1v5M3 15v5q0 1 1 1h5m6 0h5q1 0 1-1v-5"/>',
  info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 16v-4.8m0-3.7v.2"/>',
  chevron:'<path d="m9 5 7 7-7 7"/>',
  box:'<path d="m12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10"/>',
  mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
  touch:'<path d="M9 12V5a2 2 0 0 1 4 0v7-3a2 2 0 0 1 3.5 1 2 2 0 0 1 3.5 1v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-4-2L3 13q-1-3 2-2l4 3v-2Z"/>',
  check:'<path d="M4 12.5 9.5 18 20 6"/>',close:'<path d="m5 5 14 14M5 19 19 5"/>',
  embedding:'<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><path d="M14 17.5h7m-3.5-3.5v7"/>',
  attention:'<circle cx="5" cy="5" r="2.4"/><circle cx="19" cy="5" r="2.4"/><circle cx="5" cy="19" r="2.4"/><circle cx="19" cy="19" r="2.4"/><path d="M5 8v8M19 8v8M6.7 6.7l10.6 10.6m0-10.6L6.7 17.3"/>',
  mask:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M4 4 20 20M4 10l10 10M4 16l4 4"/>',
  cross:'<path d="M3 3v6a3 3 0 0 0 3 3h12a3 3 0 0 1 3 3v6M21 3v3a3 3 0 0 1-3 3h-2M3 21v-3a3 3 0 0 1 3-3h2"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
  norm:'<circle cx="12" cy="12" r="9.2"/><path d="M7.5 12h9M12 7.5v9"/>',
  ff:'<path d="M4 5 12 12 20 5M4 19l8-7 8 7"/><circle cx="4" cy="5" r="2"/><circle cx="20" cy="5" r="2"/><circle cx="4" cy="19" r="2"/><circle cx="20" cy="19" r="2"/><circle cx="12" cy="12" r="2.3" fill="currentColor"/>',
  project:'<path d="M3 20h18M6 16V9m6 7V4m6 12v-5"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  stacked:'<path d="m2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5"/>',
  repeat:'<path d="M3 11V9q0-4 4-4h13m-3-3 3 3-3 3m4 5v2q0 4-4 4H4m3 3-3-3 3-3"/>'
};
const icon=(name,cls='')=>`<svg aria-hidden="true" class="${cls}" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${iconPaths[name]}</svg>`;
$$('i[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const escapeHtml=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const world=$('#world'),scene=$('#scene'),svg=$('#flow'),french=$('#french'),english=$('#english'),panel=$('#panel');
const touch=matchMedia('(pointer:coarse)');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const gesture=()=>touch.matches?'Tap':'Double-click';
const title=s=>s[0].toUpperCase()+s.slice(1);
let view='',paused=reduced.matches,scale=1,dx=0,dy=0,generation=0,toastTimer=0;
const parent={transformer:'overview',encoder:'transformer',decoder:'transformer'};
const pulseHint=()=>{
  const h=$('.open-note, .prompt, .help-hint',scene);
  if(h){h.classList.remove('pulse');void h.offsetWidth;h.classList.add('pulse')}
};
function notify(message){
  const toast=$('#toast');toast.textContent=message;toast.classList.add('visible');
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('visible'),2200);
}
let opening=null;
async function openUnit(button){
  if(button.dataset.block){if(!panel.open)showCode(button.dataset.block);return}
  if(opening||!button.dataset.unit)return;
  const name=button.dataset.unit;
  if(!paused&&button.animate){
    opening=button;
    const duration=290;
    const ease='cubic-bezier(.28,.02,.25,1)';
    const pulse=document.createElement('span');
    pulse.className='release-ring';button.append(pulse);
    const parts=$$('.mechanism img',button);
    // Pull the crown and base away from the glass before the two halves separate.
    for(const [img,sign] of [[parts[2],-1],[parts[0],1]]){
      img.animate([
        {transform:getComputedStyle(img).transform,opacity:1},
        {transform:'translateY('+sign*8+'%) scale(1.015)',opacity:1,offset:.52},
        {transform:'translateY('+sign*21+'%) scale(1.055)',opacity:0}
      ],{duration,easing:ease,fill:'forwards'});
    }
    parts[1].animate([{filter:'brightness(1)'},{filter:'brightness(1.68)',opacity:1,offset:.58},
      {filter:'brightness(2.4)',opacity:0,transform:'scale(.95,.5)'}],{duration,easing:ease,fill:'forwards'});
    for(const el of [...$$('canvas,.caption',button),...$$('.open-note,.prompt,.link-label,.branch-label,.loop-label',scene)]){
      el.animate([{opacity:1},{opacity:0}],{duration:205,fill:'forwards'});
    }
    for(const other of $$('.cylinder',scene))if(other!==button){
      other.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.83)'}],{duration:240,fill:'forwards'});
    }
    svg.animate([{opacity:1},{opacity:0}],{duration:220,fill:'forwards'});
    const flash=pulse.animate([{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'scale(1.05)',offset:.5},
      {opacity:0,transform:'scale(1.57)'}],{duration,easing:'ease-out',fill:'forwards'});
    await flash.finished.catch(()=>{});
    if(!button.isConnected||opening!==button)return;
  }
  location.hash=name;
}
function bindOpen(){
  const armedAt=performance.now();
  $$('.cylinder,.block',scene).forEach(b=>{
    let pointer='';
    b.addEventListener('pointerdown',e=>{pointer=e.pointerType});
    b.addEventListener('click',e=>{
      if(b.dataset.block){openUnit(b);return}
      if(e.detail===0||pointer==='touch'||pointer==='pen'||(!pointer&&touch.matches)){
        if(e.detail===0||performance.now()-armedAt>320)openUnit(b);
      }else if(e.detail===1)pulseHint();
    });
    b.addEventListener('dblclick',e=>{
      e.preventDefault();
      if(pointer!=='touch'&&pointer!=='pen')openUnit(b);
    });
  });
}
function cylinder(name) {
  return `<button class="cylinder" data-unit="${name}" aria-label="${title(name)}" aria-description="${gesture()} or press Enter to open the ${name}"><span class="caption">${title(name)}<span class="in-hint">${gesture()} to explore</span></span></button>`;
}
function overview(){
  return `<div class="cluster arrive">${cylinder('transformer')}
    <button class="open-note" aria-label="Explore the transformer">
      <svg viewBox="0 0 100 60" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M95 4Q67 52 8 42M93 9Q58 52 8 43M22 34 6 42 20 53"/></svg>
      <span>${gesture()}<br>to explore</span>
    </button></div>`;
}
function splitView(){
  return `<div class="cylinder-pair arrive">${cylinder('encoder')}${cylinder('decoder')}</div>
  <span class="branch-label" data-target="encoder">French tokens</span>
  <span class="link-label">Context</span><span class="loop-label">Previous<br>tokens</span>
  <span class="prompt">${icon(touch.matches?'touch':'mouse')}<span>${gesture()} <span class="wide-prompt">a cylinder </span>to explore</span></span>`;
}
function render(){
  const fromCylinder=!!opening;
  opening=null;
  svg.getAnimations().forEach(animation=>animation.cancel());
  if(panel.open)closePanel();
  const previous=view;
  const next=location.hash.slice(1);
  view=Object.hasOwn(parent,next)?next:'overview';
  const deep=view==='encoder'||view==='decoder';
  document.body.dataset.view=view;
  document.body.classList.toggle('deep',deep);
  const path=[view];while(parent[path[0]])path.unshift(parent[path[0]]);
  $('#crumbs').innerHTML=path.map((key,i)=>{
    const content=(i===0?icon('box','home-icon'):'')+title(key);
    return i===path.length-1?`<span class="${i?'current':''}" aria-current="page">${content}</span>`:`<a href="#${key}">${content}</a>`
  }).join(icon('chevron'));
  $('#input-card').hidden=deep;$('#output-card').hidden=deep;
  scene.innerHTML=view==='overview'?overview():view==='transformer'?splitView():detail(view);
  document.title=title(view)+' · Transformer Lab';
  const note=$('.open-note');
  if(note)note.onclick=()=>openUnit($('.cylinder',scene));
  Cylinder.attach();bindOpen();
  resetZoom();
  fitSentences();
  if(deep)drawLines();
  if(view==='transformer' && previous==='overview' && !paused) {
    // Draw the wires at their final positions, then reveal the split.
    $$('.cylinder',scene).forEach(unit=>{
      const offset=world.clientWidth/2-rect(unit).x;
      unit.animate([{transform:'translateX('+offset+'px) scale(.79)',opacity:0},{transform:'translateX(0) scale(1)',opacity:1}],{duration:290,easing:'cubic-bezier(.2,.8,.3,1)'});
    });
    svg.animate([{opacity:0},{opacity:0,offset:.48},{opacity:1}],{duration:320}).finished.then(drawLines,()=>{});
  }else if(deep&&fromCylinder&&!paused){
    $$('.block',scene).forEach((block,i)=>{
      block.animate([{opacity:0,clipPath:'inset(0 49% round 12px)'},{opacity:1,clipPath:'inset(0 0 round 12px)'}],
        {duration:210,delay:24*i,easing:'ease-out',fill:'backwards'});
    });
    svg.animate([{opacity:0},{opacity:1}],{duration:330,delay:35,fill:'backwards'});
  }
  $('#crumbs').scrollLeft=$('#crumbs').scrollWidth;
}
window.addEventListener('hashchange',render);
function rect(el){
  const p=world.getBoundingClientRect(),r=el.getBoundingClientRect(),w=r.width/scale,h=r.height/scale,l=(r.left-p.left)/scale,t=(r.top-p.top)/scale;
  return {w,h,l,t,r:l+w,b:t+h,x:l+w/2,y:t+h/2};
}
const cyan='#106bea',violet='#7341dd',neutral='#4c68bf',green='#038673';
function route(start,end,y,radius=19){
  const [a,b]=start,[x,z]=end,dir=Math.sign(x-a);
  if(Math.abs(a-x)<1)return `M${a} ${b}V${z}`;
  const radiusX=Math.max(0,Math.min(Math.abs(x-a)/2,Math.abs(y-b),Math.abs(z-y),radius));
  return `M${a} ${b}V${y-radiusX}Q${a} ${y} ${a+dir*radiusX} ${y}H${x-dir*radiusX}Q${x} ${y} ${x} ${y+radiusX}V${z}`;
}
const at=(x,y,color,r=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
function line(path,color,kind='',arrow=false,animated=true,dashed=false){
  const marker=arrow?`marker-end="url(#arrow${color.slice(1)})"`:'';
  return `<path d="${path}" fill="none" stroke="${color}" stroke-opacity="${kind?'.72':'.75'}" stroke-width="${kind?'1.55':'1.4'}" ${marker} class="${dashed?'bypass':''}"/>`+
    (animated?`<path d="${path}" fill="none" stroke="${color}" stroke-width="3.6" pathLength="100" class="run" style="filter:drop-shadow(0 0 4px ${color})"/>`:'')+
    (kind&&world.classList.contains('busy')&&!paused?`<path d="${path}" fill="none" pathLength="100" stroke="white" stroke-width="2.4" class="signal ${kind}" style="color:${color}"/>`:'');
}
function frenchInput(input,encoder){
  const y=(input.b+encoder.t)/2;
  const label=$('[data-target="encoder"]',scene);
  label.style.left=Math.min((input.x+encoder.x)/2,input.x-label.offsetWidth/2-12)+'px';
  label.style.top=(y-16)+'px';
  const path=route([input.x,input.b],[encoder.x,encoder.t-3],y);
  return `<g data-destination="encoder">${line(path,cyan,'first',true)}</g>`;
}
let lastFlow='';
function drawLines(){
  if(!view)return;
  const markers=[cyan,violet,neutral,green].map(c=>`<marker id="arrow${c.slice(1)}" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="9" refX="6" refY="4" orient="auto"><path d="M0 0 7 4 0 8 1.7 4Z" fill="${c}"/></marker>`).join('');
  let paths='';
  if(view==='overview'||view==='transformer'){
    const f=rect($('.french')),e=rect($('.english'));
    const units=$$('.cylinder').map(el=>rect(el)),a=units[0],b=units.at(-1);
    paths+=units.length===2?frenchInput(f,a):line(route([f.x,f.b],[a.x,a.t],(f.b+a.t)/2),cyan,'first');
    paths+=line(route([b.x,b.b],[e.x,e.t],(b.b+e.t)/2),violet,'last');
    if(units.length===2){
      paths+=line(`M${a.r-1} ${a.y}H${b.l-5}`,neutral,'middle',true);
      const room=world.clientWidth-b.r;
      const label=$('.loop-label');
      const right=b.r+Math.min(89,room*.78), top=b.t+b.h*.2,bottom=b.b-b.h*.19;
      const left=b.r-1,round=Math.min(16,(right-left)*.36);
      if(room>16){
        paths+=line(`M${left} ${bottom}H${right-round}q${round} 0 ${round} -${round}V${top+round}q0 -${round} -${round} -${round}H${left+4}`,violet,'',true,false,true);
      }
      label.style.left=right+'px';label.style.top=b.y+'px';label.hidden=room<130;
    }
  } else paths=diagramLines();
  const markup='<defs>'+markers+'</defs>'+paths;
  if(markup!==lastFlow){svg.innerHTML=markup;lastFlow=markup}

}
function setZoom(to){
  scale=Math.min(2,Math.max(.6,Math.round(to*10)/10));
  const x=world.clientWidth*Math.max(0,scale-1)/2,y=world.clientHeight*Math.max(0,scale-1)/2;
  dx=Math.max(-x,Math.min(x,dx));dy=Math.max(-y,Math.min(y,dy));
  world.style.transform=`translate(${dx}px,${dy}px) scale(${scale})`;
  world.classList.toggle('can-pan',scale>1);
  $('#zoom').textContent=Math.round(100*scale)+'%';
  $('#plus').disabled=scale>=2;$('#minus').disabled=scale<=.6;
}
function resetZoom(){dx=dy=0;setZoom(1)}
$('#plus').onclick=()=>setZoom(scale+.1);
$('#minus').onclick=()=>setZoom(scale-.1);
$('#zoom').onclick=$('#fit').onclick=resetZoom;
let drag=null;
world.addEventListener('pointerdown',e=>{
  if(scale<=1||e.button!==0||e.target.closest('button,a,input,output,label,.card'))return;
  drag=[e.clientX-dx,e.clientY-dy];world.classList.add('dragging');world.setPointerCapture(e.pointerId)
});
world.addEventListener('pointermove',e=>{if(drag){dx=e.clientX-drag[0];dy=e.clientY-drag[1];setZoom(scale)}});
world.addEventListener('lostpointercapture',()=>{drag=null;world.classList.remove('dragging')});
function fitSentences(){
  const workspace=$('#workspace'),top=$('#input-card'),bottom=$('#output-card');
  if(top.hidden){workspace.style.removeProperty('min-height');world.classList.remove('long-text');return}
  const wide=french.value.length>23||french.value.includes('\n')||english.textContent.length>26||english.textContent.includes('\n');
  world.classList.toggle('long-text',wide);
  function measure(){
    french.style.height='0px';
    french.style.height=(french.scrollHeight+1)+'px';
  }
  measure();
  if(!wide&&(top.offsetHeight>parseFloat(getComputedStyle(top).minHeight)+6||
       bottom.offsetHeight>parseFloat(getComputedStyle(bottom).minHeight)+6)){
    world.classList.add('long-text');measure();
  }
  if(world.classList.contains('long-text')){
    const padding=2*top.offsetTop,used=top.offsetHeight+bottom.offsetHeight+padding;
    const extra=workspace.clientHeight-world.clientHeight;
    const gap=view==='transformer'?310:300;
    workspace.style.minHeight=Math.max(535,used+gap+extra)+'px';
    world.style.setProperty('--middle',Math.max(gap,world.clientHeight-used)+'px');
    world.style.setProperty('--shift',((top.offsetHeight-bottom.offsetHeight)/2)+'px');
  }else workspace.style.removeProperty('min-height');
  drawLines();
}
new ResizeObserver(()=>{setZoom(scale);fitSentences();if($('#input-card').hidden)drawLines()}).observe(world);
document.fonts.ready.then(fitSentences);
french.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#input-card').requestSubmit()}
});
function setMotion(state){
  paused=state;document.body.classList.toggle('paused',state);Cylinder.pause(state);
  const b=$('#motion');
  b.innerHTML=icon(state?'play':'pause');b.dataset.tip=state?'Play animation':'Pause animation';b.setAttribute('aria-label',b.dataset.tip);
}
$('#motion').onclick=()=>setMotion(!paused);
reduced.addEventListener('change',e=>setMotion(e.matches));
window.addEventListener('keydown',e=>{
  if(panel.open||e.target.matches('input,textarea'))return;
  if(e.key==='Escape'&&view!=='overview')location.hash=parent[view];
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='+'||e.key==='=')setZoom(scale+.1);
  if(e.key==='-')setZoom(scale-.1);
  if(e.key==='0')resetZoom();
});
const engineLabel=$('#engine-label'), meter=$('#load-meter');
function setStatus(label,ready=false){
  engineLabel.textContent=label;
  $('#model-info').classList.toggle('online',ready);
}
function idle(){
  setStatus(ModelEngine.native?'PyTorch':ModelEngine.ready?'Model ready':'Model info',ModelEngine.ready);
}
function textResult(text,mode=''){
  english.textContent=text;english.title=text;english.className=mode;
  if(text.length>21)english.classList.add('small');
  $('#pick').hidden=mode!=='missing';
  $('#copy').hidden=$('#listen').hidden=mode==='missing';
  $('#copy').disabled=$('#listen').disabled=mode!=='delivered';
  if(!('speechSynthesis' in window))$('#listen').hidden=true;
  // Output tokens usually leave the two cards at the same height.
  // Avoid resetting the textarea and recalculating all wires for every token.
  const needsWide=french.value.length>23||french.value.includes('\n')||text.length>26||text.includes('\n');
  if(!$('#input-card').hidden&&
     (needsWide!==world.classList.contains('long-text')||mode!=='stream'||$('#output-card').offsetHeight!==lastHeight)){
    fitSentences();
    lastHeight=$('#output-card').offsetHeight;
  }
}
let lastHeight=0;
function clearPending(){
  generation++;ModelEngine.stop();window.speechSynthesis?.cancel();
  world.classList.remove('busy');meter.hidden=true;idle();
  $('#translate').disabled=!french.value.trim();french.classList.toggle('small',french.value.length>15);
  english.removeAttribute('aria-busy');drawLines();
}
async function translate(word,file){
  if(typeof word==='string')french.value=word;
  clearPending();
  const request=generation, input=french.value.trim();
  if(!input){french.focus();return}
  fitSentences();
  textResult(ModelEngine.ready?'Translating…':'Opening model…','wait');
  english.setAttribute('aria-busy','true');
  world.classList.add('busy');$('#translate').disabled=true;
  drawLines();if(!paused)Cylinder.activate();
  let partial='',paint=0;
  let lastProgress=-1;
  let deferred=null;
  function flush(){
    if(panel.open||!deferred)return;
    const message=deferred;
    deferred=null;
    update(message);
  }
  panel.addEventListener('close',flush);
  function update(m){
    if(request!==generation)return;
    // Keep the model running without painting tokens beneath the password field.
    if(panel.open&&panel.classList.contains('weights-panel')&&m.type!=='ready'){
      deferred=m;
      return;
    }
    deferred=null;
    if(m.percent!=null){
      const now=performance.now();
      if(lastProgress>=0&&now-lastProgress<90&&m.percent!==100)return;
      lastProgress=now;
    }
    meter.hidden=m.percent==null;
    if(!meter.hidden)meter.firstElementChild.style.width=m.percent+'%';
    if(m.type==='progress'){
      textResult(m.label+(m.percent!=null?' · '+m.percent+'%':''),'wait');
      setStatus(m.percent!=null?'Loading '+m.percent+'%':'Working…');
    }
    if(m.type==='ready'){idle();if(!paused)Cylinder.activate()}
    if(m.type==='partial'&&m.text){
      partial=m.text;
      if(!paint)paint=requestAnimationFrame(()=>{
        paint=0;
        if(request===generation&&english.hasAttribute('aria-busy'))textResult(partial,'stream');
      });
    }
  }
  try{
    const output=await ModelEngine.run(input,update,file);
    if(request!==generation||output==null)return;
    if(typeof output!=='string')throw Error('Unexpected response from the model.');
    textResult(output||'The model returned no words.',output?'delivered':'missing');
    idle();
  }catch(e){
    if(request!==generation)return;
    textResult(e.message||'Could not translate. Please retry.','missing');
    setStatus('Model help');
  }finally{
    panel.removeEventListener('close',flush);
    if(paint)cancelAnimationFrame(paint);
    if(request===generation){
      world.classList.remove('busy');meter.hidden=true;$('#translate').disabled=false;
      english.removeAttribute('aria-busy');drawLines();
    }
  }
}
$('#input-card').onsubmit=e=>{e.preventDefault();french.blur();translate()};
french.addEventListener('input',()=>{clearPending();textResult('Your translation','wait')});
$('#shuffle').onclick=()=>{
  const list=prompts.filter(x=>x!==french.value);
  translate(list[Math.floor(Math.random()*list.length)]);
};
$('#weight-picker').onchange=e=>{
  const file=e.target.files[0];e.target.value='';
  if(!file)return;
  if(panel.open)closePanel();
  translate(french.value.trim()||prompts[0],file);
};
idle();
textResult('Your translation','wait');
async function copyValue(value,button){
  try{await navigator.clipboard.writeText(value)}
  catch{
    const t=document.createElement('textarea');
    t.value=value;t.style.cssText='position:fixed;left:-10000px;top:0';(panel.open?panel:document.body).append(t);t.select();
    const ok=document.execCommand('copy');t.remove();if(!ok){button.title='Select the text to copy it';notify(button.title);return}
  }
  if(!button.dataset.copied){
    const original=button.innerHTML;button.dataset.copied='1';
    button.innerHTML=icon('check')+(button.id==='copy'?'':'Copied');
    setTimeout(()=>{button.innerHTML=original;delete button.dataset.copied},1650);
  }
}
$('#copy').onclick=()=>copyValue(english.textContent,$('#copy'));
$('#listen').onclick=()=>{
  const voice=new SpeechSynthesisUtterance(english.textContent);
  speechSynthesis.cancel();voice.lang='en-GB';voice.rate=.93;
  voice.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))notify('No English voice available on this device')};
  speechSynthesis.speak(voice);
};

function detail(which){
  const dec=which==='decoder', name=title(which);
  const nodes=reference.stacks[which].map(key=>{
    const block=reference.block(key,which);
    const label=key.startsWith('norm')?'Add & Norm':key==='ff'?'Feed-forward':block.name;
    const step=key.startsWith('norm')?' after '+({norm1:'self-attention',norm2:dec?'cross-attention':'feed-forward',norm3:'feed-forward'}[key]):'';
    return `<button class="block is-${block.glyph}" data-block="${key}" aria-label="${label}${step}" aria-description="Click or press Enter to see code">
      ${icon(block.glyph,'node-icon')}<span>${label}</span>${icon('code','node-code')}</button>`;
  }).join('');
  return `<div class="detail arrive">
    <section class="explain" aria-label="${name} structure">
      <div class="switch"><a href="#encoder" ${dec?'':'aria-current="page"'}>Encoder</a><a href="#decoder" ${dec?'aria-current="page"':''}>Decoder</a></div>
      <h1>${name}</h1>
      <p>${dec?'The decoder reads earlier English tokens. Cross-attention uses the encoder’s output and skips padded positions using the source mask.':'The encoder reads the whole French sentence. Each token builds a representation that includes its surrounding context.'}</p>
      <dl class="facts"><div><dt>Layers</dt><dd>6</dd></div><div><dt>Heads</dt><dd>8</dd></div><div><dt>Dimensions</dt><dd>512</dd></div></dl>
      <div class="legend"><div><b></b>Forward pass</div><div><b></b>Residual connection</div>${dec?'<div><b></b>Encoder context</div>':''}</div>
      <div class="help-hint">${icon(touch.matches?'touch':'mouse')}${touch.matches?'Tap':'Click'} a block to see its code</div>
    </section>
    <div class="graph ${which}" aria-label="One ${which} layer repeated six times">
      <div class="terminal first">${dec?'English prefix':'French tokens'}</div>
      ${nodes}
      <div class="terminal final">${dec?'Next English token':'Context for decoder'}</div>
      ${dec?'<a class="context-in" href="#encoder" title="Encoded French tokens and the source padding mask">Encoder<br>output<br>+ mask</a>':''}
    </div>
  </div>`;
}
function diagramLines(){
  const decoder=view==='decoder';
  const list=$$('.terminal,.block',scene),items=list.map(n=>rect(n));
  const main=decoder?violet:cyan;
  const first=items[2],end=items[items.length-(decoder?3:2)];
  const compact=world.clientWidth<761;
  const leftGap=compact?Math.min(25,first.l-16):Math.min(51,world.clientWidth*.046);
  const x=first.l-leftGap, radius=Math.min(10,leftGap*.42);
  const framePad=compact?10:20,frameStart=x-framePad,frameY=first.t-(first.t-items[1].b)*.66;
  const bottom=end.b+(items[items.indexOf(end)+1].t-end.b)*.55;
  const frameWidth=end.r+framePad-frameStart;
  let markup=`<rect x="${frameStart}" y="${frameY}" width="${frameWidth}" height="${bottom-frameY}" rx="${compact?11:18}" fill="${main}" fill-opacity=".022" stroke="${main}" stroke-opacity=".34" stroke-dasharray="4 5"/>`;
  const tx=frameStart+frameWidth-(compact?3:9);
  markup+=`<rect x="${tx-16}" y="${frameY-11}" rx="6" width="34" height="22" fill="#f6faff" stroke="${main}" stroke-opacity=".6"/><text x="${tx+1}" y="${frameY+4.5}" text-anchor="middle" font-family="Mono,monospace" font-size="13" fill="${main}">×6</text>`;
  for(let i=1;i<items.length;i++){
    const prev=items[i-1],cur=items[i];
    const x1=cur.x;
    markup+=line(`M${x1} ${prev.b}V${cur.t-2}`,main,'',true,false);
    if(list[i].classList.contains('is-norm')){
      const prev2=items[i-2],fromY=prev.t-(prev.t-prev2.b)*.41;
      const y=cur.y;
      const path=`M${x1} ${fromY}H${x+radius}Q${x} ${fromY} ${x} ${fromY+radius}V${y-radius}Q${x} ${y} ${x+radius} ${y}H${cur.l-2}`;
      markup+=line(path,green,'',true,true,true)+at(x1,fromY,green,2.6);
    }
  }
  if(decoder){
    const el=$('.context-in'),cross=rect($('.is-cross')),graph=rect($('.graph'));
    const w=world.clientWidth;
    el.style.top=(cross.y-graph.t)+'px';
    el.style.left=(cross.w+Math.min(76,Math.max(17,w-cross.r-el.offsetWidth-10)))+'px';
    const start=rect(el);
    markup+=line(`M${start.l} ${cross.y}H${cross.r-1}`,cyan,'',true,false);
  }
  return markup;
}
// Native close events are queued. Release the current panel before another
// toolbar action can reuse the same dialog, even in the same frame.
let releasePanel=null;
function releaseContents(){
  const release=releasePanel;
  releasePanel=null;
  if(release)release();
  panel.replaceChildren();
  panel.className='';
  panel.setAttribute('aria-label','Details');
}
function closePanel(){
  if(!panel.open)return;
  panel.close();
  releaseContents();
}
panel.addEventListener('cancel',e=>{
  if(e.defaultPrevented)return;
  e.preventDefault();
  closePanel();
});
function dialog(kind,heading,body){
  if(releasePanel)releaseContents();
  panel.className=kind;
  panel.setAttribute('aria-label',heading);
  panel.innerHTML=`<div class="sheet">
    <div class="dialog-head"><h2>${heading}</h2><button class="icon close" aria-label="Close" autofocus>${icon('close')}</button></div>
    ${body}</div>`;
  $('.close',panel).onclick=()=>closePanel();
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
}
// A modal normally consumes the first click on the visible toolbar.
panel.addEventListener('click',e=>{
  if(e.target!==panel||e.detail>1)return;
  const rect=panel.getBoundingClientRect();
  const hit=r=>e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
  const target=!hit(rect)&&$$('.top-actions button').find(b=>hit(b.getBoundingClientRect()));
  closePanel();
  if(target)target.click();
});
panel.addEventListener('close',()=>{
  if(panel.open)return;
  if(panel.firstChild)releaseContents();
  $$('.inspecting').forEach(el=>el.classList.remove('inspecting'));
});
function highlight(code){
  const regex=/(#[^\n]*|"[^"\n]*"|\b(?:def|class|return|import|from|for|in|if|is|not|assert|break|None|True|False|and|or)\b|\bself\b|\b[A-Z][\w]*\b|\b\d+(?:\.\d+)?\b|\b\w+(?=\())/g;
  return code.split('\n').map(row=>{
    let parts='',pos=0;
    for(const m of row.matchAll(regex)){
      const token=m[0];
      const style=token.startsWith('#')?'comment':token.startsWith('"')?'string':/^\d/.test(token)?'num':token==='self'?'self':/^[A-Z]/.test(token)?'type':row[m.index+token.length]==='('?'func':'kw';
      parts+=escapeHtml(row.slice(pos,m.index))+'<span class="'+style+'">'+escapeHtml(token)+'</span>';
      pos=m.index+token.length;
    }
    return '<span class="row">'+parts+escapeHtml(row.slice(pos))+'</span>'
  }).join('\n');
}
// Notebook cells are immutable. Reuse highlighted nodes across panel visits.
const rendered=new Map();
function showCode(key){
  const block=reference.block(key,view),node=$('[data-block="'+key+'"]',scene);
  if(node)node.classList.add('inspecting');
  const sections=block.sections;
  dialog('code-panel',block.name,`
    <div class="description"><a class="code-category" target="_blank" rel="noopener noreferrer" href="${reference.source}">${icon('code')}Transformer_model.ipynb <b>·</b> 587d5d5</a>
      <p>${block.desc}</p>
    </div>
    <div class="code-tabs"><button id="local-code">This ${key==='transformer'?'class':key===view?'stack':'block'}</button><button id="full-code">Full model</button></div>
    <div class="code-view">
      ${block.call?`<section class="usage"><h3>In the ${view}</h3><pre><code>${highlight(block.call)}</code></pre></section>`:''}
      <section class="source-view">
        <div class="file">
          <select aria-label="Notebook cell" id="cell-source">${sections.map((s,i)=>`<option value="${i}">${s.label}</option>`).join('')}</select>
          <span id="full-source" hidden>Model and inference cells</span>
          <button id="copy-code" class="button">${icon('copy')}Copy code</button>
        </div>
        <pre class="code-main" tabindex="0"><code></code></pre>
      </section>
    </div>`);
  const chooser=$('#cell-source');
  const codePane=$('.code-main',panel);
  let shown=null;
  function display(full){
    const current=sections[Number(chooser.value)];
    const code=full?reference.complete:current.text;
    if(shown===code)return;
    shown=code;
    chooser.hidden=full;
    $('#full-source').hidden=!full;
    if(!rendered.has(code)){
      const element=document.createElement('code');
      element.innerHTML=highlight(code);
      rendered.set(code,element);
    }
    const element=rendered.get(code);
    if(codePane.firstElementChild!==element)codePane.replaceChildren(element);
    $('#local-code').setAttribute('aria-pressed',!full);
    $('#full-code').setAttribute('aria-pressed',full);
    if($('.usage',panel))$('.usage',panel).hidden=full||chooser.value!=='0';
    $('.code-view',panel).scrollTop=0;
    codePane.scrollLeft=0;
    $('#copy-code').onclick=()=>copyValue(code,$('#copy-code'));
  }
  chooser.onchange=()=>display(false);
  $('#local-code').onclick=()=>{chooser.value='0';display(false)};
  $('#full-code').onclick=()=>display(true);display(false);
}
function showExamples(){
  const local=ModelEngine.native;
  dialog('examples','French to English',`
    <div class="intro">
      <a class="code-category" href="${reference.source}" target="_blank" rel="noopener noreferrer">${icon('code')}monishgowda7 / Transformer-fromScratch</a>
      <p id="model-source">${local?'The local PyTorch server runs the notebook’s translate_text function. Keep its terminal open while translating.':'Checking model location…'}</p>
      <button class="button source" id="select-weights" hidden>Choose original .pth file</button>
    </div>
    <div class="table-head"><span>Try a French sentence</span></div>
    <div id="example-list"></div>`);
  if(!local){
    const label=$('#model-source'),pick=$('#select-weights');
    pick.onclick=()=>$('#weight-picker').click();
    Weights.status().then(info=>{
      if(info.name)label.textContent='Translation uses your saved weights offline. Open Weights to change them or restore the original.';
      else if(info.project)label.textContent='Translation uses the original weights in your project folder. You can translate offline. Use Weights to switch models.';
      else{
        label.textContent=Weights.disk?
          'For offline use, place the original 285 MB Best_translation_weights.pth beside Start.bat. Otherwise the app checks its cache, then GitHub.':
          'Translation runs on this laptop. Use Weights to change the model. If the original download fails, select the 285 MB file below.';
        pick.hidden=false;
      }
    }).catch(e=>{label.textContent=e.message});
  }
  const results=$('#example-list');
  for(const sentence of prompts){
    const b=document.createElement('button');b.lang='fr';b.textContent=sentence;
    b.onclick=()=>{
      closePanel();
      if(view==='encoder'||view==='decoder')location.hash='transformer';
      translate(sentence);
    };
    results.append(b);
  }
}
function showGuide(){
  dialog('guide-panel','Using Transformer Lab',`
    <div class="guide-content">
      <section>${icon('shuffle')}<div><h3>Translate a sentence</h3><p>Enter French text and press Translate. Shuffle picks a new French input. The trained model generates every answer, so wording and punctuation may vary from what you expect.</p></div></section>
      <section>${icon('stacked')}<div><h3>Open the cylinders</h3><p>${gesture()} the Transformer, then open the Encoder or Decoder the same way. Use the path at the top to go back.</p></div></section>
      <section>${icon('repeat')}<div><h3>Follow the French input</h3><p>Only the encoder reads the French tokens. The decoder uses the encoder’s context and the English tokens generated so far to predict the next token. The purple loop starts with [SOS].</p></div></section>
      <section>${icon('attention')}<div><h3>Trace a layer</h3><p>The green dashed lines carry residuals to Add &amp; Norm. The outlined section repeats six times. The lights illustrate data flow.</p></div></section>
      <section>${icon('code')}<div><h3>Read the notebook</h3><p>Select a block to open its original Python code. Use the dropdown to see related definitions or Full model for the model and inference cells.</p></div></section>
      <section>${icon('fit')}<div><h3>Navigate the diagram</h3><p>Zoom in and drag the background to pan. Use Fit to reset. Press Enter to open a focused item and Esc to go back.</p></div></section>
    </div><div class="guide-bottom"><button id="try-examples" class="button primary">Model and examples</button></div>`);
  $('#try-examples').onclick=showExamples;
}
$('#model-info').onclick=$('#pick').onclick=showExamples;
$('#guide').onclick=showGuide;
$('#source').onclick=()=>showCode(view==='overview'?'transformer':view);
setMotion(paused);
render();
