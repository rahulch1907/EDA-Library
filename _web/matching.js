'use strict';
const matchPack11=seed.matching11;
const matchLab11={t:null,enabled:[],choice:-1,tab:'Devices',local:null,report:null,viewFixed:false};
const local11=()=>matchLab11.local===matchLab11.t;
const passed11=()=>matchPack11.tasks.filter(t=>done.has('matching-'+t.id)).length;
const width11=d=>d.props?.W||0;
const num11=x=>Number(x.toPrecision(6)).toString();
const quantity11=(k,v)=>['W','L'].includes(k)?num11(v*1e9)+' nm':k==='R'?num11(v)+' Ω':k==='C'?num11(v*1e15)+' fF':String(v);
function openMatching11(){
 if(busy)return;
 mobile(false);closePop();
 for(const k of ['fieldView','projectsView','academyView','catalogView','runView','pdkView','ppaView','pvView','rulesView','extractView','hierarchyView'])$(k).hidden=true;
 document.querySelectorAll('[data-nav],#areas button,.benchNav button').forEach(b=>b.classList.remove('selected'));
 $('matchingView').hidden=false;$('matchingNav').classList.add('selected');
 if(!matchLab11.t)load11(matchPack11.tasks[0]);else draw11();
 window.scrollTo(0,0)
}
function load11(t){
 const s=matchLab11;
 s.t=t;s.viewFixed=false;s.tab='Devices';s.choice=-1;s.enabled=[];
 if(!local11()){
  const v=recall('match11-'+t.id,{});
  if(Array.isArray(v?.enabled))s.enabled=switches11.map(r=>r[0]).filter(k=>v.enabled.includes(k));
  if(Number.isInteger(v?.choice)&&t.choices[v.choice])s.choice=v.choice
 }
 closePop();draw11();window.scrollTo(0,0)
}
function remember11(){
 const s=matchLab11;
 if(!local11()&&!s.viewFixed)savePref('match11-'+s.t.id,{enabled:s.enabled,choice:s.choice})
}
function pick11(){
 const rows=matchPack11.tasks.map((t,i)=>[btn((i+1)+' · '+t.title,null,'textBtn',()=>load11(t)),t.topic,status4(done.has('matching-'+t.id)?'match':'pending',done.has('matching-'+t.id)?'Passed':'Practice')]);
 if(matchLab11.local)rows.push([btn('Local pair',null,'textBtn',()=>load11(matchLab11.local)),'Custom','This tab']);
 wide('Device matching · '+passed11()+' of '+matchPack11.tasks.length+' passed',paragraph('Choose a comparison. Some exercises require you to identify a genuine mismatch.'),table5(['Exercise','Topic','History'],rows),action('My progress',progressPanel,'chart'))
}
function guide11(){
 wide('Device matching guide',
  block('First exercise','Read the two extracted widths, turn on Parallel & M and compare the resulting device with the reference. Choose a diagnosis and check it.'),
  block('Follow the exercise policy','Start with every switch off. Enable only the operations the case calls for. A numerical match can hide an illegal swap. A mismatch can be the correct answer.'),
  block('Read the diagrams','Each bar represents one MOS card. Segments show fingers and the badge gives M. The drawn length represents effective width across copies. Switching to Log shows intermediate widths. Select a card to inspect its original lines.'),
  block('Try a local pair','Open pair accepts two small SPICE examples with a named .SUBCKT root. Select how W is defined in both files. Inputs stay in this tab. The model is for teaching and assumes one common policy on both sides.'),
  reveal('Detailed guide and terminal examples',textBox('Guide',matchPack11.guide)),bar(action('Save guide',()=>fileSave('MATCHING_GUIDE.md',matchPack11.guide),'down'),action('Exercises',pick11,'list')))
}
function editPair11(){
 const s=matchLab11,msg=msg6(),pair=make('div','v7pair hEdit10'),ext='.sp,.spi,.cdl,.cir,.txt';
 const a=source7('Schematic',s.t.left,ext,msg),b=source7('Extracted',s.viewFixed?s.t.fixed:s.t.right,ext,msg);
 const unit=selectList('W convention',[['total','W is total per copy'],['finger','W is per finger']],()=>{},s.t.unit);
 pair.append(a.box,b.box);
 wide('Compare a local pair',paragraph('Edit the example or load two small SPICE fragments. Use one .SUBCKT root with named ports per side. Both decks must share the same width convention. A new pair replaces the previous local pair in this tab.'),unit,pair,msg,
 bar(action('Compare pair',()=>{
  try{
   const left=a.code.value,right=b.code.value;
   compare11(left,right,{unit:unit.value,enabled:[]});
   s.local={left,right,unit:unit.value,title:'Local pair',topic:'Your files',goal:'Try a policy and inspect each reduction. Save the report before leaving this tab.'};
   load11(s.local)
  }catch(e){msg.textContent=e.message}
 },'check',true),action('Cancel',closePop)))
}
function files11(){
 const s=matchLab11,t=s.t,z=s.report;
 const json=(name,x)=>fileSave(name,JSON.stringify(x,null,2)+'\n');
 wide('Matching files',paragraph('Download the current inputs, active settings and comparison report. The full archive includes all exercise pairs plus Tcl and Bash batch checks in LVS_Matching.'),
 bar(action('Reference',()=>fileSave('reference.sp',t.left),'down'),action(s.viewFixed?'Corrected':'Extracted',()=>fileSave(s.viewFixed?'corrected.sp':'extracted.sp',s.viewFixed?t.fixed:t.right),'down'),action('Policy',()=>json('policy.json',z.policy),'down'),action('Report',()=>json('comparison.json',z),'down')),
 textBox('Node.js 18+ · from the download folder','node match.cjs reference.sp '+(s.viewFixed?'corrected':'extracted')+'.sp policy.json'),
 bar(action('Save CLI',()=>fileSave('match.cjs',matchPack11.cli),'down'),action('Save guide',()=>fileSave('MATCHING_GUIDE.md',matchPack11.guide),'down')))
}
function inspectCard11(d,i){
 const s=matchLab11,t=s.t,lines=(i?s.viewFixed?t.fixed:t.right:t.left).split(/\r?\n/);
 const sources=d.sources.map(p=>'L'+p.line+'   '+lines[p.line-1]).join('\n');
 const details=Object.entries(d.props).map(([k,v])=>k+' = '+quantity11(k,v)).join('   ');
 const pins=d.nets.map((k,j)=>(d.kind==='M'?['D','G','S','B'][j]:j+1)+' · '+k).join('     ');
 popup((i?'Extracted':'Schematic')+' · '+d.name,textBox('Source cards',sources),block(d.model||d.kind,details),block('Terminals',pins),bar(action('View SPICE',()=>{closePop();selectTab11('SPICE')},'code'),action('Close',closePop)))
}
function total11(d,unit){return width11(d)*d.props.M*(unit==='finger'?d.props.NF:1)}
function strip11(d,unit,max,i){
 const isMos=d.kind==='M',label=isMos?'Effective width '+quantity11('W',total11(d,unit)):quantity11(d.kind,d.props[d.kind]);
 const {svg,paint}=svg7(286,28,label);
 svg.setAttribute('role','img');svg.classList.add('mStrip11');
 const color=i?'var(--teal11)':'var(--violet11)';
 if(isMos){
  const w=280*total11(d,unit)/max,n=Math.min(24,d.props.NF),step=w/n;
  paint('rect',{x:3,y:4,width:280,height:20,rx:6,fill:'var(--field)'});
  paint('rect',{x:3,y:4,width:w,height:20,rx:Math.min(w/2,6),fill:color});
  for(let k=1;k<n;k++)paint('line',{x1:3+k*step,x2:3+k*step,y1:4,y2:24,stroke:'var(--card)','stroke-width':Math.min(3,step*.2)})
 }else{
  const path=d.kind==='R'?'M8 14H88l7 -9 12 18 12 -18 12 18 12 -18 12 18 12 -18 12 18 12 -18 7 9H278':'M8 14H138M138 3V25M148 3V25M148 14H278';
  paint('path',{d:path,stroke:color,fill:'none','stroke-width':2.5,'stroke-linejoin':'round'});
  for(const x of [8,278])paint('circle',{cx:x,cy:14,r:4,fill:color})
 }
 return svg
}
function deviceView11(container,z){
 const pair=make('div','mPair11'),unit=z.policy.unit;
 const maxW=Math.max(1e-30,...z.sides.flatMap(s=>s.list.filter(d=>d.kind==='M').map(d=>total11(d,unit))));
 z.sides.forEach((side,i)=>{
  const pane=make('div','mSide11'),title=make('div','rPanelTop');
  title.append(make('strong','',i?(matchLab11.viewFixed?'Corrected':'Extracted'):'Schematic'),make('small','',side.devices.length===side.list.length?side.list.length+' card'+(side.list.length===1?'':'s'):side.devices.length+' into '+side.list.length));
  pane.append(title);
  for(const d of side.list){
   const card=make('button','mDevice11'),head=make('div','mNames11'),isMos=d.kind==='M',p=d.props;
   const val=isMos?quantity11('W',total11(d,unit)):quantity11(d.kind,p[d.kind]);
   head.append(make('strong','',d.name),make('strong','',val));
   card.append(head,strip11(d,unit,maxW,i));
   if(isMos)card.append(make('span','mModel11',d.model+' · L '+quantity11('L',p.L)+' · NF '+p.NF+' · M '+p.M));
   const nets=d.nets.map((v,j)=>(isMos?['D','G','S','B'][j]:(j+1))+' '+v).join('   ');
   card.append(make('span','mNets11',nets));card.title='Inspect original cards';card.onclick=()=>inspectCard11(d,i);pane.append(card)
  }
  pair.append(pane)
 });
 container.append(pair);
 if(z.sides.some(s=>s.list.some(d=>d.kind==='M')))container.append(make('small','','Bars show effective W, including copies. Dividers show NF up to 24. Select a card for its source.'))
}
function logView11(container,z){
 const rows=[];
 z.sides.forEach((d,i)=>d.steps.forEach(r=>{
  const k=r.props.W?'W':r.props.R?'R':'C';
  rows.push([i?'Extracted':'Schematic',r.mode,r.name,quantity11(k,r.props[k])])
 }));
 for(const name of z.swaps)rows.push(['Extracted','D/S permutation',name,'Reversed']);
 if(rows.length)container.append(table5(['Side','Operation','Device','Result'],rows));
 else container.append(paragraph('No reduction or reversed terminal mapping was applied. Check each model, dimension and terminal before grouping.'));
 if(z.values.length){
  const fields=z.values.filter(v=>v.delta!==0||!['M','NF'].includes(v.k));
  container.append(make('strong','','Matched topology · property checks'),table5(['Property','Reference','Extracted','Change','Band'],fields.map(v=>[v.left+' · '+v.k,quantity11(v.k,v.ref),quantity11(v.k,v.actual),num11(v.delta)+'%',status4(v.ok?'match':'error',(v.ok?'Within ':'Outside ')+v.band+'%')])))
 }
 if(z.findings.length)container.append(reveal(z.findings.length+' comparison findings',...z.findings.slice(0,12).map(d=>block(d.type,d.detail))))
}
function selectTab11(key){matchLab11.tab=key;draw11();document.querySelector('#matchingView .rsSegments8 [aria-pressed=true]')?.focus({preventScroll:true})}
function comparePanel11(z){
 const s=matchLab11,box=make('section','rPanel mVisual11'),header=make('div','rPanelTop');
 header.append(make('h2','','Device comparison'),status4(z.state==='Match'?'match':'error',z.state));
 box.append(header,segment8('Comparison view',[['Devices','Devices'],['Log','Log · '+(z.sides.reduce((n,d)=>n+d.steps.length,0)+z.swaps.length)],['SPICE','SPICE']],s.tab,selectTab11));
 const body=make('div','mBody11');
 if(s.tab==='Devices')deviceView11(body,z);
 else if(s.tab==='Log')logView11(body,z);
 else{
  const listing=make('div','mDecks11');
  listing.append(textBox('Schematic',s.t.left),textBox(s.viewFixed?'Corrected':'Extracted',s.viewFixed?s.t.fixed:s.t.right));
  body.append(listing)
 }
 box.append(body);
 const foot=make('div','mExplain11');foot.setAttribute('role','status');
 const v=z.values.find(q=>!q.ok)||z.values.find(q=>Math.abs(q.delta)>1e-10);
 let message=z.state==='Match'?'All supported properties and connections agree under these settings.':'Review the terminal nets and grouping rules.';
 if(z.state==='Inconclusive')message='Comparison budget reached. Choose a smaller circuit.';
 else if(v){
  const delta=quantity11(v.k,Math.abs(v.actual-v.ref));
  message=v.k+' change · '+delta+' / '+quantity11(v.k,v.ref)+' = '+num11(Math.abs(v.delta))+'% · '+(v.ok?'within ':'outside ')+v.band+'% tolerance.'
 }
 else if(z.sides[0].list.length!==z.sides[1].list.length)message='Different counts after reduction. Compare the remaining branches.';
 else if(z.state!=='Match'&&z.findings[0])message=z.findings[0].detail;
 if(s.tab==='Devices'&&z.state!=='Match'&&z.sides[0].list.length!==z.sides[1].list.length&&s.enabled.includes('parallel')){
  const group=z.sides.find(a=>a.list.filter(d=>d.kind==='M').length===2);
  if(group){
   const [a,b]=group.list.filter(d=>d.kind==='M');
   const fields=['D','G','S','B'];
   const different=fields.filter((k,i)=>a.nets[i]!==b.nets[i]);
   if(a.model!==b.model)different.push('model');
   if(a.props.L!==b.props.L)different.push('L');
   if(a.props.NF!==b.props.NF)different.push('NF');
   if(different.length)message='Compare '+a.name+' and '+b.name+' · Different '+different.join(', ')+'. Inspect each source card.'
  }
 }
 foot.append(make('strong','','Result · '+z.state),make('span','',message));
 box.append(foot);return box
}
function reset11(){
 const s=matchLab11;s.enabled=[];s.choice=-1;s.viewFixed=false;s.tab='Devices';remember11();draw11()
}
function optionPanel11(z){
 const s=matchLab11,box=make('section','rPanel mControls11'),head=make('div','rPanelTop');
 head.append(make('h2','','Comparison settings'),btn('Reset','history','textBtn',reset11));
 box.append(head,make('small','',s.t.unit==='finger'?'W is per finger · W × NF × M':'W is total per copy · W × M'));
 const list=make('div','mToggles11');
 for(const [key,label,detail] of switches11){
  const b=make('button','mToggle11'),info=make('span','');
  info.append(make('strong','',label),make('small','',detail));
  const dot=make('span','mTrack11');dot.setAttribute('aria-hidden','true');
  b.id='opt11-'+key;b.setAttribute('aria-label',label);b.setAttribute('role','switch');b.setAttribute('aria-checked',s.enabled.includes(key));b.append(info,dot);
  b.onclick=()=>{
   s.enabled=s.enabled.includes(key)?s.enabled.filter(v=>v!==key):[...s.enabled,key];remember11();draw11();$(b.id).focus({preventScroll:true})
  };
  list.append(b)
 }
 box.append(list);
 if(!local11()&&z.state==='Match'&&s.enabled.some(k=>!s.t.policy.includes(k)))box.append(make('small','mCaution11','Review the exercise policy. An extra option may hide a difference.'));
 if(local11()&&s.enabled.includes('swap'))box.append(make('small','mCaution11','Swap applies to every MOS model. Verify that all are symmetric.'));
 return box
}
function fixed11(fixed){
 const s=matchLab11;
 closePop();s.viewFixed=fixed;s.enabled=[...s.t.policy];s.tab='Devices';draw11();window.scrollTo(0,0)
}
function checkDecision11(){
 const s=matchLab11,t=s.t,g=grade11(t,s.enabled,s.choice);
 const names=list=>list.map(k=>switches11.find(r=>r[0]===k)[1]).join(', ');
 if(!g.pass){
  const reasons=[];
  if(g.extra.length)reasons.push(block('Extra settings',names(g.extra)+'. Disable operations outside the exercise policy.'));
  if(g.missing.length)reasons.push(block('Missing check',t.hint));
  if(!g.correct&&!g.missing.length&&!g.extra.length)reasons.push(block('Read the result again',t.hint));
  popup('Review your diagnosis',...reasons,bar(action('Back to case',closePop,'history',true),action('Inspect log',()=>{closePop();selectTab11('Log')},'list')));return
 }
 done.add('matching-'+t.id);savePref('done3',[...done]);draw11();
 const next=matchPack11.tasks[matchPack11.tasks.indexOf(t)+1],buttons=bar();
 if(t.fixed)buttons.append(action('Compare corrected pair',()=>fixed11(true),'check'));
 buttons.append(action(next?'Next exercise':'All exercises',()=>next?load11(next):pick11(),'list',true));
 popup('Passed · '+(t.fixed?'Fault identified':'Equivalent under policy'),paragraph(t.why),buttons)
}
function diagnosis11(){
 const s=matchLab11,t=s.t,box=make('section','rPanel mDiagnosis11'),head=make('div','rPanelTop');
 if(s.viewFixed){
  head.append(make('h2','','Corrected pair'),btn('Original pair','history','textBtn',()=>fixed11(false)));
  box.append(head,paragraph(t.why));
  const next=matchPack11.tasks[matchPack11.tasks.indexOf(t)+1];
  if(next)box.append(bar(action('Next exercise',()=>load11(next),'list',true)));
  return box
 }
 const choices=make('div','mChoices11'),check=action('Check diagnosis',checkDecision11,'check',true);
 check.disabled=s.choice<0;
 head.append(make('h2','','What explains the result?'),bar(btn('Hint','help','textBtn',()=>popup('Hint · '+t.title,paragraph(t.hint),action('Back to case',closePop))),check));
 for(const [i,label] of t.choices.entries()){
  const item=make('button','mChoice11');
  item.append(make('span','',String.fromCharCode(65+i)),make('span','',label));item.setAttribute('aria-pressed',s.choice===i);
  item.onclick=()=>{s.choice=i;[...choices.children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));check.disabled=false;remember11()};choices.append(item)
 }
 box.append(head,choices);return box
}
function draw11(){
 const s=matchLab11,t=s.t,root=$('matchingView'),crumb=make('div','rTitle'),head=make('div','rHeading');
 const z=compare11(t.left,s.viewFixed?t.fixed:t.right,{unit:t.unit,enabled:[...s.enabled]});s.report=z;
 crumb.append(btn('Library','grid','textBtn',()=>navigate('all')),make('span','','/'),make('span','','Physical verification'));
 head.append(bar(make('h1','','Device matching'),btn(passed11()+' / '+matchPack11.tasks.length+' passed','list','textBtn xProgress9',pick11)),bar(btn('Guide','help','textBtn',guide11),action('Files',files11,'folder'),action('Open pair',editPair11,'up')));
 const tools=make('div','rsToolbar8'),pick=btn((local11()?'':(matchPack11.tasks.indexOf(t)+1)+' · ')+t.title,null,'btn mPicker11',pick11);
 pick.insertAdjacentHTML('beforeend',icon('chevron'));pick.setAttribute('aria-haspopup','dialog');
 tools.append(pick,bar(make('small','',s.viewFixed?'Corrected example':local11()?'Local comparison':'Use only the settings requested in this case.')));
 if(s.viewFixed)tools.lastChild.append(btn('Back to original','history','textBtn',()=>fixed11(false)));
 else if(t.fixed&&done.has('matching-'+t.id))tools.lastChild.append(btn('See correction','check','textBtn',()=>fixed11(true)));
 const brief=make('section','rsGoal8');brief.append(make('strong','',t.topic),make('span','',s.viewFixed?'Check how the repaired example compares with the same reference.':t.goal));
 const panels=make('div','mLayout11');panels.append(comparePanel11(z),optionPanel11(z));
 const foot=make('div','pdFooter');
 foot.append(make('small','','Teaching profiles · No foundry signoff'),bar(btn('Queue 8 Python labs','terminal','textBtn',()=>launchSelection(runnable.filter(r=>r.v11))),btn('Hierarchical LVS','nodes','textBtn',openHierarchy10),btn('PV studio','shield','textBtn',openPV7)));
 root.replaceChildren(crumb,head,tools,brief,panels,...(local11()?[]:[diagnosis11()]),foot)
}
$('matchingNav').onclick=openMatching11;
$('search').addEventListener('focus',()=>{if(!$('matchingView').hidden)navigate('all')});

