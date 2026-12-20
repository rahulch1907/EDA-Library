'use strict';
const H10=seed.hierarchy10;
const lab10={task:null,report:null,path:'',tab:'Pins',right:'',local:null,undo:[]};
const custom10=()=>lab10.task===lab10.local;
const key10=t=>'hierarchy-'+t.id;
const passed10=()=>H10.tasks.filter(t=>done.has(key10(t))).length;
function openHierarchy10(){
 if(busy)return;
 $('finalNav').classList.remove('selected');$('proNav').classList.remove('selected');$('advancedNav').classList.remove('selected');$('qualNav').classList.remove('selected');$('workNav').classList.remove('selected');$('opNav').classList.remove('selected');$('fieldView').hidden=true;$('fieldNav').classList.remove('selected');$('projectsView').hidden=true;$('projectsNav').classList.remove('selected');$('academyView').hidden=true;$('academyNav').classList.remove('selected');$('matchingView').hidden=true;mobile(false);closePop();
 for(const k of ['catalogView','runView','pdkView','ppaView','pvView','rulesView','extractView'])$(k).hidden=true;
 document.querySelectorAll('[data-nav],#areas button,.benchNav button').forEach(b=>b.classList.remove('selected'));
 $('hierarchyView').hidden=false;$('hierarchyNav').classList.add('selected');
 if(!lab10.task)choose10(H10.tasks[0]);else draw10();
 window.scrollTo(0,0)
}
function hide10(){document.querySelectorAll('#side [id^=hub].selected').forEach(x=>x.classList.remove('selected'));$('finalNav').classList.remove('selected');$('proNav').classList.remove('selected');$('advancedNav').classList.remove('selected');$('qualNav').classList.remove('selected');$('workNav').classList.remove('selected');$('opNav').classList.remove('selected');$('fieldView').hidden=true;$('fieldNav').classList.remove('selected');$('projectsView').hidden=true;$('projectsNav').classList.remove('selected');$('academyView').hidden=true;$('academyNav').classList.remove('selected');$('matchingView').hidden=true;$('matchingNav').classList.remove('selected');$('hierarchyView').hidden=true;$('hierarchyNav').classList.remove('selected')}
function choose10(t){
 const s=lab10;
 s.task=t;s.undo=[];s.path=t.path;s.tab='Pins';
 const draft=custom10()?t.right:recall('hierarchy10-'+t.id,t.right);
 try{apply10(draft,draft===t.right?t.box:'',false)}
 catch{apply10(t.right,t.box,false)}
 closePop();window.scrollTo(0,0)
}
function apply10(text,box='',remember=true){
 const s=lab10;
 let z;
 try{z=hierarchy10(s.task.left,text,box)}
 catch(e){
  if(!box||!e.message.includes('instantiated child cell'))throw e;
  z=hierarchy10(s.task.left,text)
 }
 if(remember&&text!==s.right){s.undo.push(s.right);if(s.undo.length>20)s.undo.shift()}
 s.right=text;s.report=z;
 if(custom10())s.task.right=text;
 else savePref('hierarchy10-'+s.task.id,text);
 const here=z.nodes.find(n=>n.path===s.path);
 if(!here||remember&&!here.diff.length&&z.issues.length)s.path=z.issues[0]?.path||'(top)';
 const selected=z.nodes.find(n=>n.path===s.path);
 s.tab=selected?.devices.some(d=>d.changed)&&!selected.diff.some(i=>i.field==='Cell')?'Devices':'Pins';
 draw10()
}
function switch10(path,tab){
 const s=lab10,n=s.report.nodes.find(n=>n.path===path);
 s.path=path;s.tab=tab||(n.devices.some(d=>d.changed)?'Devices':'Pins');draw10();
 if(matchMedia('(max-width:760px)').matches)$('focus10').scrollIntoView({block:'start'})
}
function list10(){
 const items=[...H10.tasks,...(lab10.local?[lab10.local]:[])];
 wide('Hierarchy exercises · '+passed10()+' of '+H10.tasks.length+' passed',
  paragraph('Choose a case. The schematic stays fixed while you edit a training copy of the extracted netlist.'),
  table5(['Exercise','Topic','History'],items.map((t,i)=>[btn((t===lab10.local?'':(i+1)+' · ')+t.title,null,'textBtn',()=>choose10(t)),t.topic,t===lab10.local?'This tab':status4(done.has(key10(t))?'match':'pending',done.has(key10(t))?'Passed':'Practice')])),
  action('My progress',progressPanel,'chart'))
}
function guide10(){
 wide('Hierarchical LVS guide',
  block('Follow one pin','Start with XR in the instance tree. Read the schematic and extracted nets on either side of pin I. The smaller text shows where each net ends up at the top or in its parent.'),
  block('Repair a training copy','Choose Edit line to select the call. For the first exercise, change XR A Y1 VP VN BUF to XR B Y1 VP VN BUF. Choose Check repair. On a real chip, correct the source design and extract it again.'),
  block('Read both results','The hierarchy audit compares exact paths, ordered formal pins, local names and device cards. Flat comparison checks the circuit separately and allows internal net renaming. A complete pass requires both.'),
  block('Test your coverage','Choose Box on a child cell to keep its connections visible and skip its contents across all copies. Full depth restores the hidden devices. A partial comparison never earns credit.'),
  reveal('Guide and CLI reference',textBox('Guide',H10.guide)),bar(action('Save guide',()=>fileSave('HIERARCHY_GUIDE.md',H10.guide),'down'),action('Exercises',list10,'list')))
}
function handoff10(){
 const s=lab10;
 if(desk7.drafts.has('local')&&!confirm('Replace the local comparison pair in PV studio?'))return;
 desk7.drafts.set('local',{left:s.task.left,right:s.right,opts:{swap:false,parallel:false,series:false,tol:0}});
 desk7.id='local';desk7.focus=0;desk7.area='Findings';desk7.tab='LVS comparison';openPV7()
}
function files10(){
 const s=lab10;
 wide('Hierarchy files',paragraph('Save the current inputs and report, or run the same checks from a terminal. The full ZIP includes the exercise folders in LVS_Hierarchy.'),
 bar(action('Schematic',()=>fileSave('reference.sp',s.task.left),'down'),action('Extracted',()=>fileSave('extracted.sp',s.right),'down'),action('Audit JSON',()=>fileSave('hierarchy.json',JSON.stringify(s.report,null,2)),'down')),
 textBox('Node.js 18+ · from the download folder','node hierarchy.cjs reference.sp extracted.sp'+(s.report.box?' --box '+s.report.box:'')),
 bar(action('Save CLI',()=>fileSave('hierarchy.cjs',H10.cli),'down'),action('Compare in PV',handoff10,'shield')))
}
function editor10(local=false,line,refLine){
 const s=lab10,msg=msg6(),ext='.sp,.spi,.cdl,.cir,.txt',pair=make('div','v7pair hEdit10');
 const a=source7('Schematic',local?'':s.task.left,ext,msg),b=source7('Extracted',local?'':s.right,ext,msg);
 if(!local&&!custom10())b.box.querySelector('.actions').remove();
 if(!local){a.code.readOnly=true;a.box.querySelector('.actions').remove();a.box.querySelector('strong').textContent='Schematic · read only'}
 pair.append(a.box,b.box);
 function submit(){
  try{
   const left=a.code.value,right=b.code.value;
   if(local){
    const z=hierarchy10(left,right);
    s.local={id:'local',title:'Local comparison',topic:'Local pair',left,right,box:'',path:z.issues[0]?.path||'(top)',goal:'Inspect the two files in this tab. Use Files to save a copy before closing.'};
    choose10(s.local);return
   }
   apply10(right,s.report.box);closePop();verify10()
  }catch(e){msg.textContent=e.message}
 }
 const tools=bar(action(local?'Compare files':'Check repair',submit,'check',true),action('Cancel',closePop));
 if(!local&&!custom10())tools.append(btn('Hint','help','textBtn',()=>{msg.textContent=s.task.hint}));
 wide(local?'Open a netlist pair':'Edit extracted netlist',
  paragraph(local?'Load or paste two small, self-contained SPICE examples. Use one root .SUBCKT per file. Local inputs stay in this tab.':'Change the right-hand copy. A shared definition affects every instance that calls it.'),pair,msg,tools);
 function focusLine(code,n){
  const lines=code.value.split('\n'),index=Math.min(lines.length-1,Math.max(0,(n||1)-1)),start=lines.slice(0,index).reduce((v,l)=>v+l.length+1,0);
  code.setSelectionRange(start,start+lines[index].length);
  code.scrollTop=Math.max(0,index*parseFloat(getComputedStyle(code).lineHeight)-code.clientHeight/2)
 }
 if(!local){
  const i=s.report.issues.find(d=>refLine?d.left===refLine:d.path===s.path)||s.report.issues[0];
  b.code.focus({preventScroll:true});
  const source=refLine||i?.left,missing=!line&&!i?.right&&i?.field==='Instance';
  const target=line||i?.right||source||1;
  focusLine(a.code,source);focusLine(b.code,target);
  if(missing){
   b.code.setSelectionRange(b.code.selectionStart,b.code.selectionStart);
   msg.textContent='Insert the missing call on a new line before the parent’s .ENDS. Compare schematic line '+source+'.'
  }else if(line||i)msg.textContent='Check extracted line '+target+' against schematic line '+(source||line)+'.'
 }
}
function verify10(){
 const s=lab10,z=s.report;
 if(z.state==='Match'){
  if(!custom10()){done.add(key10(s.task));savePref('done3',[...done]);draw10()}
  const next=custom10()?null:H10.tasks[H10.tasks.indexOf(s.task)+1];
  popup('Full match',paragraph(s.task.why||'Names, bindings, supported devices and flat connectivity agree.'),
   block('Checked at full depth',z.nodes.length+' instances including the top and '+z.counts[0]+' devices per side.'),
   bar(action(next?'Next exercise':'Exercises',()=>next?choose10(next):list10(),'list',true),action('Inspect result',closePop,'search')));return
 }
 const issue=z.issues[0];
 popup(z.box?'Partial check':'Repair needs review',
  paragraph(z.box?z.box+' is boxed. '+z.skipped[1]+' extracted devices were skipped. Restore full depth before verification.':z.issues.length+' hierarchy differences. Flat comparison returned '+z.flat+'.'),
  ...(issue?[block(issue.path+' · '+issue.field,'Schematic '+issue.from+' · Extracted '+issue.to)]:[]),
  bar(z.box?action('Full depth',()=>{closePop();apply10(s.right)},'layers',true):action('Inspect findings',()=>{closePop();switch10(issue?.path||s.path,'Findings')},'list',true),action('Edit again',()=>editor10(),'code')))
}
function history10(){
 const s=lab10;
 popup('Reset this exercise?',paragraph('Restore the original extracted netlist. Any previous pass stays in My progress.'),
 bar(action('Reset exercise',()=>{closePop();s.path=s.task.path;apply10(s.task.right,s.task.box)},'history',true),action('Cancel',closePop)))
}
function tree10(z){
 const box=make('section','rPanel hTree10'),head=make('div','rPanelTop'),list=make('div','hTreeList10');
 head.append(make('h2','','Instance tree'),make('small','',z.nodes.length+' visible'));
 for(const n of z.nodes){
  const b=make('button','hNode10'),name=n.path==='(top)'?'Top':n.path.split('/').at(-1);
  b.style.setProperty('--level',Math.min(n.depth,5));
  b.setAttribute('aria-pressed',n.path===lab10.path);
  b.title=n.path+' · '+n.cell;
  b.onclick=()=>switch10(n.path);
  const data=make('span','hNodeText10');
  data.append(make('strong','',name),make('span','',n.cell));
  b.append(data);
  if(n.diff.length)b.append(make('span','hNumber10',String(n.diff.length)));
  else if(n.cut)b.append(make('span','hBox10','Box'));
  else if(n.pins.some(p=>p.inherited))b.append(make('small','','Via parent'));
  list.append(b)
 }
 const note=make('small','','Counts show changes at each path. A shared edit can affect several paths.');
 box.append(head,list,note);
 return box
}
function pins10(n,box){
 if(!n.pins.length){box.append(paragraph(n.diff.length?'This path has no paired interface. Inspect the missing instance in Findings.':'This cell has no external pins.'));return}
 const grid=make('div','hPins10'),head=make('div','hTrace10 hLegend10');
 head.append(...['Schematic','Pin','Extracted'].map(k=>make('span','',k)));grid.append(head);
 function terminal(p){
  const v=make('div','hPort10');v.append(make('strong','',p?.actual||'—'));
  if(p)v.append(make('small','',p.actual===p.net?'Direct':p.net));return v
 }
 for(const p of n.pins){
  const row=make('div','hTrace10'+(p.actual||p.formal?' changed':p.inherited?' inherited':''));
  const center=make('div','hSocket10'),pin=make('span','',p.formal?(p.x?.name||'—')+' / '+(p.y?.name||'—'):p.x.name);
  center.append(pin);row.append(terminal(p.x),center,terminal(p.y));
  if(p.actual||p.formal||p.inherited)row.append(make('small','hFlag10',p.formal?'Formal pin changed':p.actual?'Different connection':'Inherited from parent'));
  grid.append(row)
 }
 box.append(grid);
 const parent=n.path.includes('/')?n.path.slice(0,n.path.lastIndexOf('/')):'(top)';
 const info=make('div','rPanelTop');
 info.append(make('small','','Each net appears above its resolved connection.'));
 if(n.depth)info.append(btn('Inspect parent','nodes','textBtn',()=>switch10(parent,'Pins')));
 box.append(info)
}
function devices10(n,box){
 if(n.cut){box.append(paragraph('The cell contents are hidden. Select Full depth to restore the device comparison.'));return}
 if(!n.devices.length){box.append(paragraph('No direct device cards at this path. Choose a child in the tree to inspect its devices.'));return}
 const fmt=d=>d?[d.model,...d.resolved].filter(Boolean).join(' ')+'\n'+Object.entries(d.props).map(([k,v])=>k+'='+v).join(' '):'Missing';
 const table=table5(['Device','Schematic','Extracted'],n.devices.map(d=>[
  btn(d.id+(d.changed?' · Edit':' '),null,'textBtn',()=>editor10(false,d.y?.line,d.x?.line)),
  make('code','hDevice10',fmt(d.x)),make('code','hDevice10'+(d.changed?' hWarn10':''),fmt(d.y))
 ]));
 box.append(table,make('small','','MOS order is D G S B. Values use base SI units. Select the device name to inspect its line.'))
}
function findings10(z,box){
 if(!z.issues.length){box.append(paragraph(z.box?'No differences on the visible boundaries. Hidden devices still need a full check.':'No hierarchy differences. Flat comparison returned '+z.flat+'.'));return}
 const list=table5(['Path','Field','Reference','Extracted','Source'],z.issues.slice(0,240).map(i=>[
  btn(i.path,null,'textBtn',()=>switch10(i.path)),i.field,i.from,i.to,
  btn(i.right?'Line '+i.right:'Missing',null,'textBtn',()=>editor10(false,i.right,i.left))
 ]));
 box.append(list,make('small','',z.issues.length>240?'Showing 240 findings. Download Audit JSON for the full list.':'Choose a path to trace it or a line to edit the extracted copy.'))
}
function detail10(z,n){
 const panel=make('section','rPanel hDetail10'),head=make('div','rPanelTop'),s=lab10;panel.id='focus10';
 const label=make('div','hTitle10');
 label.append(make('small','',n.cell+(n.cut?' · Boxed':'')),make('h2','',n.path==='(top)'?'Top level':n.path));
 head.append(label);
 if(n.depth&&!z.box&&z.cells.includes(n.cell))head.append(btn('Box '+n.cell,'layers','textBtn',()=>apply10(s.right,n.cell)));
 if(z.box)head.append(btn('Full depth','layers','textBtn',()=>apply10(s.right)));
 const tabs=segment8('Instance details',[['Pins','Pins'],['Devices','Devices'],['Findings','Findings · '+z.issues.length]],s.tab,t=>switch10(n.path,t));
 panel.append(head,tabs);
 if(s.tab==='Findings')findings10(z,panel);
 else if(s.tab==='Devices')devices10(n,panel);
 else pins10(n,panel);
 const change=n.diff[0],foot=make('div','hBottom10');
 if(change&&s.tab!=='Findings'){
  const msg=make('div','hChange10');
  msg.append(make('span','',change.field+' · Expected '+change.from+', found '+change.to),
   btn(change.right?'Edit line '+change.right:'Add instance','code','textBtn',()=>editor10(false,change.right,change.left)));
  foot.append(msg)
 }
 const actions=bar(action('Edit netlist',()=>editor10(),'code'),action(z.state==='Match'?'Verify match':'Verify repair',verify10,'check',true));
 if(!custom10())actions.prepend(btn('Hint','help','textBtn',()=>popup('Hint · '+s.task.title,paragraph(s.task.hint),action('Back to trace',closePop,'nodes'))));
 foot.append(actions);panel.append(foot);return panel
}
function draw10(){
 const root=$('hierarchyView'),s=lab10,z=s.report,t=s.task;
 const crumb=make('div','rTitle'),head=make('div','rHeading');
 crumb.append(btn('Library','grid','textBtn',()=>navigate('all')),make('span','','/'),make('span','','Physical verification'));
 head.append(bar(make('h1','','Hierarchical LVS'),btn(passed10()+' / '+H10.tasks.length+' passed','list','textBtn xProgress9',list10)),bar(btn('Guide','help','textBtn',guide10),action('Files',files10,'folder'),action('Open pair',()=>editor10(true),'up')));
 const tools=make('div','rsToolbar8'),pick=btn((custom10()?'':(H10.tasks.indexOf(t)+1)+' · ')+t.title,null,'btn hPick10',list10);
 pick.insertAdjacentHTML('beforeend',icon('chevron'));pick.setAttribute('aria-haspopup','dialog');
 tools.append(pick,bar(status4(z.state==='Match'?'match':z.box?'pending':'error',z.box?'Partial · '+z.box:z.state),make('small','','Flat · '+z.flat),make('small','',z.counts[1]+' devices checked')));
 const goal=make('section','rsGoal8');goal.append(make('strong','',t.topic),make('span','',t.goal));
 const layout=make('div','hGrid10'),n=z.nodes.find(n=>n.path===s.path)||z.nodes[0];
 layout.append(tree10(z),detail10(z,n));
 const bottom=make('div','pdFooter'),links=bar();
 if(s.undo.length)links.append(btn('Undo edit','history','textBtn',()=>{const v=s.undo.pop();apply10(v,'',false)}));
 if(!custom10())links.append(btn('Reset exercise','history','textBtn',history10));
 links.append(btn('Queue 8 Python labs','terminal','textBtn',()=>launchSelection(runnable.filter(r=>r.v10))),btn('Compare in PV','shield','textBtn',handoff10));
 bottom.append(make('small','','Training examples · Exact path audit · No signoff'),links);
 const extra=[];
 if(z.box){
  const warn=make('div','hChange10 hCoverage10');
  warn.append(make('span','',z.box+' boxed · '+z.skipped[1]+' extracted devices skipped. Full depth is required to pass.'),action('Restore full depth',()=>apply10(s.right),'layers'));extra.push(warn)
 }
 root.replaceChildren(crumb,head,tools,goal,...extra,layout,bottom);
 const row=root.querySelector('.hNode10[aria-pressed=true]');
 if(row)row.parentElement.scrollTop=Math.max(0,row.offsetTop-row.parentElement.clientHeight/2)
}
$('hierarchyNav').onclick=openHierarchy10;
$('search').addEventListener('focus',()=>{if(!$('hierarchyView').hidden)navigate('all')});
