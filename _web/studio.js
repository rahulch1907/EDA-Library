'use strict';
const benchCases=seed.rows.filter(r=>r.v3);
const lessons=seed.rows.filter(r=>r.lab);
const findSeed=(name,tool)=>seed.rows.find(r=>r.name===name&&(!tool||r.tool===tool));
const drafts=new Map(),done=new Set(recall('done3',[])),notes=new Map(recall('notes3',[]));
const fileSave=(name,data)=>downloadBlob(new Blob([data],{type:'text/plain;charset=utf-8'}),name);
function wide(title,...parts){mobile(false);popup(title,...parts);$('popup').classList.add('wide')}
function bar(...things){const n=make('div','actions');n.append(...things);return n}
function action(label,fn,ico,primary=false){return btn(label,ico,'btn'+(primary?' primary':''),fn)}
function selectList(label,items,fn,current){
 const s=make('select','vsel');s.setAttribute('aria-label',label);
 for(const [key,text] of items)s.add(new Option(text,key));
 if(current!=null)s.value=current;
 s.onchange=()=>fn(s.value);return s
}
function reveal(title,...children){const b=make('details','disclose');b.append(make('summary','',title),...children);return b}
function theme(dark){
 document.documentElement.classList.toggle('night',dark);
 const b=$('theme');b.innerHTML=icon(dark?'sun':'moon');b.title=dark?'Light mode':'Dark mode';b.setAttribute('aria-label',b.title);
 document.querySelector('meta[name="theme-color"]').content=dark?(document.documentElement.dataset.surface==='Charcoal'?'#212227':'#050506'):'#eef2ff'
}
theme(AppearancePrefs.effective());
function doneButton(key){
 const b=action('',()=>{if(done.has(key))done.delete(key);else done.add(key);savePref('done3',[...done]);paint()});
 function paint(){b.textContent=done.has(key)?'✓ Completed':'Mark complete';b.classList.toggle('complete',done.has(key));b.setAttribute('aria-pressed',done.has(key))}
 paint();return b
}
function personalPanel(r,panel){
 const t=make('textarea','journal'),state=make('small','','Saved in this browser. Export a backup in My progress before moving to a new device.');
 t.placeholder='What failed? Which command or fix worked?';t.value=notes.get(r.key)||'';t.maxLength=8000;
 t.oninput=()=>{if(t.value)notes.set(r.key,t.value);else notes.delete(r.key);savePref('notes3',[...notes]);state.textContent=new Map(recall('notes3',[])).get(r.key)===notes.get(r.key)?'Saved in this browser.':'Session only. Export a backup before closing.'};
 panel.append(t,state,bar(doneButton(r.key),action('My progress',progressPanel,'chart')))
}
function progressGroups(){return [['Roadmap checks',Array.from({length:17},(_,i)=>({key:'phase-'+i}))],['Signoff academy',Array.from({length:1000},(_,i)=>({key:'v17-'+(i+1)}))],['Experiments',Array.from({length:9},(_,i)=>({key:'exp17-'+i}))],['Change orders',Array.from({length:20},(_,i)=>({key:'eco17-'+(i+1)}))],['Engineering studio',Array.from({length:400},(_,i)=>({key:'v16-'+(i+1)}))],['Advanced PV',Array.from({length:150},(_,i)=>({key:'adv-'+(151+i)}))],['PV capstones',Array.from({length:5},(_,i)=>({key:'cap300-'+i}))],['Qualification · devices',Array.from({length:30},(_,i)=>({key:'q150-device'+i}))],['Qualification · rules',['SVRF','PVL','PXL'].flatMap(l=>Array.from({length:12},(_,i)=>({key:'q150-rule'+l+i})))],['Qualification · dimensions',['SVRF','PVL','PXL'].flatMap(l=>Array.from({length:15},(_,i)=>({key:'q150-dim'+l+i})))],['Independent projects',Array.from({length:8},(_,i)=>({key:'q150-project'+i}))],['Workstation',Array.from({length:800},(_,i)=>({key:'work99-'+(i+1)}))],['PV department',Array.from({length:50},(_,i)=>({key:'dept40-'+(i+1)}))],['LVS release repairs',seed.fieldX.failing.map(id=>({key:'field-lvs-'+id}))],['LVS projects',seed.projects15.items.filter(t=>t.track==='LVS').map(t=>({key:'project15-'+t.id}))],['DRC projects',seed.projects15.items.filter(t=>t.track==='DRC').map(t=>({key:'project15-'+t.id}))],['Academy calculations',seed.rows.filter(r=>r.v12).map(r=>({key:'academy-num-'+r.name}))],['Academy formulas',seed.rows.filter(r=>r.v12).map(r=>({key:'academy-code-'+r.name}))],['Chapter reviews',seed.academy12.chapters.map((_,i)=>({key:'academy-review-'+i}))],['Device matching',seed.matching11.tasks.map(t=>({key:'matching-'+t.id}))],['Hierarchical LVS',seed.hierarchy10.tasks.map(t=>({key:'hierarchy-'+t.id}))],['LVS extraction',seed.extract9.tasks.map(t=>({key:'extract-'+t.id}))],['Runset assignments',seed.rules8.tasks.flatMap(t=>Object.keys(t.programs).map(l=>({key:'runset-'+t.id+'-'+l})))],['Practice labs',lessons],['Inverter cases',inverters.map(id=>({key:'inv-'+id}))],['Interview cards',benchCases.map(r=>({key:'q-'+r.key}))],['All packages',seed.rows]]}
function progressPanel(){
 const deck=make('div','progressList'),message=make('small');
 for(const [label,items] of progressGroups()){
  const n=items.filter(r=>done.has(r.key)).length,track=make('progress');track.max=items.length;track.value=n;
  deck.append(make('strong','',label),track,make('span','',n+' / '+items.length))
 }
 const backup=()=>fileSave('Rahul-progress.json',JSON.stringify({version:17,workspace:{files:recall('benchFiles',[]),log:recall('studyLog',{}),due:recall('studyDue',{})},academy:recall("academy17",{}),done:[...done],notes:[...notes],stars:[...stars],flow:plan,pv300:recall("pv300-state",{})},null,2));
 const input=make('input');input.type='file';input.accept='.json';input.hidden=true;
 input.onchange=async()=>{
  try{
   const f=input.files[0];if(!f)return;guard(f.size<32000000,'File too large.');
   const v=JSON.parse(await f.text()),keys=x=>Array.isArray(x)&&x.length<12000&&x.every(s=>typeof s==='string'&&s.length<300);
   guard([3,4,5,6,7,8,9,10,11,12,13,14,15,16,17].includes(v.version)&&keys(v.stars)&&keys(v.done)&&keys(v.flow)&&Array.isArray(v.notes)&&v.notes.every(a=>Array.isArray(a)&&a.length===2&&typeof a[0]==='string'&&typeof a[1]==='string'&&a[1].length<=8000),'Choose a V3, progress export.');
   v.done.forEach(k=>done.add(k));v.stars.forEach(k=>stars.add(k));v.notes.forEach(([k,n])=>{if(!notes.has(k))notes.set(k,n)});
   plan=[...new Set([...plan,...v.flow])].filter(k=>runnable.some(r=>r.key===k));
   for(const [k,a] of [['done3',done],['stars',stars],['notes3',notes],['plan3',plan]])savePref(k,[...a]);
   render();window.dispatchEvent(new CustomEvent('mergeWorkspace',{detail:v.workspace}));window.dispatchEvent(new CustomEvent('merge17',{detail:v.academy}));window.dispatchEvent(new CustomEvent('pv300merge',{detail:v.pv300}));progressPanel();$('backupMessage').textContent='Merged progress. Existing notes were kept.'
  }catch(e){message.textContent=e.message}
 };
 message.id='backupMessage';
 const list=make('div','choices compactList');
 for(const r of [...seed.rows,...rows.filter(r=>!seed.rows.some(s=>s.key===r.key))]){
  if(notes.has(r.key)||done.has(r.key))list.append(action((done.has(r.key)?'✓ ':'')+titleOf(r),()=>showPackage(r,'Notes'),'sheet'))
 }
 wide('My progress',deck,bar(action('Export backup',backup,'down',true),action('Merge backup',()=>input.click(),'up'),input),message,paragraph('Exports include workspace text files, study history and notes. Keep backups private. Stars, completion, workflows and notes stay in this browser profile when storage is available. Export a backup for another drive or browser. Merging keeps your current notes.'),make('strong','',notes.size+' notes · '+stars.size+' starred'),list.children.length?list:paragraph('Open a package and select Notes to start your journal.'))
}
function splitter(container){
 const b=make('div','splitter');b.tabIndex=0;b.setAttribute('role','separator');b.setAttribute('aria-orientation','vertical');b.setAttribute('aria-label','File panel width');
 function resize(x){const n=Math.max(118,Math.min(x,container.clientWidth*.55));container.style.setProperty('--tree',n+'px');b.setAttribute('aria-valuenow',Math.round(n))}
 b.onpointerdown=e=>b.setPointerCapture(e.pointerId);
 b.onpointermove=e=>{if(b.hasPointerCapture(e.pointerId))resize(e.clientX-container.getBoundingClientRect().left)};
 b.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();resize(container.firstChild.clientWidth+(e.key==='ArrowLeft'?-16:16))}};return b
}
function editCode(viewer,source,name,id,preview){
 const t=make('textarea','editCode');t.wrap='off';t.spellcheck=false;t.setAttribute('aria-label','Edit '+name);t.value=source;
 const info=make('small','','Edits stay in this tab. Download to keep your copy.');
 t.oninput=()=>{drafts.set(id,t.value);info.textContent='Draft in this tab · '+t.value.split('\n').length+' lines'};
 t.onkeydown=e=>{if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();t.setRangeText('    ',t.selectionStart,t.selectionEnd,'end');t.oninput()}};
 const top=bar(action('Preview',preview,'code'),action('Download copy',()=>fileSave(name.split('/').pop(),t.value),'down'),action('Original',()=>{if(confirm('Discard this draft and return to the original?')){drafts.delete(id);preview()}}));
 top.classList.add('viewerTop');viewer.replaceChildren(top,t,info);t.focus()
}
function openLab(id){const r=lessons.find(x=>x.lab===id);if(!r)return chooser('labs');if(r.v3)caseLab(r,false);else classicLab(id)}
function chooser(mode){
 const debug=mode==='debug',quiz=mode==='quiz';
 const list=make('div','choices'),search=make('input','find3');search.type='search';search.placeholder='Find by title, tool or topic…';search.setAttribute('aria-label','Search exercises');
 const items=quiz||debug?benchCases:lessons;
 const groups=selectList('Collection',[['','All collections'],...[...new Set(items.map(x=>x.area))].map(a=>[a,groupNames[a]])],draw);
 const line=make('small');
 function draw(){
  list.replaceChildren();
  function add(area,label,desc,run,id){
   if(groups.value&&area!==groups.value||!(area+' '+label+' '+desc).toLowerCase().includes(search.value.trim().toLowerCase()))return;
   const b=btn('',null,'choice',run),col=make('div');col.append(make('strong','',label),make('small','',desc));b.append(tag({area}),col,make('span','',done.has(id)?'✓':'›'));list.append(b)
  }
  if(debug)for(const k of inverters)add('LVS',invCases[k].name,'Inverter · GDS + SPICE',()=>layoutView(k),'inv-'+k);
  for(const r of items)add(r.area,quiz?r.question:titleOf(r),quiz?titleOf(r):r.description,()=>quiz?interview(r):debug?caseLab(r,true):openLab(r.lab),(quiz?'q-':'')+r.key);
  line.textContent=list.childElementCount+' available';if(!list.children.length)list.append(paragraph('Clear the search or change the collection.'))
 }
 search.oninput=draw;draw();
 wide(quiz?'Interview prep':debug?'Debug cases':'Practice labs',paragraph(quiz?'Choose a question. Explain your reasoning, then reveal the answer.':debug?'Trace four inverter faults on GDS, or work through a failed check using editable inputs.':'Change the inputs and run the built-in JavaScript calculations offline.'),bar(search,groups,line),list)
}
function validSample(v,s,depth=0){
 if(Array.isArray(s)){
  guard(Array.isArray(v)&&v.length<=500&&(depth===1||v.length===s.length),'Check list length and row widths. Limit each list to 500 rows.');
  v.forEach((n,i)=>validSample(n,s[depth===1?0:i],depth+1))
 }else if(s&&typeof s==='object'){
  guard(v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(s).length===Object.keys(v).length&&Object.keys(s).every(k=>Object.hasOwn(v,k)),'Keep the example field names.');
  for(const k of Object.keys(s))validSample(v[k],s[k],depth+1)
 }else guard(typeof s===typeof v&&(typeof v!=='number'||Number.isSafeInteger(v)&&Math.abs(v)<=1e9)&&(typeof v!=='string'||v.trim()&&v.length<=200),'Use the example data types and small integer values.')
}
function evaluateCase(r,raw){
 guard(raw.length<130000,'Use a smaller example.');
 const d=JSON.parse(raw);validSample(d,JSON.parse(r.texts[r.sample]));
 const value=measures[r.name](d);
 const result=JSON.stringify(value,(k,v)=>{guard(v!==undefined&&(typeof v!=='number'||Number.isSafeInteger(v)),'Check dimensions, units and nonzero denominators.');return v});
 return {result,match:result===JSON.stringify(r.target)}
}
function diagnosis(r){
 const section=make('div','testCard'),feedback=make('small'),choices=make('div','testOptions');
 const pool=benchCases.filter(x=>x.area===r.area&&x!==r);
 const pick=pool.splice(Math.floor(Math.random()*pool.length),1)[0];
 const options=[pick,pool[Math.floor(Math.random()*pool.length)]];
 options.splice(Math.floor(Math.random()*3),0,r);
 section.append(make('strong','','Which explanation fits the original finding?'),choices,feedback);
 feedback.setAttribute('role','status');
 for(const c of options){
  const b=btn(c.why,null,'testPick',()=>{
   for(const option of choices.children)option.className='testPick';
   b.classList.add(c===r?'rightPick':'wrongPick');
   feedback.textContent=c===r?'Correct. '+r.action:'That explanation belongs to “'+titleOf(c)+'”. Check the original input and try again.'
  });choices.append(b)
 }
 return section
}
function caseLab(r,debug){
 const t=make('textarea','labInput'),out=make('pre','labResult'),state=make('span','labStatus'),info=make('p','labExplanation');
 t.setAttribute('aria-label','JSON input');t.spellcheck=false;t.wrap='off';t.rows=11;
 const left=make('div','labPane'),right=make('div','labPane'),layout=make('div','labGrid');
 const switcher=selectList('Input example',[[r.sample,'Faulty'],[r.other,'Corrected']],load);
 function run(){
  try{
   const x=evaluateCase(r,t.value);out.textContent=r.metric+'\n'+JSON.stringify(JSON.parse(x.result),null,2);
   state.textContent=x.match?'Target reached':'Review';state.className='labStatus '+(x.match?'success':'review');
   info.textContent=x.match?'Matches the reference metric. Check that your change preserves the design intent.':'Example target  ·  '+JSON.stringify(r.target)
  }catch(e){out.textContent=e.message;info.textContent='Check the sample schema or reset your input.';state.textContent='Input error';state.className='labStatus error'}
 }
 function load(){t.value=r.texts[switcher.value].trim();run();t.scrollTop=0}
 t.oninput=()=>{out.textContent='Run the check to update the result.';state.textContent='Edited';info.textContent=''};
 t.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run()}};
 const a=bar(make('strong','','Input JSON'),switcher),b=bar(make('strong','','Finding'),state);a.className=b.className='labTop';
 left.append(a,t,bar(action('Run check',run,'play',true),action('Reset',load,'history'),labRunner(r,t)));
 right.append(b,out,info);layout.append(left,right);load();
 const menu=bar(action(debug?'All cases':'All labs',()=>chooser(debug?'debug':'labs'),'list'),action('Python script',()=>showPackage(r,'Files'),'code'),doneButton(r.key),action('Next',()=>caseLab(benchCases[(benchCases.indexOf(r)+1)%benchCases.length],debug)));
 const hint=reveal('Root cause and correction',paragraph(r.why),paragraph(r.action),action('Load corrected example',()=>{switcher.value=r.other;load()},'check'));
 const children=[paragraph(r.scope),layout,hint,menu];
 if(debug){const guess=make('input','find3');guess.placeholder='Your diagnosis before revealing the solution…';guess.setAttribute('aria-label','Diagnosis');children.splice(2,0,diagnosis(r),bar(guess,action('Save to notes',()=>{if(guess.value.trim()){notes.set(r.key,((notes.get(r.key)||'')+'\n'+guess.value.trim()).trim().slice(0,8000));savePref('notes3',[...notes]);guess.value='';guess.placeholder='Added to package notes'}})))}
 wide(r.area+'  /  '+titleOf(r),...children)
}
function interview(r){
 const t=make('textarea','journal');t.placeholder='Practise your answer here…';t.setAttribute('aria-label','Practice answer');
 const i=benchCases.indexOf(r);wide('Interview  /  '+r.area+'  ·  '+(i+1)+' of '+benchCases.length,make('h2','',r.question),t,reveal('Reveal answer',paragraph(r.answer),action('Open example',()=>caseLab(r,true),'lab')),bar(action('All questions',()=>chooser('quiz'),'list'),doneButton('q-'+r.key),action('Next card',()=>interview(benchCases[(i+1)%benchCases.length]),'play',true)))
}
const runnable=seed.rows.filter(r=>r.fresh);
let plan=recall('plan3',null)??['FlattenPorts','OpenIslands','RuleCoverage'].map(n=>findSeed(n).key);
function workflowScript(items,portable=false){
 const lines=['#!/usr/bin/env bash',portable?'# Standalone runner with embedded sample packages.':'# Run in the extracted Rahul_Automation folder. Uses trusted packaged examples only.','set -euo pipefail','base="$PWD"','work="$(mktemp -d)"',"trap 'rm -rf -- \"$work\"' EXIT",'command -v python3 >/dev/null'];
 if(items.some(r=>r.language==='Tcl'))lines.push('command -v tclsh >/dev/null');
 if(portable)lines.push('base="$work/packs"','mkdir -p "$base"','cd "$base"');
 for(const [i,r] of items.entries()){
  if(portable)lines.push('mkdir -p "'+r.path.split('/').slice(0,-1).join('/')+'"','base64 -d > "'+r.path+'" <<\'PACKAGE\'',...r.embedded.match(/.{1,76}/g),'PACKAGE');
  lines.push('','echo "Step '+(i+1)+' / '+r.name+'"',"printf '%s  %s\\n' '"+r.sha256+"' '"+r.path+"' | sha256sum -c -",'python3 -m zipfile -e "$base/'+r.path+'" "$work/'+i+'"','(','  cd "$work/'+i+'"','  '+r.command+' > actual.txt','  cat actual.txt','  diff -u expected.txt actual.txt','  '+r.command.replace(r.sample,r.other)+' > corrected.txt','  diff -u alternate-expected.txt corrected.txt',')')
 }
 lines.push('echo "All '+items.length+' sample pairs matched."','');return lines.join('\n')
}
function workflow(){
 const list=make('div','plan'),summary=make('small'),options=make('div','actions'),output=make('div');
 const domain=selectList('Workflow area',[['','All collections'],...[...new Set(runnable.map(r=>r.area))].map(a=>[a,groupNames[a]])],populate);
 const picker=selectList('Add a check',[],()=>{});picker.classList.add('extend');
 function populate(){
  picker.replaceChildren();
  runnable.filter(r=>!plan.includes(r.key)&&(!domain.value||r.area===domain.value)).forEach(r=>picker.add(new Option(r.area+' · '+titleOf(r),r.key)));
  add.disabled=!picker.options.length
 }
 const add=action('Add',()=>{if(picker.value){plan.push(picker.value);draw()}},'plus',true);options.append(domain,picker,add);
 function draw(){
  list.replaceChildren();output.replaceChildren();savePref('plan3',plan);populate();
  const items=plan.map(k=>runnable.find(r=>k===r.key)).filter(Boolean);
  items.forEach((r,i)=>{
   function shift(n){[plan[i],plan[i+n]]=[plan[i+n],plan[i]];draw()}
   const row=make('div','planItem'),a=make('div'),up=smallBtn('Move up','collapse',()=>shift(-1)),down=smallBtn('Move down','chevron',()=>shift(1));
   up.disabled=!i;down.disabled=i===items.length-1;
   const dial=r.language==='Tcl'?'Tcl 8.6':r.language==='Python'?'Python 3.9+':'Bash 4.3+';
   a.append(make('strong','',titleOf(r)),make('small','',r.sample+'  →  '+dial+' / '+r.entry+'  →  expected.txt'));
   row.append(make('span','avatar',i+1),a,up,down,smallBtn('Remove','x',()=>{plan.splice(i,1);draw()}));list.append(row)
  });
  if(!items.length)list.append(paragraph('Choose a check above to start a workflow.'));
  summary.textContent=items.length+' checks · Bash, Python 3, sha256sum, diff'+(items.some(r=>r.language==='Tcl')?', Tcl 8.6':'');
  if(items.length){
   const script=workflowScript(items);
   output.append(bar(action('Run center',()=>launchSelection(items),'terminal',true),action('Portable runner',()=>fileSave('run-portable.sh',workflowScript(items,true)),'down',true),action('HDD runner',()=>fileSave('run-workflow.sh',script),'down'),action('Test in browser',()=>{
    const lines=items.map(r=>{
     if(!r.lab)return titleOf(r)+'  ·  terminal only';
     const ok=[r.sample,r.other].every((name,i)=>{
      const expected=r.texts[i?'alternate-expected.txt':'expected.txt'].trim();
      return r.v3?evaluateCase(r,r.texts[name]).result===JSON.stringify(JSON.parse(expected.slice(expected.indexOf(' = ')+3))):workbench.solve(r,r.texts[name]).text===expected
     });return titleOf(r)+'  ·  '+(ok?'both examples matched':'check results')
    });
    results.textContent=lines.join('\n');results.hidden=false
   },'play'),action('Clear',()=>{plan=[];draw()})));
   const results=make('pre','workflowResult');results.hidden=true;
   output.append(results,reveal('View HDD runner',textBox('run-workflow.sh',script)))
  }
 }
 draw();
 wide('Workflow builder',paragraph('Order independent sample checks. Each uses its own two inputs and compares the results with its packaged answers. The browser tests supported labs with JavaScript.'),options,list,summary,output,block('Run in Ubuntu','Portable runner embeds the selected examples. Run bash run-portable.sh in WSL from its download folder. For HDD runner, save the script in the extracted Rahul_Automation folder and run bash run-workflow.sh there. Both verify checksums and stop on the first difference.'))
}
const toolInfo=[
 ['Siemens Calibre','SVRF','Pair the layout path and primary cell with the GDS fixture. Confirm the precision, mapped layer and output database before inspecting M1_WIDTH.','WidthExample','Calibre',['ShortWitness','RuleRegression','PortCase']],
 ['Synopsys ICV','PXL / runset','Inspect the layer assignment and distance units. Supply layer_lab.gds and the WIDTH cell through your installation’s run configuration. Cross-probe M1_WIDTH on the input layer.','WidthExample','ICV',['PinTextLayer','ParallelGap','DiagonalCorner']],
 ['Cadence Pegasus','PVL','Review the layer map and input scale. Set the layout file and top cell WIDTH in the run setup. Check the summary and marker file together.','WidthExample','Pegasus',['RuleCoverage','WindowDensity','OpenIslands']],
 ['OpenROAD / OpenSTA','Tcl','Run inside a loaded, linked design with SDC constraints. Compare max and min endpoints at the same corner. Use normalized endpoint values in the Python examples.','timing.tcl','report_checks -path_delay max -fields {slew cap input_pin}\nreport_checks -path_delay min\nreport_wns\nreport_tns\n',['EndpointSlack','ConstraintAudit','PathBudget','RouteOverflow']],
 ['KLayout','Python / Ruby','Open inverters.gds from the Inverter Pairs package. Select the top cell, inspect 11/0 at the pMOS drain and toggle the nearby metal layers. Run these examples in the KLayout macro editor.','layers.py','import pya\nview = pya.LayoutView.current()\nlayout = view.active_cellview().layout()\nfor index in layout.layer_indices():\n    print(layout.get_info(index))\n',['InverterPairs','PurposeCollision','GridSnap']],
 ['Spectre / ngspice','SPICE / Spectre','Run a transient on this synthetic RC circuit locally. Measure the output crossing at half the supply. Use consistent ps and mV values in the lab.','step.cir','RC step\nV1 in 0 PULSE(0 1 0 1p 1p 1n 2n)\nR1 in out 1k\nC1 out 0 10f\n.tran 0.5p 100p\n.measure tran t50 WHEN v(out)=0.5 RISE=1\n.end\n',['CrossingDelay','SupplyPower','SweepFailures']]
];
function toolDesk(index=0){
 const [title,lang,guide,name,value,links]=toolInfo[index],switchTool=selectList('Tool guide',toolInfo.map((t,i)=>[i,t[0]]),i=>toolDesk(+i),index);
 const area=make('div','explorerBody'),deck=index<3?findSeed(name,value):null;
 function snippet(n,src){area.append(textBox(n,src),bar(action('Save '+n,()=>fileSave(n,src),'down')))}
 if(deck)area.append(textBox(deck.entry,deck.texts[deck.entry]),bar(action('Open deck & fixture',()=>showPackage(deck,'Files'),'code'),action('Debug inverter',()=>layoutView('via'),'layers')));
 else snippet(name,value);
 if(index===4)area.append(reveal('Ruby macro',textBox('layers.rb','view = RBA::LayoutView.current\nlayout = view.active_cellview.layout\nlayout.layer_indices.each { |i| puts layout.get_info(i) }')));
 if(index===5)area.append(reveal('Spectre example',textBox('step.scs','simulator lang=spectre\nV1 (vin 0) vsource type=pulse val0=0 val1=1 delay=1p rise=1p fall=1p width=1n period=2n\nR1 (vin out) resistor r=1k\nC1 (out 0) capacitor c=10f\ntran1 tran stop=100p maxstep=0.5p\nsave out')));
 area.append(make('div','kicker','Companion packages'),bar(...links.map(n=>{const r=findSeed(n);return action(titleOf(r),()=>showPackage(r),'code')})));
 wide('Tool guides',bar(switchTool,make('strong','',lang)),make('div','hint','Illustrative syntax · unvalidated in the native tool. Confirm the installed version, units and technology setup.'),paragraph(guide),area)
}
$('tools').onclick=()=>toolDesk();$('progress').onclick=progressPanel;$('flow').onclick=workflow;
$('interview').onclick=()=>chooser('quiz');$('debug').onclick=()=>chooser('debug');
$('gds').onclick=()=>layoutView('clean');
