'use strict';
// Loaded before the catalog so the first paint already has the chosen theme.
const AppearancePrefs=(()=>{
 const root=document.documentElement;
 const os=matchMedia('(prefers-color-scheme: dark)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const palette={Blue:'#3879F5',Green:'#10BA83',Violet:'#905BF5',Teal:'#0CB4AC',Orange:'#F59B16',Pink:'#EC477D',Gray:'#898F9F',White:'#FFFFFF'};
 const sections={mode:['Dark','Light','System'],motion:['Minimal','Balanced','Expressive'],background:['Black','Charcoal'],glow:['Off','Low','Medium','High'],performance:['Automatic','Full','Eco']};
 const effects={cursor:'Cursor glow',cards:'Card lighting',glass:'Glass reflections',magnet:'Magnetic buttons',ripple:'Click ripples',liquid:'Liquid sidebar',light:'Background illumination',processor:'Processor animation'};
 const defaults={mode:'Dark',motion:'Expressive',background:'Black',glow:'Low',performance:'Full',accent:'Violet',customAccent:palette.Violet,button:'Custom',customButton:'#6754DA',...Object.fromEntries(Object.keys(effects).map(k=>[k,true]))};
 const key='eda-appearance-v1';
 function clean(x){
  const v={...defaults};
  if(!x||typeof x!=='object')return v;
  for(const k of Object.keys(effects))if(typeof x[k]==='boolean')v[k]=x[k];
  for(const [k,list] of Object.entries(sections))if(list.includes(x[k]))v[k]=x[k];
  for(const k of ['customAccent','customButton'])if(typeof x[k]==='string'&&/^#[a-f0-9]{6}$/i.test(x[k]))v[k]=x[k].toUpperCase();
  if([...Object.keys(palette).slice(0,-1),'Custom'].includes(x.accent))v.accent=x.accent;
  if([...Object.keys(palette),'Custom','Match theme'].includes(x.button))v.button=x.button;
  if(v.glow==="Off"){v.cursor=false;v.glow=defaults.glow}
  return v
 }
 function load(){
  try{
   const saved=localStorage.getItem(key);
   if(saved)return clean(JSON.parse(saved));
  }catch{}
  return {...defaults}
 }
 let state=load(),saved=true;
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const hex=v=>'#'+v.map(x=>Math.round(x).toString(16).padStart(2,'0')).join('');
 const mix=(a,b,t)=>hex(rgb(a).map((x,i)=>x*(1-t)+rgb(b)[i]*t));
 function brightness(h){
  return rgb(h).reduce((v,x,i)=>v+[.2126,.7152,.0722][i]*(x<=10?x/3294.6:((x/255+.055)/1.055)**2.4),0)
 }
 function readable(h,dark){
  for(let i=0;i<21;i++){
   const v=mix(h,dark?'#ffffff':'#000000',i/20);
   if(dark?brightness(v)>=.45:brightness(v)<=.127)return v
  }
 }
 const effective=()=>state.mode==='Dark'||(state.mode==='System'&&os.matches);
 const eco=()=>state.performance==='Eco'||state.performance==='Automatic'&&!!(navigator.connection?.saveData||navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4);
 const still=()=>reduced.matches||state.motion==='Minimal';
 const enabled=k=>(state.cursor||!['cursor','cards','light'].includes(k))&&!!state[k]&&!still()&&(!eco()||k==='liquid'||k==='ripple');
 function paint(){
  const dark=effective(),accent=palette[state.accent]||state.customAccent,button=state.button==='Match theme'?accent:palette[state.button]||state.customButton;
  const ink=brightness(button)>.179?'#000000':'#ffffff';
  const put=(k,v)=>root.style.setProperty(k,v);
  root.classList.toggle('night',dark);
  document.querySelector('meta[name="theme-color"]').content=dark?(state.background==='Black'?'#050506':'#212227'):'#eef2ff';
  Object.assign(root.dataset,{surface:state.background,motion:still()?'Minimal':state.motion,performance:eco()?'Eco':'Full',glow:state.cursor?state.glow:'Off'});
  root.dataset.effects=Object.keys(effects).filter(enabled).join(' ');
  put('--ui-hue',accent);put('--ui-label',readable(accent,dark));put('--ui-fill',button);put('--ui-on',ink);
  put('--ui-shadow',mix(button,ink==='#000000'?'#ffffff':'#000000',.055));
  put('--accent','var(--ui-label)');put('--beam','linear-gradient(115deg,var(--ui-fill),var(--ui-shadow))');
  put('--pale','color-mix(in srgb,var(--ui-hue) '+(dark?20:11)+'%,var(--card))');
  put('--hover','color-mix(in srgb,var(--ui-hue) 11%,transparent)');
  put('--glow',!state.cursor?'0 0 transparent':'0 5px 15px color-mix(in srgb,var(--ui-fill) 22%,transparent)');
  put('--ui-strength',String(state.cursor?{Low:.55,Medium:1,High:1.6}[state.glow]:0));
  if(typeof theme==='function')theme(dark);

 }
 function update(patch,persist=true){
  // Cursor is the master gate. Keep the last nonzero intensity and individual choices.
  if(patch.glow==='Off')patch={...patch,cursor:false,glow:state.glow};
  else if(sections.glow.includes(patch.glow)&&!('cursor' in patch))patch={...patch,cursor:true};
  state=clean({...state,...patch});
  if(persist){
   try{localStorage.setItem(key,JSON.stringify(state));saved=true}catch{saved=false}
  }
  paint();window.dispatchEvent(new Event('appearancechange'))
 }
 try{if(localStorage.getItem('eda-railHidden')==='true')root.classList.add('railHidden')}catch{}
 paint();
 os.addEventListener('change',()=>{if(state.mode==='System')update({},false)});
 reduced.addEventListener('change',()=>update({},false));
 navigator.connection?.addEventListener?.('change',()=>{if(state.performance==='Automatic')update({},false)});
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null)update(load(),false)});
 return {defaults,sections,palette,effects,effective,eco,still,enabled,update,get state(){return state},get saved(){return saved}}
})();
