/* Shared navigation and motion for the standalone page and hosted edition. */
(()=>{
 const root=document.documentElement,rail=$('railToggle'),menu=$('side');
 const tablet=matchMedia('(max-width:990px)'),phone=matchMedia('(max-width:530px)');
 const calm=matchMedia('(prefers-reduced-motion:reduce)'),precise=matchMedia('(hover:hover) and (pointer:fine)');
 const mayMove=()=>!AppearancePrefs.still()&&!AppearancePrefs.eco()&&typeof Element.prototype.animate==='function';
 const presses=new WeakMap();
 function pop(el){
  if(!mayMove()||!el?.isConnected)return;
  if(el.closest('#side')||el===rail||el===$('theme'))return;
  presses.get(el)?.cancel();
  const amount=el.offsetWidth>180 ? .009 : .021;
  presses.set(el,el.animate([{transform:'scale('+(1-amount*1.4)+')'},{transform:'scale('+(1+amount)+')',offset:.48},{transform:'scale('+(1-amount*.28)+')',offset:.77},{transform:'scale(1)'}],{duration:320,easing:'cubic-bezier(.27,.74,.3,1)'}))
 }
 const surfaceKeys=['catalogView','extractView','runView','pvView','fieldView','projectsView','academyView','matchingView','hierarchyView','rulesView','ppaView','pdkView'];
 const navKeys=['quickLibrary','quickLVS','quickRun','quickMenu'];
 function current(){
  const isHome=$('hubhome').classList.contains('selected')&&$('appearanceView').hidden;
  if(isHome)$('quickHome').setAttribute('aria-current','page');else $('quickHome').removeAttribute('aria-current');
  const idx=isHome?-1:!$('appearanceView').hidden?3:surfaceKeys.findIndex(k=>!$(k).hidden);
  navKeys.forEach((id,i)=>{
   const b=$(id);
   if(i===Math.min(idx,3)){if(!b.hasAttribute('aria-current'))b.setAttribute('aria-current','page')}
   else b.removeAttribute('aria-current')
  });
  menu.querySelectorAll('[aria-current=page]').forEach(b=>{if(!b.classList.contains('selected'))b.removeAttribute('aria-current')});
  menu.querySelector('button.selected')?.setAttribute('aria-current','page')
 }
 const views=new MutationObserver(current);
 for(const id of [...surfaceKeys,'appearanceView'])views.observe($(id),{attributeFilter:['hidden']});
 views.observe(menu.querySelector('.scroll'),{subtree:true,attributeFilter:['class'],childList:true});
 current();
 $('quickHome').onclick=()=>$('brandHome').click();
 $('quickLibrary').onclick=()=>navigate('all');
 $('quickLVS').onclick=()=>openExtract9();
 $('quickRun').onclick=()=>openRun4();
 $('quickMenu').onclick=()=>mobile(true);
 function railState(){
  const expanded=!root.classList.contains('railHidden');
  menu.inert=tablet.matches ? !menu.classList.contains('on') : !expanded;
  rail.title=expanded?'Collapse sidebar':'Expand sidebar';
  rail.setAttribute('aria-label',rail.title);rail.setAttribute('aria-expanded',expanded);
 }
 root.classList.toggle('railHidden',recall('railHidden',false)===true);railState();
 // Snapshot the visible viewport once. Avoid animating every package while switching themes.
 let transition;
 function changeAppearance(apply){
  if(transition){
   transition.skipTransition();transition=null;

  }
  if(!mayMove()||!document.startViewTransition||document.hidden){apply();return}

  let next;
  try{next=document.startViewTransition(apply)}
  catch{apply();return}
  transition=next;
  next.ready.catch(()=>{});
  next.finished.finally(()=>{
   if(transition===next)transition=null
  })
 }
 calm.addEventListener('change',()=>{if(calm.matches)transition?.skipTransition()});
 let railEnd;
 rail.onclick=()=>{
  transition?.skipTransition();
  clearTimeout(railEnd);
  if(mayMove())root.classList.add('movingRail');
  const hidden=root.classList.toggle('railHidden');
  railState();savePref('railHidden',hidden);
  railEnd=setTimeout(()=>root.classList.remove('movingRail'),370)
 };
 $('theme').onclick=()=>changeAppearance(()=>{
  const dark=!root.classList.contains('night');
  root.classList.add('themeChange');
  AppearancePrefs.update({mode:dark?'Dark':'Light'});
  requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.remove('themeChange')))
 });
 tablet.addEventListener('change',()=>{
  root.classList.remove('movingMenu','movingRail');
  mobile(false);railState()
 });
 const smallPhone=matchMedia('(max-width:350px)');
 smallPhone.addEventListener('change',compact);
 function compact(){ $('search').placeholder=smallPhone.matches?'Search':phone.matches?'Search packages':'Search packages, tools, or files…' }
 phone.addEventListener('change',compact);compact();
 function chrome(){document.body.classList.toggle('scrolled',window.scrollY>9)}
 addEventListener('scroll',chrome,{passive:true});chrome();
 $('clearFilters').onclick=()=>{$('search').value=$('tool').value=$('lang').value='';render();$('search').focus({preventScroll:true})};
 $('search').addEventListener('input',()=>{
  const y=$('heading').closest('.toolbar').getBoundingClientRect().top,top=document.querySelector('header').offsetHeight;
  if(y<top)window.scrollBy(0,Math.floor(y-top-10))
 });
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('button');
  if(!b||b.disabled)return;
  if(b.matches('.btn,.plain,.pdPlatform,.preset4,.labBadge,.pocket button,.tabBtn,.scroll button,.xZoom9,.rsSegments8 button,.xPins9 button,.xEdits9 button,.pdSwitch button')){
   const item=b.closest('.tabbar,.rsSegments8,.pdSwitch,.xPins9,.xEdits9'),label=b.textContent.trim();
   const caller=item?.closest('main>section,dialog');
   requestAnimationFrame(()=>{
    let dest=b;
    if(!b.isConnected&&caller&&item){
     const kind=['tabbar','rsSegments8','pdSwitch','xPins9','xEdits9'].find(k=>item.classList.contains(k));
     if(kind)dest=[...caller.querySelectorAll('.'+kind+' button')].find(t=>t.textContent.trim()===label)
    }
    if(dest?.isConnected){
     pop(dest);
     const parent=dest.closest('.tabbar,.rsSegments8');
     if(parent&&parent.scrollWidth>parent.clientWidth){
      const a=dest.getBoundingClientRect(),p=parent.getBoundingClientRect();
      if(a.right>p.right||a.left<p.left)parent.scrollLeft+=a.left-p.left-(p.width-a.width)/2
     }
     if(!e.detail&&dest!==b)dest.focus({preventScroll:true})
    }
   })
  }
  if(b.matches('#list,#grid,[data-nav],#areas button')&&mayMove()){
   requestAnimationFrame(()=>{if($('catalogView').hidden)return;
    for(const row of Array.from($('results').children).slice(0,6))row.animate([{opacity:.75,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:250,easing:'ease-out'})})
  }
 },true);
 const hero=$('hero');let frame=0;
 hero.addEventListener('pointermove',e=>{
  if(!precise.matches||!AppearancePrefs.enabled('processor')||frame)return;
  frame=requestAnimationFrame(()=>{
   frame=0;
   const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
   hero.style.setProperty('--hx',100*x+'%');hero.style.setProperty('--hy',100*y+'%');
   hero.style.setProperty('--dx',10*(x-.5)+'px');hero.style.setProperty('--dy',8*(y-.9)+'px')
  })
 },{passive:true});
 function still(){
  cancelAnimationFrame(frame);frame=0;
  for(const prop of ['--hx','--hy','--dx','--dy'])hero.style.removeProperty(prop)
 }
 window.addEventListener('appearancechange',still);hero.addEventListener('pointerleave',still);calm.addEventListener('change',still)
})();
