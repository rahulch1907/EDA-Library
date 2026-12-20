'use strict';
(()=>{
 const A=AppearancePrefs,root=document.documentElement,view=$('appearanceView'),nav=$('settingsNav'),shortcut=$('appearanceShortcut');
 const paint=[],get=k=>A.state[k],set=(key,value)=>A.update({[key]:value});
 const group=(cls,...children)=>{const d=make('div',cls);d.append(...children);return d};
 const labelled=(name,...nodes)=>{
  const label=make('div','prefsLabel',name),wrap=group('prefsField',label,...nodes);
  wrap.setAttribute('role','group');wrap.setAttribute('aria-label',name);return wrap
 };
 function option(name,key,value=name,cls=''){
  const el=btn(name,null,'prefsOption '+cls,()=>set(key,value));
  el.setAttribute('aria-label',name);
  paint.push(()=>el.setAttribute('aria-pressed',String((key==='glow'&&!get('cursor')?'Off':get(key))===value)));
  return el
 }
 function segment(key,name){
  const el=group('prefsSegments',...A.sections[key].map(x=>option(x,key)));
  return labelled(name,el)
 }
 function palette(key,name){
  const custom=key==='button'?'customButton':'customAccent',label=make('span','prefsValue');
  const colors=group('prefsColors');
  for(const [title,hex] of Object.entries(A.palette)){
   if(title==='White'&&key==='accent')continue;
   const chip=option(title,key,title,'prefsChip');chip.title=title;chip.innerHTML=icon('check');
   chip.style.setProperty('--chip',hex);colors.append(chip)
  }
  const choose=btn('', 'palette','prefsPicker',()=>picker.click());
  choose.setAttribute('aria-label','Pick custom '+name.toLowerCase());choose.title='Choose a color';
  const customBtn=option('Custom',key,'Custom','prefsCustom');
  const picker=make('input');picker.type='color';picker.tabIndex=-1;picker.setAttribute('aria-label',name+' picker');picker.className='prefsNative';
  const box=make('input','prefsHex');box.type='text';box.setAttribute('aria-label',name+' hex code');box.autocomplete='off';box.spellcheck=false;box.maxLength=7;box.placeholder='#6754DA';
  const ok=btn('Apply',null,'prefsApply',()=>apply()),error=make('span','prefsError');error.setAttribute('role','alert');
  const editor=group('prefsEditor',box,ok,error);
  function apply(){
   const code=box.value.trim().replace(/^#/,'');
   if(!/^[0-9a-f]{6}$/i.test(code)){box.setAttribute('aria-invalid','true');error.textContent='Enter six hex digits.';box.focus();return}
   error.textContent='';box.removeAttribute('aria-invalid');box.value='#'+code.toUpperCase();A.update({[key]:'Custom',[custom]:box.value});editor.hidden=true;customBtn.setAttribute('aria-expanded','false');customBtn.focus({preventScroll:true})
  }
  box.onkeydown=e=>{
   if(e.key==='Enter'){e.preventDefault();apply()}
   if(e.key==='Escape'){e.stopPropagation();editor.hidden=true;customBtn.setAttribute('aria-expanded','false');customBtn.focus({preventScroll:true})}
  };
  box.oninput=()=>{box.removeAttribute('aria-invalid');error.textContent=''};
  picker.oninput=()=>A.update({[key]:'Custom',[custom]:picker.value});
  customBtn.setAttribute('aria-expanded','false');
  customBtn.onclick=()=>{
   if(get(key)==='Custom'&&!editor.hidden){editor.hidden=true;customBtn.setAttribute('aria-expanded','false');return}
   set(key,'Custom');editor.hidden=false;customBtn.setAttribute('aria-expanded','true');box.value=get(custom);box.select()
  };
  colors.append(group('prefsPickerWrap',choose,picker),customBtn);
  const field=labelled(name,colors,editor);field.firstChild.append(label);
  if(key==='button')field.append(option('Match theme',key,'Match theme','prefsMatch'));
  editor.hidden=true;
  paint.push(()=>{
   const value=get(key);label.textContent=value==='Custom'?get(custom):value;
   if(value!=='Custom'){editor.hidden=true;customBtn.setAttribute('aria-expanded','false');error.textContent='';box.removeAttribute('aria-invalid')}
   if(document.activeElement!==box)box.value=get(custom);
   if(picker.value.toUpperCase()!==get(custom))picker.value=get(custom)
  });
  return field
 }
 const preview=btn('Continue learning',null,'btn primary prefsPreview',()=>{close(false);window.dispatchEvent(new CustomEvent('resume17'))});
 $('prefsStyle').append(segment('mode','Appearance mode'),segment('motion','Motion'),palette('accent','Accent color'),palette('button','Button color'),segment('background','Dark background'),labelled('Button preview',preview));
 for(const [key,name] of Object.entries(A.effects)){
  const b=btn('',null,'prefsSwitch',()=>set(key,!get(key)));
  b.setAttribute('role','switch');b.setAttribute('aria-label',name);b.append(make('span','',name),make('i','prefsKnob'));
  paint.push(()=>{
   b.disabled=(key==='cards'||key==='light')&&!get('cursor');
   b.setAttribute('aria-checked',String(!b.disabled&&get(key)))
  });
  $('prefsSwitches').append(b)
 }
 $('prefsMotion').append(segment('glow','Glow intensity'),segment('performance','Performance'));
 function update(){
  paint.forEach(fn=>fn());
  $('motionStatus').textContent=!get('cursor')?'Glow is off. Turn Cursor glow back on to restore your intensity, card lighting and background illumination settings.':A.still()?'Interactive effects are paused by '+(get('motion')==='Minimal'?'Minimal motion.':'your device’s reduced motion setting.')+' Your switch choices are saved.':A.eco()?'Eco limits animation to short sidebar and ripple effects. Your other choices are saved.':'Eco limits motion on lower-powered devices. Minimal motion or your device’s reduced motion setting pauses interactive effects.';
  $('prefsSaved').textContent=A.saved?'Changes are saved on this device.':'Storage is unavailable. Changes last for this visit.';
  $('prefsReset').disabled=A.saved&&Object.keys(A.defaults).every(k=>A.defaults[k]===get(k))
 }
 $('prefsReset').onclick=()=>A.update(A.defaults);
 window.addEventListener('appearancechange',update);update();
 let previous=null,scroll=0,backFocus=null,baseHash='';
 const isOpen=()=>!view.hidden;
 function open(from){
  if(busy)return;
  mobile(false);closePop();
  if(isOpen()){window.scrollTo(0,0);return}
  previous=$('side').querySelector('button.selected');backFocus=from;scroll=window.scrollY;
  baseHash=location.hash==='#appearance'?'':location.hash;
  previous?.classList.remove('selected');nav.classList.add('selected');nav.setAttribute('aria-current','page');
  shortcut.setAttribute('aria-pressed','true');root.classList.add('prefsOpen');
  view.hidden=false;$('settingsTrail').hidden=false;window.scrollTo(0,0);
  $('appearanceTitle').focus({preventScroll:true});
 }
 function close(restore=true){
  if(!isOpen())return;
  root.classList.remove('prefsOpen');view.hidden=true;$('settingsTrail').hidden=true;
  shortcut.setAttribute('aria-pressed','false');nav.classList.remove('selected');nav.removeAttribute('aria-current');
  if(previous?.isConnected)previous.classList.add('selected');
  if(location.hash==='#appearance'){
   try{history.replaceState(history.state,'',location.pathname+location.search+baseHash)}catch{}
  }
  if(restore){
   window.scrollTo(0,scroll);
   (backFocus?.isConnected&&!backFocus.closest('[inert]')?backFocus:shortcut).focus({preventScroll:true})
  }
 }
 $('settingsBack').onclick=()=>close();
 $('settingsHome').onclick=()=>{close(false);$('hubhome').click()};
 nav.onclick=()=>open(nav);
 shortcut.onclick=()=>isOpen()?close():open(shortcut);
 shortcut.setAttribute('aria-pressed','false');
 $('search').addEventListener('focus',()=>{if(isOpen()){close(false);navigate('all')}},true);
 document.addEventListener('click',e=>{
  if(!isOpen())return;
  const dest=e.target.closest('button');
  if(!dest?.matches('#hubbackup')&&dest?.matches('[data-nav],#areas button,#quickRun,#quickLVS,#quickLibrary,#side .benchNav button')&&!dest.matches('#guide,#progress,#tools,#flow,#gds,#labs,#debug,#interview'))close(false)
 },true);
 document.addEventListener('keydown',e=>{
  if($('popup').open||busy)return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
   e.preventDefault();mobile(false);$('search').focus();$('search').select()
  }else if(e.key==='Escape'&&isOpen()&&!root.classList.contains('menuOn')&&!e.target.closest('.prefsEditor')){e.preventDefault();close()}
 },true);
 window.addEventListener('hashchange',()=>{if(location.hash==='#appearance')open(shortcut);else if(isOpen())close(false)});
 if(location.hash==='#appearance')open(shortcut)
})();
