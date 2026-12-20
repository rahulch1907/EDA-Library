'use strict';
const studio5={platform:0,stage:'candidate',tab:'Qualification',focus:null,local:false,sources:{baseline:[],candidate:[]},edits:new Map(),filter:'All'};
const tabNames5=['Qualification','Files & diff','Layer map','Cells','Regression'];
const link5={tech:'RoutePitchBudget',map:'LayerContract',lef:'SiteMultiple',lib:'PinDirection',spice:'SpiceInterface',stream:'GdsCellSet',labels:'PinAccess',change:'ReleaseGate',files:'ReleaseGate'};
const button5=(label,go,ico,primary=false)=>action(label,go,ico,primary);
const badge5=value=>status4(({Fail:'error',Review:'different',Incomplete:'pending',Pass:'match',Changed:'computed',Added:'computed',Removed:'error',Same:'pending'})[value]||'pending',value);
function bytes5(b64){return Uint8Array.from(atob(b64),x=>x.charCodeAt(0))}
function fileSize5(f){return f.b64?Math.floor(f.b64.replace(/=/g,'').length*.75):new TextEncoder().encode(f.text).length}
function pdkPane5(title,...actions){
 const frame=make('section','rPanel pdPane'),h=make('div','rPanelTop');
 h.append(make('h2','',title));if(actions.length)h.append(bar(...actions));frame.append(h);return frame
}
function table5(head,rows){
 const wrap=make('div','pdTableBox'),t=make('table','pdTable'),tr=make('tr'),top=make('thead'),body=make('tbody');
 for(const h of head)tr.append(make('th','',h));top.append(tr);
 for(const cells of rows){
  const line=make('tr');
  for(const v of cells){const c=make('td');if(v instanceof Node)c.append(v);else c.textContent=String(v??'—');line.append(c)}
  body.append(line)
 }
 t.append(top,body);wrap.append(t);return wrap
}
function release5(){
 const cfg=studio5,kit=seed.platforms[cfg.platform],mode=cfg.local?'local':cfg.stage;
 const sets=cfg.local?cfg.sources:kit.sets,trial=cfg.local?'candidate':cfg.stage;
 const key=(cfg.local?'local':kit.id)+'|'+trial+'|';
 const next=sets[trial].map(f=>studio5.edits.has(key+f.path)?{...f,[f.b64?'b64':'text']:studio5.edits.get(key+f.path)}:f);
 const baseFiles=sets.baseline;
 const ref=baseFiles.length?pdkScan(baseFiles,null,true):null,scan=pdkScan(next,ref);
 const paths=[...new Set([...baseFiles,...next].map(f=>f.path))].sort();
 const pairs=paths.map(path=>{
  const before=baseFiles.find(f=>f.path===path),after=next.find(f=>f.path===path);
  const state=!before?'Added':!after?'Removed':(before.b64??before.text)===(after.b64??after.text)?'Same':'Changed';
  return {path,before,after,state}
 });
 return {kit,mode,ref,scan,pairs,key,label:cfg.local?'Local files':kit.name}
}
function export5(r){
 const info={format:'EDA-PDK/5',name:r.label,training:!studio5.local,release:r.mode,at:new Date().toISOString(),baseline:r.ref?pdkReport(r.ref):null,candidate:pdkReport(r.scan),files:r.pairs.map(x=>({path:x.path,state:x.state,edited:studio5.edits.has(r.key+x.path)}))};
 fileSave((studio5.local?'local':r.kit.id)+'-'+r.mode+'-review.json',JSON.stringify(info,null,2))
}
function jump5(tab,focus=null){studio5.tab=tab;studio5.focus=focus;studio5.filter='All';drawPDK5()}
function resetLocal5(){
 studio5.sources={baseline:[],candidate:[]};
 for(const k of [...studio5.edits.keys()])if(k.startsWith('local|'))studio5.edits.delete(k)
}
function openPDK5(){
 hide10();$('extractView').hidden=true;$('extractNav').classList.remove('selected');$('rulesView').hidden=true;$('rulesNav').classList.remove('selected');$('pvView').hidden=true;$('pvNav').classList.remove('selected');
 $('ppaView').hidden=true;$('ppaNav').classList.remove('selected');
 if(busy)return;
 mobile(false);closePop();
 $('catalogView').hidden=$('runView').hidden=true;$('pdkView').hidden=false;
 document.querySelectorAll('[data-nav],#areas button,#runNav').forEach(b=>b.classList.remove('selected'));$('pdkNav').classList.add('selected');
 drawPDK5();window.scrollTo(0,0)
}
function pickKit5(i){
 studio5.local=i<0;if(i>=0)studio5.platform=i;
 studio5.stage='candidate';jump5('Qualification')
}
function drawPDK5(){
 const page=$('pdkView'),r=release5(),cfg=studio5;
 const top=make('div','rHeading'),title=bar(make('h1','','PDK studio'),status4('computed',cfg.local?'Local files':'Training'));
 const back=btn('Library','grid','textBtn',()=>navigate('all')),crumb=make('div','rTitle');crumb.append(back,make('span','','/'),make('span','','PDK development'));
 const actions=bar(button5('Load files',localDialog5,'folder'),button5('Export report',()=>export5(r),'down',true));actions.lastChild.disabled=!r.scan.files.length;
 if(!cfg.local)actions.prepend(btn('Repair guide','help','textBtn',()=>guide5(r)));
 top.append(title,actions);
 const chooser=make('div','pdPlatforms');
 for(const [i,kit] of [...seed.platforms,{name:'My files'}].entries()){
  const last=i===seed.platforms.length,b=btn(kit.name,last?'folder':null,'pdPlatform',()=>last&&!cfg.sources.candidate.length&&!cfg.sources.baseline.length?localDialog5():pickKit5(last?-1:i));
  b.setAttribute('aria-pressed',last?cfg.local:!cfg.local&&cfg.platform===i);chooser.append(b)
 }
 page.replaceChildren(crumb,top,chooser);
 const banner=make('section','pdBanner');
 const left=make('div','pdIntro');
 left.append(make('div','pdKicker',cfg.local?'Selected files · This tab only':r.kit.name+'   /   Synthetic release'),make('h2','',cfg.local?'Local release review':r.kit.topic),paragraph(cfg.local?'Use one matching cell family. Check the scope before drawing conclusions.':r.kit.tip));
 const knobs=make('div','pdKnobs');
 if(cfg.local){
  knobs.append(button5('Change selection',localDialog5,'folder'),button5('Forget files',()=>{if(confirm('Clear selected files and local drafts from this tab? Original files stay unchanged.')){resetLocal5();pickKit5(cfg.platform)}},'x'))
 }else{
  const toggle=make('div','pdSwitch');
  for(const [val,name] of [['candidate','Faulty'],['fixed','Corrected']]){
   const b=btn(name,null,'',()=>{cfg.stage=val;cfg.filter='All';drawPDK5()});b.setAttribute('aria-pressed',cfg.stage===val);toggle.append(b)
  }
  knobs.append(toggle,button5('Practice ZIP',()=>downloadBlob(new Blob([bytes5(r.kit.archive)],{type:'application/zip'}),r.kit.id+'-practice.zip'),'down'))
 }
 banner.append(left,knobs);page.append(banner);
 const tabs=make('div','tabbar pdTabs');
 for(const t of tabNames5){const b=btn(t,null,'tabBtn',()=>jump5(t));b.setAttribute('aria-pressed',cfg.tab===t);tabs.append(b)}
 page.append(tabs);
 if(cfg.tab==='Qualification')dashboard5(page,r);
 else if(cfg.tab==='Files & diff')explorer5(page,r);
 else if(cfg.tab==='Layer map')layers5(page,r);
 else if(cfg.tab==='Cells')cells5(page,r);
 else suites5(page,r);
 const foot=make('div','pdFooter');
 foot.append(make('small','',cfg.local?'Files stay in this tab. Reviews cover selected interfaces only.':'Synthetic interfaces and fictitious dimensions. No installed process files or signoff results.'),btn('Scope & limits','help','textBtn',scope5));page.append(foot)
}
function scope5(){
 wide('Qualification scope',block('Use a small matched subset','Choose one standard-cell family per release. Select its multiline technology and macro LEF, per-corner .lib files, .SUBCKT definitions, uncompressed GDSII and the explicit layer map. Match folder and corner names across both versions.'),block('Supported syntax','The checker reads common LEF LAYER, SITE, MACRO, PIN and unmasked RECT blocks, scalar pitch and spacing, Liberty cell, pin, pg_pin and related_pin groups, and positional SPICE terminals. Names are case-sensitive. It does not resolve includes, buses, model expressions, complex spacing tables or conditional arc behavior.'),block('GDS and labels','Compares direct cell structures, label text and origins using GDS units and the layer map. It assumes a common, untransformed origin. It does not flatten references, extract devices, check device connectivity or run physical signoff.'),block('What Pass means','A pass covers only the selected checks on parsed data. Extra views and absent sections can require review. Use approved technology documents, tools and regressions for an actual release.'),block('Layer map format','Supply a CSV with the exact header below, one drawing, text or pin purpose per row and decimal stream numbers. The fourth field is texttype for text or pin rows.'),textBox('layers.csv',seed.platforms[0].sets.baseline.find(f=>pdkKind(f.path)==='Map').text),button5('Save template',()=>fileSave('layers.csv',seed.platforms[0].sets.baseline.find(f=>pdkKind(f.path)==='Map').text),'down'))
}
function dashboard5(page,r){
 const s=r.scan,passes=s.tests.filter(t=>t.status==='Pass').length,summary=make('div','pdSummary');
 const ring=make('div','pdRing'),center=make('span','',passes+'/'+s.tests.length);ring.style.setProperty('--percent',(passes/s.tests.length*100)+'%');ring.append(center);
 const metric=make('div','pdScore');metric.append(ring,stack4('Checks passed',r.ref?'vs baseline':'Baseline missing'));
 summary.append(metric);
 for(const [number,label] of [[s.files.length,'Files inspected'],[s.macros.size,'LEF cells'],[s.total,'Findings']])summary.append(stack4(number,label));
 summary.append(badge5(s.state));page.append(summary);
 const body=make('div','pdDual'),panel=pdkPane5('Qualification checks'),findings=pdkPane5('Findings');
 const filters=selectList('Filter findings',[['All','All checks'],...s.tests.map(t=>[t.id,t.name])],v=>{studio5.filter=v;paint()},studio5.filter);
 findings.firstChild.append(filters);
 const list=make('div','pdChecks'),issues=make('div','pdIssues');
 for(const t of s.tests){
  const b=btn('',null,'pdCheck',()=>{filters.value=t.id;studio5.filter=t.id;paint()});
  b.dataset.check=t.id;b.append(make('span','',t.name),badge5(t.status));list.append(b)
 }
 panel.append(list);
 const nav=bar(btn('PDK exercises','lab','textBtn',()=>navigate('PDK')),btn('Run PDK checks','terminal','textBtn',()=>launchSelection(runnable.filter(x=>x.v5))));
 panel.append(nav,make('small','','The Run center exercises use standalone JSON examples. This dashboard reads the selected view files.'));
 function paint(){
  const id=filters.value;issues.replaceChildren();
  for(const b of list.children)b.setAttribute('aria-pressed',b.dataset.check===id);
  const filtered=s.issues.filter(x=>id==='All'||x.group===id);
  if(id!=='All'){
   const t=s.tests.find(x=>x.id===id);
   issues.append(make('small','',t.help),btn('Practise this check','lab','textBtn',()=>openLab(link5[id])))
  }
  if(!filtered.length)issues.append(make('div','pdClear',s.total>400?'No entries here among the first 400 findings. Narrow the input.':'No findings for the selected checks.'));
  for(const [index,x] of filtered.entries()){
   const card=make('details','pdFinding'),tit=make('summary'),sub=make('div','pdDetail');
   tit.append(make('strong','',x.code.replaceAll('_',' ')),make('span','',x.detail));
   sub.append(make('small','',x.tip));
   if(x.file&&r.pairs.some(p=>p.path===x.file))sub.append(btn(x.file,'code','textBtn',()=>jump5('Files & diff',x.file)));
   if(x.group==='map'||x.code==='GDS_MAP')sub.append(btn('Inspect layer pairs','layers','textBtn',()=>jump5('Layer map')));
   card.append(tit,sub);card.open=index===0;card.classList.add('pd-'+x.level);issues.append(card)
  }
  if(s.total>400)issues.append(make('small','','First 400 findings shown. Select a smaller set for details.'))
 }
 paint();findings.append(issues);
 if(r.ref?.total)findings.append(reveal('Baseline findings ('+r.ref.total+')',...r.ref.issues.slice(0,50).map(x=>paragraph(x.detail))));
 body.append(panel,findings);page.append(body)
}
function filePreview5(file,other,caption,r,edit=false){
 const pane=make('section','pdPreview'),top=make('div','pdFileTop');
 top.append(make('strong','',caption));
 if(file){
  const name=file.path.split('/').pop();
  const tools=bar(smallBtn('Save '+name,'down',()=>file.b64?downloadBlob(new Blob([bytes5(file.b64)]),name):fileSave(name,file.text)));
  if(edit&&!file.b64&&file.text.length<=200000)tools.prepend(btn('Edit copy',null,'btn compact',()=>draft5(file,r)));
  if(edit&&file.b64&&!studio5.local&&studio5.stage==='candidate'){
   const id=r.key+file.path,restore=studio5.edits.has(id),corrected=r.kit.sets.fixed.find(f=>f.path===file.path);
   if(corrected&&(restore||corrected.b64!==file.b64))tools.prepend(btn(restore?'Restore original':'Use practice correction',null,'btn compact',()=>{
    if(restore)studio5.edits.delete(id);else studio5.edits.set(id,corrected.b64);jump5('Qualification')
   }))
  }
  top.append(tools)
 }
 pane.append(top);
 if(!file){pane.append(make('div','pdBlank','Absent from this release'));return pane}
 if(file.b64){
  try{
   const db=parseLayout(bytes5(file.b64).buffer);
   const cells=make('div','pdCellList');
   for(const [n,shapes] of [...db.cells].slice(0,200))cells.append(btn(n+'  ·  '+shapes.length+' elements','layers','pdCellOpen',()=>layoutView(null,{name:file.path,db},n)));
   pane.append(cells)
  }catch(e){pane.append(make('div','pdBlank',e.message))}
  return pane
 }
 const lines=file.text.split(/\r?\n/),opposite=other?.text?.split(/\r?\n/)||[],pre=make('div','pdCode');pre.tabIndex=0;
 for(const [i,line] of lines.slice(0,1800).entries()){
  const b=make('div',line===opposite[i]?'pdCodeLine':('pdCodeLine '+(edit?'pdAdd':'pdSub')));
  b.append(make('span','',i+1),document.createTextNode(line.slice(0,1500)||' '));pre.append(b)
 }
 if(lines.length>1800||lines.some(x=>x.length>1500))pre.append(make('div','pdBlank','Preview truncated. Download the source for the full file.'));
 pane.append(pre);return pane
}
function draft5(file,r){
 const t=make('textarea','labInput');t.value=file.text;t.spellcheck=false;t.rows=17;t.setAttribute('aria-label','Candidate source');t.wrap='off';
 const id=r.key+file.path,status=make('small','','This draft stays in this tab. Save a copy from the file preview to keep it.');
 const apply=button5('Apply & recheck',()=>{if(t.value.length>200000){status.textContent='Limit the draft to 200,000 characters.';return}studio5.edits.set(id,t.value);closePop();jump5('Qualification')},'check',true);
 wide('Edit  /  '+file.path,t,status,bar(apply,button5('Restore original',()=>{studio5.edits.delete(id);closePop();drawPDK5()},'history'),button5('Save copy',()=>fileSave(file.path.split('/').pop(),t.value),'down')))
}
function explorer5(page,r){
 const panel=pdkPane5('Release files'),search=make('input','find3');search.type='search';search.placeholder='Find a file…';search.setAttribute('aria-label','Filter release paths');
 panel.firstChild.append(search);
 const paths=make('div','pdPaths'),focus=make('div','pdFocus'),shell=make('div','pdExplore');
 function pick(x){
  studio5.focus=x.path;
  for(const b of paths.children)b.setAttribute('aria-pressed',b.title===x.path);
  const h=make('div','rPanelTop'),info=x.path+' · '+format(fileSize5(x.after||x.before));
  h.append(make('strong','',info),badge5(x.state));
  const views=make('div','pdCodePair'),before=filePreview5(x.before,x.after,'Baseline',r),after=filePreview5(x.after,x.before,studio5.edits.has(r.key+x.path)?'Edited copy':studio5.stage==='fixed'?'Corrected':'Candidate',r,true);
  views.append(before,after);focus.replaceChildren(h,views);
  const [a,b]=views.querySelectorAll('.pdCode');
  if(a&&b){
   for(const [src,dst] of [[a,b],[b,a]])src.onscroll=()=>{if(dst.scrollTop!==src.scrollTop)dst.scrollTop=src.scrollTop};
   const item=b.querySelector('.pdAdd');if(item)requestAnimationFrame(()=>{b.scrollTop=item.offsetTop-b.offsetTop-80});
   focus.append(make('small','','Compared by line number. Insertions can highlight the following lines. Edits affect the selected release in this tab only.'))
  }
 }
 for(const x of r.pairs){
  const b=btn('',null,'pdPath',()=>pick(x));b.title=x.path;
  b.append(stack4(x.path,x.state+' · '+pdkKind(x.path)));paths.append(b)
 }
 search.oninput=()=>{for(const b of paths.children)b.hidden=!b.title.toLowerCase().includes(search.value.toLowerCase())};
 shell.append(paths,focus);panel.append(shell);page.append(panel);
 const x=r.pairs.find(x=>x.path===studio5.focus)||r.pairs.find(x=>x.state!=='Same')||r.pairs[0];
 if(x)pick(x);else focus.append(paragraph('Choose release files first.'))
}
function layers5(page,r){
 const s=r.scan,b=r.ref,panel=pdkPane5('Stream mapping',button5('Map format',scope5,'help'));
 const names=[...new Set([...(b?.map.keys()||[]),...s.map.keys()])].sort(),counts=new Map();
 for(const cell of s.streams.values())for(const a of cell.records){const code=(a.kind===12?'text:':'shape:')+a.key;counts.set(code,(counts.get(code)||0)+1)}
 const rows=names.map(n=>{
  const old=b?.map.get(n),now=s.map.get(n),v=now||old,key=(v.kind==='drawing'?'shape:':'text:')+v.pair;
  return [v.name,v.kind,old?.pair,now?.pair,now?counts.get(key)||0:'—',badge5(!old?'Added':!now?'Removed':old.pair===now.pair?'Same':'Changed')]
 });
 if(rows.length)panel.append(table5(['Layer','Purpose','Baseline','Candidate','Direct elements','Change'],rows));
 else panel.append(paragraph('Select a layer map CSV with your release.'));
 const unassigned=[...counts].filter(([k])=>!s.map.size||![...s.map.values()].some(v=>(v.kind==='drawing'?'shape:':'text:')+v.pair===k));
 if(unassigned.length)panel.append(make('div','hint','Unmapped GDS pairs · '+unassigned.map(([k,v])=>k+' ('+v+')').join(' · ')));
 const tech=pdkPane5('Technology comparison');
 const keys=[...new Set([...(b?.layers.keys()||[]),...s.layers.keys()])];
 const fmt=o=>o?[o.type,o.direction,o.width||'—',o.pitch||'—',o.spacing||'—'].join(' / '):'—';
 tech.append(make('small','','Type / direction / width / pitch / spacing in µm. Database units per µm '+(b?.dbu??'—')+' → '+(s.dbu??'—')+'. Grid '+(b?.grid??'—')+' → '+(s.grid??'—')+' µm.'));
 tech.append(table5(['Layer','Baseline','Candidate','Change'],keys.map(k=>[k,fmt(b?.layers.get(k)),fmt(s.layers.get(k)),badge5(fmt(b?.layers.get(k))===fmt(s.layers.get(k))?'Same':'Changed')])));
 page.append(panel,tech)
}
function cells5(page,r){
 const s=r.scan,panel=pdkPane5('Cell interfaces'),keys=[...new Set([...s.macros.keys(),...s.spice.keys(),...[...s.lib.values()].flatMap(m=>[...m.keys()]),...s.streams.keys()])].sort();
 const filter=make('input','find3');filter.placeholder='Search cells…';filter.setAttribute('aria-label','Search cell names');panel.firstChild.append(filter);
 const area=make('div');
 function show(n){
  const macro=s.macros.get(n),sub=s.spice.get(n),g=s.streams.get(n),parts=[block('SPICE order',sub?.pins.join('  ·  ')||'No matching subcircuit')];
  const corners=[...s.lib.keys()].slice(0,16),pins=[...new Set([...(macro?.pins.keys()||[]),...(sub?.pins||[]),...corners.flatMap(f=>[...(s.lib.get(f).get(n)?.pins.keys()||[])])])];
  parts.push(table5(['Pin','LEF','SPICE position','GDS label',...corners.map(f=>f.split('/').pop())],pins.map(p=>{
   const def=macro?.pins.get(p);
   return [p,def?def.direction+' · '+def.use:'—',sub?.pins.includes(p)?sub.pins.indexOf(p)+1:'—',g?.records.some(a=>a.kind===12&&a.text===p)?'Yes':'—',...corners.map(f=>{const pin=s.lib.get(f).get(n)?.pins.get(p);return pin?.role||pin?.direction||'—'})]
  })));
  if(s.lib.size>16)parts.push(make('small','','First 16 timing files displayed.'));
  if(g)parts.push(button5('Open layout',()=>{const file=s.files.find(x=>x.path===g.f);layoutView(null,{db:parseLayout(bytes5(file.b64).buffer),name:g.f},n)},'layers'));
  wide(n,...parts)
 }
 function draw(){
  const selected=keys.filter(k=>k.toLowerCase().includes(filter.value.toLowerCase()));
  area.replaceChildren(make('small','',selected.length+' names · Select a cell for pin details. Showing up to 250.'),table5(['Cell','LEF pins','Liberty views','SPICE pins','GDS elements'],selected.slice(0,250).map(n=>[btn(n,null,'textBtn',()=>show(n)),s.macros.get(n)?.pins.size,[...s.lib.values()].filter(lib=>lib.has(n)).length+' / '+s.lib.size,s.spice.get(n)?.pins.length,s.streams.get(n)?.records.length])))
 }
 filter.oninput=draw;draw();panel.append(area);page.append(panel)
}


