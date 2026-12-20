'use strict';
const RS8=seed.rules8,profiles8=Object.keys(RS8.styles);
const lab8={task:RS8.tasks[0],lang:'SVRF',i:0,view:'Difference',step:null,results:null,edits:new Map(),graded:new Map(),saved:false,hidden:new Set()};
const key8=(t=lab8.task,l=lab8.lang)=>'runset-'+t.id+'-'+l;
const names8=new Map(Object.entries(RS8.pairs).map(([name,pair])=>[pair,name]));
const keys8=RS8.tasks.flatMap(t=>profiles8.map(l=>key8(t,l)));
const ink8={'1/0':'#3cdda6','2/0':'#ff709f','3/0':'#9d85ff','4/0':'#71e4ff','5/0':'#f0a7ff','6/0':'#fff9cf','7/0':'#ffba50','10/0':'#56b8ff','10/1':'#f88cbe','11/0':'#ffcd57','12/0':'#b4a1ff','13/0':'#c1ff67'};
const number8=n=>n.toLocaleString('en-US');
const source8=()=>lab8.edits.get(key8())??lab8.task.programs[lab8.lang].start;
const completed8=()=>keys8.filter(k=>done.has(k)).length;
function readEdits8(data){
 guard(Array.isArray(data)&&data.length<=keys8.length&&data.every(x=>Array.isArray(x)&&x.length===2&&keys8.includes(x[0])&&typeof x[1]==='string'&&x[1].length<=8000),'Invalid fragment backup.');
 return new Map(data)
}
try{lab8.edits=readEdits8(recall('ruleDrafts8',[]));lab8.saved=true}catch{}
function save8(){
 const entries=[...lab8.edits];
 savePref('ruleDrafts8',entries);
 lab8.saved=JSON.stringify(recall('ruleDrafts8',null))===JSON.stringify(entries)
}
function openRules8(task=lab8.task,lang=lab8.lang){
 if(busy)return;
 mobile(false);closePop();
 for(const k of ['catalogView','runView','pdkView','ppaView','pvView'])$(k).hidden=true;
 hide10();$('extractView').hidden=true;$('extractNav').classList.remove('selected');$('rulesView').hidden=false;
 document.querySelectorAll('[data-nav],#areas button,#runNav,#pdkNav,#ppaNav,#pvNav').forEach(b=>b.classList.remove('selected'));
 $('rulesNav').classList.add('selected');
 if(lab8.task!==task||lab8.lang!==lang){lab8.task=task;lab8.lang=lang;lab8.i=0;lab8.hidden.clear();lab8.step=null;lab8.view='Difference'}
 drawRules8();window.scrollTo(0,0)
}
function choose8(t=lab8.task,lang=lab8.lang){openRules8(t,lang)}
function next8(){
 const i=RS8.tasks.indexOf(lab8.task);
 if(i===RS8.tasks.length-1)assignmentList8();else choose8(RS8.tasks[i+1])
}
function assignmentList8(){
 const list=table5(['Assignment','Topic',...profiles8],RS8.tasks.map(t=>[btn(t.title,null,'textBtn',()=>choose8(t)),t.topic,...profiles8.map(l=>{
  const passed=done.has(key8(t,l)),edited=lab8.edits.has(key8(t,l));
  return btn(passed?'Passed':edited?'Resume':'Start',passed?'check':null,'textBtn',()=>choose8(t,l))
 })]));
 wide('Assignments · '+completed8()+' of '+keys8.length+' passed',paragraph('Choose a profile to start or resume an assignment. A pass records a successful grade on all four cells. It stays in your history if you edit the fragment later.'),list,bar(action('Export or restore',files8,'folder'),action('My progress',progressPanel,'chart')))
}
function guide8(){
 const tab=lab8.lang,rows=[
  ['Map 1/0','LAYER MAP 1 DATATYPE 0 101\nLAYER A 101','layer_map 1 -datatype 0 101;\nlayer_def A 101;','A = assign({{1, 0}});'],
  ['Intersection','OUT = AND A B','and A B OUT;','OUT = and(A, B);'],
  ['Union','OUT = OR A B','cat A B OUT;','OUT = or(A, B);'],
  ['Subtract B','OUT = NOT A B','not A B OUT;','OUT = not(A, B);']
 ];
 const table=table5(['Operation',...profiles8],rows.map(([n,...r])=>[n,...r.map(t=>make('code','rsCode8',t))]));
 const pair=lab8.task.cells[lab8.i].layers;
 const list=table5(['Name','Layer / datatype','Rectangles'],Object.entries(pair).map(([k,r])=>[names8.get(k),k,r.length]));
 wide('Runset syntax',paragraph('Each profile recognizes the teaching forms below, one per line. Bind inputs first and write the selected area to OUT. Names ignore case here. Each output can be defined once.'),table,make('strong','','Active cell · '+lab8.task.cells[lab8.i].name),list,
 textBox('Studio-only probes · put one at the end instead of defining OUT','// @width M1 < 120\n// @space M1 < 100\n// @enclose VIA1 M1 < 40\n// @trace M1 VIA1 M2 SEED\n// @area M1 < 30000\n// @interact PIN M1\n// @inside PIN M1\n// @disjoint PIN M1'),
 paragraph('Use integer nm for width, spacing and enclosure, and nm² for area. The last three select whole rectangles by positive overlap, full coverage or no overlap. The trace returns reachable lower metal. These comments are interpreted only by the studio. Vendor tools do not run them.'),
 bar(action('Full guide',()=>wide('Guide',textBox('Runset practice',RS8.guide),action('Save guide',()=>fileSave('RUNSET_GUIDE.md',RS8.guide),'down')),'help'),action('Tool guides',()=>toolDesk({SVRF:0,PVL:2,PXL:1}[tab]),'chip')))
}
function solution8(){
 const t=lab8.task;
 wide('Worked solution · '+t.title,paragraph(t.lesson),textBox(lab8.lang+' · '+RS8.styles[lab8.lang],t.programs[lab8.lang].answer),
 reveal('Compare the other profiles',...profiles8.filter(l=>l!==lab8.lang).map(l=>textBox(l+' · '+RS8.styles[l],t.programs[l].answer))),
 paragraph('Review the solution, then write your own fragment. Opening this example leaves your grade and draft unchanged.'),action('Return to editor',closePop,'code',true))
}
function files8(){
 const s=lab8,k=key8(),t=s.task,stem=t.id+'-'+s.lang.toLowerCase(),msg=msg6();
 const backup=()=>fileSave('Runset-drafts.json',JSON.stringify({format:'runset/8',edits:[...s.edits],passed:keys8.filter(x=>done.has(x))},null,2));
 const load=reader6('.txt,.svrf,.rs,.pvl,.pxl,.rul',async([f])=>{
  guard(f.size<=32000,'Use a UTF-8 fragment up to 8,000 characters.');
  const v=new TextDecoder('utf8',{fatal:true}).decode(await f.arrayBuffer());
  guard(v.length<=8000&&!v.includes('\0'),'Use plain text up to 8,000 characters.');
  if(s.edits.has(k)&&!confirm('Replace the current draft with this fragment?'))return;
  s.edits.set(k,v.replace(/\r\n?/g,'\n'));save8();s.graded.delete(k);closePop();drawRules8()
 },msg);
 const restore=reader6('.json',async([f])=>{
  guard(f.size<=2600000,'Choose a Runset studio backup.');
  const v=JSON.parse(await f.text());
  guard(v?.format==='runset/8'&&Array.isArray(v.passed)&&v.passed.length<=keys8.length&&v.passed.every(x=>keys8.includes(x)),'Choose a runset backup.');
  const edits=readEdits8(v.edits),collisions=[...edits].filter(([j,src])=>s.edits.has(j)&&src!==s.edits.get(j));
  const overwrite=collisions.length&&confirm('Replace '+collisions.length+' conflicting local drafts with the backup versions? Cancel keeps local versions and adds other drafts.');
  for(const [j,src] of edits)if(!s.edits.has(j)||overwrite){s.edits.set(j,src.replace(/\r\n?/g,'\n'));s.graded.delete(j)}
  for(const j of v.passed)done.add(j);
  savePref('done3',[...done]);save8();closePop();drawRules8();toast('Runset drafts and pass history merged.')
 },msg);
 const actions=bar(action('Save fragment',()=>fileSave(stem+'.txt',source8()),'down'),action('Load fragment',()=>load.click(),'up'),load);
 if(s.results)actions.append(action('Grade report',()=>fileSave(stem+'.json',JSON.stringify({...s.results,source:source8()},null,2)),'sheet'));
 wide('Files and backup',make('strong','',t.title+' · '+s.lang),actions,msg,
 block('Move between browsers','Save all '+s.edits.size+' edited fragments and '+completed8()+' passes to one file. A merge keeps unrelated local work.'),
 bar(action('Export drafts',backup,'down',true),action('Merge drafts',()=>restore.click(),'up'),restore),
 block('Offline practice','Open training.gds in KLayout. The archive includes all 132 cells, examples and a stand-alone Node.js grader.'),
 bar(action('Save GDS',()=>downloadBlob(new Blob([bytes8()]),'training.gds'),'layers'),action('Save grader',()=>fileSave('grade.cjs',RS8.runner),'terminal')),
 textBox('From the folder holding both files','node grade.cjs '+t.id+' '+s.lang+' '+stem+'.txt'))
}
const bytes8=()=>Uint8Array.from(atob(RS8.gds),s=>s.charCodeAt(0));
function inspect8(){
 const example=lab8.task.cells[lab8.i];
 layoutView(null,{name:'training.gds',db:parseLayout(bytes8().buffer)},example.name)
}
function segment8(label,items,active,onChange){
 const box=make('div','rsSegments8');box.setAttribute('aria-label',label);box.setAttribute('role','group');
 for(const [id,title] of items){
  const b=btn(title,null,'',()=>onChange(id));b.setAttribute('aria-pressed',id===active);box.append(b)
 }
 return box
}
function highlighted8(value,element){
 const pre=document.createDocumentFragment();
 for(const match of value.matchAll(/\/\/[^\n]*|[a-zA-Z_]\w*|\d+|[^a-zA-Z_\d/]+|[/]/g)){
  const t=match[0],cls=t.startsWith('//')?/^\/\/\s*@/.test(t)?'probe8':'comment8':/^(?:layer|layer_def|map|layer_map|assign|datatype|and|or|cat|not)$/i.test(t)?'key8':/^\d/.test(t)?'num8':/^OUT$/i.test(t)?'out8':/^\w/.test(t)?'var8':'';
  pre.append(make('span',cls,t))
 }
 element.replaceChildren(pre,document.createTextNode('\n'))
}
function editor8(){
 const s=lab8,k=key8(),wrap=make('div','rsEditor8'),area=make('textarea'),gutter=make('pre','rsGutter8'),pre=make('pre','rsMirror8'),note=make('small');
 area.value=source8();area.setAttribute('aria-label','Runset code');area.spellcheck=false;area.wrap='off';area.maxLength=8000;area.autocomplete='off';area.setAttribute('autocapitalize','off');
 for(const z of [gutter,pre])z.setAttribute('aria-hidden','true');
 const sync=()=>{pre.scrollTop=area.scrollTop;pre.scrollLeft=area.scrollLeft;gutter.scrollTop=area.scrollTop};
 function paint(){
  highlighted8(area.value,pre);gutter.textContent=area.value.split('\n').map((_,i)=>i+1).join('\n')+'\n';sync();
  note.textContent=s.edits.has(k)?(s.saved?'Draft saved locally':'Keep a backup in Files'):'Starter fragment'
 }
 area.onscroll=sync;
 area.oninput=()=>{
  s.edits.set(k,area.value);s.graded.delete(k);s.step=null;s.results=null;save8();paint();update8('live')
 };
 area.onkeydown=e=>{
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();update8('grade')}
 };
 function jump(n){
  const lines=area.value.split('\n'),pos=lines.slice(0,n-1).reduce((acc,x)=>acc+x.length+1,0);
  area.focus();area.setSelectionRange(pos,pos+lines[n-1].length);area.scrollTop=Math.max(0,(n-4)*24);sync()
 }
 wrap.append(gutter,pre,area);paint();
 const restore=()=>{if(s.edits.has(k)&&!confirm('Discard edits to this profile and restore the starter fragment?'))return;s.edits.delete(k);s.graded.delete(k);save8();s.i=0;s.step=null;s.view='Difference';drawRules8()};
 const controls=bar(btn('Reset','history','textBtn',restore),btn('Hint','help','textBtn',()=>popup('Hint · '+s.task.title,paragraph(s.task.hint),action('Resume',closePop,'code'))),action('Grade all',()=>update8('grade'),'play',true));
 controls.lastChild.title='Grade all four test cells · Ctrl + Enter';
 return {wrap,note,controls,jump,area}
}
function drawRules8(){
 const s=lab8,t=s.task,root=$('rulesView'),crumb=make('div','rTitle'),heading=make('div','rHeading'),toolbar=make('div','rsToolbar8');
 crumb.append(btn('Library','grid','textBtn',()=>navigate('all')),make('span','','/'),make('span','','Physical verification'));
 const progress=btn(completed8()+' / 99 passed','list','textBtn',assignmentList8);
 progress.id='rsHistory8';
 heading.append(bar(make('h1','','Runset studio'),progress),bar(action('Compare drafts',compareProfiles15,'layers'),btn('Syntax','help','textBtn',guide8),action('Files',files8,'folder')));
 const selector=selectList('Assignment',RS8.tasks.map((v,i)=>[v.id,(i+1)+' · '+v.title]),id=>choose8(RS8.tasks.find(x=>x.id===id)),t.id);
 toolbar.append(selector,segment8('Language profile',profiles8.map(l=>[l,RS8.styles[l]+' · '+l]),s.lang,l=>choose8(t,l)));
 const brief=make('section','rsGoal8');brief.append(make('strong','',t.topic),make('span','',t.goal));
 const grid=make('div','rsGrid8'),left=panel7('Runset editor',btn('Solution','code','textBtn',solution8)),ed=editor8();
 const footer=make('div','rsActions8');footer.append(ed.note,ed.controls);
 const error=make('div','rsError8');error.id='rsError8';error.setAttribute('role','status');s.jump=ed.jump;
 left.append(ed.wrap,error,footer);
 const right=panel7('Layout preview',btn('Open GDS','layers','textBtn',inspect8)),body=make('div','rsVisual8');body.id='rsVisual8';right.append(body);
 grid.append(left,right);
 const details=make('div','rsDetails8');details.id='rsDetails8';
 const foot=make('div','pdFooter');foot.append(make('small','','Teaching subsets · 1 nm grid · Synthetic layouts · Studio probes run locally'),bar(btn('Queue 12 Python labs','terminal','textBtn',()=>launchSelection(runnable.filter(r=>r.v8))),btn('Open PV studio','shield','textBtn',openPV7)));
 root.replaceChildren(crumb,heading,toolbar,brief,grid,details,foot);
 update8('initial')
}


