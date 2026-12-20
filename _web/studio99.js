'use strict';
(()=>{
 const K=Work99,V=seed.studio99,B=BenchX,D=Department40,R=Rules8,E=Extract9,A=FieldDesk,F=seed.fieldX.templates;
 const {group,panel,split,stack,head,hint,chip,status,choose,field,safe,upload,downloadGDS,see,paged,stats,editSource}=A;
 const {range,ok,pad}=D,{json,csv}=K,root=$('fieldView');
 const labels=['Practice','Layout','Automation','Vault','Diagnostics','Career'];
 const tabs=[['Challenges','Skill map','Review queue'],['Pattern generator','GDS comparison','Polygon editor','Derived layers','Connectivity','False passes','Correlation','Isolation'],['Code editor','WSL console','Test reports','Git history'],['Resource catalog','Documentation','Sync & recovery','Snippets'],['Search','Log triage','Rule checks','Script notes'],['Portfolio','Interview','Time saved','Roadmap','Reports']];
 const state={t:0,p:[0,0,0,0,0,0]},pairs=a=>a.map(x=>[x,x]),fields=(...els)=>group('xFields',...els),strong=s=>make('strong','',s),pre=s=>make('pre','wCode',s);
 const act=(label,fn,icon='play')=>action(label,fn,icon,true),link=(label,t,p)=>chip(label,()=>go(t,p),'play'),old=(label,t,p)=>chip(label,()=>Dept40.go(t,p),'grid');
 const banner=(a,b,...controls)=>group('xBanner',stack(strong(a),hint(b)),bar(...controls)),download=(name,obj)=>fileSave(name,json(obj)),zip=(name,files)=>downloadBlob(zipX(files),name+'.zip');
 const saveKit=()=>downloadBlob(new Blob([Uint8Array.from(atob(V.kit),c=>c.charCodeAt(0))],{type:'application/zip'}),'Workstation_v15.99.zip');
 const read=(key,def)=>recall('pv99-'+key,def),save=(key,v)=>{try{localStorage.setItem('eda-pv99-'+key,json(v))}catch{toast('Browser storage unavailable. Export a copy before closing.')}};
 const events=read('scores',[]),portfolio=read('portfolio',[]),history=read('triage',[]),documents=read('docs',[]);
 const backup=()=>download('workstation-data.json',{schema:99,events,portfolio,history,documents,interviews:interviewState.scores,estimate:read('time',null)});
 function restore(raw){
  const d=JSON.parse(raw),valid=(list,check)=>Array.isArray(list)&&list.every(x=>x&&check(x)),strings=(x,keys)=>keys.every(k=>typeof x[k]==='string');
  ok(d.schema===99&&valid(d.events,e=>Number.isInteger(e.n)&&e.n>=1&&e.n<=800&&typeof e.pass==='boolean'&&Number.isFinite(e.at)&&Number.isInteger(e.variant))&&valid(d.portfolio,e=>strings(e,['name','work','result','date','evidence']))&&valid(d.history,e=>strings(e,['title','text']))&&valid(d.documents,e=>strings(e,['title','text','tag']))&&valid(d.interviews,e=>benchCases.some(q=>q.key===e.key)&&[1,2,3].includes(e.score)),'Choose an exported Workstation backup.');
  for(const [key,current,list] of [['scores',events,d.events],['portfolio',portfolio,d.portfolio],['triage',history,d.history],['docs',documents,d.documents],['interview',interviewState.scores,d.interviews]]){
   const seen=new Set(current.map(json));for(const row of list){if(!seen.has(json(row))){current.push(row);seen.add(json(row))}}
   if(key==='scores')current.sort((a,b)=>a.at-b.at);save(key,current)
  }
  if(d.estimate&&!read('time',null)&&Object.keys(calc).every(k=>Number.isFinite(d.estimate[k]))){for(const k of Object.keys(calc))calc[k]=d.estimate[k];save('time',calc)}
  syncProgress();closePop();draw();toast('Merged workstation data.')
 }
 function syncProgress(){for(const row of events)if(row.pass&&!row.help)done.add('work99-'+row.n);savePref('done3',[...done])}
 const guide=()=>{const msg=msg6();wide('Workstation guide',bar(action('Export my data',backup,'down'),upload('Merge my data','.json',restore,msg,4500000)),msg,...V.guide.split('\n\n').map(x=>make('div','xGuide',x)))};
 function go(t=state.t,p=state.p[t]){
  if(busy)return;closePop();mobile(false);
  for(const k of ['catalogView','academyView','matchingView','hierarchyView','extractView','rulesView','runView','pvView','ppaView','pdkView','projectsView'])$(k).hidden=true;
  document.querySelectorAll('[data-nav],#areas button,.benchNav button').forEach(b=>b.classList.remove('selected'));
  $('workNav').classList.add('selected');root.hidden=false;state.t=t;state.p[t]=p;draw();window.scrollTo(0,0)
 }
 function draw(){
  const t=state.t,p=state.p[t],nav=segment8('Workstation sections',pairs(labels),labels[t],s=>go(labels.indexOf(s))),sub=segment8('Workstation tools',pairs(tabs[t]),tabs[t][p],s=>go(t,tabs[t].indexOf(s)));
  nav.classList.add('xNav');sub.classList.add('dTabs');
  const heading=group('rHeading',make('h1','','Workstation'),bar(chip('Guide & backup',guide,'help'),action('Workstation ZIP',saveKit,'zip')));
  const crumb=group('rTitle',chip('Library',()=>navigate('all'),'grid'),make('span','','/'),make('span','','Workstation'),chip(new Set(events.filter(x=>x.pass&&!x.help).map(e=>e.n)).size+' / 800 solved',()=>go(0,1),'chart'));
  let body;
  try{body=[practice,layout,studio,vault,diagnostics,career][t](p)}
  catch(err){body=panel(head('Review input'),hint(err.message),link('Return to practice',0,0))}
  root.replaceChildren(crumb,heading,nav,sub,body,group('pdFooter',hint('Training fixtures · Browser storage is local to this page'),bar(chip('Export my data',backup,'down'),old('PV department',4,0))))
 }
 const session={n:1,variant:0,answer:undefined,help:false};
 function start(n,variant=0){Object.assign(session,{n,variant,answer:undefined,help:false});go(0,0)}
 function practice(p){
  const gaps=K.gaps(events);
  if(p===1)return stack(banner('Skill map','Latest attempt per challenge. An assisted pass stays in review until you solve it independently.',link('Build my roadmap',5,3)),panel(...gaps.sort((a,b)=>a.g-b.g).map(v=>{
   const meter=make('progress');meter.value=v.pass;meter.max=v.total;
   return group('wSkill',strong(v.name),meter,hint(v.pass+' / '+v.total),chip(v.review?'Review '+v.review:'Continue',()=>start(v.next),'play'))
  })));
  const latest=new Map(events.map(e=>[e.n,e]));
  if(p===2){
   const failed=[...latest.values()].filter(x=>!x.pass||x.help);
   return panel(head('Review queue',chip('Export scores',()=>download('attempts.json',events),'down')),hint('Retry missed or assisted cases with a fresh fixture.'),failed.length?paged(['Challenge','Last result','Retry'],failed.map(e=>()=>[K.task(e.n,F).title,e.pass?'Assisted':'Missed',chip('New variant',()=>start(e.n,e.variant+1),'play')])):hint('No reviews due.'),link('Practice',0,0))
  }
  const q=K.task(session.n,F,session.variant),msg=msg6(),out=stack();
  const topic=choose('Topic',K.groups.map((x,g)=>[String(g),x+' · '+K.counts[g]]),String(q.g),v=>start(K.first(+v)));
  const item=choose('Challenge',range(K.counts[q.g]).map(i=>{const n=K.first(q.g)+i,e=latest.get(n);return [String(n),'PV-'+pad(n,3)+(e?e.pass&&!e.help?' · Solved':' · Review':'')]}),String(q.n),v=>start(+v));
  const answer=field(q.g===5?'SVRF training fragment':'Your answer',session.answer??q.start,v=>session.answer=v,q.g===5?7:2);
  const show=()=>{session.help=true;out.replaceChildren(textBox('Expected answer',q.answer),pre(q.why),hint('This attempt is assisted. Use a fresh variant to verify your understanding.'))};
  function submit(){
   const g=K.grade(q,answer.el.value);msg.textContent='';events.push({n:q.n,at:Date.now(),pass:g.pass,help:session.help,variant:q.variant});save('scores',events);syncProgress();
   draw();const result=$('wResult');result.replaceChildren(status(g.pass,g.pass?session.help?'Assisted pass':'Correct':'Try again'),hint(g.detail));
   if(g.pass)result.append(pre(q.why),bar(act('Next challenge',()=>start(q.n%800+1)),chip('Retry variant',()=>start(q.n,q.variant+1),'play')));
   result.scrollIntoView({block:'nearest'})
  }
  out.id='wResult';
  const header=group('wBrief',stack(make('small','',q.id+'   /   '+K.groups[q.g]),make('h2','',q.title),make('p','',q.prompt)),group('wStamp',strong(pad(q.idx+1)),hint('of '+K.counts[q.g])));
  const left=panel(head('Input files',chip('Download inputs',()=>zip(q.id,q.files),'down')),pre(q.input));
  if(q.files['sample.gds'])left.append(chip('View patterns',()=>see(q.files['sample.gds'],q.cells[0].name),'layers'));
  if(!q.g)left.append(bar(...['golden','candidate'].map(k=>chip('View '+k,()=>see(q.files[k+'.gds'],q.title.split(' ')[1]),'layers'))),reveal('Extracted netlist',pre(q.files['extracted.sp'])));
  if(q.g===9)left.append(chip('Open full department case',()=>Dept40.assignment(q.idx+1),'shield'));
  const right=panel(head('Your solution'),answer.wrap,bar(act('Check answer',safe(submit,msg),'check'),chip('Show hint',()=>out.replaceChildren(hint(q.hint)),'help'),chip('Solution',show,'code')),msg,out,bar(chip('Previous',()=>start((q.n+798)%800+1)),chip('Next',()=>start(q.n%800+1)),chip('New variant',()=>start(q.n,q.variant+1),'play')));
  return stack(fields(topic,item),header,split(left,right))
 }
 const geo={kind:'width',limit:100,n:1000,seed:89},masks=[null,null];
 const colors=['#5ae4c5','#ffac56','#ad98ff','#7cb4ff','#fc7199'];
 function plot(groups){
  const pts=groups.flat(2);if(!pts.length)return hint('No geometry on this layer.');
  const min=i=>Math.min(...pts.map(p=>p[i])),max=i=>Math.max(...pts.map(p=>p[i]));
  const width=max(0)-min(0)||1,height=max(1)-min(1)||1,s=Math.min(570/width,290/height),{svg,paint}=svg7(640,350,'Layout geometry');
  svg.classList.add('wPlot');for(let x=0;x<640;x+=20)paint('path',{d:'M'+x+' 0v350 M0 '+x+'h640',stroke:'#ffffff0c'});
  const x0=min(0),y0=min(1);
  groups.forEach((polys,i)=>polys.forEach(p=>paint('polygon',{points:p.map(([x,y])=>[320+(x-x0-width/2)*s,175-(y-y0-height/2)*s].join(',')).join(' '),stroke:colors[i%5],fill:colors[i%5],'fill-opacity':i===0?.25:.51,'stroke-width':1.6})));return svg
 }
 const rect=([x,y,u,v])=>[[x,y],[u,y],[u,v],[x,v]];
 function generator(){
  const msg=msg6(),out=stack(),s=geo;
  const num=(name,k)=>field(name,s[k],v=>s[k]=+v,0,'number').wrap;
  function run(){
   const {kind,limit,n,seed}=s,cells=K.suite(kind,limit,n,seed),raw=B.gds(cells),flags=cells.filter(c=>c.expected).length;
   const cmd='python3 geometry99.py sample.gds --rule '+kind+' --limit '+limit+' > observed.json';
   const importReport=reader6('.json',async([f])=>{
    ok(f.size<=2000000,'Use the matching JSON file under 2 MB.');
    const d=JSON.parse(await f.text());ok(d.sha256===await hash(new Blob([raw])),'This report was generated for a different GDS file. Check the seed and threshold.');
    const map=new Map(d.rows.map(x=>[x.cell,x.flag]));
    ok(d.schema==='geometry99'&&d.rule===kind&&d.layer==='10/0'&&d.cut==='11/0'&&Math.abs(d.dbu_um-.001)<1e-12&&d.limit===limit&&map.size===n&&d.rows.length===n&&cells.every(c=>typeof map.get(c.name)==='boolean'),'Use the corresponding geometry99 report.');
    const bad=cells.filter(c=>c.expected!==map.get(c.name));msg.textContent=(n-bad.length)+' / '+n+' verdicts match. '+bad.slice(0,8).map(c=>c.name).join(' ')
   },msg);
   msg.textContent='';out.replaceChildren(stats([['Cases',n],['Violations',flags],['Clear',n-flags],['Seed',seed]]),bar(act('Save test suite',()=>zip('patterns-'+kind,{'geometry99.py':V.geometry,'sample.gds':raw,'patterns.json':json(cells),'run.txt':cmd}),'zip'),chip('View GDS',()=>see(raw,cells[0].name),'layers'),importReport,chip('Import KLayout results',()=>importReport.click(),'up')),textBox('Independent check · KLayout Python',cmd),paged(['Cell','Measurement','Expected'],cells.map(c=>()=>[c.name,c.value,c.expected?'Flag':'Clear'])))
  }
  safe(run,msg)();
  return split(panel(head('Randomized patterns'),hint('Generate 1–3,000 cells with boundary controls and randomized offsets.'),choose('Check',pairs(B.kinds),s.kind,v=>{s.kind=v;s.limit=B.points[v];draw()}),num(s.kind==='area'?'Threshold in nm²':'Threshold in nm','limit'),fields(num('Cases','n'),num('Seed','seed')),act('Generate',safe(run,msg)),msg),panel(out))
 }
 function compare(){
  const msg=msg6(),out=stack();
  function load(i,bytes,name){
   const db=parseLayout(bytes.buffer),v=new DataView(bytes.buffer);let off=0,unit='';
   while(off+4<=v.byteLength){const n=v.getUint16(off);if(n<4)break;if(v.getUint8(off+2)===3){unit=Array.from(bytes.slice(off+12,off+20)).join('-');break}off+=n}
   ok(unit,'Missing units.');masks[i]={bytes,name,unit,db}
  }
  function demo(){
   const t=B.caseAt(F,3);load(0,E.gds(t.clean),'Control');load(1,E.gds(D.inject(t.clean,737,4).layout),'Candidate')
  }
  if(!masks[0])demo();
  const pick=i=>{const read=reader6('.gds,.gdsii',async([f])=>{ok(f.size<12000000,'Use a flat GDS under 12 MB.');load(i,new Uint8Array(await f.arrayBuffer()),f.name);draw()},msg);return group('xPick',read,action((i?'After':'Before')+' · '+masks[i].name,()=>read.click(),'up'))};
  function update(){
   ok(masks[0].unit===masks[1].unit,'Different database units. Rescale the inputs before comparing.');
   const rows=K.compare(...masks.map(m=>m.db)),view=stack();
   const show=r=>view.replaceChildren(plot([[r.before].filter(Boolean),[r.after].filter(Boolean)]),hint(r.cell+' · '+r.layer+' · Mint is before, orange is after.'));
   if(rows[0])show(rows[0]);
   out.replaceChildren(stats(['Added','Removed','Modified pair'].map(v=>[v,rows.filter(x=>x.change===v).length])),view,paged(['Cell','Layer','Boundary'],rows.map(r=>()=>[r.cell,r.layer,chip(r.change,()=>show(r),'layers')])),chip('Save comparison',()=>download('geometry-diff.json',rows),'down'))
  }
  safe(update,msg)();
  return stack(banner('Compare flat GDS boundaries','One removed and one added boundary in the same cell and layer are paired as a possible modification. Labels are ignored. Use KLayout for hierarchical area differences.',chip('Reset example',()=>{demo();draw()})),panel(bar(pick(0),pick(1)),msg,out,textBox('Recursive layer XOR','python3 geometry99.py before.gds --other after.gds --layer 10/0')))
 }
 const shapes={L:[[60,40],[180,40],[180,180],[400,180],[400,300],[60,300]],T:[[50,30],[450,30],[450,110],[300,110],[300,300],[200,300],[200,110],[50,110]],Diagonal:[[80,40],[300,40],[440,180],[440,300],[300,300],[80,190]]};
 let poly=shapes.L,polyLayer='10/0';
 function polygon(){
  const msg=msg6(),plotBox=stack(),pts=field('Vertices · x,y in nm',poly.map(p=>p.join(',')).join('\n'),()=>{},7);
  const read=()=>pts.el.value.trim().split(/\n+/).map(x=>x.trim().split(/[,\s]+/).map(Number));
  function update(points){
   poly=points;const {svg,paint}=svg7(500,340,'Click to append a point or drag a vertex');svg.classList.add('wPlot','wEdit');
   for(let x=0;x<510;x+=20)paint('path',{d:'M'+x+' 0v340 M0 '+x+'h500',stroke:'#ffffff13'});
   const path=paint('polygon',{fill:'#39dbb244',stroke:'#5ae4c5','stroke-width':2});let drag=-1;
   const repaint=()=>{
    path.setAttribute('points',poly.map(([x,y])=>x+','+(340-y)).join(' '));pts.el.value=poly.map(p=>p.join(',')).join('\n');
    try{msg.textContent=K.polygon(poly)+' nm² · '+poly.length+' vertices'}catch(e){msg.textContent=e.message}
   };
   const position=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return [Math.min(500,Math.max(0,Math.round(p.x/10)*10)),Math.min(340,Math.max(0,Math.round((340-p.y)/10)*10))]};
   poly.forEach(([x,y],i)=>{const node=paint('circle',{cx:x,cy:340-y,r:6,fill:'#fff'});node.dataset.idx=i});
   svg.onpointerdown=e=>{if(e.target.dataset.idx===undefined){if(poly.length<240)update([...poly,position(e)]);return}drag=+e.target.dataset.idx;svg.setPointerCapture(e.pointerId)};
   svg.onpointermove=e=>{if(drag<0)return;poly=poly.map((p,i)=>i===drag?position(e):p);const dot=svg.querySelector('[data-idx="'+drag+'"]');dot.setAttribute('cx',poly[drag][0]);dot.setAttribute('cy',340-poly[drag][1]);repaint()};
   svg.onpointerup=svg.onpointercancel=()=>drag=-1;repaint();plotBox.replaceChildren(svg)
  }
  update(poly);
  const validate=()=>{const p=read();K.polygon(p);ok(p.every(([x,y])=>x>=0&&x<=500&&y>=0&&y<=340),'Use the 500 × 340 nm grid.');update(p)};
  const exportGDS=()=>{validate();const [layer,dt]=polyLayer.split('/').map(Number);downloadGDS(B.gds([{name:'POLYGON',layers:{},polygons:[{layer,dt,pts:poly}]}]),'POLYGON')};
  return split(panel(head('Polygon mask'),bar(...Object.keys(shapes).map(k=>chip(k+' shape',()=>update(shapes[k])))),plotBox,hint('Drag white dots or tap to append. Grid 10 nm · origin at lower left.'),bar(chip('Remove last point',()=>update(poly.slice(0,-1))),chip('Clear',()=>update([])))),panel(choose('Drawing layer',pairs(['1/0','2/0','10/0','11/0','12/0']),polyLayer,v=>polyLayer=v),pts.wrap,msg,bar(action('Apply vertices',safe(validate,msg),'check'),act('Save GDS',safe(exportGDS,msg),'down'))))
 }

 const derived={i:0,j:0,lang:'SVRF',source:null};
 function layers(){
  const s=derived,ts=seed.rules8.tasks,q=ts[s.i],c=q.cells[s.j],out=stack(),msg=msg6(),source=field('Fragment',s.source??q.programs[s.lang].answer,v=>s.source=v,10);
  function run(){
   const {steps}=R.execute(R.compile(source.el.value,s.lang),c),view=stack();msg.textContent='';
   function show(t){view.replaceChildren(plot([Object.values(c.layers).flat().map(rect),t.boxes.map(rect)]),strong(t.out+' · '+t.kind),hint('Inputs in mint, output in orange. '+t.boxes.length+' rectangles · '+t.area+' nm²'+(t.missing?' · Unmapped input':'')),pre(t.boxes.map(x=>x.join(', ')).join('\n')||'Empty result'))}
   show(steps.at(-1));out.replaceChildren(bar(...steps.map(t=>chip(t.out,()=>show(t),'layers'))),view)
  }
  const reset=()=>{s.source=null;draw()};safe(run,msg)();
  return split(panel(head('Derived layer debugger'),choose('Exercise',ts.map((q,i)=>[String(i),q.title]),String(s.i),v=>{s.i=+v;s.j=0;reset()}),fields(choose('Syntax',pairs(B.languages),s.lang,v=>{s.lang=v;reset()}),choose('Cell',q.cells.map((c,i)=>[String(i),c.name]),String(s.j),v=>{s.j=+v;draw()})),source.wrap,bar(act('Evaluate',safe(run,msg)),chip('Restore',reset)),msg),panel(head('Intermediate layers'),out,old('Runset IDE',1,0)))
 }
 const cellState={n:3,device:0,pin:'D',target:'',source:'Candidate',custom:null};
 function connectivity(){
  const s=cellState,t=B.caseAt(F,s.n),l=s.custom||(s.source==='Candidate'?t.layout:t.clean),gold=E.extract(t.clean,t.reference),z=E.extract(l,t.reference),device=z.devices[s.device]||z.devices[0],node=device.pins[s.pin],pin=s.target||z.labels.find(p=>p.name===device.nets[s.pin])?.name||z.labels[0]?.name||l.labels[0].name;
  const tx=E.trace(z,node,pin),msg=msg6(),out=tx.path.map(i=>z.nodes[i]),delta=K.deviceDiff(gold.devices,z.devices);
  const load=reader6('.gds',async([f])=>{ok(f.size<1000000,'Choose a small training GDS.');const layout=E.readGDS(new Uint8Array(await f.arrayBuffer()));E.extract(layout,t.reference);s.custom=layout;s.device=0;s.target='';draw()},msg);
  return stack(banner('Follow a terminal to a port','Trace diffusion, contacts, M1, VIA1 and M2. Import a flat training GDS to compare against the control.',old('Layout editor',0,0),old('Device lab',0,2)),
   fields(choose('Reference cell',range(120).map(i=>[String(i+1),'CELL_'+pad(i+1,3)]),String(s.n),v=>{s.n=+v;s.device=0;s.target='';s.custom=null;draw()}),bar(choose('Layout',pairs(['Candidate','Control']),s.source,v=>{s.source=v;s.custom=null;draw()}),load,chip('Load GDS',()=>load.click(),'up'),...s.custom?[chip('Clear imported',()=>{s.custom=null;draw()})]:[])),msg,
   split(panel(head(s.custom?'Imported layout':l.name,status(tx.ok,tx.ok?'Path found':'Disconnected')),plot([l.shapes.map(x=>rect(x.box)),out.filter(n=>n.box).map(n=>rect(n.box))]),hint(tx.ok?'Highlighted shapes form a shortest path.':'Only the highlighted component is reachable.'),...z.issues.slice(0,4).map(e=>hint(e.message))),panel(head('Trace controls'),fields(choose('Device',pairs(z.devices.map(d=>d.name)),device.name,v=>{s.device=z.devices.findIndex(d=>d.name===v);s.target='';draw()}),choose('Terminal',pairs(['G','D','S','B']),s.pin,v=>{s.pin=v;s.target='';draw()})),choose('Target port',pairs(l.labels.map(p=>p.name)),pin,v=>{s.target=v;draw()}),table5(['Step','Type','Shape','Net'],out.map((n,i)=>[i+1,n.type,n.shape,n.net])))),
   panel(head('Recognized devices',status(z.status==='Match',z.status)),hint('Pair channels by center point. A moved gate can appear as a missing device and a new device.'),table5(['Control','Candidate','Change','Device card'],delta),textBox('Extracted SPICE',z.spice)))
 }
 function falsePass(){
  const msg=msg6(),out=stack(),modes=['Black box','Excluded device','Parallel reduction'];
  let mode=modes[0];
  const ref=field('Source · instance, device, W in nm','CORE,M1,100\nCORE,M2,100\nIO,M3,120',()=>{},5),test=field('Candidate','CORE,M1,70\nCORE,M2,130\nIO,M3,120',()=>{},5);
  function run(){
   const parse=s=>s.trim().split(/\n/).map(row=>{const a=row.trim().split(',');ok(a.length===3&&a.every(v=>v.trim())&&Number.isFinite(+a[2])&&+a[2]>0,'Enter instance,device,width in nm.');return a});
   const mask=rows=>{
    if(mode==='Parallel reduction'){const sums=new Map();for(const [key,,w] of rows)sums.set(key,(sums.get(key)||0)+Number(w));return [...sums].map(x=>x.join(','))}
    return rows.filter(x=>mode==='Black box'?x[0]!=='CORE':x[1]!=='M1').map(String)
   };
   const a=parse(ref.el.value),b=parse(test.el.value),cmp=(a,b)=>json(a.slice().sort())===json(b.slice().sort()),raw=cmp(a,b),effective=cmp(mask(a),mask(b));
   msg.textContent='';out.replaceChildren(stats([['Raw',raw?'Equal':'Different'],['With switch',effective?'Equal':'Different']]),strong(!raw&&effective?'Difference hidden by the selected switch':raw?'No raw difference':'Difference still visible'),textBox('Source after switch',mask(a).join('\n')),textBox('Candidate after switch',mask(b).join('\n')),hint('Check hidden differences against the intended equivalence policy. Rerun a known-bad negative control.'))
  }
  run();
  return split(panel(head('False-pass investigation'),choose('Comparison switch',pairs(modes),mode,v=>{mode=v;test.el.value=v==='Excluded device'?'CORE,M1,70\nCORE,M2,100\nIO,M3,120':'CORE,M1,70\nCORE,M2,130\nIO,M3,120';safe(run,msg)()}),hint('Black box omits CORE. Exclusion removes M1. Reduction sums widths within each instance, assuming identical terminal nets and model.'),ref.wrap,test.wrap,act('Compare both ways',safe(run,msg)),msg),panel(head('Countercheck'),out,old('Hierarchy',0,3)))
 }
 function correlation(){
  const msg=msg6(),out=stack(),names=['Calibre','ICV','Pegasus'];
  const editors=names.map((k,i)=>field(k,['INV,CLEAN\nMUX,ERROR\nNAND,CLEAN','INV 0\nMUX 1\nNAND 1','INV|MATCH\nNAND|MATCH'][i],()=>{},6));
  function run(){
   const results=K.correlate(...editors.map(e=>e.el.value));msg.textContent='';
   out.replaceChildren(stats(['Agree','Disagree','Coverage gap'].map(v=>[v,results.filter(x=>x[4]===v).length])),paged(['Cell',...names,'Result'],results.map(row=>()=>row)),chip('Save CSV',()=>fileSave('correlation.csv',csv([['cell',...names,'result'],...results])),'down'))
  }
  run();
  return panel(head('Cross-tool correlation',old('Report parser',2,1)),hint('Use normalized two-column tables. Pass accepts CLEAN, MATCH, OK or 0. Fail accepts ERROR, MISMATCH or 1. Translate vendor logs in the parser first.'),group('wThree',...editors.map((x,i)=>stack(x.wrap,upload('Import '+names[i],'.csv,.log,.txt',v=>x.el.value=v,msg)))),bar(act('Compare reports',safe(run,msg))),msg,out)
 }
 function isolate(){
  const msg=msg6(),out=stack(),limit=field('Minimum spacing in nm','80',()=>{}),source=field('M1 boxes · x1,y1,x2,y2','0,0,100,160\n300,40,425,230\n460,50,560,160\n900,0,1000,90\n0,520,180,640',()=>{},8);
  function run(){
   const boxes=source.el.value.trim().split(/\n/).map(l=>l.trim().split(/[,\s]+/).map(Number)),v=+limit.el.value;B.generate('space',v,1);
   ok(boxes.length<=100&&boxes.every(b=>b.length===4&&b.every(n=>Number.isInteger(n)&&Math.abs(n)<1e6)&&b[2]>b[0]&&b[3]>b[1]),'Use up to 100 increasing integer rectangles.');
   const inspect=arr=>({name:'REPRO',layers:{'10/0':arr}}),ops=R.compile(B.profile('space',v),'SVRF');
   const test=arr=>R.execute(ops,inspect(arr)).boxes.length>0;
   const {keep,checks}=Workshop40.minimize(boxes,test);
   msg.textContent='';out.replaceChildren(stats([['Original',boxes.length],['Retained',keep.length],['Checks',checks]]),plot([boxes.map(rect),keep.map(rect)]),pre(keep.map(String).join('\n')),act('Save reproduction',()=>zip('spacing-repro',{'before.gds':B.gds([inspect(boxes)]),'reduced.gds':B.gds([inspect(keep)]),'probe.txt':B.profile('space',v)}),'zip'))
  }
  safe(run,msg)();return split(panel(head('Failure isolation'),hint('Find a smaller subset that still violates spacing. Multiple failures can reduce to any one witness.'),limit.wrap,source.wrap,act('Minimize',safe(run,msg)),msg),panel(head('Retained geometry',old('General minimizer',2,3)),out))
 }
 function layout(p){return [generator,compare,polygon,layers,connectivity,falsePass,correlation,isolate][p]()}
 const studioState={lang:'Python',drafts:{...K.examples},tests:K.tests(),jobs:2,repeat:1,every:3600,report:null,transcript:[]};
 function studio(p){
  const s=studioState,lang=s.lang,name='solution.'+K.extensions[lang],msg=msg6();
  if(p===0){
   const code=field('Source · '+name,s.drafts[lang],v=>s.drafts[lang]=v,13),spec=field('Input and expected output pairs',s.testDraft??json(s.tests),v=>s.testDraft=v,8);
   const number=(label,k)=>field(label,s[k],v=>s[k]=+v,0,'number').wrap;
   const size=field('Generated tests',12,()=>{},0,'number'),rng=field('Seed',54,()=>{},0,'number');
   const template=()=>{ok(Number.isSafeInteger(+rng.el.value),'Use an integer seed.');s.tests=K.tests(+rng.el.value,+size.el.value);s.testDraft=spec.el.value=json(s.tests);msg.textContent='Generated '+s.tests.length+' tests.'};
   const cmd=()=>{ok(Number.isInteger(s.jobs)&&s.jobs>=1&&s.jobs<=8&&Number.isInteger(s.repeat)&&s.repeat>=1&&s.repeat<=100&&Number.isSafeInteger(s.every)&&s.every>0,'Choose 1–8 jobs, 1–100 batches and an interval of at least one second.');return 'python3 studio99.py --jobs '+s.jobs+' --repeat '+s.repeat+' --every '+s.every};
   const saveProject=()=>{
    const tests=JSON.parse(spec.el.value),command=cmd();ok(Array.isArray(tests)&&tests.length>0&&tests.length<=100&&tests.every(t=>typeof t?.input==='string'&&t.input.length<65536&&typeof t.expected==='string'&&t.expected.length<=8192),'Use 1–100 tests with input and expected strings.');
    ok(code.el.value.trim(),'Add source code.');s.tests=tests;
    zip('studio-'+lang,{'project.json':json({language:lang,tests}),'studio99.py':V.harness,[name]:code.el.value,'RUN.txt':'Review the script first. From WSL in this folder run\n'+command+'\n\nInteractive commands\npython3 studio99.py --console\n','batch.sh':'#!/bin/sh\nset -eu\ncd "$(dirname "$0")"\n'+command+'\n'});
    msg.textContent='Extract your project, review the code and run bash batch.sh from WSL. Import the JSON in Test reports.'
   };
   return stack(banner('Automation studio','Read cell and status pairs from stdin and count FAIL rows. Customize the input and expected output for other scripts.',link('Script notes',4,3),link('Manage dependencies',3,2)),split(panel(head('Project editor'),choose('Language',pairs(Object.keys(K.examples)),lang,v=>{s.lang=v;draw()}),code.wrap,bar(chip('Save revision',()=>editSource(name,lang,'Reports',code.el.value),'code'),upload('Load source','.py,.tcl,.sh,.txt',v=>s.drafts[lang]=code.el.value=v,msg,120000),chip('Restore sample',()=>s.drafts[lang]=code.el.value=K.examples[lang])),hint('Save a revision or export your project to keep edits.')),panel(head('Unit tests'),fields(rng.wrap,size.wrap),bar(chip('Generate tests',safe(template,msg),'play'),link('Test reports',2,2)),spec.wrap,group('wThree',number('Jobs','jobs'),number('Batches','repeat'),number('Wait (s)','every')),act('Download project',safe(saveProject,msg),'zip'),msg,hint('Foreground timer between batches. Requires Python 3.9+ on Linux or WSL. Only run projects you trust.'))))
  }
  if(p===1){
   const line=field('Command','list',()=>{}),display=pre(s.transcript.join('\n')||'Type list to see bundled programs. Try info or run 1 with an active WSL session.');
   const run=async()=>{
    const query=line.el.value.trim(),match=/^run (\d+)$/.exec(query);let result;
    try{
     if(query==='list')result=runnable.map((r,i)=>[i+1,r.name,r.language].join('  ')).join('\n');
     else if(query==='info')result=json(await rpc4('info',{}));
     else if(match){const entry=runnable[+match[1]-1];ok(entry,'Choose a valid program number.');const row=await rpc4('run',{key:entry.key,mode:'both'});result=entry.name+' · '+row.status+'\n'+row.tests.map(t=>t.example+' · '+t.ms+' ms\n'+t.out+'\n'+t.error).join('\n')}
     else if(query==='clear'){s.transcript=[];display.textContent='';return}
     else result='Commands: list, info, run N, clear'
    }catch(e){result=e.message}
    s.transcript.push('› '+query+'\n'+result);s.transcript=s.transcript.slice(-10);display.textContent=s.transcript.join('\n');display.scrollTop=query==='list'?0:display.scrollHeight
   };
   line.el.onkeydown=e=>{if(e.key==='Enter')run()};
   return split(panel(head('WSL console',status(!!token4,token4?'Local session':'Offline')),hint('Open the link from Start_WSL.cmd to run the 245 approved packages. Commands are limited to list, info, run N and clear.'),display,line.wrap,bar(act('Run command',run),chip('Example',()=>{line.el.value='run 1';run()}))),panel(head('Debug a custom project'),hint('Extract the project in WSL and open its folder. Python supports line breakpoints, Bash prints a trace and Tcl runs the selected input.'),textBox('WSL terminal','python3 studio99.py --console'),textBox('Inside studio','deps\nsource\ntest\nrun 2\ndebug 2 4\ngit\ndiff\nquit'),link('Code editor',2,0)))
  }
  const r=s.report,importer=upload('Import test report','.json',raw=>{const d=JSON.parse(raw);ok(d.schema==='studio99'&&Array.isArray(d.rows)&&d.rows.length>0&&d.rows.length<=100&&d.rows.every(x=>typeof x.passed==='boolean'&&Number.isFinite(x.ms)&&Number.isFinite(x.peakKiB))&&Array.isArray(d.commits)&&d.commits.every(c=>Array.isArray(c)&&c.length===3),'Choose a studio99 report.');s.report=d;draw()},msg,3000000);
  const box=panel(head(tabs[2][p],importer),msg);
  if(!r)box.append(hint('Run a project in WSL, then select its report-*.json file. Git data comes from the repository containing that project.'),link('Create a project',2,0));
  else if(p===2)box.append(stats([['Passed',r.rows.filter(t=>t.passed).length+' / '+r.rows.length],['Slowest',Math.max(...r.rows.map(t=>t.ms))+' ms'],['Peak process',Math.max(...r.rows.map(t=>t.peakKiB))+' KiB'],['Workers',r.jobs]]),hint(r.tool+' · Source SHA-256 '+r.sha256),paged(['Case','Verdict','Time (ms)','Peak KiB','Output'],r.rows.map(t=>()=>[t.case,status(t.passed,t.passed?'Pass':'Review'),t.ms,t.peakKiB,chip('Details',()=>wide('Case '+t.case,pre(json(t))),'code')])));
  else box.append(head('Project changes'),pre(r.status),...r.commits.map(([hash,date,title])=>group('wCommit',strong(hash),hint(date),make('span','',title))));
  if(p===3)box.append(hint('Use git and diff inside the project console for current status and unstaged changes. The harness reads Git metadata and never commits edits.'),chip('Browser revisions',()=>A.go('Repository'),'code'));
  return box
 }

 function external(text,url){
  const a=make('a','wLink',text);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a
 }
 const selectedRepos=new Set([1,3]);
 function vault(p){
  const msg=msg6();
  if(!p){
   const out=stack(),query=field('Filter by tool or purpose','',()=>render()),summary=hint('');const sync=()=>summary.textContent=selectedRepos.size+' selected for sync';
   function render(){
    out.replaceChildren(...V.resources.map(([tool,repo,desc,docs],i)=>{
     if(!(tool+' '+repo+' '+desc).toLowerCase().includes(query.el.value.toLowerCase()))return null;
     const select=make('input');select.type='checkbox';select.checked=selectedRepos.has(i+1);select.setAttribute('aria-label','Sync '+tool);
     select.onchange=()=>{if(select.checked)selectedRepos.add(i+1);else selectedRepos.delete(i+1);sync()};
     const url='https://github.com/'+repo;
     return group('wResource',select,stack(strong(tool),hint(desc)),bar(external('Source',url),external('ZIP',url+'/archive/HEAD.zip'),external('Docs',docs)))
    }).filter(Boolean));if(!out.childElementCount)out.append(hint('No matches.'));sync()
   }
   render();return stack(banner('Open-source resources','Save public source archives or select repositories for a separate Git vault. Source and documentation links need internet access.',old('Disk inventory',3,0),chip('Save catalog',()=>download('resources99.json',V.resources),'down')),panel(query.wrap,bar(summary,act('Plan sync',()=>go(3,2))),out))
  }
  if(p===1){
   const search=field('Search my documents','',()=>render()),name=field('Document title','',()=>{}),tag=field('Tags or source','LVS',()=>{}),note=field('Text or research notes','',()=>{},7),out=stack();
   const add=()=>{
    const item={title:name.el.value.trim(),tag:tag.el.value.trim(),text:note.el.value.trim()};
    ok(item.title&&item.text&&item.title.length<=180&&item.tag.length<=300,'Add a short title and document text.');ok(json(documents).length+json(item).length<=800000,'Export or remove older documents first. The local text budget is 800,000 characters.');documents.unshift(item);save('docs',documents);draw()
   };
   function render(){
    const found=K.rank(search.el.value,documents.map(d=>[d.title,d.tag+' '+d.text,d]));
    out.replaceChildren(...found.slice(0,50).map(({rest:[d]})=>reveal(d.title+' · '+d.tag,pre(d.text),bar(chip('Download',()=>fileSave('notes.txt',d.text),'down'),chip('Remove',()=>{if(confirm('Remove this document from browser storage?')){documents.splice(documents.indexOf(d),1);save('docs',documents);draw()}},'x')))));
    if(!found.length)out.append(hint('Add notes or load a text file to create a searchable collection.'))
   }
   render();return split(panel(head('Research & manuals'),hint('Keep public references or research notes on this browser. For PDF manuals, paste the relevant text or import a text export.'),name.wrap,tag.wrap,note.wrap,bar(upload('Import text','.txt,.md,.csv,.log,.tcl,.py,.svrf',(v,n)=>{name.el.value=n;note.el.value=v},msg,500000),act('Save document',safe(add,msg),'check')),msg),panel(head(documents.length+' documents',chip('Backup',backup,'down')),search.wrap,out,old('Search a disk snapshot',3,6)))
  }
  if(p===2){
   const project=selectedRepos.size?' --repos '+[...selectedRepos].join(' '):'';
   const out=stack(),wheels=field('Pinned Python packages','klayout==0.30.14',()=>render()),debs=field('Ubuntu package names','tcl git',()=>render()),repeat=field('Sync cycles','1',()=>render(),0,'number'),every=field('Interval in seconds','3600',()=>render(),0,'number');
   function render(){
    const a=wheels.el.value.trim().split(/\s+/).filter(Boolean),b=debs.el.value.trim().split(/\s+/).filter(Boolean),n=Number(repeat.el.value),s=Number(every.el.value);
    if(!a.every(x=>/^[\w.-]+==[\w.+-]+$/.test(x))||!b.every(x=>/^[a-z0-9][a-z0-9+.-]*$/.test(x))||!Number.isInteger(n)||n<1||n>100||!Number.isSafeInteger(s)||s<30){out.replaceChildren(hint('Use package==version, simple Ubuntu names, 1–100 cycles and at least 30 seconds.'));return}
    const cmd='python3 vault99.py ~/eda-vault'+project+' --snapshot'+(a.length?' --wheels '+a.join(' '):'')+(b.length?' --debs '+b.join(' '):'')+(n>1?' --repeat '+n+' --every '+s:'');
    out.replaceChildren(textBox('Preview from the Workstation folder',cmd),textBox('Download after review',cmd+' --apply\npython3 vault99.py ~/eda-vault --verify'),textBox('Preview an offline Python restore','python3 restore99.py ~/eda-vault ~/eda-test-venv'))
   }
   render();
   return stack(banner('Archive and restore','The command uses a separate folder. Change ~/eda-vault to your HDD path before running. No sync starts from this browser.',link('Choose repositories',3,0),old('Backup checks',3,4)),split(panel(head('Sync plan'),hint([...selectedRepos].map(i=>V.resources[i-1][0]).join(' · ')||'No Git sources selected'),wheels.wrap,debs.wrap,fields(repeat.wrap,every.wrap),hint('Downloads wheels and available wheel dependencies for this platform. Ubuntu downloads cover the named packages only. Repeated runs require the terminal to stay open.'),act('Get scripts',saveKit,'zip')),panel(out)),panel(head('Portable Ubuntu recovery'),hint('Use PowerShell in the extracted Workstation folder. Replace example paths and distro names. Commands preview first. Read README.txt before adding -Apply.'),textBox('Back up and test an independent restore','.\\recovery99.ps1 -Mode Backup -Distro Ubuntu -Archive H:\\Ubuntu-Backup.tar\n.\\recovery99.ps1 -Mode Restore -Distro Ubuntu-Test -Archive H:\\Ubuntu-Backup.tar -NewFolder H:\\Ubuntu-Test'),old('Tool inventory',3,3)))
  }
  return panel(head('Reusable snippets',chip('My repository',()=>A.go('Repository'),'code')),hint('Select a starter to edit it and save a named revision. Revisions remain in your browser until exported.'),...Object.entries({...K.examples,...Object.fromEntries(B.languages.map(k=>[k,B.profile('width',100,k)]))}).map(([lang,source])=>reveal(lang+' · '+(K.examples[lang]?'Count failed cells':'Width probe'),pre(source),chip('Edit and save',()=>editSource('starter.'+(K.extensions[lang]||lang.toLowerCase()),lang,K.examples[lang]?'Reports':'Rules',source),'code'))))
 }
 function diagnostics(p){
  const msg=msg6(),out=stack();
  if(!p){
   const items=[...K.guides.map(([name,tags,body,g])=>[name,tags+' '+body,()=>start(K.first(g)),body]),...seed.rows.map(r=>[r.name,[r.area,r.language,r.description,r.tool].join(' '),()=>showPackage(r),r.description]),...documents.map(d=>[d.title,d.tag+' '+d.text,()=>wide(d.title,pre(d.text)),d.tag])];
   const input=field('Find a procedure, package or saved note','why is my gate disconnected',()=>apply());
   function apply(){
    const matches=K.rank(input.el.value,items);out.replaceChildren(hint(matches.length+' matches · ranked by shared words'),...matches.slice(0,15).map(m=>group('wResource',strong(String(m.score)),stack(strong(m.title),hint(m.rest[1])),chip('Open',m.rest[0],'play'))))
   }
   apply();return panel(head('Keyword search',link('Add notes',3,1)),input.wrap,out)
  }
  if(p===1){
   const log=field('Paste public or synthetic log lines','CELL_003 open gate contact missing via',()=>{},7);
   function apply(){
    const text=log.el.value.trim();ok(text&&text.length<=80000,'Use 1–80,000 characters.');
    const rows=K.rank(text,K.guides).slice(0,3),matches=K.rank(text,history.map(d=>[d.title,d.text])).slice(0,4);
    out.replaceChildren(...rows.map(m=>reveal(m.title+' · '+m.score+' terms',hint(m.rest[0]),chip('Practice diagnosis',()=>start(K.first(m.rest[1])),'play'))));
    if(out.firstChild)out.firstChild.open=true;else out.append(hint('No matching procedure. Review the first tool error and exit status.'));
    out.append(strong('Similar saved failures'),...matches.map(m=>reveal(m.title,pre(m.text))));if(!matches.length)out.append(hint('No previous match in this browser.'));
   }
   const record=()=>{ok(log.el.value.trim()&&log.el.value.length<=3000,'Save a short excerpt up to 3,000 characters.');history.unshift({title:log.el.value.slice(0,60),text:log.el.value});history.splice(60);save('triage',history);apply()};
   apply();return split(panel(head('Log triage'),hint('Suggestions use a fixed set of terms. Check each hypothesis against the layout. Only save excerpts you can keep locally.'),log.wrap,bar(act('Find causes',safe(apply,msg)),upload('Open log','.txt,.log,.rpt',s=>{log.el.value=s;apply()},msg,80000),chip('Save failure',safe(record,msg),'check')),msg),panel(head('Checks to run'),out))
  }
  if(p===2){
   let lang='SVRF';const code=field('Training fragment',B.profile('width',100),()=>{},10);
   function check(){
    out.replaceChildren();msg.textContent='';const ops=R.compile(code.el.value,lang);
    out.append(status(true,'Accepted by the training grammar'),table5(['Line','Output','Operation','Inputs'],ops.map(t=>[t.line,t.out,t.kind,t.pair||t.args?.join(' ')])),...B.languages.filter(v=>v!==lang).map(v=>textBox(v+' training equivalent',Workshop40.render(ops,v))))
   }
   safe(check,msg)();return split(panel(head('Rule syntax'),choose('Profile',pairs(B.languages),lang,v=>{lang=v;code.el.value=B.profile('width',100,v);safe(check,msg)()}),code.wrap,bar(act('Check syntax',safe(check,msg),'check'),link('Derived layers',1,3)),msg),panel(head('Statement review'),hint('Supports the local teaching grammar. Always validate production syntax in the corresponding vendor environment.'),out))
  }
  const script=field('Script',studioState.drafts[studioState.lang],()=>{},13);
  function explain(){
   ok(script.el.value.length<=60000,'Use a script up to 60,000 characters.');const rows=K.explain(script.el.value);
   const notes=rows.map(([n,line,desc])=>n+'   '+line+'\n    '+desc).join('\n\n');
   out.replaceChildren(paged(['Line','Statement','Review note'],rows.map(r=>()=>r)),chip('Export walkthrough',()=>fileSave('script-review.txt',notes),'down'))
  }
  safe(explain,msg)();return split(panel(head('Script walkthrough'),hint('Review common Python, Tcl and Bash structures. This line scanner does not execute code.'),script.wrap,bar(act('Explain lines',safe(explain,msg)),upload('Load script','.py,.sh,.tcl',s=>{script.el.value=s;explain()},msg,60000)),msg),panel(out))
 }


 const interviewState={i:0,notes:'',scores:read('interview',[]),stamp:0};
 const calc=read('time',{manual:35,automated:4,runs:20,setup:5,maintenance:1});
 function hours(){
  const {manual,automated,runs,setup,maintenance}=calc;
  return {gross:(manual-automated)*runs/60,net:(manual-automated)*runs/60-maintenance,setup}
 }
 function slides(sections){
  const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PV review</title><style>*{box-sizing:border-box}body{margin:0;background:#090a0d;color:#fff;font:clamp(17px,2.1vw,35px)/1.5 system-ui}section{min-height:100vh;display:flex;flex-direction:column;justify-content:center;padding:7vw;break-after:page}h2{font-size:2em;margin:0;letter-spacing:-.04em}p{white-space:pre-wrap;overflow-wrap:anywhere}small,a{color:#68e3ce}nav{display:flex;gap:30px}html{scroll-snap-type:y proximity}section{scroll-snap-align:start}@media print{body{background:white;color:black;font-size:15pt}nav{display:none}section{min-height:0;padding:1cm}small{color:#444}}</style>'+sections.map(([title,body],i)=>'<section id="s'+i+'"><small>RAHUL · PHYSICAL VERIFICATION &nbsp; / &nbsp; '+(i+1)+' of '+sections.length+'</small><h2>'+esc(title)+'</h2><p>'+esc(body)+'</p><nav><a href="#s'+Math.max(0,i-1)+'">Previous</a><a href="#s'+((i+1)%sections.length)+'">Next</a></nav></section>').join('')+'</html>'
 }
 function career(p){
  const msg=msg6(),gaps=K.gaps(events),latest=hours();
  if(!p){
   const inputs=[['name','Project or achievement'],['date','Date'],['work','Problem and action'],['result','Measured outcome'],['evidence','Evidence or test reference']].map(([k,label])=>[k,field(label,k==='date'?new Date().toLocaleDateString('en-CA'):'',()=>{},['work','result'].includes(k)?3:0)]);
   const record=()=>{const row=Object.fromEntries(inputs.map(([k,v])=>[k,v.el.value.trim()]));ok(Object.values(row).every(t=>t&&t.length<=1200),'Complete each field using 1–1,200 characters.');portfolio.unshift(row);save('portfolio',portfolio);draw()};
   return split(panel(head('Achievement log'),hint('Write sanitized results from your training or internship. Leave out proprietary designs, rule decks and internal paths.'),...inputs.map(x=>x[1].wrap),act('Save entry',safe(record,msg),'check'),msg),panel(head('Portfolio',link('Build report',5,4)),...portfolio.map((item,i)=>reveal(item.date+' · '+item.name,pre([item.work,item.result,item.evidence].join('\n\n')),bar(chip('Edit',()=>{for(const [k,v] of inputs)v.el.value=item[k];msg.textContent='Save as a new entry to keep this revision.'}),chip('Remove',()=>{if(confirm('Remove this entry?')){portfolio.splice(i,1);save('portfolio',portfolio);draw()}},'x')))),...portfolio.length?[]:[hint('Start with a task you can demonstrate, such as tracing an open contact and verifying the repaired netlist.')],stats([['Recorded',portfolio.length],['Attempts',events.length]])))
  }
  if(p===1){
   const s=interviewState;s.stamp||=Date.now();const card=benchCases[s.i],response=field('Your explanation',s.notes,v=>s.notes=v,7),out=stack();
   const advance=score=>{if(score){s.scores.push({key:card.key,score,seconds:Math.floor((Date.now()-s.stamp)/1000)});save('interview',s.scores)}s.notes='';s.i=(s.i+1)%benchCases.length;s.stamp=Date.now();draw()};
   const review=()=>{out.replaceChildren(strong('Reference answer'),pre(card.answer),hint('Rate your explanation based on correctness, evidence and the next check.'),bar(...['Retry','Partial','Clear'].map((text,i)=>chip(text,()=>advance(i+1)))))};
   return split(panel(head('Mock interview'),hint(card.area+' · Question '+(s.i+1)+' of '+benchCases.length),strong(card.question),response.wrap,bar(act('Review answer',review),chip('Skip',()=>advance(0))),out),panel(head('Self-assessment'),stats([['Reviewed',s.scores.length],['Clear',s.scores.filter(x=>x.score===3).length]]),...s.scores.slice(-5).reverse().map(x=>chip((benchCases.find(c=>c.key===x.key)?.name||'Review')+' · '+x.score+'/3 · '+x.seconds+' s',()=>{s.i=benchCases.findIndex(c=>c.key===x.key);s.notes='';s.stamp=Date.now();draw()},'play'))))
  }
  if(p===2){
   const out=stack(),numbers=[['manual','Manual minutes / run'],['automated','Automated minutes / run'],['runs','Runs / month'],['setup','Setup hours'],['maintenance','Upkeep hours / month']];
   function update(){
    const h=hours();if(Object.values(calc).some(v=>!Number.isFinite(v)||v<0)){out.replaceChildren(hint('Enter nonnegative values.'));return}
    out.replaceChildren(stats([['Gross hours / month',h.gross.toFixed(2)],['Net hours / month',h.net.toFixed(2)],['Break-even',h.net>0?(h.setup/h.net).toFixed(2)+' months':'No return'],['First year', (h.net*12-h.setup).toFixed(1)+' h']]),hint('Net hours subtract monthly maintenance. First-year savings also subtract setup. These figures are estimates based on your inputs.'))
   }
   update();return split(panel(head('Time saved'),hint('Replace the example values with measured times.'),...numbers.map(([k,label])=>field(label,calc[k],v=>{calc[k]=+v;update()},0,'number').wrap),act('Save estimate',safe(()=>{ok(Object.values(calc).every(x=>Number.isFinite(x)&&x>=0),'Check all values.');save('time',calc);toast('Estimate saved.')},msg),'check'),msg),panel(head('Estimated impact'),out))
  }
  const plan=gaps.slice(0,4).map((x,i)=>['Day '+(i+1)+' · '+x.name,(x.review?'Retry an assisted or missed case':'Start the next case')+' PV-'+pad(x.next,3)+'. '+K.guides.find(r=>r[3]===x.g)[2]+' Record your inputs, result and one counterexample.',x]);
  if(p===3)return stack(banner('Your next four sessions','Prioritized by missed or assisted answers, then independent completion. When scores are tied, start with LVS.',link('See skill map',0,1)),group('xCards',...plan.map(([title,body,v])=>panel(head(title),hint(body),stats([['Independent',v.pass],['To review',v.review]]),act('Start case',()=>start(v.next,v.review?1:0))))));
  const report=[['Physical verification review','Rahul · '+new Date().toLocaleDateString()+'\n'+portfolio.length+' recorded projects · '+events.length+' practice attempts\n'+gaps.reduce((s,g)=>s+g.pass,0)+' independent passes on latest attempts.'],...portfolio.map(item=>[item.name,[item.date,item.work,item.result,'Evidence · '+item.evidence].join('\n\n')]),['Practice by topic',gaps.map(v=>v.name+' · '+v.pass+' / '+v.total+' independently solved').join('\n')],['Next sessions',plan.map(([a,b])=>a+'\n'+b).join('\n\n')]];
  const saved=read('time',null);if(saved){const net=(saved.manual-saved.automated)*saved.runs/60-saved.maintenance;report.push(['Estimated automation impact',net.toFixed(2)+' hours saved per month, based on '+saved.runs+' runs, '+saved.manual+' → '+saved.automated+' minutes per run and '+saved.maintenance+' maintenance hours. Setup effort '+saved.setup+' hours.'])}
  const md=report.map(([title,body])=>'## '+title+'\n\n'+body).join('\n\n');
  return panel(head('Engineering review'),hint('Includes portfolio entries, practice counts, your plan and any saved productivity estimate. Review the content before sharing.'),bar(act('Report · Markdown',()=>fileSave('engineering-review.md',md),'down'),act('Presentation · HTML',()=>fileSave('engineering-review.html',slides(report)),'down'),chip('Portfolio JSON',()=>download('portfolio.json',portfolio),'down')),pre(md))
 }
 $('workNav').onclick=$('demo').onclick=()=>go();
})();