function suites5(page,r){
 const area=make('div','pdResult'),panel=pdkPane5('Release regression',button5('Run all five',run,'play',true));
 const cli=pdkPane5('Repeat in Ubuntu',button5('Download CLI',()=>fileSave('pdk_audit.cjs',seed.pdkCLI),'down'));
 panel.append(paragraph('Run all 15 original training releases. Each baseline and correction must pass. The faulty version must fail with the expected findings. Your drafts are excluded.'),area);
 function run(){
  const results=seed.platforms.map((p,i)=>{
   const base=pdkScan(p.sets.baseline,null,true),fault=pdkScan(p.sets.candidate,base),fixed=pdkScan(p.sets.fixed,base);
   const codes=fault.issues.map(x=>x.code),missing=p.expect.filter(x=>!codes.includes(x));
   const ok=base.state==='Pass'&&fault.state==='Fail'&&fixed.state==='Pass'&&!missing.length;
   return {platform:p.name,baseline:base.state,faulty:fault.state,corrected:fixed.state,codes,missing,ok}
  });
  const metrics=make('div','rPanelTop'),count=results.filter(p=>p.ok).length;
  metrics.append(make('strong','',count+' of 5 platforms matched expectations'),button5('Save suite results',()=>fileSave('pdk-suite.json',JSON.stringify(results,null,2)),'down'));
  area.replaceChildren(metrics,table5(['Platform','Baseline','Faulty','Corrected','Expected findings','Suite'],results.map((v,i)=>[
   btn(v.platform,null,'textBtn',()=>pickKit5(i)),badge5(v.baseline),badge5(v.faulty),badge5(v.corrected),v.missing.length?'Missing '+v.missing.join(', '):seed.platforms[i].expect.join(' · '),badge5(v.ok?'Pass':'Fail')
  ])))
 }
 if(studio5.suiteRan)run();else area.append(make('small','','Ready to run locally in your browser.'));
 panel.querySelector('button').onclick=()=>{studio5.suiteRan=true;run()};
 const id=r.kit.id;
 cli.append(paragraph('From the extracted Rahul_Automation/PDK_Practice folder, use Node.js 18 or newer. The CLI reads files from disk. The web page runs independently.'),textBox('Bash','node pdk_audit.cjs --self-test\nnode pdk_audit.cjs '+id+'/baseline '+id+'/candidate > trial.json\nnode pdk_audit.cjs '+id+'/baseline '+id+'/fixed > corrected.json'),make('small','','Exit code 0 means passed. The faulty trial should return 1. Exit code 2 means the command or file read failed.'),bar(button5('Run 15 JSON exercises',()=>launchSelection(runnable.filter(x=>x.v5)),'terminal')));
 page.append(panel,cli)
}
function encodeBinary5(bytes){
 let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s)
}
async function readFiles5(rows,kind){
 const chosen=rows.filter(x=>x.on),n=chosen.reduce((s,x)=>s+x.size,0);
 guard(chosen.length||kind==='baseline','Choose candidate files first.');
 guard(chosen.length<=200&&n<=41943040&&!chosen.some(x=>x.size>12582912),'Reduce the '+kind+' selection to 200 files, 12 MiB each and 40 MiB combined.');
 guard(new Set(chosen.map(x=>x.path)).size===chosen.length,'Duplicate paths in '+kind+'. Select a single release folder or deselect duplicates.');
 const result=[];
 for(const x of chosen){
  if(x.source){result.push(x.source);continue}
  try{
   const bytes=new Uint8Array(await x.file.arrayBuffer());
   result.push({path:x.path,...(pdkKind(x.path)==='GDS'?{b64:encodeBinary5(bytes)}:{text:new TextDecoder('utf-8',{fatal:true}).decode(bytes)})})
  }catch{throw Error('Could not read '+x.path+'. Choose uncompressed GDS or UTF-8 text files.')}
 }
 return result
}
function localDialog5(){
 const shell=make('div','pdPicker'),state=make('div','hint'),picks={};
 state.setAttribute('role','status');state.textContent='Select up to 200 files per release, 12 MiB each and 40 MiB combined. Unpack compressed views first.';
 for(const kind of ['baseline','candidate']){
  const panel=make('div','pdPickPanel'),title=kind==='baseline'?'Baseline · optional':'Candidate · required';
  let rows=picks[kind]=studio5.sources[kind].map(source=>({path:source.path,size:fileSize5(source),on:true,source}));
  const list=make('div','pdPickList'),stats=make('small'),foot=make('small'),query=make('input','find3'),tools=bar();
  query.placeholder='Filter paths…';query.setAttribute('aria-label','Filter '+kind+' paths');
  let ignored=0,compressed=0;
  const visible=()=>rows.filter(x=>x.path.toLowerCase().includes(query.value.toLowerCase()));
  function count(){
   const chosen=rows.filter(x=>x.on);
   stats.textContent=chosen.length+' of '+rows.length+' selected · '+format(chosen.reduce((s,x)=>s+x.size,0));
   foot.textContent=(ignored?ignored+' unsupported files skipped. ':'')+(compressed?compressed+' compressed files skipped. ':'')+(visible().length>250?'First 250 matches shown. Filter to narrow the list.':'')
  }
  function draw(){
   list.replaceChildren();count();
   for(const row of visible().slice(0,250)){
    const label=make('label'),cb=make('input');cb.type='checkbox';cb.checked=row.on;cb.disabled=row.size>12582912;
    cb.onchange=()=>{row.on=cb.checked;count()};
    label.append(cb,make('span','',row.path),make('small','',format(row.size)+(cb.disabled?' · Too large':'')));list.append(label)
   }
   if(!list.children.length)list.append(make('small','',rows.length?'No matching paths.':'Choose a folder or individual files.'))
  }
  for(const folder of [true,false]){
   const inp=make('input');inp.type='file';inp.multiple=true;inp.hidden=true;inp.setAttribute('aria-label',kind+(folder?' folder':' files'));
   if(folder){if(!('webkitdirectory' in inp))continue;inp.webkitdirectory=true}
   inp.onchange=()=>{
    if(!inp.files.length)return;
    if(inp.files.length>10000){state.textContent='Select a smaller folder with at most 10,000 files.';inp.value='';return}
    if(folder){rows=picks[kind]=[];ignored=compressed=0}
    let bytes=rows.reduce((v,x)=>v+(x.on?x.size:0),0),n=rows.filter(x=>x.on).length;
    for(const file of inp.files){
     const path=file.webkitRelativePath?.split('/').slice(1).join('/')||file.name,size=file.size;
     if(/\.(gz|zip|bz2|xz)$/i.test(path)){compressed++;continue}
     if(!pdkKind(path)){ignored++;continue}
     const on=n<200&&size<=12582912&&bytes+size<=41943040;
     if(on){bytes+=size;n++}rows.push({path,file,size,on})
    }
    inp.value='';query.value='';draw();
    state.textContent='Review the selection. Folder replaces this side. Files adds to it. Large or excess files may be unchecked.'
   };
   tools.append(btn(folder?'Folder':'Files',folder?'folder':'plus','btn',()=>inp.click()),inp)
  }
  tools.append(btn('Clear',null,'textBtn',()=>{rows=picks[kind]=[];query.value='';ignored=compressed=0;draw()}));
  const toggle=on=>{for(const x of visible())if(x.size<=12582912)x.on=on;draw()};
  query.oninput=draw;
  panel.append(make('strong','',title),tools,query,bar(btn('Select matches',null,'textBtn',()=>toggle(true)),btn('Deselect matches',null,'textBtn',()=>toggle(false))),list,stats,foot);draw();shell.append(panel)
 }
 const submit=button5('Inspect selection',async()=>{
  if(busy)return;
  if([...studio5.edits.keys()].some(k=>k.startsWith('local|'))&&!confirm('Replace local drafts with the original selected files?'))return;
  lock(true);submit.disabled=true;state.textContent='Reading selected files…';
  try{
   const [baseline,candidate]=await Promise.all([readFiles5(picks.baseline,'baseline'),readFiles5(picks.candidate,'candidate')]);
   const ref=baseline.length?pdkScan(baseline,null,true):null;
   pdkScan(candidate,ref);resetLocal5();Object.assign(studio5,{sources:{baseline,candidate},stage:'candidate',local:true,tab:'Qualification',focus:null,filter:'All'});
   lock(false);openPDK5()
  }catch(e){state.textContent=e.message}finally{lock(false);submit.disabled=false}
 },'check',true);
 wide('Load PDK files',paragraph('Choose a matched cell family with LEF, Liberty, SPICE, GDSII and layers.csv. Files stay in memory in this tab. No source files are edited or uploaded.'),shell,state,bar(submit,button5('Cancel',closePop,'x')))
}
$('pdkNav').onclick=openPDK5;
$('search').addEventListener('focus',()=>{if(!$('pdkView').hidden)navigate('all')});