function map8(cell,result){
 const s=lab8,frame=make('div','rsMap8'),{svg,paint}=svg7(550,302,cell.name+' · '+s.view);
 const boxes=Object.values(cell.layers).flat(),xx=boxes.flatMap(x=>[x[0],x[2]]),yy=boxes.flatMap(x=>[x[1],x[3]]);
 const u=Math.min(...xx),v=Math.min(...yy),w=Math.max(...xx)-u,h=Math.max(...yy)-v,scale=Math.min(462/w,224/h,.75);
 const X=n=>275+scale*(n-u-w/2),Y=n=>155-scale*(n-v-h/2);
 const mode=!result?'Inputs':s.step!==null?'Step':s.view;
 const draw=(boxes,color,alpha,stroke=1.4,dashes='',tag='')=>{
  for(const [x,y,a,b] of boxes){
   const r=paint('rect',{x:X(x),y:Y(b),width:scale*(a-x),height:scale*(b-y),fill:color,'fill-opacity':alpha,stroke:color,'stroke-width':stroke,'stroke-dasharray':dashes});
   const title=document.createElementNS(svg.namespaceURI,'title');title.textContent=tag+' · ('+x+', '+y+') to ('+a+', '+b+') nm';r.append(title)
  }
 };
 paint('text',{x:16,y:22,fill:'#cbd8fb','font-size':14,'font-family':'Consolas,monospace'},cell.name);
 const length=scale<.45?200:100;
 paint('path',{d:'M '+(532-length*scale)+' 19 v 5 h '+length*scale+' v -5',stroke:'#d0dbf8','stroke-width':1.6,fill:'none'});
 paint('text',{x:526-length*scale,y:24,'text-anchor':'end',fill:'#cbd8fb','font-size':13},length+' nm');
 for(const [k,rects] of Object.entries(cell.layers)){
  if(s.hidden.has(k))continue;
  draw(rects,ink8[k],mode==='Inputs'?.41:.13,mode==='Inputs'?2.2:1.25,'',names8.get(k))
 }
 const legend=make('div','rsLegend8');
 function key(title,color,layer){
  const el=layer?btn(title,null,'',()=>{s.hidden.has(layer)?s.hidden.delete(layer):s.hidden.add(layer);fill8()}):make('span','',title);
  el.style.setProperty('--chip',color);
  if(layer){el.setAttribute('aria-pressed',!s.hidden.has(layer));el.title='Toggle input overlay';}
  legend.append(el)
 }
 if(mode==='Difference'){
  const matched=Rules8.combine(result.boxes,result.target,'AND');
  for(const [tag,region,color] of [['Correct',matched,'#53eac0'],['Extra',result.extra,'#ff8760'],['Missing',result.missing,'#f2bcff']]){
   draw(region,color,tag==='Correct'?.78:.51,2,tag==='Missing'?'5 2':'',tag);
   if(region.length)key(tag+' · '+number8(Rules8.area(region))+' nm²',color)
  }
  if(!legend.children.length)legend.append(make('small','','Both outputs are empty on this cell.'))
 }else if(mode==='Inputs'){
  for(const k of Object.keys(cell.layers))key(names8.get(k)+' · '+k,ink8[k],k)
 }else{
  const step=result.steps[s.step],list=mode==='Step'?step.boxes:mode==='Target'?result.target:result.boxes;
  const name=mode==='Step'?'L'+step.line+' · '+step.out:mode;
  const color=mode==='Target'?'#d8a3ff':'#51eaca';
  draw(list,color,.62,2.1,'',name);key(name+' · '+number8(mode==='Step'?step.area:Rules8.area(list))+' nm²',color)
 }
 frame.append(svg);return [frame,legend]
}
function sendDiff8(){
 const g=lab8.results,lines=[PV7.header];
 for(const t of g.tests)for(const [kind,set] of [['Missing',t.missing],['Extra',t.extra]])for(const b of set)lines.push([t.cell,kind,'OUT',...b].join(','));
 if(!desk7.drc.training&&!confirm('Replace the current PV marker comparison with the runset differences?'))return;
 openPV7();applyMarkers7(PV7.header+'\n',lines.join('\n')+'\n',false)
}
function fill8(){
 const s=lab8,g=s.results,example=s.task.cells[s.i],r=g?.tests[s.i],box=$('rsVisual8'),panel=$('rsDetails8');
 const tabs=segment8('Preview mode',['Inputs','Output','Target','Difference'].map(v=>[v,v]),r?(s.step===null?s.view:''): 'Inputs',v=>{s.view=v;s.step=null;fill8()});
 if(!r)for(const el of tabs.children)el.disabled=true;
 box.replaceChildren(tabs,...map8(example,r));panel.replaceChildren();
 if(!r){panel.append(paragraph('Fix the editor error to resume the layout comparison. Your input geometry is shown above.'));return}
 const graded=s.graded.has(key8()),full=g.passed===g.total;
 const tests=make('div','rsTests8'),title=make('div','rsVerdict8');
 const label=graded?(full?'Passed':'Review'):'Preview';
 title.setAttribute('role','status');title.append(make('strong','',label),make('span','',g.passed+' / '+g.total+' cells match'));
 tests.append(title);
 for(const [i,test] of g.tests.entries()){
  const b=btn(test.label,test.ok?'check':'x','rsCase8 '+(test.ok?'rsOk8':'rsBad8'),()=>{s.i=i;fill8()});
  b.setAttribute('aria-pressed',s.i===i);b.title=test.cell+' · '+(test.ok?'Match':'Different');tests.append(b)
 }
 panel.append(tests);
 const result=make('div','rsSummary8'),lead=make('div','rsRead8');
 lead.append(make('strong','',example.name+' · '+(r.ok?'Match':'Review')));
 const comment=r.ok?(full?(graded?'All four layouts passed. '+s.task.lesson:'The output agrees on all four layouts. Grade all to record this assignment.'):'This cell matches. Inspect a cell marked with a cross.'):
  [r.omitted?number8(r.omitted)+' nm² missing':'',r.added?number8(r.added)+' nm² extra':''].filter(Boolean).join(' · ')+'. '+(graded?s.task.hint:'Compare Output and Target or inspect an intermediate layer below.');
 lead.append(paragraph(comment));
 const actions=bar();
 if(!full)actions.append(btn('Inspect differences','layers','textBtn',sendDiff8));
 actions.append(action(RS8.tasks.at(-1)===s.task?'All assignments':'Next assignment',next8,'list'));
 result.append(lead,actions);panel.append(result);
 const trace=panel7('Layer trace',make('small','','Select an output to view that step.')),rows=r.steps.map((op,i)=>{
  const jump=btn(op.out,i===s.step?'check':null,'textBtn',()=>{s.step=i;fill8();$('rsVisual8').scrollIntoView({block:'center'})});
  const operation=op.pair?'Map '+op.pair+(op.missing?' · no such pair':''):op.kind+' '+op.args.join(' ')+(op.cmp?' '+op.cmp+' '+op.limit+(op.kind==='area'?' nm²':' nm'):'');
  return [btn('Line '+op.line,null,'textBtn',()=>s.jump(op.line)),operation,jump,op.boxes.length,number8(op.area)]
 });
 trace.append(table5(['Source','Operation','View','Boxes','Area (nm²)'],rows));
 if(r.measurements.length)trace.append(make('strong','','Studio probe'),table5(['Measurement','Region (nm)','Value','Selected'],r.measurements.map(m=>[m.label,m.box.join(', '),m.value==null?'—':m.value+' '+(m.unit||'nm'),m.flagged?'Yes':'No'])));
 panel.append(trace)
}
function update8(mode){
 const s=lab8,err=$('rsError8');err.replaceChildren();
 try{
  const g=Rules8.grade(s.task,s.lang,source8());s.results=g;
  if(mode==='grade'||mode==='initial'){
   const failed=g.tests.findIndex(t=>!t.ok);
   if(mode==='grade'||s.i===0)s.i=Math.max(0,failed);
   if(mode==='grade'){
    s.graded.set(key8(),true);s.step=null;s.view='Difference';s.hidden.clear();
    if(failed===-1){
     done.add(key8());savePref('done3',[...done]);
     const count=$('rsHistory8');count.lastChild.textContent=completed8()+' / 99 passed';
     toast('Passed all four cells · '+s.lang)
    }else toast(g.passed+' / 4 cells match · Review '+g.tests[failed].label)
   }
  }
  if(s.step!==null&&!g.tests[s.i].steps[s.step])s.step=null
 }catch(e){
  s.results=null;const n=e.message.match(/^Line (\d+)/);
  err.append(make('span','',e.message));
  if(n)err.append(btn('Go to line','code','textBtn',()=>s.jump(+n[1])))
 }
 fill8()
}
$('rulesNav').onclick=()=>openRules8();
$('search').addEventListener('focus',()=>{if(!$('rulesView').hidden)navigate('all')});

