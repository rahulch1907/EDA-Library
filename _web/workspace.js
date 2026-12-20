// Package inspector, local worksheets and non-destructive upgrades.
const titleOf = r => r.title || pretty(r.name);
const packageByKey = k => rows.find(r=>r.key===k)||seed.rows.find(r=>r.key===k);
function copyButton(value,label='Copy'){
 return btn(label,'copy','btn compact',async function(){
  try{
   await navigator.clipboard.writeText(value);
   this.innerHTML=icon('check')+'Copied';
   setTimeout(()=>{this.innerHTML=icon('copy')+label},1800)
  }catch{
   const t=make('textarea');t.value=value;this.parentNode.after(t);t.focus();t.select();
   this.textContent='Press Ctrl+C';t.onblur=()=>t.remove()
  }
 })
}
function textBox(label,text){
 const box=make('section','snippet'),top=make('div','snippetTop');
 top.append(make('strong','',label),copyButton(text));box.append(top,make('pre','',text));return box
}
function getKnown(r){
 const match=seed.rows.find(x=>x.key===r.key&&x.sha256===r.sha256);
 return match?{...match,...r,members:match.members}:r
}
function showPackage(r,first='Overview'){
 recent=[r.key,...recent.filter(k=>k!==r.key)].slice(0,30);savePref('recent',recent);
 if(active==='recent')render();
 const header=make('div','detailTop'),labels=make('div');
 labels.append(make('strong','',r.tool+(r.language&&r.tool!==r.language?' · '+r.language:'')),make('small','',format(r.bytes)+'  ·  '+r.added));
 header.append(tag(r,'fileIcon'),labels,tag(r));
 const tabs=make('div','tabbar'),panel=make('div','explorerBody'),actions=make('div','actions explorerActions'),feedback=make('span','notice');
 const hasArchive=rows.some(x=>x.key===r.key&&x.sha256===r.sha256);
 const fileSource=hasArchive?root:null;
 const download=btn('Download package','down','btn primary',()=>savePackage(r,download,fileSource));actions.append(download);
 if(r.fresh)actions.append(btn('Run locally','terminal','btn',()=>launchSelection([r])));
 if(r.lab)actions.append(btn('Try in browser','lab','btn',()=>openLab(r.lab)));
 if(fileSource||r.embedded){
  const verify=btn('Verify file','shield','btn',async()=>{
   verify.disabled=true;feedback.className='notice';feedback.textContent='Checking…';
   try{
    const data=await checked(r,fileSource);
    if(!r.fresh&&!r.members?.length&&!r.texts){
     if(r.path.endsWith('.zip')){try{r.members=zipIndex(await data.arrayBuffer()).map(e=>e.file)}catch{}}
     else if(/\.(py|tcl|txt|csv|json|v|sv|md|sh|cir|sp|svrf|rs|pvl|sdc|spice|log|rpt)$/i.test(r.path))r.texts={[filename(r)]:await data.slice(0,120000).text()};
     if(current==='Files')select('Files')
    }
    feedback.className='notice success';feedback.textContent='SHA-256 matches the recorded file.'
   }catch(e){feedback.className='notice error';feedback.textContent=friendly(e)}
   finally{verify.disabled=false}
  });actions.append(verify)
 }
 const star=smallBtn('Toggle star','star',()=>{toggleStar(r);star.classList.toggle('active',stars.has(r.key))});
 star.classList.toggle('active',stars.has(r.key));actions.append(star);
 const options=['Overview','Files',...(r.fresh?['Run & check']:[]),'Notes','Details'];
 let current;
 function select(which){
  current=which;panel.replaceChildren();feedback.textContent='';
  for(const b of tabs.children)b.setAttribute('aria-pressed',which===b.dataset.tab);
  if(which==='Overview'){
   panel.append(paragraph(r.description));
   if(r.name==='WidthExample')panel.append(make('div','hint','Commercial training fragment · unvalidated. Check your installed release and technology rules.'));
   if(r.name==='InverterPairs')panel.append(btn('Explore inverter layouts','layers','btn',()=>layoutView('via')));
   if(['PD','STA'].includes(r.area))panel.append(btn('Open PPA studio','chart','btn',()=>openPPA6()));
   if(r.project)panel.append(btn("Open project","flow","btn",()=>openProjects15(r.project)));
   if(r.v12)panel.append(btn("Open PV Academy","lab","btn",()=>openAcademy12(r.name)));
   if(r.v11)panel.append(btn("Open Device matching","gates","btn",openMatching11));
   if(r.v10)panel.append(btn("Open Hierarchical LVS","nodes","btn",openHierarchy10));
   if(r.v9)panel.append(btn('Open LVS extraction','chip','btn',()=>openExtract9()));
   if(r.v8)panel.append(btn('Open Runset studio','code','btn',()=>openRules8()));
   if(['LVS','DRC'].includes(r.area))panel.append(btn('Open PV studio','shield','btn',()=>openPV7()));
   if(r.area==='PDK')panel.append(btn('Open PDK studio','layers','btn',()=>openPDK5()));
   if(r.v3)panel.append(btn('Debug this case','bug','btn',()=>caseLab(r,true)));
   if(r.fresh){
    panel.append(...(!r.v3?[block('Input format',r.scope)]:[]),block('How to interpret the result',r.action));
    const checks=make('div','verified');checks.innerHTML=icon('shield');checks.append(make('span','','Checked on two examples and one malformed input.'));panel.append(checks)
   }else{
    const versions=rows.filter(t=>t.name===r.name&&t.tool===r.tool&&t.area===r.area&&t.key!==r.key);
    if(versions.length){const history=make('div','chips','Other versions');versions.forEach(t=>history.append(btn(t.version,'history','btn',()=>showPackage(t))));panel.append(history)}
    const names=r.members?.length?r.members:[filename(r)];
    panel.append(block('Package contents',names.slice(0,4).join(' · ')+(names.length>4?' and '+(names.length-4)+' more.':'')))
   }
  }
  if(which==='Files')showFiles(r,panel);
  if(which==='Run & check'){
   panel.append(paragraph('Extract this ZIP into a new folder and open a terminal there. '+({Python:'Use Python 3.9 or later. No external packages are required.',Bash:'Use Bash 4.3 or later with standard Linux utilities.',Tcl:'Use Tcl 8.6 or later.'}[r.language]||'')));
   const pair=make('div','runPair');
   for(const alt of [false,true]){
    const unit=make('div','runUnit'),name=alt?r.other:r.sample,command=r.command.replace(r.sample,name);
    unit.append(textBox(name,command),textBox('Expected output',r.texts[alt?'alternate-expected.txt':'expected.txt']));pair.append(unit)
   }
   panel.append(pair,paragraph('A successful script run can report violations. Review its findings before marking anything clean.'))
  }
  if(which==='Notes')personalPanel(r,panel);
  if(which==='Details'){
   panel.append(textBox('Relative path',r.path),textBox('SHA-256',r.sha256),block('Source',r.source));
   if(r.fresh)panel.append(paragraph('The examples use synthetic inputs. Check tool syntax and assumptions before using project-specific data.'))
  }
 }
 for(const label of options){
  const b=btn(label,null,'tabBtn',()=>select(label));b.dataset.tab=label;tabs.append(b)
 }
 select(options.includes(first)?first:'Overview');
 popup(titleOf(r),header,tabs,panel,feedback,actions);$('popup').classList.add('wide')
}
function showFiles(r,panel){
 const files=r.members?.length?r.members:[filename(r)],tree=make('div','fileTree'),viewer=make('div','viewer'),layout=make('div','filesLayout');
 if(!r.texts&&!r.members?.length){panel.append(paragraph('Verify the file to load its contents. ZIP previews for locally added files show the file list.'));return}
 function file(name){
  const id=r.key+'|'+name,source=drafts.get(id)??r.texts?.[name];viewer.replaceChildren();
  for(const b of tree.querySelectorAll('button'))b.classList.toggle('current',b.title===name);
  const top=make('div','viewerTop'),fileName=make('span','',name);fileName.title=name;top.append(fileName);
  viewer.append(top);
  if(typeof source!=='string'){viewer.append(make('p','unavailable','This file is included in the download. Open it with the appropriate local tool.'));return}
  top.append(btn(drafts.has(id)?'Edit draft':'Edit copy',null,'btn compact',()=>editCode(viewer,source,name,id,()=>file(name))),copyButton(source));
  const code=make('div','sourceCode');code.tabIndex=0;
  const lines=source.replace(/\r\n?/g,'\n').replace(/\n$/,'').split('\n');
  lines.slice(0,1200).forEach((line,i)=>{
   const row=make('div','sourceLine');row.append(make('span','lineNum',i+1));
   const body=make('span','sourceText');
   const expr=/^(\s*#.*)$|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b(?:class|def|const|let|var|import|from|while|return|for|if|else|as|elif|raise|print|try|except|in|and|or|with|set|puts|foreach|dict|then|fi|do|done|module|endmodule|always|assign)\b)|(\b\d+(?:\.\d+)?\b)/g;
   let start=0;
   for(const m of line.matchAll(expr)){
    body.append(document.createTextNode(line.slice(start,m.index)),make('span',m[1]?'comment':m[2]?'string':m[3]?'keyword':'number',m[0]));start=m.index+m[0].length
   }
   body.append(document.createTextNode(line.slice(start)||(!line?' ':'')));row.append(body);code.append(row)
  });
  if(lines.length>1200)code.append(make('span','comment','Preview limited to 1,200 lines. Download for the full file.'));
  viewer.append(code)
 }
 if(files.length>9){
  const q=make('input','fileFind');q.placeholder='Find a file';q.setAttribute('aria-label','Filter files');
  q.oninput=()=>{for(const b of tree.querySelectorAll('button'))b.hidden=!b.title.toLowerCase().includes(q.value.toLowerCase())};tree.append(q)
 }
 for(const name of files){
  const b=btn('',typeof r.texts?.[name]==='string'?'code':'data','fileEntry',()=>file(name));b.title=name;
  b.append(make('span','',name.split('/').pop()));tree.append(b)
 }
 layout.append(tree,splitter(layout),viewer);panel.append(layout);file(r.entry||files[0])
}
function classicLab(id='nets'){
 mobile(false);
 const labs=seed.rows.filter(r=>r.lab&&!r.v3),r=labs.find(x=>x.lab===id)||labs[0],tabs=make('div','tabbar labsNav');
 const labels={nets:'LVS connectivity',via:'Via enclosure',ir:'IR drop',slack:'Timing slack'};
 for(const t of labs){const b=btn(labels[t.lab],null,'tabBtn',()=>openLab(t.lab));b.setAttribute('aria-pressed',t===r);tabs.append(b)}
 const area=make('textarea','labInput'),result=make('pre','labResult'),note=make('span','labStatus'),tip=workbench.hints[r.lab];
 area.setAttribute('aria-label','Editable CSV input');area.spellcheck=false;area.wrap='off';
 const panel=make('div','labGrid'),left=make('section','labPane'),right=make('section','labPane');
 const top=make('div','labTop'),switcher=make('select');
 switcher.setAttribute('aria-label','Example input');
 switcher.add(new Option('Sample A','a'));switcher.add(new Option('Sample B','b'));
 top.append(make('strong','','Input CSV'),switcher);
 const other=make('div','labTop');other.append(make('strong','','Result'),note);
 const status=make('p','labExplanation');status.setAttribute('role','status');
 const reset=btn('Reset','history','btn compact',loadSample);
 const run=btn('Run check','play','btn primary',calculate);
 const leftActions=make('div','actions');leftActions.append(run,reset,labRunner(r,area));
 left.append(top,area,leftActions);right.append(other,result,status);panel.append(left,right);
 function calculate(){
  try{
   const x=workbench.solve(r,area.value);
   result.textContent=x.text;note.textContent=x.warnings?x.warnings+' to review':'Clear';
   note.className='labStatus '+(x.warnings?'review':'success');
   status.textContent=area.value.trim()===r.texts[switcher.value==='a'?r.sample:r.other].trim()&&x.text===r.texts[switcher.value==='a'?'expected.txt':'alternate-expected.txt'].trim()?'Matches the packaged example output.':'Checked your edited input in this browser.';
  }catch(e){
   result.textContent=e.message;note.textContent='Input error';note.className='labStatus error';status.textContent='Correct the input or reset the example.'
  }
 }
 function loadSample(){area.value=r.texts[switcher.value==='a'?r.sample:r.other].trim();calculate()}
 switcher.onchange=loadSample;area.oninput=()=>{note.textContent='Edited';note.className='labStatus';result.textContent='Run the check to see your result.';status.textContent=''};
 area.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();calculate()}};
 const tail=make('div','labTail'),view=btn('View package','code','textBtn',()=>showPackage(r,'Files'));
 tail.append(btn('All labs',null,'textBtn',()=>openLab()),doneButton(r.key),make('small','','Local JavaScript · Unquoted CSV · Up to 1,000 rows'),view);
 popup('Practice labs',tabs,paragraph(tip[0]),panel,make('div','hint',tip[1]),tail);
 $('popup').classList.add('wide');loadSample()
}
$('labs').onclick=()=>openLab();$('practice').onclick=()=>openLab();
function missingRelease(list){
 const seen=new Set(list.map(r=>r.key.toLowerCase()));
 return seed.rows.filter(r=>r.fresh&&!seen.has(r.key.toLowerCase()))
}
function renderUpgrade(){
 const box=$('upgrade');box.hidden=true;box.replaceChildren();
 if(!root)return;
 const list=missingRelease(rows);
 if(!list.length)return;
 box.hidden=false;
 box.append(make('span','',list.length+' packages are missing from this folder.'),btn('Review update','plus','btn',()=>reviewUpdate(list)))
}
function reviewUpdate(list){
 const info=paragraph('Copy only these additional packages to '+root.name+'. Existing versions and the existing website will stay in place. Close the Windows organiser during the update.');
 const files=make('div','updateList');
 for(const r of list)files.append(make('p','',r.area+' / '+titleOf(r)));
 const status=make('div','notice'),progress=make('progress');progress.max=list.length;progress.value=0;progress.hidden=true;
 const start=btn('Add '+list.length+' packages','plus','btn primary',async()=>{
  lock(true);start.disabled=true;const base=root;let n=0;
  try{
   guard(await base.requestPermission({mode:'readwrite'})==='granted','Grant permission to add packages.');
   progress.hidden=false;
   const run=async()=>{
    for(const r of list){
     status.textContent='Checking '+titleOf(r)+'…';
     const file=await checked(r,null);
     await storeOne(base,r,file,r.description,true);
     progress.value=++n;
    }
   };
   if(navigator.locks)await navigator.locks.request('rahul-eda-import',run);else await run();
   rows=await readFolder(base);refresh();lock(false);closePop();toast(n+' packages added and verified.')
  }catch(e){
   try{rows=await readFolder(base);refresh()}catch{}
   status.className='notice error';status.textContent=n+' completed. '+friendly(e)+' Close and review the remaining files to resume.'
  }finally{lock(false)}
 });
 popup('Update your archive',info,files,progress,status,start)
}


