'use strict';
(()=>{
 const A=AppearancePrefs,root=document.documentElement,side=$('side'),track=side.querySelector('.liquidTrack'),scroller=side.querySelector('.scroll');
 const hits='#side .scroll button,#side .sideFoot button',targets='button:is(.btn,.qNavBtn,.prefsOption,.prefsSwitch,.plain,.textBtn,.aTrack,.tabBtn,.pdPlatform):not(:disabled)';
 const cards='.prefsCard,.qBox,.aTrack,.rPanel,.tile,.pdCard,.aHero,#hero,.choice,.xPanel';
 const fine=matchMedia('(any-pointer:fine)');
 const motions=new Map();
 function play(node,frames,options){
  if(!node?.animate)return;
  motions.get(node)?.cancel();
  const m=node.animate(frames,options);motions.set(node,m);
  m.onfinish=m.oncancel=()=>{if(motions.get(node)===m)motions.delete(node)}
 }
 // Damped motion in sidebar coordinates. Layout and scroll distances never change.
 let target=null,railFrame=0,last=0,position=0,speed=0,goal=0,height=0,visible=false;
 function step(time){
  const dt=Math.min(.034,Math.max(.001,(time-last)/1000||.016));last=time;
  const expressive=A.state.motion==='Expressive',frequency=expressive?30:34,damping=expressive?.63:.83;
  const ticks=Math.ceil(dt/.006),h=dt/ticks;
  for(let i=0;i<ticks;i++){
   speed+=((goal-position)*frequency*frequency-2*damping*frequency*speed)*h;
   position+=speed*h
  }
  const stopped=Math.abs(goal-position)<.15&&Math.abs(speed)<3;
  const stretch=stopped?0:Math.min(.32,Math.abs(speed)/6500);
  if(stopped){position=goal;speed=0}
  track.style.transform='translate3d(0,'+position.toFixed(2)+'px,0) scale('+(1-stretch*.09)+','+(1+stretch)+')';
  railFrame=!stopped&&visible?requestAnimationFrame(step):0
 }
 function leave(){
  visible=false;target=null;speed=0;cancelAnimationFrame(railFrame);railFrame=0;track.classList.remove('lit')
 }
 function follow(el,repeat=false){
  if(!A.enabled('liquid')||!el||el.disabled||el.closest('[inert]')){leave();return}
  if(el===target&&!repeat)return;
  motions.get(el)?.cancel();
  const entry=el!==target,outer=side.getBoundingClientRect(),r=el.getBoundingClientRect(),scroll=scroller.getBoundingClientRect();
  if(!r.width||!r.height||(scroller.contains(el)&&(r.bottom<=scroll.top||r.top>=scroll.bottom))){leave();return}
  const compact=A.eco(),expressive=A.state.motion==='Expressive'&&!compact;
  const y=r.top-outer.top-side.clientTop,change=y-goal,dir=change>=0?1:-1;
  height=el.offsetHeight;
  // Transform feedback is excluded from the next resting position.
  goal=y+(r.height-height)*.5;
  if(!visible||Math.abs(change)>height*4){position=goal-dir*(expressive?6:2);speed=0}
  target=el;visible=true;
  track.style.left=(r.left-outer.left-side.clientLeft)+'px';track.style.width=r.width+'px';track.style.height=height+'px';
  if(!railFrame){last=performance.now()-16;step(performance.now())}
  track.style.setProperty('--rail-color',getComputedStyle(el).getPropertyValue('--rail-color'));track.classList.add('lit');
  if(!entry)return;
  const span=expressive?5:2,scale=expressive?1.034:1.014,duration=compact?215:expressive?470:320;
  play(el,[
   {transform:'translateX(0) scale(1)'},
   {transform:'translateX('+span+'px) scale('+scale+')',offset:.23},
   {transform:'translateX(-1px) scale(.991)',offset:.50},
   {transform:'translateX(1px) scale(1.006)',offset:.73},
   {transform:'translateX(0) scale(1)'}
  ],{duration,easing:'ease-out'});
  if(!compact)play(el.querySelector('i')||el.querySelector('.ico'),[
   {transform:'scale(1)'},{transform:'scale('+(expressive?1.20:1.09)+') rotate('+dir*(expressive?6:2)+'deg)',offset:.25},
   {transform:'scale(.96) rotate('+(-dir*2)+'deg)',offset:.53},{transform:'scale(1.045)',offset:.75},{transform:'scale(1)'}
  ],{duration:duration+30,easing:'ease-out'})
 }
 const hit=el=>el?.closest?.(hits);
 // Delegation covers new lab controls, search results and modal contents.
 const controls='button,a[href],summary,select,label[for],input[type=checkbox],input[type=radio],[role=button],[role=tab],[role=switch],.tile,#results .line:not(.head),.zBook,.qMetric,.choice,.prefsSwitch,.pdCard';
 function spring(el,pressed=false){
  if(!el||A.still()||el.closest('[inert],:disabled,[aria-disabled=true],canvas,svg[role=application]')||el.matches(hits))return;
  const eco=A.eco();
  if(eco&&!pressed)return;
  const wide=Math.max(el.offsetWidth,el.offsetHeight);
  if(!wide||el.offsetHeight>450)return;
  const k=Math.min(1,155/wide)*(eco?.33:A.state.motion==='Expressive'?1:.55);
  const steps=pressed?[-.055,.042,-.015,.006,0]:[0,.043,-.012,.006,0];
  play(el,steps.map((v,i)=>({scale:String(1+v*k),offset:[0,.27,.53,.76,1][i],easing:'ease-in-out'})),
   {duration:eco?180:A.state.motion==='Expressive'?440:310})
 }
 const control=e=>e.target.closest?.(controls);
 document.addEventListener('pointerover',e=>{
  if(e.pointerType==='touch'||e.buttons||A.still()||A.eco())return;
  const el=control(e);
  if(!el||el.contains(e.relatedTarget))return;
  spring(el)
 },{passive:true});
 document.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))spring(control(e))});
 document.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary||e.target.closest('canvas,svg[role=application],textarea,input:not([type=checkbox],[type=radio]),[contenteditable],pre'))return;
  const el=control(e);
  if(el)spring(el,true)
 },{passive:true,capture:true});
 document.addEventListener('keydown',e=>{
  if(!e.repeat&&(e.key==='Enter'||e.key===' ')&&e.target.matches('button,a,summary,[role=button],[role=tab]'))spring(e.target,true)
 },true);
 side.addEventListener('pointerover',e=>{if(e.pointerType!=='touch'&&hit(e.target))follow(hit(e.target))});
 side.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const next=hit(e.target);if(next)follow(next);else if(target&&Math.abs(e.clientY-target.getBoundingClientRect().top)>target.offsetHeight+6)leave()},{passive:true});
 side.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')leave()});
 side.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))follow(hit(e.target))});
 side.addEventListener('focusout',e=>{if(!hit(e.relatedTarget))leave()});
 side.addEventListener('touchstart',e=>follow(hit(e.target)),{passive:true});
 let touchFrame=0,point=null;
 function slide(){
  if(!point||touchFrame||!A.enabled('liquid'))return;
  touchFrame=requestAnimationFrame(()=>{touchFrame=0;if(point)follow(hit(document.elementFromPoint(point.clientX,point.clientY)))})
 }
 side.addEventListener('touchmove',e=>{point=e.touches[0];slide()},{passive:true});
 for(const kind of ['touchend','touchcancel'])side.addEventListener(kind,()=>{point=null;leave()},{passive:true});
 scroller.addEventListener('scroll',()=>{if(point)slide();else leave()},{passive:true});
 side.addEventListener('click',leave);$('railToggle').addEventListener('click',leave);window.addEventListener('resize',leave);
 function layer(cls){
  const el=make('div',cls);el.setAttribute('aria-hidden','true');document.body.append(el);return el
 }
 const glow=layer('cursorLight'),halo=layer('ambientLight'),card=layer('panelLight');
 let frame=0,magnet=null,cursor=null;
 function release(){if(magnet){magnet.style.removeProperty('translate');magnet=null}}
 function reset(){
  cancelAnimationFrame(frame);frame=0;cursor=null;release();
  for(const el of [card,glow,halo])el.classList.remove('lit')
 }
 function draw(){
  frame=0;if(!cursor||A.still()||A.eco())return;
  const {target:el,clientX:x,clientY:y}=cursor;
  if(!el.isConnected){reset();return}
  const onTop=!!el.closest('dialog');
  if(A.enabled('cursor')&&!onTop){glow.style.transform='translate3d('+x+'px,'+y+'px,0)';glow.classList.add('lit')}else glow.classList.remove('lit');
  if(A.enabled('light')&&!onTop){
   halo.style.transform='translate3d('+x+'px,'+y+'px,0)';halo.classList.add('lit')
  }else halo.classList.remove('lit');
  const panel=A.enabled('cards')&&!onTop&&el.closest(cards);
  if(panel){
   const r=panel.getBoundingClientRect();
   Object.assign(card.style,{top:r.top+'px',left:r.left+'px',width:r.width+'px',height:r.height+'px',borderRadius:getComputedStyle(panel).borderRadius});
   card.style.setProperty('--px',x-r.left+'px');card.style.setProperty('--py',y-r.top+'px');card.classList.add('lit')
  }else card.classList.remove('lit');
  const next=A.enabled('magnet')&&!el.closest('#side')&&el.closest(targets);
  if(next!==magnet)release();
  if(next){
   magnet=next;const r=next.getBoundingClientRect(),amp=A.state.motion==='Expressive'?3.7:1.9;
   const axis=(p,start,w)=>Math.max(-1,Math.min(1,2*(p-start)/Math.max(1,w)-1))*amp;
   next.style.translate=axis(x,r.left,r.width).toFixed(1)+'px '+axis(y,r.top,r.height).toFixed(1)+'px'
  }
 }
 document.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||!fine.matches||A.still()||A.eco())return;
  if(!['cursor','cards','magnet','light'].some(A.enabled))return;
  cursor=e;if(!frame)frame=requestAnimationFrame(draw)
 },{passive:true});
 document.addEventListener('pointerleave',reset);
 document.addEventListener('scroll',reset,{capture:true,passive:true});
 document.addEventListener('click',reset,true);
 window.addEventListener('blur',()=>{reset();leave()});
 document.addEventListener('pointerdown',e=>{
  if(!A.enabled('ripple')||e.button!==0)return;
  const el=e.target.closest('button:not(:disabled)');if(!el)return;
  const r=el.getBoundingClientRect(),shell=layer('uiRipple'),wave=make('span');
  const size=2*Math.min(205,Math.hypot(r.width,r.height));
  Object.assign(shell.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',borderRadius:getComputedStyle(el).borderRadius});
  Object.assign(wave.style,{left:e.clientX-r.left+'px',top:e.clientY-r.top+'px',width:size+'px',height:size+'px'});
  shell.append(wave);const duration=A.eco()?200:A.state.motion==='Expressive'?490:325;
  wave.style.animationDuration=duration+'ms';setTimeout(()=>shell.remove(),duration+30)
 },{passive:true});
 window.addEventListener('appearancechange',()=>{
  reset();leave();
  for(const m of motions.values())m.cancel();motions.clear();
  if(!A.enabled('ripple'))document.querySelectorAll('.uiRipple').forEach(v=>v.remove())
 })
})();
