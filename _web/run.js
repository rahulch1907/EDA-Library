'use strict';
// A hosted or file page never calls WSL. Only the page opened by the local
// launcher can make same-origin requests with the temporary session key.
const byKey4=new Map(runnable.map(r=>[r.key,r]));
const smoke4=['ConnectivityDiff','SummaryGate','LaunchManifest','ViaEnclosure'].map(n=>findSeed(n).key);
const localPage=liveEdition;
let token4='';
if(localPage){
 const m=location.hash.match(/^#eda=([0-9a-f]{48})$/);
 if(m){
  token4=m[1];
  try{sessionStorage.setItem('eda-live',token4)}catch{}
  history.replaceState(null,'',location.pathname)
 }else try{token4=sessionStorage.getItem('eda-live')||''}catch{}
}
let queueReport4=null;
let runtime4=null,selected4=smoke4.slice(),section4='queue',batch4='both',custom4=null,results4=null,working4=false,stop4=false,notice4='',position4=0;
const modes4=[['both','Both examples'],['sample','Example A'],['alternate','Example B']];
const states4={different:'Different',error:'Error',match:'Matched',computed:'Computed',pending:'Queued',running:'Running'};
const status4=(key,label)=>make('span','rStatus rs-'+key,label||states4[key]);
const unit4=ms=>ms>=1000?(ms/1000).toFixed(2)+' s':Math.round(ms)+' ms';
const date4=d=>new Date(d).toLocaleString(undefined,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',second:'2-digit'});
function utfBase4(text){
 const data=new TextEncoder().encode(text);let s='';
 for(let i=0;i<data.length;i+=8192)s+=String.fromCharCode(...data.subarray(i,i+8192));
 return btoa(s)
}
function portable4(requests){
 const packs=requests.map(({key})=>{
  const {bytes,entry,sha256,language,sample,other,lab,embedded}=byKey4.get(key);
  return {key,bytes,entry,sha256,language,sample,other,lab:!!lab,embedded}
 });
 return seed.runnerSource.replace('___PAYLOAD___',utfBase4(JSON.stringify({packs,jobs:requests})))
}
function requestList4(){
 if(custom4)return [{key:custom4.key,mode:'custom',input:custom4.input}];
 return selected4.map(key=>({key,mode:batch4}))
}
function validateReport4(report){
 const validDate=d=>typeof d==='string'&&d.length<48&&Number.isFinite(Date.parse(d));
 const str=(s,n=65536)=>typeof s==='string'&&s.length<=n;
 const time=n=>Number.isSafeInteger(n)&&n>=0&&n<=86400000;
 const invalid='Choose a valid EDA Library results JSON.';
 guard(report?.schema==='eda.run/4'&&validDate(report.started)&&validDate(report.finished)&&Array.isArray(report.rows)&&report.rows.length>0&&report.rows.length<=runnable.length,invalid);
 guard(['terminal','local'].includes(report.source)&&str(report.environment?.distro,80)&&str(report.environment?.python,48),invalid);
 const seen=new Set();
 for(const row of report.rows){
  const r=byKey4.get(row?.key);
  guard(r&&!seen.has(row.key)&&row.sha256===r.sha256,'The package ID or checksum differs from this release.');
  seen.add(row.key);
  guard(time(row.ms)&&str(row.message,500)&&['sample','alternate','both','custom'].includes(row.mode)&&Array.isArray(row.tests)&&row.tests.length<=2,invalid);
  const expectedModes=row.mode==='both'?['sample','alternate']:[row.mode];
  guard(row.tests.length===expectedModes.length||row.status==='error'&&row.message.length>0&&row.tests.length<expectedModes.length,invalid);
  for(const [i,t] of row.tests.entries()){
   guard(t?.example===expectedModes[i]&&time(t.ms)&&Number.isInteger(t.code)&&str(t.out)&&str(t.error,4096)&&typeof t.inputHash==='string'&&/^[0-9a-f]{64}$/.test(t.inputHash),invalid);
   const target=t.example==='custom'?null:r.texts[t.example==='sample'?'expected.txt':'alternate-expected.txt'];
   guard(t.expected===target,'The reference output differs from the bundled package.');
   guard(t.status===(t.code?'error':target===null?'computed':t.out===target?'match':'different'),'The recorded result disagrees with the output.');
  }
  const status=row.message?'error':['error','different','computed','match'].find(s=>row.tests.some(t=>t.status===s));
  guard(row.status===status,invalid)
 }
 return report
}
function readHistory4(){
 try{return recall('runHistory4',[]).slice(0,12).map(validateReport4)}catch{return []}
}
let history4=readHistory4();
function persist4(report){
 history4=[report,...history4.filter(x=>x.started!==report.started)].slice(0,12);
 // Never persist free-form lab input or its output beyond this tab.
 const stored=history4.filter(x=>!x.rows.some(r=>r.mode==='custom'));
 savePref('runHistory4',stored);
 if(stored.length&&recall('runHistory4',[])[0]?.started!==stored[0].started)notice4='History is available for this tab only. Export the report to keep it.'
}
function btn4(label,handler,symbol,primary=false,disabled=false){
 const b=action(label,handler,symbol,primary);b.disabled=disabled;return b
}
function stack4(title,subtitle){
 const box=make('div','rStack');box.append(make('strong','',title),make('small','',subtitle));return box
}
function downloadJob4(){
 const list=requestList4();if(!list.length)return;
 fileSave('run_eda.py',portable4(list));
 const copy=textBox('In Ubuntu, from the download folder','python3 -I -B run_eda.py');
 popup('Run the portable job',paragraph('The downloaded run_eda.py includes '+list.length+' original package'+(list.length===1?'':'s')+' and the selected inputs. No connection to this page is needed.'),copy,paragraph('When it finishes, look for EDA-results-….json in the same working directory. Return here and choose Import results.'),bar(btn4('Import results',()=>{closePop();importResults4()},'up',true),btn4('Done',closePop)))
}
function launchSelection(items,data){
 if(working4){openRun4('queue');return}
 selected4=[...new Set(items.map(r=>r.key).filter(k=>byKey4.has(k)))];
 batch4='both';custom4=null;notice4='';position4=0;queueReport4=null;results4=null;
 if(data!==undefined&&selected4.length===1)custom4={key:selected4[0],input:data};
 openRun4('queue')
}
function labRunner(r,t){
 return action('Run input',()=>{
  const text=t.value;
  if(!text.trim()||text.includes('\0')||new TextEncoder().encode(text).length>65536){t.setCustomValidity('Enter between 1 and 65,536 bytes of text.');t.reportValidity();t.addEventListener('input',()=>t.setCustomValidity(''),{once:true});return}
  launchSelection([r],text)
 },'terminal')
}
function setQueue4(keys){
 if(working4)return;
 selected4=[...new Set(keys)].filter(k=>byKey4.has(k));custom4=null;queueReport4=null;results4=null;position4=0;notice4='';draw4()
}
async function rpc4(name,params){
 guard(localPage&&token4,'Start a new session from Start_WSL.cmd.');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),name==="native"?95000:22500);
 try{
  const res=await fetch('/v4/'+name,{method:'POST',cache:'no-store',redirect:'error',credentials:'omit',headers:{'Content-Type':'application/json','X-EDA-Session':token4},body:JSON.stringify(params),signal:controller.signal});
  const value=await res.json();
  guard(res.ok,value.error||'The local runner did not accept this request.');
  return value
 }finally{clearTimeout(timer)}
}
async function probe4(){
 try{
  const info=await rpc4('info',{});
  guard(info.count===runnable.length&&info.tools,'The installed runner and library have different versions.');
  runtime4=info;notice4=''
 }catch(e){runtime4=null;notice4='No active local session. Launch Start_WSL.cmd and open the new link in that window.'}
 badge4();if(!$('runView').hidden)draw4()
}
function badge4(){
 $('runnerBadge').textContent=runtime4?'Live':'';$('runnerBadge').classList.toggle('on',!!runtime4)
}
async function runLive4(){
 if(working4||!runtime4)return;
 const todo=requestList4();if(!todo.length)return;
 const report={schema:'eda.run/4',started:new Date().toISOString(),environment:runtime4,source:'local',rows:[]};
 section4='queue';queueReport4=report;results4=report;working4=true;stop4=false;notice4='';position4=0;draw4();
 let connectionError=false;
 try{
  for(const [i,item] of todo.entries()){
   if(stop4)break;
   position4=i;updateLive4();
   const row=await rpc4('run',item);
   guard(row.key===item.key&&row.mode===item.mode,'The local result belongs to a different job.');
   validateReport4({...report,finished:new Date().toISOString(),rows:[row]});
   report.rows.push(row)
  }
 }catch(e){connectionError=true;runtime4=null;badge4();notice4='Run interrupted. '+e.message+' Reopen the WSL launch link to reconnect.'}
 finally{
  working4=false;position4=report.rows.length;report.finished=new Date().toISOString();
  if(stop4&&!connectionError)notice4='Stopped after '+position4+' of '+todo.length+' packages.';
  if(position4){results4=report;persist4(report);if(section4==='queue'&&!connectionError)section4='results'}else results4=null;
  if(!$('runView').hidden)draw4();else toast('Local run finished. See Run center for results.')
 }
}
function importResults4(){
 const input=make('input');input.type='file';input.accept='.json,application/json';
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return;
  try{
   guard(!working4,'Let the active run finish first.');guard(file.size<=2000000,'Select a report below 2 MB.');
   const report=validateReport4(JSON.parse(await file.text()));
   guard(!working4,'Let the active run finish first.');
   results4=report;notice4='Imported report. Output was compared with the bundled references. The file does not prove where it was executed.';
   persist4(report);openRun4('results')
  }catch(e){popup('Could not import results',paragraph(e.message),action('Choose another report',()=>{closePop();importResults4()},'up',true))}
 };input.click()
}
function openRun4(tab='queue'){
 hide10();$('extractView').hidden=true;$('extractNav').classList.remove('selected');$('rulesView').hidden=true;$('rulesNav').classList.remove('selected');$('pvView').hidden=true;$('pvNav').classList.remove('selected');
 $('ppaView').hidden=true;$('ppaNav').classList.remove('selected');
 $('pdkView').hidden=true;$('pdkNav').classList.remove('selected');
 if(busy)return;
 closePop();mobile(false);section4=working4?'queue':tab;
 $('catalogView').hidden=true;$('runView').hidden=false;
 $('runNav').classList.add('selected');document.querySelectorAll('[data-nav],#areas button').forEach(b=>b.classList.remove('selected'));
 draw4();window.scrollTo(0,0)
}
function renderTabs4(){
 const tabs=make('div','tabbar runTabs');
 for(const [id,label] of [['queue','Queue'],['results','Results'],['history','History'],['environment','Environment']]){
  const b=btn(label,null,'tabBtn',()=>{section4=id;draw4()});b.setAttribute('aria-pressed',section4===id);b.disabled=working4&&id!=='queue';tabs.append(b)
 }
 return tabs
}
function draw4(){
 const page=$('runView'),title=make('div','rTitle'),head=make('div','rHeading'),side=bar(btn4('Import results',importResults4,'up',false,working4));
 const back=btn('Library','grid','textBtn',()=>{mobile(false);$('runView').hidden=true;$('catalogView').hidden=false;$('runNav').classList.remove('selected');render();window.scrollTo(0,0)});
 title.append(back,make('span','','/'),make('span','','Run center'));
 const top=bar(make('h1','','Run center'),status4(runtime4?'match':'pending',runtime4?(runtime4.system+' connected'):'Portable mode'));
 head.append(top,side);page.replaceChildren(title,head,renderTabs4());
 if(notice4&&(section4==='results'||!notice4.startsWith('Example from')&&!notice4.startsWith('Imported report'))){const note=make('div','hint rNotice',notice4);note.setAttribute('role','status');page.append(note)}
 if(section4==='queue')queueView4(page);
 if(section4==='results')reportView4(page);
 if(section4==='history')historyView4(page);
 if(section4==='environment')environmentView4(page)
}
function queueView4(page){
 const stripe=make('div','runStripe'),symbol=make('div','termBox');symbol.innerHTML=icon('terminal');
 const msg=runtime4?stack4(runtime4.distro+' · Python '+runtime4.python,'Run the original packages in temporary folders. Checks stop if their archive hash changes.'):stack4('Run checks in Ubuntu','Download a portable job, run it in WSL and import the results. For live controls, open Start_WSL.cmd in the extracted library folder.');
 stripe.append(symbol,msg,btn4(runtime4?'Tool status':'Setup guide',()=>openRun4('environment'),'help',false,working4));
 page.append(stripe);
 const shell=make('div','rCols'),body=make('div','rPanel'),summary=make('div','rPanel rSummary');
 const header=make('div','rPanelTop');header.append(make('h2','','Run queue'),make('small','',selected4.length+' of '+runnable.length+' packages'));
 const selectWrap=make('div','pick4');
 const librarySets=[['starter','Quick start'],['plan','My workflow'],['lvs','LVS'],['drc','DRC'],['pdk','PDK'],['ppa','PPA'],['pv','PV studio'],['rules','Runset studio'],['extract','LVS extraction'],['hierarchy','Hierarchical LVS'],['matching','Device matching'],['academy','PV Academy'],['projects','Project labs'],['all','All 245']];
 for(const [key,label] of librarySets){
  const group=key==='starter'?smoke4:key==='plan'?plan:runnable.filter(r=>key==='all'||(key==='ppa'&&r.v6)||(key==='pv'&&r.v7)||(key==='rules'&&r.v8)||(key==='extract'&&r.v9)||(key==='hierarchy'&&r.v10)||(key==='matching'&&r.v11)||(key==='academy'&&r.v12)||(key==='projects'&&r.project)||r.area.toLowerCase()===key).map(r=>r.key);
  const b=btn(label,null,'preset4',()=>setQueue4(group));b.disabled=working4||!group.length;b.setAttribute('aria-pressed',!custom4&&group.length>0&&JSON.stringify(selected4)===JSON.stringify(group));selectWrap.append(b)
 }
 body.append(header,selectWrap);
 const picker=selectList('Add one package',runnable.filter(r=>!selected4.includes(r.key)).map(r=>[r.key,r.area+'  /  '+titleOf(r)]),()=>{});
 picker.classList.add('extend');picker.disabled=working4||!picker.options.length;
 if(!picker.options.length)picker.add(new Option('All packages selected',''));
 const add=btn4('Add',()=>{if(picker.value)setQueue4([...selected4,picker.value])},'plus',false,picker.disabled);
 const clear=btn('Clear',null,'textBtn',()=>setQueue4([]));clear.disabled=working4||!selected4.length;
 if(!custom4)body.append(bar(picker,add,clear));
 const list=make('div','rList');list.id='liveList';
 for(const [i,key] of selected4.entries()){
  const r=byKey4.get(key),row=make('div','rLine'),tools=bar();
  const stage=working4&&i===position4?'running':queueReport4?.rows.find(a=>a.key===key&&a.mode===(custom4?'custom':batch4))?.status||'pending';
  const status=status4(stage);status.id='stage-'+i;
  tools.append(status);if(!working4){
   const del=smallBtn('Remove '+titleOf(r),'x',()=>setQueue4(selected4.filter(k=>k!==key)));
   tools.append(del)
  }
  row.append(tag(r),stack4(titleOf(r),r.language+'  ·  '+(custom4?'Edited '+r.sample:r.entry)),tools);list.append(row)
 }
 if(!selected4.length)list.append(make('div','rEmpty','Choose a preset or add one package to start.'));
 body.append(list);
 if(custom4)body.append(reveal('Review edited input',textBox('Session input',custom4.input)),btn4('Use bundled examples',()=>setQueue4(selected4),null,false,working4));
 const kinds=[...new Set(selected4.map(k=>byKey4.get(k).language))];
 summary.append(make('h2','','Run settings'));
 if(custom4)summary.append(stack4('Custom input','Your data is included in a portable job. The original script calculates a result without a reference comparison.'));
 else{
  const input=selectList('Examples',modes4,value=>{batch4=value;queueReport4=null;results4=null;notice4='';draw4()},batch4);input.disabled=working4;summary.append(make('div','kicker','Inputs'),input)
 }
 const metrics=make('div','runMetrics');
 for(const [key,v] of [['Packages',selected4.length],['Executions',selected4.length*(batch4==='both'&&!custom4?2:1)],['Interpreters',kinds.join(', ')||'—']]){const line=make('div','rMetric');line.append(make('span','',key),make('strong','',v));metrics.append(line)}
 summary.append(metrics);
 const run=btn4(runtime4?'Run in '+runtime4.system:'Download job',runtime4?runLive4:downloadJob4,runtime4?'play':'down',true,!selected4.length||working4);run.id='runNow';
 const meter=make('progress');meter.max=Math.max(1,selected4.length);meter.value=position4;meter.id='runProgress';meter.hidden=!working4;
 const counter=make('small');counter.id='runCount';counter.setAttribute('role','status');
 if(working4){counter.textContent=position4+' / '+selected4.length+' completed';run.textContent='Running…'}
 summary.append(run,meter,counter);
 if(working4)summary.append(btn4(stop4?'Stopping…':'Stop after current check',()=>{stop4=true;draw4()},null,false,stop4));
 else if(runtime4)summary.append(btn4('Download job',downloadJob4,'down',false,!selected4.length));
 else summary.append(textBox('In Ubuntu','python3 -I -B run_eda.py'));
 summary.append(make('small','','Only original bundled scripts run. A matched output can include intentional design violations.'));
 shell.append(body,summary);page.append(shell)
}
function updateLive4(){
 if($('runView').hidden||section4!=='queue')return;
 if(!$('runProgress')||$('runProgress').hidden)draw4();
 $('runProgress').value=position4;$('runCount').textContent=position4+' / '+selected4.length+' completed';
 const current=$('stage-'+position4);
 for(const [idx,key] of selected4.entries()){
  const state=idx===position4?'running':queueReport4.rows[idx]?.status||'pending';
  const target=$('stage-'+idx);if(target){target.textContent=states4[state];target.className='rStatus rs-'+state}
 }
 if(current){const box=$('liveList'),bottom=current.getBoundingClientRect().bottom-box.getBoundingClientRect().bottom;if(bottom>0)box.scrollTop+=bottom+18}
}
function stats4(report){
 const rows=report.rows,ms=rows.reduce((s,r)=>s+r.ms,0);
 return [rows.filter(r=>r.status==='match').length,rows.filter(r=>r.status==='different'||r.status==='error').length,rows.filter(r=>r.status==='computed').length,ms]
}
function openOutput4(report,row,prior){
 const r=byKey4.get(row.key);
 const parts=[bar(tag(r),status4(row.status),make('small','',unit4(row.ms)+' · '+r.language+' · '+report.environment.distro))];
 if(row.message)parts.push(make('div','hint',row.message));
 for(const t of row.tests){
  const group=make('div','rOutput');
  group.append(bar(make('strong','',t.example==='sample'?'Example A':t.example==='alternate'?'Example B':'Custom data'),status4(t.status),make('small','','Exit '+t.code+' · '+unit4(t.ms))));
  const paired=make('div',t.expected===null?'':'runPair');
  paired.append(textBox('Actual output',t.out||'(no output)'));
  if(t.expected!==null)paired.append(textBox('Expected output',t.expected||'(no output)'));
  group.append(paired);
  if(t.error)group.append(textBox('Standard error',t.error));
  const before=prior?.tests.find(x=>x.example===t.example&&x.inputHash===t.inputHash);
  if(before)group.append(reveal('Previous output on the same input',textBox('Previous output',before.out||'(no output)')));
  if(t.status==='different')group.append(paragraph('The output differs from the stored reference. Compare formatting, units and interpreter versions.'));
  if(t.status==='computed')group.append(paragraph('This calculation used edited data. Review the output against your own design requirements.'));
  if(t.status==='match')group.append(paragraph('This script reproduced the sample finding. Review the design checks separately.'));
  parts.push(group)
 }
 parts.push(reveal('Package and input hashes',textBox('Archive SHA-256',row.sha256),...row.tests.map(t=>textBox(t.example+' SHA-256',t.inputHash))));
 parts.push(bar(action('View code',()=>showPackage(r,'Files'),'code'),action('Queue examples',()=>launchSelection([r]),'play')));
 wide(titleOf(r),...parts)
}
function exportReport4(report){
 fileSave('EDA-results-'+report.started.replace(/[^0-9]/g,'').slice(0,14)+'.json',JSON.stringify(report,null,2))
}
function resultEmpty4(page,message){
 const box=make('div','rPanel rEmpty');box.append(make('h2','','No runs yet'),paragraph(message),bar(action('Build a queue',()=>openRun4(),'plus',true),action('Open sample report',()=>{results4=seed.demoReport;notice4='Example from a Linux test run on the four starter packages. It did not run on your computer.';openRun4('results')},'sheet')));page.append(box)
}
function reportView4(page){
 const report=results4||history4[0];
 if(!report?.rows.length){resultEmpty4(page,'Run a check locally or import a JSON report generated by a portable job.');return}
 const [matches,issues,manual,ms]=stats4(report);
 const heading=make('div','rPanelTop');
 const label=report===seed.demoReport?'Sample report':(report.source==='local'?'Local session':'Portable job');
 heading.append(stack4(label+' · '+date4(report.started),report.environment.distro+' · Python '+report.environment.python+' · '+report.rows.length+' packages'),btn4('Export JSON',()=>exportReport4(report),'down',false,working4));
 const counts=make('div','reportCounts');for(const [n,label] of [[matches,'Matched'],[issues,'Need review'],[manual,'Computed'],[unit4(ms),'Total check time']])counts.append(stack4(n,label));
 const shell=make('section','rPanel');
 const list=make('div','rList resultList'),message=make('small');
 const filters=selectList('Result filter',[['','All results'],['issue','Needs review'],['match','Matched'],['computed','Computed']],drawRows);
 const previous=history4.filter(r=>r.started!==report.started);
 const compare=selectList('Compare with',[['','Compare with…'],...previous.map((r,i)=>[String(i),date4(r.started)+' · '+r.rows.length+' checks'])],drawRows);
 compare.disabled=!previous.length;
 const review=report.rows.filter(r=>['error','different'].includes(r.status));
 const retry=btn4('Queue for review',()=>launchSelection(review.map(row=>byKey4.get(row.key))),'history',false,working4||!review.length);
 function drawRows(){
  const base=compare.value===''?null:previous[Number(compare.value)];let same=0,different=0;
  list.replaceChildren();
  for(const row of report.rows){
   if(filters.value==='issue'?!review.includes(row):filters.value&&filters.value!==row.status)continue;
   const prior=base?.rows.find(before=>before.key===row.key&&before.mode===row.mode&&before.tests.length&&before.tests.length===row.tests.length&&before.tests.every((t,i)=>t.inputHash===row.tests[i].inputHash));
   const r=byKey4.get(row.key),b=btn('',null,'rLine',()=>openOutput4(report,row,prior));
   let note=r.language+' · '+row.tests.length+' execution'+(row.tests.length===1?'':'s');
   if(base){
    note='No matching input';
    if(prior){
     const equal=prior.status===row.status&&prior.tests.every((t,i)=>t.out===row.tests[i].out&&t.code===row.tests[i].code&&t.error===row.tests[i].error);
     if(equal)same++;else different++;
     const delta=row.ms-prior.ms;
     note=(equal?'Same output':'Changed output')+' · '+(delta>0?'+':'')+delta+' ms'
    }
   }
   b.append(tag(r),stack4(titleOf(r),note),bar(make('small','',unit4(row.ms)),status4(row.status),make('span','','›')));list.append(b)
  }
  message.textContent=base?same+' unchanged · '+different+' changed · '+(list.children.length-same-different)+' without matching inputs':'Select a row to see actual and expected output. Matched examples can contain deliberate design violations.';
  if(!list.children.length)list.append(paragraph('No results for this filter.'))
 }
 drawRows();shell.append(heading,counts,bar(filters,compare,retry),message,list);page.append(shell)
}
function historyView4(page){
 const body=make('div','rPanel'),header=make('div','rPanelTop');
 header.append(make('h2','','Recent runs'),make('small','',history4.length+' / 12'));body.append(header,paragraph('This browser keeps up to 12 reports. Reports containing custom data stay in this tab. Export JSON to move results between the website and Ubuntu.'));
 if(!history4.length){resultEmpty4(page,'Import a portable run or use the local WSL launcher to build your history.');return}
 const list=make('div','rList resultList');
 for(const report of history4){
  const [match,issue,manual,ms]=stats4(report),b=btn('',null,'rLine',()=>{results4=report;notice4='';openRun4('results')});
  b.append(stack4(date4(report.started)+' · '+report.environment.distro,match+' matched · '+issue+' to review · '+manual+' computed'),bar(make('small','',unit4(ms)),make('span','','›')));list.append(b)
 }
 body.append(list,bar(btn4('Clear history',()=>{if(confirm('Clear reports from this browser? Exported files will stay on disk.')){history4=[];results4=null;notice4='';savePref('runHistory4',[]);draw4()}},'x',false,working4)));page.append(body)
}
function environmentView4(page){
 const env=runtime4,cols=make('div','rCols envCols'),left=make('div','rPanel'),right=make('div','rPanel');
 left.append(make('h2','','Start a local session'));
 const steps=[
  ['Extract the library on your HDD','Use a new folder. Keep your existing Ubuntu setup and tools on the USB drive. Connect that drive before launching WSL.'],
  ['Open Start_WSL.cmd','Inside Rahul_Automation, double-click the launcher. It uses the default WSL distribution. If your Ubuntu distribution is different, follow the instructions below.'],
  ['Run your first four checks','Use the new local browser tab or open the private link in the terminal. Choose Quick start, then Run in WSL. Keep the terminal open. Press Ctrl+C when finished.']
 ];
 for(const [i,[title,desc]] of steps.entries()){const line=make('div','step4');line.append(make('span','avatar',i+1),stack4(title,desc));left.append(line)}
 left.append(reveal('Select a different distribution',paragraph('Open Command Prompt in the extracted folder. List distributions, then use the exact name shown on your machine.'),textBox('Windows Command Prompt','wsl.exe --list --verbose\nStart_WSL.cmd Ubuntu-USB')),reveal('Launch from Ubuntu',paragraph('In the extracted Rahul_Automation directory, use an available port and open the printed link.'),textBox('Ubuntu','python3 -I -B _system/eda_runner.py --serve --port 0')));
 if(!offline&&!localPage)left.append(action('Download library ZIP',()=>downloadUrl('Rahul_EDA_Library_v17.1000.zip','Rahul_EDA_Library_v17.1000.zip'),'down',true));
 right.append(make('h2','','Environment'));
 if(env){
  right.append(bar(status4('match',env.system),make('strong','',env.distro)),make('small','','Python '+env.python+' · '+env.count+' checks. Tool names are checked on the launcher’s PATH. This does not test licenses or run EDA tools.'));
  const group=make('div','envGrid');
  for(const [k,available] of Object.entries(env.tools)){
   const r=make('div','rMetric');r.append(make('strong','',k),status4(available?'match':'pending',available?'Found':'Missing'));group.append(r)
  }
  right.append(group,btn4('Refresh',probe4,'history',false,working4))
 }else{
  right.append(status4('pending','Portable mode'),paragraph('Only the page opened by the launcher can detect local tools. This tab works independently. A portable job includes its own scripts and data.'),stack4('Requirements','Linux or Ubuntu on WSL with Python 3.9+. Tcl checks need tclsh. Shell checks need Bash.'),textBox('Run a downloaded job','python3 -I -B run_eda.py'),paragraph('Import the resulting EDA-results JSON here. If your Tcl interpreter is missing, use your Ubuntu package manager to install Tcl before running Tcl checks.'));
  if(localPage)right.append(btn4('Reconnect',probe4,'history',false,working4))
 }
 right.append(make('small','','The launcher runs original checked packages only. Your edited code, company decks and installed PDKs stay outside the runner. Keep local links and reports private.'));cols.append(left,right);page.append(cols)
}
$('runNav').onclick=$('practice').onclick=()=>openRun4();
$('search').addEventListener('focus',()=>{if(!$('runView').hidden){$('catalogView').hidden=false;$('runView').hidden=true;$('runNav').classList.remove('selected');render()}});
if(token4){openRun4();probe4()}

