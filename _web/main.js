'use strict';
const $=s=>document.getElementById(s);
const paths={
 palette:'M12 3a9 9 0 0 0 0 18c1.5 0 2.4-1.5 1.7-2.8l-.6-1.3c-.7-1.5.4-3.2 2-3.2H17c3 0 4.5-1.9 4-4.4C20.3 5.7 16.4 3 12 3ZM7.6 9h.1M6.7 13h.1M11.5 6.8h.1M16.3 8.2h.1',
 settings:'M9.7 3.7 10.4 2h3.2l.7 1.7 1.9.8 1.8-.7 2.2 2.2-.7 1.8.8 1.9 1.7.7v3.2l-1.7.7-.8 1.9.7 1.8-2.2 2.2-1.8-.7-1.9.8-.7 1.7h-3.2l-.7-1.7-1.9-.8-1.8.7L3.8 18l.7-1.8-.8-1.9-1.7-.7v-3.2l1.7-.7.8-1.9L3.8 6 6 3.8l1.8.7 1.9-.8ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z',
 sidebar:'M5 3.5h14Q22 3.5 22 6.5v11q0 3-3 3H5q-3 0-3-3v-11q0-3 3-3ZM9 4v16M5 8h1m-1 4h1',
 wave:'M2 12h5l3-8 4 16 3-8h5',
 gates:'M7 3v18m10-18v18M3 7h18v10H3z',
 trace:'M3 7h7v10h11M5 17h2m7-10h5M3 5v4m18 6v4',
 nodes:'M6 8a2.5 2.5 0 1 1 0-5 2.5 2.5 0 1 1 0 5Zm12 0a2.5 2.5 0 1 1 0-5 2.5 2.5 0 1 1 0 5ZM12 21a2.5 2.5 0 1 1 0-5 2.5 2.5 0 1 1 0 5ZM6 8v4h12V8m-6 4v4',
 ruler:'M3 8V4h18v4M3 16v4h18v-4M3 12h18M8 9l-3 3 3 3m8-6 3 3-3 3',
 bracket:'M7 6 1.5 12 7 18M17 6l5.5 6-5.5 6M14 4l-4 16',
 terminal:'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM6 9l3 3-3 3m6 0h5',
 moon:'M20 14A9 9 0 0 1 10 4a9 9 0 1 0 10 10Z',sun:'M12 7a5 5 0 1 0 0 10 5 5 0 1 0 0-10M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 bug:'M6 10a6 6 0 0 1 12 0v5a6 6 0 0 1-12 0zM9 5 6 2m9 3 3-3M6 10H3L2 8m16 2h3l1-2M6 14H2m16 0h4M6 18H4l-2 3m16-3h2l2 3M12 10v10M6 10h12',
 flow:'M3 3h6v6H3zM15 15h6v6h-6zM9 6h5a4 4 0 0 1 4 4v5M6 9v5a4 4 0 0 0 4 4h5',
 chart:'M3 3v18h18M8 16v-5m5 5V6m5 10V9',
 spark:'M10 3l2.3 6.7L19 12l-6.7 2.3L10 21l-2.3-6.7L1 12l6.7-2.3zM20 2v5m-2.5-2.5h5',
 lab:'M9 3h6M10 3v6L4 19q-.8 2 2 2h12q2.8 0 2-2L14 9V3M7 14h10',
 copy:'M9 8h11v13H9zM5 16H3V3h11v2',
 play:'M6 4v16l14-8z',

 chip:'M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM8 1v3m4-3v3m4-3v3m-8 16v3m4-3v3m4-3v3M1 8h3m-3 4h3m-3 4h3m16-8h3m-3 4h3m-3 4h3M9 9h6v6H9z',
 folder:'M3 19V5a1 1 0 0 1 1-1h5l2.5 3h8.3a1.2 1.2 0 0 1 1.2 1.2V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1ZM3 10h18',
 grid:'M5 3h3q2 0 2 2v3q0 2-2 2H5q-2 0-2-2V5q0-2 2-2Zm11 0h3q2 0 2 2v3q0 2-2 2h-3q-2 0-2-2V5q0-2 2-2ZM5 14h3q2 0 2 2v3q0 2-2 2H5q-2 0-2-2v-3q0-2 2-2Zm11 0h3q2 0 2 2v3q0 2-2 2h-3q-2 0-2-2v-3q0-2 2-2Z',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.6M3 12h.6M3 19h.6',
 search:'M17.7 17.7 22 22M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0Z',
 history:'M2.5 11a9.5 9.5 0 1 1 2 7M2.5 5v6H8m4-4v5l3 2',
 plus:'M12 5v14M5 12h14',x:'M5 5l14 14M5 19 19 5',menu:'M3 5h18M3 12h18M3 19h18',
 star:'m12 2.5 3 6.1 6.8 1-4.9 4.8 1.1 6.9-6-3.3-6.1 3.3 1.2-6.9-4.9-4.8 6.8-1z',
 layers:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
 down:'M4 15v4a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-4M12 3v12m-5-5 5 5 5-5',
 up:'M4 15v4a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-4M12 15V3m-5 5 5-5 5 5',
 chevron:'m6 9 6 6 6-6',collapse:'m6 15 6-6 6 6',
 filter:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
 sort:'M8 5h13M8 11h9M8 17h5M3 4v16m-2.5-3 2.5 3 2.5-3',
 help:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0ZM9 9a3 3 0 0 1 6 0c0 3-3 2-3 5m0 3v.2',
 sheet:'M5 2h9l5 5v15H5zM14 2v6h5M8 12h8M8 16h8m-4-4v7',
 zip:'M5 2h9l5 5v15H5zM14 2v6h5M9 3h1m0 3h1M9 9h1m0 3h1m-2 3h2v3H9z',
 code:'M5 2h9l5 5v15H5zM14 2v6h5M10 12l-2.5 2.5L10 17m4-5 2.5 2.5L14 17',
 data:'M4 6c0-5 16-5 16 0s-16 5-16 0v12c0 5 16 5 16 0V6M4 12c0 5 16 5 16 0',
 shield:'M12 2 3.8 5v6c0 5 4.4 9 8.2 11 3.8-2 8.2-6 8.2-11V5zM8 11.6l3 3 5-5',
 drive:'M2 14 5 5h14l3 9v5H2zM2 14h20m-3 2.5h.2m-3.2 0h.2',
 check:'M4 12l5 5L20 6'
};
const icon=n=>'<svg class="ico icon-'+n+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const make=(tag,cls='',txt='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=txt;return el};
function btn(text,symbol,cls='btn',fn){const b=make('button',cls);if(symbol)b.innerHTML=icon(symbol);if(text)b.append(document.createTextNode(text));if(fn)b.onclick=fn;return b}
function smallBtn(label,symbol,fn){const b=btn('',symbol,'plain',fn);b.title=label;b.setAttribute('aria-label',label);return b}
const groupNames={LVS:'LVS',DRC:'DRC',PEX:'PEX',REL:'ESD & EM/IR',PDK:'PDK',SIM:'SPICE',RTL:'RTL & verification',PD:'Physical design',STA:'Timing & PPA',UTIL:'Utilities',ENV:'Infrastructure',ML:'ML for EDA',DATA:'Test data',DOC:'References',MINE:'My versions',RUN:'Run results'};
const colors={LVS:['#6645db','#f0ecff'],DRC:['#186ab9','#e7f2ff'],PDK:['#a0650c','#fff1d7'],RTL:['#bc497f','#ffe9f4'],PD:['#087e6c','#e0f7f1'],STA:['#a04922','#ffede3'],UTIL:['#4357c5','#e9edff'],ENV:['#32657d','#e6f2f9'],DATA:['#8d468d','#f5e8f6']};
const darkFolders={LVS:'#c1a6ff',DRC:'#80c6ff',PDK:'#ffce79',RTL:'#ff9dca',PD:'#72e4ce',STA:'#ffac8a',UTIL:'#a8b4ff',ENV:'#81daf6',DATA:'#edacf7',PEX:'#69e5cb',REL:'#ffa09a',SIM:'#94e89e',ML:'#ffce79',DOC:'#b1c5ee',MINE:'#ffacc8',RUN:'#7ae8b5'};
const color=a=>colors[a]||['#536281','#edf0f8'];
const format=n=>n<1024?n+' B':n<1048576?+(n/1024).toFixed(1)+' KB':+(n/1048576).toFixed(2)+' MB';
function tag(r,kind='badge'){const c=make('span',kind);c.style.setProperty('--col',color(r.area)[0]);c.style.setProperty('--light',color(r.area)[1]);if(kind==='badge')c.textContent=r.area;else{
  const specialty={GateStripe:'gates',IslandWidths:'ruler',ImplantAudit:'shield',PinCollisions:'nodes',DiffusionEnds:'trace',ContactTargets:'layers',GateLengthDelta:'wave',StackOrder:'flow'};
  const glyph=specialty[r.name]||({DATA:'data',PDK:'layers',STA:'wave',DRC:'ruler',LVS:'chip',RTL:'bracket',PD:'grid',SIM:'wave',UTIL:'terminal'})[r.area]||(r.path.endsWith('.zip')?'zip':'code');
  c.dataset.glyph=glyph;c.innerHTML=icon(glyph)
 }return c}
const pretty=s=>s.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/([A-Z])([A-Z][a-z])/g,'$1 $2').replace(/-/g,' ');
const filename=r=>r.path.split('/').pop();
const cap=100*1024*1024;
const offline=location.protocol==='file:';
const liveEdition=location.hostname==='127.0.0.1'&&location.protocol==='http:'&&
 (/^#eda=[a-f0-9]{48}$/.test(location.hash)||(()=>{try{return !!sessionStorage.getItem('eda-live')}catch{return false}})());
let root=null,rows=seed.rows.slice(),active='all',expanded=false,busy=false,toastTimer;
function recall(key,def){try{return JSON.parse(localStorage.getItem('eda-'+key))??def}catch{return def}}
function savePref(key,v){try{localStorage.setItem('eda-'+key,JSON.stringify(v))}catch{}}
let view=recall('view','list'),stars=new Set(recall('stars',[])),recent=recall('recent',[]);
function toast(text){clearTimeout(toastTimer);$('toast').textContent=text;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,4600)}
function popup(title,...el){if($('side').classList.contains('on'))mobile(false);$('popup').classList.remove('wide');$('toast').hidden=true;$('popTitle').textContent=title;$('popBody').replaceChildren(...el);if(!$('popup').open)$('popup').showModal();$('popup').scrollTop=0}
function closePop(){if(!busy)$('popup').close()}
function lock(value){busy=value;document.querySelector('.close').disabled=value}
document.querySelector('.close').onclick=closePop;
$('popup').oncancel=e=>{if(busy)e.preventDefault()};
$('popup').onclick=e=>{if(e.target===$('popup')){const p=$('popup').getBoundingClientRect();if(e.clientX<p.left||e.clientX>p.right||e.clientY<p.top||e.clientY>p.bottom)closePop()}};
function paragraph(txt){return make('p','',txt)}
function block(title,txt){let s=make('section');s.append(make('div','kicker',title),paragraph(txt));return s}
function warn(txt){popup('Folder access',paragraph(txt),block('Manual option','Save your named file to 00_Inbox, then run Organize.cmd and open START.html inside your extracted archive.'),btn('Storage guide','help','btn',guide))}
function friendly(e){return {NotFoundError:'A file or folder could not be found. Check the drive and selected archive.',NotAllowedError:'The browser did not allow access. Check your folder permission.',NoModificationAllowedError:'Close any open copies of that file and retry.',SecurityError:'Open this site in a separate desktop Chrome or Edge tab to choose a folder.'}[e.name]||e.message||'The operation could not finish.'}
let menuEnd;
function mobile(on){
 const was=$('side').classList.contains('on');
 const narrow=matchMedia('(max-width:990px)').matches;
 if(was!==on&&narrow){
  clearTimeout(menuEnd);
  document.documentElement.classList.add('movingMenu');
  menuEnd=setTimeout(()=>document.documentElement.classList.remove('movingMenu'),350)
 }
 $('side').inert=narrow?!on:document.documentElement.classList.contains('railHidden');
 $('side').classList.toggle('on',on);document.querySelector('.shade').hidden=!on;
 document.documentElement.classList.toggle('menuOn',on);
 for(const k of ['mobileOpen','quickMenu'])$(k).setAttribute('aria-expanded',on);
 document.querySelector('main').inert=on;
 document.querySelector('.pocket').inert=on;
 if(on)$('mobileClose').focus({preventScroll:true});else if(was)(matchMedia('(max-width:530px)').matches?$('quickMenu'):$('mobileOpen')).focus({preventScroll:true})
}
$('mobileOpen').onclick=()=>mobile(true);$('mobileClose').onclick=document.querySelector('.shade').onclick=()=>mobile(false);
document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.target.closest?.('input,textarea,select,[contenteditable]')&&!$('popup').open&&document.activeElement!==$('search')&&!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();$('search').focus()}if(e.key==='Escape')mobile(false)});
function navigate(id){hide10();$('extractView').hidden=true;$('extractNav').classList.remove('selected');$('rulesView').hidden=true;$('rulesNav').classList.remove('selected');$('pvView').hidden=true;$('pvNav').classList.remove('selected');$('ppaView').hidden=true;$('ppaNav').classList.remove('selected');$('pdkView').hidden=true;$('pdkNav').classList.remove('selected');$('catalogView').hidden=false;$('runView').hidden=true;$('runNav').classList.remove('selected');active=id;$('lang').value='';$('tool').value='';$('search').value='';mobile(false);render();window.scrollTo(0,0)}
document.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>navigate(b.dataset.nav));
function nav(){
 $('total').textContent=rows.length;$('newCount').textContent=rows.filter(r=>r.fresh).length;$('starCount').textContent=rows.filter(r=>stars.has(r.key)).length;
 document.querySelectorAll('[data-nav]').forEach(b=>b.classList.toggle('selected',$('catalogView').hidden===false&&b.dataset.nav===active));
 // Preserve the selected folder, keyboard focus and scroll position while filtering.
 const areas=$('areas');let visible=0;
 for(const [a,label] of Object.entries(groupNames)){
  const n=rows.filter(r=>r.area===a).length;
  let b=areas.querySelector('[data-folder="'+a+'"]');
  if(!b){
   b=btn(label,'folder','',()=>navigate(a));b.dataset.folder=a;
   b.style.setProperty('--folder',color(a)[0]);b.style.setProperty('--folderInk',darkFolders[a]||'#c6caff');
   b.append(make('span'));areas.append(b)
  }
  b.hidden=!expanded&&!n&&active!==a;
  if(!b.hidden)visible++;
  b.classList.toggle('selected',!$('catalogView').hidden&&active===a);
  if(b.lastElementChild.textContent!==String(n))b.lastElementChild.textContent=n
 }
 const more=$('toggleAreas');more.hidden=!expanded&&visible===16;
 more.innerHTML=icon(expanded?'collapse':'chevron')+(expanded?'Show populated only':'Show all collections');
}
$('toggleAreas').onclick=()=>{expanded=!expanded;nav()};
function refresh(){
 rows=rows.map(getKnown);
 renderUpgrade();
 const languages=[...new Set(rows.flatMap(r=>r.languages||[r.language||'Other']))].sort();
 $('lang').replaceChildren(new Option('All languages',''));
 languages.forEach(l=>$('lang').add(new Option(l,l)));
 const tools=[...new Set(rows.map(r=>r.tool))].sort();
 $('tool').replaceChildren(new Option('All tools',''));
 tools.forEach(t=>$('tool').add(new Option(t,t)));
 $('mode').textContent=root?'Connected folder':liveEdition?'Ubuntu session':offline?'Offline workspace':'Personal workspace';
 $('stats').replaceChildren(...[rows.length+' packages',new Set(rows.map(r=>r.area)).size+' collections',rows.filter(r=>r.lab).length+' labs'].map(s=>make('span','',s)));
 $('connect').setAttribute('aria-label',root?'Folder settings':'Connect folder');
 $('connect').innerHTML=icon(root?'drive':'folder')+'<span>'+(root?'Folder settings':'Connect folder')+'</span>';
 $('archive').innerHTML=root?icon('shield')+'Verify packages':(offline||liveEdition)?icon('flow')+'Build workflow':icon('down')+'Download library';
 $('archive').onclick=root?verifyAll:(offline||liveEdition)?workflow:()=>downloadUrl('Rahul_EDA_Library_v17.1000.zip','Rahul_EDA_Library_v17.1000.zip');
 navigate('all')
}
function downloadUrl(url,name){const a=make('a');a.download=name;a.href=url;document.body.append(a);a.click();a.remove()}
function downloadBlob(blob,name){let u=URL.createObjectURL(blob);downloadUrl(u,name);setTimeout(()=>URL.revokeObjectURL(u),30000)}
function toggleStar(r){if(stars.has(r.key))stars.delete(r.key);else stars.add(r.key);savePref('stars',[...stars]);render()}
function row(r){
 const grid=view==='grid',el=make('article',grid?'tile':'line');
 const actions=make('div','rowButtons');
 const marked=stars.has(r.key);
 const fav=smallBtn((marked?'Unstar ':'Star ')+pretty(r.name),'star',()=>toggleStar(r));
 fav.classList.toggle('active',marked);fav.setAttribute('aria-pressed',marked);
 const dl=smallBtn('Download '+filename(r),'down',()=>savePackage(r,dl));
 actions.append(fav,dl);
 if(r.lab){
  const tryBtn=btn('Lab','play','labBadge',()=>openLab(r.lab));
  tryBtn.title='Open interactive lab';tryBtn.setAttribute('aria-label','Open lab · '+titleOf(r));actions.prepend(tryBtn)
 }
 const open=btn(titleOf(r),null,'open',()=>showPackage(r));
 open.title=filename(r);
 el.onclick=e=>{if(!e.target.closest('button'))showPackage(r)};
 const file=tag(r,'fileIcon');
 const size=make('span','size',format(r.bytes)),v=make('span','fileType',filename(r).split('.').pop().toUpperCase());
 if(grid){
  const head=make('div','tileTop');head.append(file,actions);const foot=make('div','tileBottom');foot.append(tag(r),make('span','',r.tool),v,size);
  el.append(head,open,paragraph(r.description),foot)
 }else{
  const name=make('div','rowName'),t=make('div','rowText');
  const nameLine=make('div','nameLine');nameLine.append(open);
  const mini=make('small','',(r.tool!==r.language&&r.tool!=='Multi'?r.tool+' · ':'')+r.description);mini.title=r.description;
  const narrow=make('small','narrowMeta',[r.area,r.tool,format(r.bytes)].join('  ·  '));
  t.append(nameLine,mini,narrow);
  name.append(file,t);
  const lang=make('span','language',r.language||r.tool);lang.dataset.type=r.language||'';if(r.v12){lang.textContent='3 languages';lang.title=r.languages.join(' · ')}
  el.append(name,tag(r),lang,v,size,actions)

 }
 return el;
}
let shown=[];
function render(){
 nav();const target=$('results'),query=$('search').value.trim().toLowerCase().split(/\s+/),tool=$('tool').value;
 const title={all:'All packages',new:'Runnable packages',stars:'Starred',recent:'Recently viewed'}[active]||groupNames[active];
 $('heading').textContent=title;
 shown=rows.filter(r=>(active==='all'||active==='new'&&r.fresh||active===r.area||active==='stars'&&stars.has(r.key)||active==='recent'&&recent.includes(r.key))&&(!$('lang').value||(r.languages||[r.language||'Other']).includes($('lang').value))&&(!tool||r.tool===tool)&&query.every(q=>[r.path,r.description,r.source,r.language,...(r.languages||[]),titleOf(r),pretty(r.name),groupNames[r.area],...(r.members||[])].join(' ').toLowerCase().includes(q)));
 const sort=$('order').value;
 if(sort==='size')shown.sort((a,b)=>b.bytes-a.bytes);
 else if(sort==='name')shown.sort((a,b)=>titleOf(a).localeCompare(titleOf(b)));
 else if(sort==='new')shown.sort((a,b)=>b.added.localeCompare(a.added));
 else if(active==='recent')shown.sort((a,b)=>recent.indexOf(a.key)-recent.indexOf(b.key));
 if(sort==='area'&&active!=='recent')shown.sort((a,b)=>Number(!!b.lab)-Number(!!a.lab)||Number(!!b.project)-Number(!!a.project)||Number(!!b.v12)-Number(!!a.v12)||Number(!!b.v11)-Number(!!a.v11)||Number(!!b.v10)-Number(!!a.v10)||Number(!!b.v9)-Number(!!a.v9)||Number(!!b.v8)-Number(!!a.v8)||Number(!!b.v7)-Number(!!a.v7)||Number(!!b.v6)-Number(!!a.v6)||Number(!!b.v5)-Number(!!a.v5)||Number(!!b.v3)-Number(!!a.v3)||Number(!!b.fresh)-Number(!!a.fresh));
 target.replaceChildren();target.className=view==='grid'?'gridView':'';
 for(const v of ['grid','list'])$(v).setAttribute('aria-pressed',view===v);
 if(!shown.length){
  const blank=make('div','empty');
  let msg=active==='stars'?'Use the star beside any package to save it here.':active==='recent'?'Open a package to see it here.':seed.groups[active]?seed.groups[active][2]+'.':'Clear your search or select another tool.';
  if(tool||query[0]||$('lang').value)msg='Clear your search or select another tool.';
  blank.append(make('h3','','No packages here yet'),paragraph(msg),btn('Show all packages','grid','btn',()=>navigate('all')));target.append(blank)
 }else{
  if(view==='list'){
   const head=make('div','line head');
   ['Package name','Collection','Language','Format','Size','Actions'].forEach(s=>head.append(make('span','',s)));
   target.append(head)
  }
  for(const r of shown)target.append(row(r))
 }
 $('matchCount').textContent=shown.length;
 $('clearFilters').hidden=!($('search').value.trim()||tool||$('lang').value);
 $('summary').textContent='Showing '+shown.length+' of '+rows.length+' packages';
 $('export').disabled=!shown.length;
 $('catalogView').dispatchEvent(new Event('catalogrender'))
}
$('search').oninput=$('lang').onchange=$('tool').onchange=$('order').onchange=render;
for(const style of ['list','grid'])$(style).onclick=()=>{view=style;savePref('view',view);render()};
let responsive=matchMedia('(max-width: 750px)');responsive.addEventListener?.('change',render);matchMedia('(max-width: 530px)').addEventListener?.('change',render);
$('export').onclick=()=>{
 const keys=['area','tool','name','version','path','bytes','sha256','added','description','source'];
 const quote=v=>{let s=String(v);if(/^[\s=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
 const text=[keys.join(','),...shown.map(r=>keys.map(k=>quote(r[k])).join(','))].join('\r\n');
 downloadBlob(new Blob(['\uFEFF'+text],{type:'text/csv;charset=utf-8'}),'EDA_Catalog.csv')
};
function guard(ok,reason){if(!ok)throw Error(reason)}
// Read the central directory of ordinary small ZIP files. File paths are displayed as text only.
function zipIndex(buffer){
 const v=new DataView(buffer),u=i=>v.getUint16(i,true),d=i=>v.getUint32(i,true);
 let end=v.byteLength-22;
 while(end>=Math.max(0,v.byteLength-65557)&&d(end)!==0x06054b50)end--;
 guard(end>=0&&d(end)===0x06054b50&&u(end+10)<10000,'No preview for this ZIP format.');
 const count=u(end+10),result=[];let off=d(end+16);
 for(let i=0;i<count;i++){
  guard(d(off)===0x02014b50,'Cannot read the archive directory.');
  const len=u(off+28),file=new TextDecoder().decode(new Uint8Array(buffer,off+46,len));
  if(!file.endsWith('/'))result.push({file,method:u(off+10),size:d(off+24),packed:d(off+20),pos:d(off+42)});
  off+=46+len+u(off+30)+u(off+32);
 }
 return result
}
async function initialFile(r){
 guard(r.embedded,'Select the folder holding this package.');
 return new Blob([Uint8Array.from(atob(r.embedded),s=>s.charCodeAt(0))])
}
async function hash(data){
 guard(data.size<=cap,'Above 100 MiB. Use Verify.cmd for large files.');
 const sum=await crypto.subtle.digest('SHA-256',await data.arrayBuffer());
 return Array.from(new Uint8Array(sum),b=>b.toString(16).padStart(2,'0')).join('')
}
async function dirAt(base,parts,create=false){for(const p of parts)base=await base.getDirectoryHandle(p,{create});return base}
async function localRead(base,path){const bits=path.split('/'),last=bits.pop(),parent=await dirAt(base,bits);return (await parent.getFileHandle(last)).getFile()}
async function checked(r,base=root){
 const blob=base?await localRead(base,r.path):await initialFile(r);
 guard(blob.size===r.bytes&&await hash(blob)===r.sha256,'Checksum mismatch. Check your backup before using this file.');
 return blob
}
async function savePackage(r,control,base=root){

 control.disabled=true;
 try{const file=await checked(r,base);downloadBlob(file,filename(r));if(!$('popup').open)toast('Checksum verified. Download requested.')}
 catch(e){popup('Could not download',paragraph(friendly(e)),paragraph('Use the full ZIP or check your connected drive.'))}
 finally{control.disabled=false}
}
const pattern=/^([A-Za-z]+)__([a-zA-Z0-9][a-zA-Z0-9-]{0,25})__([a-zA-Z0-9][a-zA-Z0-9-]{0,48})__v([0-9]{3,5})\.([a-zA-Z0-9]{1,12})$/;
const reserved=/^(CON|NUL|PRN|AUX|COM[0-9]|LPT[0-9])$/i;
function describe(s){
 const m=pattern.exec(s);guard(m,'Use letters, digits and hyphens. Choose a version from 1 to 99999.');
 const [,area,tool,name,v,ext]=m;
 guard(Object.hasOwn(seed.groups,area)&&seed.exts.includes(ext)&&Number(v)>0&&!reserved.test(tool)&&!reserved.test(name),'Check the tool, filename, type and version. Bundle unsupported formats in a ZIP.');
 const version='v'+String(+v).padStart(3,'0'),key=[area,tool,name,version].join('__');
 return {key,area,tool,name,version,path:[seed.groups[area][0],tool,name,key+'.'+ext].join('/')};
}
function validateReceipt(data,file){
 const rec=describe(filename(data));
 guard(Object.keys(rec).every(k=>rec[k]===data[k])&&file===rec.key.toLowerCase()+'.json'&&/^[a-f0-9]{64}$/.test(data.sha256)&&Number.isSafeInteger(data.bytes)&&data.bytes>0,'Invalid receipt. Inspect '+file+' before adding packages.');
 const starter=seed.rows.find(r=>r.key===rec.key&&r.sha256===data.sha256);
 return {...rec,source:String(data.source||'Folder').slice(0,160),added:String(data.added||'').slice(0,12),bytes:data.bytes,sha256:data.sha256,description:String(data.description||pretty(rec.name)).slice(0,1000),members:starter?.members||[]}
}
async function readFolder(handle){
 let receipts;
 try{receipts=await dirAt(handle,['_system','receipts']);await dirAt(handle,['00_Inbox'])}
 catch(e){if(e.name==='NotFoundError')throw Error('Choose the extracted Rahul_Automation folder containing 00_Inbox and _system. Selecting the entire HDD or just the ZIP will not work.');throw e}
 const list=[];
 for await(const [name,h] of receipts.entries()){
  if(h.kind!=='file'||!name.endsWith('.json'))continue;
  const obj=await h.getFile();guard(obj.size<65536,'Unexpected receipt size. Check '+name);
  list.push(validateReceipt(JSON.parse(await obj.text()),name))
 }
 guard(list.length,'This archive has no package receipts.');
 return list.sort((a,b)=>a.path.split('/')[0].localeCompare(b.path.split('/')[0])||a.tool.localeCompare(b.tool)||titleOf(a).localeCompare(titleOf(b))||Number(b.version.slice(1))-Number(a.version.slice(1)))
}
async function connect(after){
 if(!window.showDirectoryPicker){warn('Folder access is unavailable here. Open the website directly in desktop Chrome or Edge, or use the original offline organiser.');return}
 try{
  const candidate=await window.showDirectoryPicker({mode:'read',id:'rahul-eda-archive'});
  const next=await readFolder(candidate);
  root=candidate;rows=next;refresh();closePop();toast('Connected to '+root.name+' · '+rows.length+' packages');
  if(typeof after==='function')after()
 }catch(e){if(e.name!=='AbortError')warn(friendly(e))}
}
function disconnect(){
 root=null;rows=seed.rows.slice();closePop();refresh();toast('Folder disconnected. Local files are unchanged.')
}
function settings(){
 if(!root){connect();return}
 const acts=make('div','actions');acts.append(btn('Refresh catalog','history','btn primary',async()=>{try{const current=await readFolder(root);rows=current;closePop();refresh();toast('Folder refreshed.')}catch(e){warn(friendly(e))}}),btn('Change folder','folder','btn',()=>connect()),btn('Disconnect','x','btn',disconnect));
 popup('Folder settings',block('Current folder',root.name+' · '+rows.length+' package records.'),paragraph('Package files stay on this device. Refresh the catalog after using the Windows organiser. Disconnecting switches the view back to the 261 built-in packages.'),acts)
}
$('connect').onclick=settings;
async function verifyAll(){
 if(!root)return;
 const base=root,list=rows.slice(),prog=make('progress'),report=make('div','report'),msg=paragraph('Checking each package against its recorded SHA-256 digest…');
 prog.max=list.length;prog.value=0;
 const body=make('div');body.append(msg);
 popup('Verify packages',body,prog,report);
 let ok=0;
 for(const r of list){
  if(!body.isConnected||!$('popup').open)return;
  try{await checked(r,base);ok++;report.append(make('p','success','Matched · '+r.tool+' / '+pretty(r.name)+' '+r.version))}
  catch(e){report.prepend(make('p','error',filename(r)+' · '+friendly(e)))}
  prog.value++
 }
 msg.textContent=ok+' of '+list.length+' packages verified. '+(ok===list.length?'Every recorded hash matches.':(list.length-ok)+' need attention. No files were changed.');
}
async function existing(dir,file){try{return await dir.getFileHandle(file)}catch(e){if(e.name==='NotFoundError')return null;throw e}}
async function createNew(dir,name,blob){
 guard(!await existing(dir,name),'A file with this name already exists. It was left unchanged.');
 const handle=await dir.getFileHandle(name,{create:true});
 guard((await handle.getFile()).size===0,'A file was added during import. Check the folder.');
 const writer=await handle.createWritable({keepExistingData:true,mode:'exclusive'});
 try{await writer.write(blob);await writer.close()}catch(e){try{await writer.abort()}catch{}throw e}
 return await handle.getFile()
}
function checkConflict(r,list){
 const old=list.find(t=>t.key.toLowerCase()===r.key.toLowerCase());
 guard(!old,'This version already exists. Choose the next version for a changed file.');
 const tool=list.find(t=>t.area===r.area&&t.tool.toLowerCase()===r.tool.toLowerCase());
 if(tool)guard(r.tool===tool.tool,'Use the existing tool spelling '+tool.tool+'.');
 const match=list.find(t=>t.area===r.area&&t.tool===r.tool&&t.name.toLowerCase()===r.name.toLowerCase());
 if(match)guard(match.name===r.name,'Use the existing package spelling '+match.name+'.')
}
async function storeOne(base,r,file,description,release=false){
 guard(file.size>0&&file.size<=cap,'Select a non-empty file of at most 100 MiB. Larger files can use Organize.cmd.');
 const list=await readFolder(base);checkConflict(r,list);
 const receipts=await dirAt(base,['_system','receipts']),receipt=r.key.toLowerCase()+'.json';
 guard(!await existing(receipts,receipt),'This version already has a receipt. Choose another version.');
 const dest=await dirAt(base,r.path.split('/').slice(0,-1),true);
 const sum=await hash(file);
 let h=await existing(dest,filename(r));
 if(h){
  const pending=await h.getFile();
  guard(pending.size===file.size&&await hash(pending)===sum,'Another file occupies that path. It was left unchanged. Check your folder before retrying.')
 }else{
  const written=await createNew(dest,filename(r),file);
  guard(written.size===file.size&&await hash(written)===sum,'Copy verification failed. Keep the original and inspect the destination.')
 }
 const record={...describe(filename(r)),added:release?r.added:new Date().toISOString().slice(0,10),sha256:sum,bytes:file.size,description:(/^[=+@-]/.test(description)?"'":'')+(description||pretty(r.name)),source:release?r.source:'Website import'};
 const json=JSON.stringify(record,null,2)+'\n';
 const saved=await createNew(receipts,receipt,new Blob([json],{type:'application/json'}));
 guard(await saved.text()===json,'Check the receipt and preserve the original.');
 return await readFolder(base)
}
function addPackage(){
 let file=null;
 const drop=btn('Choose a file or drop it here','up','drop'),picker=make('input');
 drop.append(make('small','','One ZIP or script · up to 100 MB'));picker.type='file';picker.hidden=true;drop.onclick=()=>picker.click();
 const fields=make('div','fields');
 function field(label,el){const holder=make('label','',label);holder.append(el);fields.append(holder);return el}
 const area=field('Collection',make('select')),tool=field('Tool',make('input')),pkg=field('Package name',make('input')),ver=field('Version',make('input'));
 for(const [key,title] of Object.entries(groupNames))area.add(new Option(key===title?title:key+' · '+title,key));
 area.value=Object.hasOwn(groupNames,active)?active:'LVS';
 tool.placeholder='Calibre';tool.maxLength=26;pkg.placeholder='ReportParser';pkg.maxLength=49;ver.type='number';ver.min=1;ver.max=99999;ver.value=1;
 const note=make('input');note.placeholder='Optional note';note.maxLength=250;field('Description',note).style.gridColumn='1 / -1';
 const hint=make('div','hint',root?'The file will be copied into '+root.name+' on this device. The original stays where it is.':'Connect an extracted archive for direct filing, or save a named copy to 00_Inbox and run Organize.cmd.');
 const path=make('div'),out=make('pre'),feedback=make('div','notice'),actions=make('div','actions');
 path.append(make('div','kicker','Destination preview'),out);path.hidden=true;
 const submit=btn(root?'Save to folder':'Save named copy',root?'folder':'down','btn primary',commit),connectButton=btn('Connect folder','folder','btn',()=>connect(()=>addPackage()));
 actions.append(submit);if(!root)actions.append(connectButton);
 let info=null;submit.disabled=true;
 function preview(){
  info=null;submit.disabled=true;feedback.textContent='';path.hidden=true;
  if(!file)return;
  try{
   const dot=file.name.lastIndexOf('.'),ext=dot>=1?file.name.slice(dot+1).toLowerCase():'';
   guard(file.size&&file.size<=cap,'Use the Windows organiser for files over 100 MiB. Empty files cannot be stored.');
   guard(seed.exts.includes(ext),'Bundle this format inside a ZIP.');
   guard(ver.value&&Number.isInteger(+ver.value)&&+ver.value>0&&+ver.value<=99999,'Use a whole version number from 1 to 99999.');
   const obj=describe([area.value,tool.value.trim(),pkg.value.trim(),'v'+ver.value.padStart(3,'0')].join('__')+'.'+ext);
   out.textContent=obj.path;path.hidden=false;checkConflict(obj,rows);
   info=obj;submit.disabled=false
  }catch(e){feedback.className='notice error';feedback.textContent=friendly(e)}
 }
 function choose(f){
  if(!f||busy)return;file=f;
  drop.innerHTML=icon('sheet');drop.append(document.createTextNode(f.name),make('small','',format(f.size)+' · Click to change'));
  let known;
  try{known=describe(f.name.replace(/ \(\d+\)(?=\.[^.]+$)/,''))}catch{}
  if(known){area.value=known.area;tool.value=known.tool;pkg.value=known.name;ver.value=+known.version.slice(1)}
  else{if(!tool.value)tool.value=f.name.toLowerCase().endsWith('.py')?'Python':'Multi';pkg.value=f.name.replace(/\.[^.]+$/,'').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,49)}
  preview()
 }
 picker.onchange=()=>choose(picker.files[0]);fields.oninput=preview;
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};drop.ondragleave=()=>drop.classList.remove('over');
 drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');if(e.dataTransfer.files.length!==1){feedback.className='notice error';feedback.textContent='Select one package at a time.';return}choose(e.dataTransfer.files[0])};
 async function commit(){
  if(!file||!info||busy)return;
  const planned=info,source=file;
  if(!root){
   downloadBlob(source,filename(planned));feedback.className='notice';feedback.textContent='Put the named download in 00_Inbox and use Organize.cmd to file it.';return
  }
  lock(true);submit.disabled=true;drop.disabled=true;fields.inert=true;
  feedback.className='notice';feedback.textContent='Waiting for folder permission…';
  try{
   guard(await root.requestPermission({mode:'readwrite'})==='granted','Allow changes to your selected archive to add the package.');
   feedback.textContent='Copying the file and checking its SHA-256 digest…';
   const action=()=>storeOne(root,planned,source,note.value.trim());
   rows=navigator.locks?await navigator.locks.request('rahul-eda-import',action):await action();
   refresh();navigate(planned.area);lock(false);closePop();toast('Saved and verified '+filename(planned));
  }catch(e){feedback.className='notice error';feedback.textContent=friendly(e)+' Keep your original until the copy is verified.'}
  finally{lock(false);drop.disabled=false;fields.inert=false;submit.disabled=false}
 }
 popup('Add package',hint,picker,drop,fields,path,feedback,actions);
 if(!root)connectButton.onclick=async()=>{await connect(()=>{popup('Add package',hint,picker,drop,fields,path,feedback,actions);hint.textContent='Save directly into '+root.name+' on this device.';connectButton.remove();submit.innerHTML=icon('folder')+'Save to folder';preview()})}
}
$('add').onclick=addPackage;
function guide(){
 mobile(false);
 const acts=make('div','actions');
 if(!offline&&!liveEdition)acts.append(btn('Download starter library','down','btn primary',()=>downloadUrl('Rahul_EDA_Library_v17.1000.zip','Rahul_EDA_Library_v17.1000.zip')));
 acts.append(btn('Connect folder','folder','btn',()=>connect()));
 popup('Storage guide',block('2 TB hard drive','Extract the ZIP to a fresh folder, or keep your existing archive. Choose Connect folder and select Rahul_Automation, the folder containing 00_Inbox and _system.'),
 block('New packages','Use Add package for one script or ZIP. The update option copies missing releases after you review the list. Review the destination, allow the selected folder to be updated, and keep the original until verified. Nothing from the connected folder is uploaded.'),
 block('Offline access','Open index.html on its own or from the extracted ZIP. Reconnect the folder after reloading to see new receipts. The original START.html and CSV refresh when you run Organize.cmd. Without folder access, save named copies to 00_Inbox for the Windows organiser.'),
 block('128 GB USB drive','Keep Ubuntu-USB, your PDKs and tools where they are. Copy only an active project to your Linux workspace. Keep the WSL backup on a separate drive. Use Start_WSL.cmd to run bundled checks locally. Disconnect the session with Ctrl+C before removing the drive.'),
 block('Privacy','Use My progress to move notes and stars between the standalone page and local WSL. Run history is separate. Keep company data and licensed decks in authorised storage.'),acts)
}
$('guide').onclick=guide;