function guide5(r){
 const steps={
  sky130:[
   ['tech/layers.csv','Restore the M1 drawing datatype from 1 to 0. Keep the pin text at 21/5. Recheck and look for the remaining Liberty finding.'],
   ['lib/cells_ss.lib','In S13_INV, rename the slow corner pin AX to A. Its timing relation and physical pin already use A.']
  ],
  gf180mcu:[
   ['spice/cells.spice','In G18_INV restore the last two positional terminals to VP VN. Check why comparing sorted names alone would miss this swap.'],
   ['lef/cells.lef','Declare USE GROUND for the inverter VN pin. Keep VP as POWER. Verify both timing corners agree.'],
   ['gds/cells.gds','Compare the structure lists. G18_NAND2 is missing. Load the supplied practice correction and confirm that both cells are present.']
  ],
  ihp:[
   ['tech/technology.tlef','Restore the VERTICAL direction on M2 after comparing it with the baseline.'],
   ['lib/cells_tt.lib','In I13_INV, change the Y direction from input to output. Inspect the slow corner to confirm the intended interface.'],
   ['gds/cells.gds','Check the inverter Y label at x = 0.330 µm. Its port extends from 0.200 to 0.300 µm. Use the practice correction to bring the text inside.']
  ],
  asap7:[
   ['tech/technology.tlef','M2 width and spacing total 0.160 µm. The candidate pitch of 0.140 µm is short by 0.020 µm. Restore the approved practice value of 0.200 µm.'],
   ['lib/cells_ss.lib','In A07_NAND2 restore the B to Y timing group from the baseline. Check that the A to Y relationship remains intact.']
  ],
  nangate45:[
   ['lef/cells.lef','At a site width of 0.100 µm, the 0.850 µm NAND2 needs 8.5 sites. Restore its original 0.800 µm width.'],
   ['lib/cells_ss.lib','Compare the list of cell names. Restore the entire N45_NAND2 definition inside the slow library group.'],
   ['gds/cells.gds','The NAND2 B label uses 61/9. Use the practice correction to put the text back on 61/5.']
  ]
 };
 const stepsUI=steps[r.kit.id].map(([path,instruction],i)=>{
  const frame=make('div','pdGuideStep');
  frame.append(btn((i+1)+'. '+path,'code','textBtn',()=>{closePop();studio5.stage='candidate';jump5('Files & diff',path)}),paragraph(instruction));return frame
 });
 wide(r.label+'  /  Repair guide',paragraph('These instructions apply only to the synthetic exercise. Open a file below to work on the faulty release. In the right pane choose Edit copy, then Apply & recheck.'),...stepsUI,block('Check the result','Aim for 9/9. Select Corrected to compare against the supplied solution. Save edited copies and your report before closing this tab. The practice ZIP always contains the original examples.'))
}

