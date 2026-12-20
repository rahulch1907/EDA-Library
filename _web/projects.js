'use strict';
const projects15=seed.projects15.items;
const project15={id:projects15.find(p=>p.id===recall('current-project15',''))?.id||'inventory',tab:'Investigate',notes:new Map()};
const mark15=p=>'project15-'+p.id;
const track15=track=>projects15.filter(p=>p.track===track);
const row15=p=>lessons.find(r=>r.project===p.id);
const passed15=track=>track15(track).filter(p=>done.has(mark15(p))).length;
const projectData15=p=>{
 if(!project15.notes.has(p.id))project15.notes.set(p.id,{text:p.inputs[0],answer:-1,guess:'',result:analyze15(p.id,p.inputs[0])});
 return project15.notes.get(p.id)
};
function downloadProject15(p){
 downloadBlob(new Blob([Uint8Array.from(atob(p.zip),c=>c.charCodeAt(0))],{type:'application/zip'}),p.folder+'.zip')
}
function openProjects15(id){
 if(busy)return;
 closePop();mobile(false);
 for(const key of ['fieldView','catalogView','academyView','matchingView','hierarchyView','extractView','rulesView','runView','pvView','ppaView','pdkView'])$(key).hidden=true;
 document.querySelectorAll('[data-nav],#areas button,.benchNav button').forEach(b=>b.classList.remove('selected'));
 $('projectsNav').classList.add('selected');$('projectsView').hidden=false;
 if(projects15.some(p=>p.id===id)){project15.id=id;project15.tab='Investigate'}
 savePref('current-project15',project15.id);drawProjects15();window.scrollTo(0,0)
}
function projectList15(){
 const grid=make('div','aChooser12');
 for(const p of projects15){
  const b=cue12('',()=>openProjects15(p.id)),i=track15(p.track).indexOf(p)+1;
  b.append(make('small','',p.track+'  /  '+digits12(i)+(done.has(mark15(p))?'   ✓ Passed':'')),make('strong','',p.title),line12(p.brief));
  if(p.id===project15.id)b.setAttribute('aria-current','step');
  grid.append(b)
 }
 wide('All 25 projects',paragraph('12 LVS investigations and 13 DRC investigations. Open a project, compare the original and repaired inputs, then try the challenge.'),grid)
}
function trackGuide15(){
 wide('Automation projects',block('LVS','Start with a SPICE/CDL inventory. Resolve call and terminal issues, then work through batch comparisons and release evidence. The first block of a circuit pair is the reference.'),
 block('DRC','Audit coverage and marker changes, then measure geometry in integer nanometres. The final ledger tests whether marker counts reconcile.'),
 block('Runset studio','Each project links to a related geometry exercise. Choose Compare drafts in Runset studio to compare current SVRF, PVL and PXL outputs against the same four layouts.'),
 block('How to practise','Investigate runs the same analysis as the bundled Node.js command. A local file stays in this tab. The challenge uses a separate fixed case. Your saved progress records the first correct count and diagnosis. Open Python for an independent exercise on normalized inputs.'),
 bar(action('Save guide',()=>fileSave('PROJECTS_GUIDE.md',seed.projects15.guide),'down'),action('My progress',progressPanel,'chart'),action('All projects',projectList15,'list',true)))
}
function evidence15(result,p){
 const box=make('div','aStack12');
 box.append(bar(status4(result.flags?'error':'match',result.flags+' flagged'),line12(result.summary)));
 const table=table5(['Check','Location','Evidence'],result.evidence.map(([label,where,why])=>[status4(label==='OK'?'match':'error',label),where,why]));
 box.append(table,bar(...['html','csv','json'].map(k=>btn(k.toUpperCase(),'down','textBtn',()=>fileSave(p.id+'-review.'+k,export15(result,k))))));
 return box
}
function inspectProject15(p,s){
 const layout=make('div','prGrid15'),left=make('section','rPanel'),right=make('section','rPanel'),out=make('div','aStack12');
 const input=make('textarea','prCode15'),load=make('input'),notice=make('small');
 input.spellcheck=false;input.wrap='off';input.maxLength=65536;input.value=s.text;input.setAttribute('aria-label','Project input');
 load.type='file';load.accept='.txt,.sp,.spice,.cdl,.cir,.csv,.log,.rpt,.net';load.hidden=true;
 const refresh=()=>{
  out.replaceChildren(s.result?evidence15(s.result,p):line12('Input changed. Run the analysis to refresh the evidence.'));
  notice.textContent=s.text===p.inputs[0]?'Original example':s.text===p.inputs[1]?'Repaired example':'Custom input · this tab only'
 };
 const run=()=>{
  s.text=input.value;
  try{s.result=analyze15(p.id,s.text);refresh()}
  catch(e){s.result=null;refresh();out.replaceChildren(line12(e.message,'aWarn12'))}
 };
 load.onchange=async()=>{
  const f=load.files[0];if(!f)return;
  try{guard(f.size<=262144,'Choose a smaller text file.');const text=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());guard(text.length<=65536,'Choose up to 65,536 characters.');input.value=text;run()}
  catch(e){toast(e.message)}finally{load.value=''}
 };
 input.oninput=()=>{s.text=input.value;s.result=null;refresh()};
 input.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run()}};
 const set=i=>{input.value=p.inputs[i];input.scrollTop=0;run()};
 const top=make('div','rPanelTop');top.append(make('h2','','Input'),bar(btn('Original',null,'textBtn',()=>set(0)),btn('Repaired',null,'textBtn',()=>set(1))));
 left.append(top,input,notice,load,bar(action('Analyze',run,'play',true),btn('Open file','folder','textBtn',()=>load.click()),btn('Save input','down','textBtn',()=>fileSave(p.id+'-input.txt',s.text))));
 out.setAttribute('aria-live','polite');
 right.append(make('h2','','Evidence'),out);refresh();
 layout.append(left,right);return layout
}
function challenge15(p,s){
 const grid=make('div','prGrid15'),left=make('section','rPanel'),right=make('section','rPanel'),response=make('div','aStack12'),x=make('input','aFormula12');
 left.append(make('h2','','Unseen case'),line12('Predict the number of flagged rows. Use the same checks as the investigation. This input stays fixed while you edit the original.'),textBox('Challenge input',p.inputs[2]));
 right.append(make('h2','','Your diagnosis'));
 const label=make('label','aLabel12','How many rows will be flagged?');label.append(x);x.value=s.guess;x.inputMode='numeric';x.placeholder='Whole number';x.maxLength=5;
 x.oninput=()=>{s.guess=x.value;response.replaceChildren()};
 right.append(label,line12(p.question));
 p.choices.forEach((choice,i)=>{
  const line=make('label','aReview12'),tick=make('input');tick.type='radio';tick.name='pr-answer';tick.checked=s.answer===i;
  tick.onchange=()=>{s.answer=i;response.replaceChildren()};
  line.append(tick,make('span','',choice));right.append(line)
 });
 response.setAttribute('aria-live','polite');
 function grade(){
  response.replaceChildren();
  if(s.answer===-1||!/^\d+$/.test(s.guess.trim())){response.append(line12('Enter a nonnegative whole number and select an answer.','aWarn12'));return}
  const report=analyze15(p.id,p.inputs[2]),count=Number(s.guess)===report.flags,correct=s.answer===p.answer;
  response.append(bar(status4(count?'match':'error',count?'Count correct':'Recount the flags'),status4(correct?'match':'error',correct?'Diagnosis correct':'Review the diagnosis')));
  if(count&&correct){
   done.add(mark15(p));savePref('done3',[...done]);updateProjectCount15(p);
   response.append(line12(p.choices[p.answer]),evidence15(report,p),btn('Continue to Python','code','btn primary',()=>changeTab15('Python')))
  }else response.append(line12('Check the unit of each finding in the brief. The walkthrough explains the original case.'),reveal('Inspect challenge evidence',evidence15(report,p)))
 }
 right.append(bar(action('Check challenge',grade,'check',true),btn('Walkthrough',null,'textBtn',()=>changeTab15('Walkthrough'))),response);
 grid.append(left,right);return grid
}
function python15(p){
 const r=row15(p),grid=make('div','prGrid15'),left=make('section','rPanel'),right=make('section','rPanel');
 left.append(make('h2','',r.title),line12(r.scope),textBox('Starter · exercise.py',r.texts['exercise.py']),textBox('Input · sample.json',r.texts['sample.json']),
 bar(action('Test JSON',()=>caseLab(r,false),'lab'),action('Queue reference',()=>launchSelection([r]),'terminal')));
 right.append(make('h2','','Write and test'),line12('Extract the project ZIP in Ubuntu. Complete measure in python/exercise.py and run the grader from the project folder. The three graded inputs use normalized data.'),
 textBox('Grade your code','cd python\npython3 grade.py'),reveal('Worked Python solution',textBox('Reference implementation','def measure('+Object.keys(JSON.parse(r.texts[r.sample])).join(', ')+'):\n'+p.source),textBox('Check the reference','python3 grade.py --reference')),
 bar(action('Project ZIP',()=>downloadProject15(p),'down',true),btn('Interview card','help','textBtn',()=>interview(r))));
 grid.append(left,right);return grid
}
function walkthrough15(p){
 const grid=make('div','prGrid15'),left=make('section','rPanel'),right=make('section','rPanel');
 left.append(make('h2','','Trace the original finding'),line12(p.why),make('h2','','Verify the correction'),line12(p.fix),
 reveal('Original evidence',evidence15(analyze15(p.id,p.inputs[0]),p)),reveal('Repaired input',textBox('repaired.txt',p.inputs[1])),
 bar(action('Try the challenge',()=>changeTab15('Challenge'),'lab',true)));
 right.append(make('h2','','Reproduce in Ubuntu'),line12('Use Node.js 20 or later. Extract the project ZIP, open its folder and compare the reports. Exit 1 indicates review findings, exit 0 is clear and exit 2 means an execution error.'),
 textBox('From the project directory','node project.cjs original.txt\nnode project.cjs repaired.txt\nnode project.cjs original.txt csv\nnode project.cjs --test'),
 line12('The self-test compares all three evidence tables. A passing test can reproduce an intentional violation.'),bar(action('Project ZIP',()=>downloadProject15(p),'down'),action('Notes',()=>showPackage(row15(p),'Notes'),'sheet')));
 grid.append(left,right);return grid
}
function changeTab15(tab){project15.tab=tab;drawProjects15()}
function updateProjectCount15(p){
 $('prDone15').textContent=passed15(p.track)+' / '+track15(p.track).length+' challenges';
 $('prStatus15').textContent=done.has(mark15(p))?'Challenge passed':'Challenge open'
}
function drawProjects15(){
 const p=projects15.find(t=>t.id===project15.id),s=projectData15(p),list=track15(p.track),i=list.indexOf(p);
 const root=$('projectsView'),crumb=make('div','rTitle'),head=make('div','rHeading'),tools=make('div','rsToolbar8'),brief=make('section','rsGoal8 prGoal15'),r=RS8.tasks.find(t=>t.id===p.rule);
 crumb.append(btn('Library','grid','textBtn',()=>navigate('all')),make('span','','/'),make('span','','Automation projects'));
 const count=btn('',null,'textBtn',projectList15);count.id='prDone15';
 head.append(bar(make('h1','',p.track+' automation'),count),bar(btn('Guide','help','textBtn',trackGuide15),action('All projects',projectList15,'list'),action('Project ZIP',()=>downloadProject15(p),'down',true)));
 const pick=selectList('Project',list.map((t,j)=>[t.id,digits12(j+1)+' · '+t.title]),openProjects15,p.id);
 tools.append(segment8('Learning track',[['LVS','LVS'],['DRC','DRC'],['Rules','Rules']],p.track,t=>t==='Rules'?openRules8(r):t!==p.track&&openProjects15(track15(t)[0].id)),pick);
 brief.append(make('strong','',p.title),line12(p.brief));
 const tabs=make('div','rPanelTop prTabs15'),badge=make('small');badge.id='prStatus15';
 tabs.append(segment8('Project mode',['Investigate','Challenge','Python','Walkthrough'].map(k=>[k,k]),project15.tab,changeTab15),badge);
 const content=({Investigate:inspectProject15,Challenge:challenge15,Python:python15,Walkthrough:walkthrough15})[project15.tab](p,s);
 const foot=make('div','pdFooter');
 const next=projects15[projects15.indexOf(p)+1];
 foot.append(make('small','','Training inputs · Local processing'),bar(btn('Rule lab · '+r.title,'layers','textBtn',()=>openRules8(r)),btn(next?'Next project':'Rule assignments','list','textBtn',()=>next?openProjects15(next.id):assignmentList8())));
 root.replaceChildren(crumb,head,tools,brief,tabs,content,foot);updateProjectCount15(p)
}
function compareProfiles15(){
 const t=lab8.task,views=profiles8.map(l=>{
  const key=key8(t,l),code=lab8.edits.get(key)??t.programs[l].start;
  try{return {l,code,status:lab8.edits.has(key)?'Edited':'Starter',g:Rules8.grade(t,l,code)}}catch(e){return {l,code,error:e.message}}
 });
 const rows=t.cells.map((cell,i)=>{
  const values=views.map(v=>v.g?.tests[i]);
  let agreement='Fix syntax';
  if(values.every(Boolean))agreement=values.slice(1).every(r=>!Rules8.combine(values[0].boxes,r.boxes,'NOT').length&&!Rules8.combine(r.boxes,values[0].boxes,'NOT').length)?'Same geometry':'Different';
  return [cell.label,...values.map(r=>!r?'—':r.ok?'Match':number8(r.omitted)+' missing · '+number8(r.added)+' extra'),agreement]
 });
 const report={exercise:t.id,units:'nm²',rows,profiles:views.map(v=>({profile:v.l,code:v.code,error:v.error,passed:v.g?.passed}))};
 wide('Compare drafts · '+t.title,paragraph('The three columns show missing and extra area in nm² against the reference. The last column compares the actual output regions to each other. Three identical mistakes can agree while all miss the target.'),
 table5(['Cell',...profiles8,'Across drafts'],rows),
 ...views.map(v=>reveal(v.l+' · '+(v.error?'Syntax error':v.status+' · '+v.g.passed+' / 4'),...(v.error?[line12(v.error,'aWarn12')]:[]),textBox('Current fragment',v.code),textBox('Reference fragment',t.programs[v.l].answer))),
 bar(...profiles8.map(k=>action('Edit '+k,()=>openRules8(t,k),'code')),action('Save comparison',()=>fileSave(t.id+'-comparison.json',JSON.stringify(report,null,2)),'down')))
}
$('projectsNav').onclick=()=>openProjects15();
$('search').addEventListener('focus',()=>{if(!$('projectsView').hidden)navigate('all')});

