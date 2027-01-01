/*
 * The three assemblies in the diagram are rendered from the same 3D camera.
 * Coordinates below are in hundredths of a model unit. The live ring lights,
 * glass reflections, and orbiting signals share the camera's projection.
 */
(() => {
  const TAU = 2 * Math.PI, tilt = .224;
  const surfaces = {
    base: './optics/base.webp',
    glass: './optics/core.webp',
    crown: './optics/crown.webp'
  };
  const units = new Set();
  let stopped = false, frame = 0, last = 0, clock = 0, firedAt = -2000;
  const mix = (a,b,t) => a + (b-a)*t;
  function rng(seed) {
    return () => (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  }
  function plane(parent) {
    const el=document.createElement('canvas');
    // Match canvas resolution to the displayed cylinder and screen density.
    const button=parent.parentNode;
    const limit=button.dataset.unit==='transformer'?2:1.5;
    const scale=Math.min(limit,Math.max(1,Math.ceil(button.offsetWidth*(devicePixelRatio||1)/400*4)/4));
    el.width=660*scale;el.height=460*scale;
    const g=el.getContext('2d');
    g.setTransform(scale,0,0,scale,330*scale,65*scale);
    parent.append(el);
    return g;
  }
  function layer(parent,url){
    const el=document.createElement('img');
    el.src=url;el.alt='';el.draggable=false;el.className='cover';
    parent.append(el);return el;
  }
  function point(g,x,y,r,fill) {
    g.fillStyle=fill;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
  }
  function segment(g,x,y,x2,y2,width,color) {
    g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();
  }
  function halo(g,x,y,w,h,color) {
    g.save();g.translate(x,y);g.scale(w,h);
    const grad=g.createRadialGradient(0,0,0,0,0,1);
    grad.addColorStop(0,color);grad.addColorStop(1,'transparent');
    g.fillStyle=grad;g.fillRect(-1,-1,2,2);
    g.restore();
  }
  function ring(g,y,r,width,color,start=0,end=TAU) {
    g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.ellipse(0,y,r,r*tilt,0,start,end);g.stroke();
  }
  function flare(g,x,y,color,size=1) {
    halo(g,x,y,17*size,11*size,color);
    halo(g,x,y,31*size,2.2*size,'#eaffffed');
    point(g,x,y,1.6*size,'white');
  }
  // A comet changes apparent size with depth. Draw each half of the orbit
  // on its own plane so the cylinder always occludes the far side.
  function orbit(unit,t,charge) {
    const {rear,front,main}=unit;
    if(!main)return;
    const rx=272+unit.hover*7,ry=108,slope=.245,cy=154;
    const spot=a=>[rx*Math.cos(a),cy+ry*Math.sin(a)+slope*rx*Math.cos(a)];
    for(const g of [rear,front]){
      const far=g===rear;
      const palette=g.createLinearGradient(-rx,0,rx,0);
      palette.addColorStop(0,far?'#368cff73':'#168affbf');
      palette.addColorStop(.24,far?'#579fff46':'#77dfffaf');
      palette.addColorStop(.47,far?'#7891ff31':'#d2eaffb3');
      palette.addColorStop(.77,far?'#7f74fb55':'#b5aaffcd');
      palette.addColorStop(1,far?'#8163ee75':'#7952e3c4');
      g.save();g.translate(0,cy);g.transform(1,slope,0,1,0,0);
      const from=far?Math.PI:0;
      g.beginPath();g.ellipse(0,0,rx,ry,0,from,from+Math.PI);
      g.lineWidth=1+charge*.75;g.strokeStyle=palette;g.stroke();
      g.globalAlpha=.46;g.beginPath();g.ellipse(0,0,rx+10,ry+3.8,0,from,from+Math.PI);
      g.lineWidth=.68;g.stroke();
      g.restore();
    }
    for(let i=0;i<6;i++){
      const a=t*.00043+i*TAU/6+.38, z=Math.sin(a);
      const x=rx*Math.cos(a);
      const [px,py]=spot(a);
      const bright=i%3===0;
      const size=(bright?5.3:2.3)*(1+z*.17)*(1+charge*.21);
      const color=x>0?'#7335ff':'#0079ff';
      const g=z<0?rear:front;
      if(bright){
        for(let j=0;j<23;j++){
          const a0=a-j*.022, a1=a0-.024;
          const [x0,y0]=spot(a0),[x1,y1]=spot(a1);
          const plane=Math.sin(a0)<0?rear:front;
          plane.globalAlpha=(1-j/23)*.88;
          segment(plane,x0,y0,x1,y1,2.4*(1-j/24),color);
          plane.globalAlpha=1;
        }
        halo(g,px,py,20,20,color+'52');
      }
      const marble=g.createRadialGradient(px-size*.33,py-size*.44,.1,px,py,size);
      marble.addColorStop(0,'#ffffff');marble.addColorStop(.38,x>0?'#bb9aff':'#56dfff');
      marble.addColorStop(.81,color);marble.addColorStop(1,x>0?'#4c09cd':'#0750ee');
      point(g,px,py,size+.74,'#ffffffde');point(g,px,py,size,marble);
    }
  }
  function onGlass(g,u,t,charge) {
    g.save();
    // Bound all the moving signals to the exposed face of the sapphire band.
    g.beginPath();g.ellipse(0,117,189,42.35,0,Math.PI,0,true);
    g.lineTo(189,187);g.ellipse(0,187,189,42.35,0,0,Math.PI);g.closePath();g.clip();
    const shade=g.createLinearGradient(0,137,0,232);
    shade.addColorStop(0,'#00ccff42');shade.addColorStop(.29,'#003cb634');
    shade.addColorStop(.59,'#0920806e');shade.addColorStop(.86,'#31138b58');
    shade.addColorStop(1,'#7a31f6a6');
    g.fillStyle=shade;g.fillRect(-194,112,388,119);
    halo(g,0,193,152,52,'#03106580');
    g.globalCompositeOperation='screen';
    for(const p of u.fibers) {
      const a=(p.a+t*p.spin)%Math.PI;
      const x=189*Math.cos(a),top=117+42.35*Math.sin(a);
      const k=Math.min(1,Math.max(0,(Math.abs(x)-70)/60));
      const depth=(t*p.v+p.y)%1;
      const y=top+depth*70;
      g.globalAlpha=(.11+.85*k)*Math.sin(Math.PI*depth)*p.b;
      const c=depth<.53?'#89faff':'#cebdff';
      segment(g,x,y-4.5,x,y,.56,c);point(g,x,y,.88,c);
    }
    g.globalAlpha=1;
    for(let j=0;j<2;j++){
      const d=j===0?1:-1;
      const x=d*(125+9*Math.sin(t*.0016));
      halo(g,x,191,12,51,'#6791ff35');
      for(let i=0;i<4;i++){
        const sx=d*(113+i*4);
        const y=151+42*Math.sqrt(1-(sx/189)**2);
        const len=2.2+(2.5+3*Math.sin(t*.003+i*.95))*(1+charge*2);
        segment(g,sx,y-len,sx,y+len,1.24,'#c6ffffd1');
      }
    }
    g.restore();
  }
  function aperture(g,t,y,charge,receivesFrench) {
    // Rotating optical shutters, coaxial with the channel from the French input.
    const band=g.createRadialGradient(0,0,1,0,0,66);
    band.addColorStop(0,'#f7ffff');band.addColorStop(.13,'#8ffbff');
    band.addColorStop(.36,'#00baff');band.addColorStop(.78,'#125ae4');
    band.addColorStop(1,'#041b7899');
    g.save();g.translate(0,y);g.scale(1,tilt);
    point(g,0,0,64,band);
    for(let i=0;i<38;i++){
      const a=t*.00065+TAU*i/38;
      segment(g,36*Math.cos(a),36*Math.sin(a),58*Math.cos(a+.27),58*Math.sin(a+.27),1.38,'#9cfcff85');
    }
    g.restore();
    for(let i=0;i<5;i++){
      const rad=[39,65,78,111,149][i];
      const a=t*(i%2?.00066:-.00046)+i*.8;
      ring(g,y,rad,.94,i<2?'#64f9ffda':'#398bfe70');
      for(let j=0;j<3;j++){
        const b=a+TAU*j/3;
        ring(g,y,rad,1.88,'#d7fffff2',b,b+.53);
        if(i===3)flare(g,rad*Math.cos(b),y+tilt*rad*Math.sin(b),'#21efffab',.73);
      }
    }
    g.save();g.globalCompositeOperation='screen';
    const strength=1+.08*Math.sin(t*.0035)+.66*charge;
    halo(g,0,y,94*strength,19*strength,'#00deffc9');
    halo(g,0,y,34*strength,34*strength,'#00d4ffb0');
    halo(g,0,y,14*strength,10*strength,'#ffffff');
    g.restore();
    if(!receivesFrench)return;
    const beamTop=Math.min(y-46,0);
    const light=g.createLinearGradient(0,beamTop,0,y);
    light.addColorStop(0,'#0796ff36');light.addColorStop(.8,'#089eff85');light.addColorStop(1,'#00ebfff0');
    const w=3+charge*3;
    segment(g,0,beamTop,0,y,w*2.1,light);
    segment(g,0,beamTop,0,y,w,'#14cfffad');
    segment(g,0,beamTop,0,y,1.1,'#ffffff');
    flare(g,0,y,'#bdfeff',1.56);
    for(let i=0;i<12;i++){
      const v=(t*.00064+i*.076)%1;
      const a=TAU*v+i*1.6;
      point(g,Math.cos(a)*v*16,y-33*(1-v),.7+i%2*.47,i%3?'#46e4ffcd':'#1982ffe3');
    }
  }
  function coil(g,cy,r,color,time,phase,weight) {
    g.save();g.globalCompositeOperation='screen';
    ring(g,cy,r,1.28+weight*.7,color,0,Math.PI);
    ring(g,cy,r,4+weight*1.3,color+'64',0,Math.PI);
    const a=((time*.00072+phase)%Math.PI);
    const angle=phase>1.4?Math.PI-a:a;
    const x=r*Math.cos(angle),y=cy+tilt*r*Math.sin(angle);
    flare(g,x,y,color,1.16+weight*.4);
    g.restore();
  }
  function draw(u,t,now) {
    const {rear:g,front:fg,button,main}=u;
    const delta=(now-firedAt-u.delay)/730;
    const pulse=delta>=0&&delta<=1?Math.sin(Math.PI*delta):0;
    const wanted=(!stopped&&(button.matches(':focus-visible')||u.hovered))?1:0;
    u.hover=mix(u.hover,wanted,.155);
    if(Math.abs(wanted-u.hover)<.002)u.hover=wanted;
    const lift=(main?3.6:1.7)+(main?1.8:.9)*Math.sin(t*.0017)+u.hover*10+pulse*8.5;
    u.crown.style.transform='translateY('+(-100*lift/430).toFixed(3)+'%)';
    u.base.style.transform='translateY('+(100*lift*.79/430).toFixed(3)+'%)';
    for(const ctx of [g,fg])ctx.clearRect(-330,-65,660,460);
    halo(g,0,303+lift,236,59,'#5570c33c');
    halo(g,0,317+lift,191,31,'#543ac12b');
    halo(g,0,113,255,147,'#3997ff38');
    halo(g,0,228,235,118,'#8867ff44');
    if(main){
      for(const atom of u.dust){
        const v=(atom.y+t*atom.v)%1;
        const x=atom.s*(199+atom.r)+3*Math.sin(t*.00077+v*TAU+atom.r);
        const y=41+250*v;
        g.globalAlpha=Math.sin(v*Math.PI)*atom.alpha;
        point(g,x,y,atom.size,v<.5?'#197bf9':'#7655ef');
      }
      g.globalAlpha=1;
    }
    onGlass(fg,u,t,pulse);
    for(let i=0;i<2;i++){
      const lev=i===0?75-lift:258+lift*.79;
      const ink=i===0?'#00cbff':'#ad59ff';
      halo(g,0,lev,207,19,ink+'a5');
      fg.save();fg.globalCompositeOperation='screen';
      for(const x of [-184,184])halo(fg,x,lev+12,42,15,ink+'a6');
      halo(fg,0,lev+40,182,18,ink+'93');
      fg.restore();
    }
    aperture(fg,t,47.7-lift,pulse,button.dataset.unit!=='decoder');
    coil(fg,61.4-lift,192,'#1adfff',t,0,pulse);
    coil(fg,89,190,'#00caff',t,2.42,pulse);
    coil(fg,205,189,'#8474ff',t,1.86,pulse);
    coil(fg,224,189,'#bc72ff',t,.43,pulse);
    coil(fg,266.6+lift*.79,191,'#af6aff',t,2.8,pulse);
    orbit(u,t,pulse);
    if(pulse){
      fg.save();fg.globalCompositeOperation='screen';
      const y=47+delta*242;
      fg.globalAlpha=pulse;
      const color=delta<.5?'#03f3ff':'#d498ff';
      for(let j=-8;j<=8;j++){
        fg.globalAlpha=pulse*(j===0?.98:.21*(1-Math.abs(j)/9));
        ring(fg,y+j,197,2.2,j===0?'white':color,0,Math.PI);
      }
      halo(fg,0,y+33,244,39,color+'b7');fg.restore();
    }
    const outlet=325+lift*.79;
    halo(fg,0,outlet,40,8,'#874fff8a');
    if(main||u.delay)flare(fg,0,outlet-1,'#a271ff9f',.84+.14*Math.sin(t*.004)+pulse);
  }
  const modal=document.getElementById('panel');
  modal.addEventListener('close',start);
  function tick(now) {
    if(!units.size||stopped||document.hidden||modal.open){frame=0;return}
    // Leave time for browser input and rendering on busy laptops.
    const interval=document.getElementById('world').classList.contains('busy')?65:32;
    if(now-last>=interval) {
      clock+=Math.min(now-last,90);last=now;
      for(const u of units)draw(u,clock+u.delay*7,now);
    }
    frame=requestAnimationFrame(tick);
  }
  function start(){
    if(!frame&&units.size&&!stopped&&!document.hidden&&!modal.open)frame=requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange',start);
  window.Cylinder={
    attach(){
      units.clear();
      for(const button of document.querySelectorAll('.cylinder')){
        const wrapper=document.createElement('span');
        wrapper.className='mechanism';wrapper.setAttribute('aria-hidden','true');
        button.prepend(wrapper);
        const rand=rng(701);
        const u={button,main:button.dataset.unit==='transformer',hovered:false,hover:0,
          delay:button.dataset.unit==='decoder'?190:0,rear:plane(wrapper),
          base:layer(wrapper,surfaces.base),glass:layer(wrapper,surfaces.glass),
          crown:layer(wrapper,surfaces.crown),front:plane(wrapper),
          fibers:Array.from({length:140},()=>({a:Math.PI*rand(),spin:rand()*.000078,y:rand(),v:.00015+.00046*rand(),b:.35+.65*rand()})),
          dust:Array.from({length:105},()=>({s:rand()>.5?-1:1,r:rand()**1.62*80,y:rand(),v:.00005+.00012*rand(),size:.39+rand()*1.31,alpha:.26+.49*rand()}))
        };
        button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')u.hovered=true});
        button.addEventListener('pointerleave',()=>u.hovered=false);
        units.add(u);draw(u,clock+u.delay*7,performance.now());
      }
      start();
    },
    pause(mode){
      stopped=mode;
      if(mode){firedAt=-2000;for(const unit of units){unit.hover=0;draw(unit,clock+unit.delay*7,performance.now())}}
      start();
    },
    activate(){firedAt=performance.now()}
  };
})();
