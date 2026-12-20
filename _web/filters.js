/* Rounded catalog menus. The original selects own their options, values and change events. */
(()=>{
 const filters=[],catalog=$('catalogView'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let open=null,hot=-1,buffer='',lastTyped=0,leaving=null;
 const list=make('div','filterMenu');
 list.id='catalogChoices';list.hidden=true;list.setAttribute('role','listbox');
 document.body.append(list);
 function update(){
  for(const {select,trigger} of filters){
   const value=select.selectedOptions[0]?.label||'';
   trigger.textContent=value;
   trigger.title=value;
   trigger.disabled=select.disabled;
   trigger.parentElement.classList.toggle('filtered',select.selectedIndex>0)
  }
 }
 function release(){
  if(leaving){leaving.cancel();leaving=null}
  list.hidden=true;list.replaceChildren();list.classList.remove('leaving')
 }
 function close(focus=false,animate=true){
  if(!open)return;
  const {trigger}=open;open=null;hot=-1;buffer='';
  trigger.setAttribute('aria-expanded','false');trigger.removeAttribute('aria-activedescendant');
  trigger.parentElement.classList.remove('expanded');
  if(focus&&trigger.isConnected)trigger.focus({preventScroll:true});
  list.inert=true;
  if(animate&&!reduce.matches&&!AppearancePrefs.still()&&!AppearancePrefs.eco()&&list.animate){
   list.classList.add('leaving');
   leaving=list.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.955)'}],{duration:115,easing:'ease-in',fill:'both'});
   const last=leaving;
   last.onfinish=()=>{if(leaving===last)release()}
  }else release()
 }
 function place(){
  if(!open)return;
  const r=open.trigger.getBoundingClientRect(),win=window.visualViewport;
  const left=win?.offsetLeft||0,top=win?.offsetTop||0;
  const width=Math.min(document.documentElement.clientWidth,win?.width||innerWidth);
  const height=win?.height||innerHeight;
  const header=document.querySelector('header').getBoundingClientRect(),dock=document.querySelector('.pocket').getBoundingClientRect();
  const bottom=Math.min(top+height,dock.height?dock.top:Infinity)-10;
  const limit=Math.max(top,header.bottom)+8;
  if(r.bottom<limit||r.top>bottom||r.width===0){close(false,false);return}
  const roomDown=bottom-r.bottom-8,roomUp=r.top-limit-8;
  const menuWidth=Math.min(width-22,Math.max(210,r.width+38));
  const x=Math.max(left+11,Math.min(left+width-menuWidth-11,r.left+r.width/2-menuWidth/2));
  list.style.width=menuWidth+'px';
  const above=roomDown<Math.min(list.scrollHeight,295)&&roomUp>roomDown;
  const space=Math.max(90,above?roomUp:roomDown);
  list.style.maxHeight=Math.min(340,space)+'px';
  const y=above?r.top-8-list.offsetHeight:r.bottom+8;
  list.style.top=Math.max(top+5,Math.min(y,top+height-list.offsetHeight-5))+'px';
  list.style.left=x+'px';
  list.style.transformOrigin=Math.round(r.left+r.width/2-x)+'px '+(above?'bottom':'top');
  list.classList.toggle('above',above)
 }
 function point(n,scroll=true){
  if(!open||!list.children.length)return;
  const i=Math.max(0,Math.min(list.children.length-1,n)),item=list.children[i];
  list.children[hot]?.classList.remove('pointed');
  hot=i;item.classList.add('pointed');
  open.trigger.setAttribute('aria-activedescendant',item.id);
  if(scroll){
   const y=item.offsetTop,h=item.offsetHeight;
   if(y-6<list.scrollTop)list.scrollTop=y-6;
   else if(y+h+6>list.scrollTop+list.clientHeight)list.scrollTop=y+h+6-list.clientHeight
  }
 }
 function show(filter){
  close(false,false);release();
  open=filter;
  const {trigger,select}=filter;
  trigger.focus({preventScroll:true});
  list.setAttribute('aria-label',select.getAttribute('aria-label'));
  for(const option of select.options){
   const row=make('div','filterOption');
   row.setAttribute('role','option');row.id='pick-'+select.id+'-'+option.index;
   row.setAttribute('aria-selected',String(option.selected));
   row.dataset.index=option.index;
   const tick=make('i');tick.innerHTML=icon('check');
   row.append(make('span','',option.label),tick);list.append(row)
  }
  list.inert=false;list.hidden=false;
  trigger.setAttribute('aria-expanded','true');trigger.parentElement.classList.add('expanded');
  place();list.scrollTop=0;point(select.selectedIndex)
 }
 function commit(i){
  if(!open||i<0)return;
  const {select}=open;
  close(true);
  if(i===select.selectedIndex)return;
  select.selectedIndex=i;
  select.dispatchEvent(new Event('input',{bubbles:true}));
  select.dispatchEvent(new Event('change',{bubbles:true}))
 }
 function keys(e,filter){
  if(e.ctrlKey||e.metaKey||e.isComposing)return;
  const key=e.key,expanded=filter===open;
  if(key==='Tab'){close();return}
  if(key==='Escape'&&expanded){e.preventDefault();e.stopPropagation();close(true);return}
  if(key==='Enter'||key===' '){
   e.preventDefault();
   if(!e.repeat)expanded?commit(hot):show(filter);
   return
  }
  const offset={ArrowDown:1,ArrowUp:-1,PageDown:6,PageUp:-6};
  if(key in offset||key==='Home'||key==='End'){
   e.preventDefault();
   if(expanded&&e.altKey&&key==='ArrowUp'){close(true);return}
   if(!expanded)show(filter);
   if(key==='Home')point(0);
   else if(key==='End')point(list.children.length-1);
   else if(expanded)point(hot+offset[key]);
   return
  }
  if(key.length!==1||e.altKey||key==='/')return;
  e.preventDefault();
  if(!expanded)show(filter);
  const t=performance.now(),letter=key.toLowerCase();
  buffer=t-lastTyped>720||buffer===letter?letter:buffer+letter;lastTyped=t;
  const choices=Array.from(filter.select.options),first=buffer.length===1?hot+1:hot;
  for(let i=0;i<choices.length;i++){
   const j=(first+i)%choices.length;
   if(choices[j].label.toLowerCase().startsWith(buffer)){point(j);break}
  }
 }
 for(const id of ['tool','lang','order']){
  const select=$(id),trigger=make('button','filterTrigger'),filter={select,trigger};
  trigger.type='button';trigger.id=id+'Picker';
  for(const [key,value] of Object.entries({role:'combobox','aria-label':select.getAttribute('aria-label'),'aria-haspopup':'listbox','aria-expanded':'false','aria-controls':list.id}))
   trigger.setAttribute(key,value);
  trigger.onclick=()=>filter===open?close(true):show(filter);
  trigger.onkeydown=e=>keys(e,filter);
  select.after(trigger);select.tabIndex=-1;select.setAttribute('aria-hidden','true');
  select.parentElement.classList.add('enhanced');filters.push(filter)
 }
 update();
 catalog.addEventListener('catalogrender',()=>{if(open)close(false,false);update()});
 list.onmousedown=e=>e.preventDefault();
 list.onclick=e=>{
  const el=e.target.closest('[role=option]');
  if(el)commit(Number(el.dataset.index))
 };
 list.onpointermove=e=>{
  const el=e.target.closest('[role=option]');
  if(el&&e.pointerType==='mouse'&&Number(el.dataset.index)!==hot)point(Number(el.dataset.index),false)
 };
 function outside(e){
  if(open&&!list.contains(e.target)&&!open.trigger.contains(e.target))close(false,false)
 }
 document.addEventListener('pointerdown',outside,true);
 document.addEventListener('focusin',outside);
 window.addEventListener('blur',()=>close(false,false));
 window.addEventListener('resize',place);
 window.visualViewport?.addEventListener('resize',place);
 window.addEventListener('scroll',()=>{if(open)place()},{passive:true});
})();
