'use strict';
const FieldDesk=(()=>{
 const B=BenchX,F=seed.fieldX,root=$('fieldView');
 const views=['LVS desk','Patterns','Regressions','Scripts','Dependencies','Assignments','Repository'];
 const state={tab:views[0],n:3,mode:'Extracted',focus:'',actions:[],cause:'',feedback:'',custom:'',kind:'width',limit:100,count:30,lang:'SVRF',code:B.profile('width',100),depLang:'SVRF',dep:'',prefix:'',script:'Python',modeScript:'ALL',filename:'triage'};
 const test=()=>state.batch??=B.investigate(F.templates);
 const candidate=()=>B.assignmentRows(test());
 const solved=()=>F.failing.filter(id=>done.has('field-lvs-'+id)).length;
 const list=arr=>arr.map(v=>[v,v]);
 const group=(cls,...nodes)=>{const el=make('div',cls);el.append(...nodes);return el};
 const panel=(...nodes)=>group('rPanel xPanel',...nodes);
 const split=(...nodes)=>group('xSplit',...nodes);
 const stack=(...nodes)=>group('xStack',...nodes);
 const head=(title,...nodes)=>group('rPanelTop',make('h2','',title),...nodes);
 const hint=t=>make('small','xHint',t);
 const chip=(label,fn,ico)=>btn(label,ico,'textBtn',fn);
 const status=(ok,label)=>status4(ok?'match':'error',label);
 const choose=(label,items,v,fn)=>select6(label,items,v,fn).wrap;
 function field(label,value,change,rows=0,type='text'){
  const wrap=make('label','xInput'),el=make(rows?'textarea':'input');el.setAttribute('aria-label',label);
  if(!rows)el.type=type;else el.rows=rows;
  el.spellcheck=false;el.value=value;el.oninput=()=>change(el.value);wrap.append(make('span','',label),el);return {wrap,el}
 }
 function safe(f,message){return ()=>{try{f()}catch(e){if(message)message.textContent=e.message;else toast(e.message)}}}
 function upload(label,ext,fn,message,max=1600000){
  const el=reader6(ext,async([f])=>{if(f.size>max)throw Error('Choose a smaller file, up to '+(max/1000000)+' MB.');fn(await f.text(),f.name)},message);
  return group('xPick',el,chip(label,()=>el.click(),'up'))
 }
 function pass(key){if(!done.has('field-'+key)){done.add('field-'+key);savePref('done3',[...done])}}
 function downloadGDS(bytes,name){downloadBlob(new Blob([bytes]),name+'.gds')}
 function see(bytes,id){layoutView(null,{name:id+'.gds',db:parseLayout(bytes.buffer)},id)}
 function guide(){wide('Engineering lab',...F.guide.split('\n\n').slice(1).map(p=>make('div','xGuide',p)))}
 function go(tab=state.tab){
  if(busy)return;
  closePop();mobile(false);
  for(const k of ['catalogView','academyView','matchingView','hierarchyView','extractView','rulesView','runView','pvView','ppaView','pdkView','projectsView'])$(k).hidden=true;
  document.querySelectorAll('[data-nav],#areas button,.benchNav button').forEach(b=>b.classList.remove('selected'));
  $('fieldNav').classList.add('selected');root.hidden=false;state.tab=tab;draw();window.scrollTo(0,0)
 }
 function draw(){
  const crumb=group('rTitle',chip('Library',()=>navigate('all'),'grid'),make('span','','/'),make('span','','Engineering lab'));
  const title=group('rHeading',make('h1','','Engineering lab'),bar(chip('Guide',guide,'help'),action('Lab ZIP',()=>downloadBlob(new Blob([Uint8Array.from(atob(F.kit),c=>c.charCodeAt(0))],{type:'application/zip'}),'Engineering_Lab_v15.40.zip'),'down')));
  const nav=segment8('Engineering lab tools',list(views),state.tab,go);nav.classList.add('xNav');
  const body=[lvs,patterns,regression,scripts,dependencies,assignments,repository][views.indexOf(state.tab)]();
  root.replaceChildren(crumb,title,nav,body,group('pdFooter',hint('Synthetic examples · Local processing'),chip(solved()+' / 17 tickets solved',()=>go('Assignments'),'chart')))
 }
 function stats(pairs){return group('xStats',...pairs.map(([label,v])=>group('xMetric',make('strong','',v),hint(label))))}
 function ticket(n){Object.assign(state,{n,actions:[],applied:[],cause:'',feedback:'',focus:'',mode:'Extracted'});go('LVS desk')}
 function circuit(netlist){
  const box=stack(),view=make('div','xGraph'),links=make('div','xHint'),traces=make('div','xTraces');
  const {devices,pins}=PV7.flatten(netlist);
  const nets=[...new Set([...pins,...devices.flatMap(d=>d.nets)])];
  const terms=d=>d.kind==='M'?['D','G','S','B']:['1','2'];
  if(nets.length>80||devices.length>40)throw Error('Use up to 40 expanded devices and 80 nets for this diagram.');
  function trace(net){
   state.focus=net;
   const active=[];
   for(const d of devices)d.nets.forEach((n,i)=>{if(n===net)active.push(d.name+'.'+terms(d)[i])});
   links.textContent=net+'   →   '+(active.join('  ·  ')||'No device terminals');
   for(const b of traces.children)b.setAttribute('aria-pressed',b.textContent===net);
   view.querySelectorAll('[data-wire]').forEach(el=>el.classList.toggle('lit',el.dataset.wire===net))
  }
  const cols=2,w=560,h=18+Math.ceil(devices.length/cols)*125;
  const {svg,paint}=svg7(w,h,'Device terminals. Select a net to highlight its connections.');
  for(const net of nets)traces.append(btn(net,null,'',()=>trace(net)));
  const wire=(node,k,button=false)=>{
   node.dataset.wire=k;node.onclick=()=>trace(k);
   if(button){node.setAttribute('role','button');node.setAttribute('tabindex',0);node.setAttribute('aria-label','Trace '+k);node.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();trace(k)}}}
  };
  devices.forEach((d,i)=>{
   const x=12+i%cols*278,y=10+Math.floor(i/cols)*125,m=d.kind==='M';
   paint('rect',{x,y,width:257,height:113,rx:18,class:'xDevice'});
   paint('text',{x:x+14,y:y+24,class:'xDeviceTitle'},d.name.slice(-17));
   paint('text',{x:x+14,y:y+44,class:'xSub'},(d.model||d.kind).slice(0,14));
   if(m){
    paint('text',{x:x+14,y:y+66,class:'xSub'},'W '+Math.round(d.props.W*1e9)+' nm');
    paint('text',{x:x+14,y:y+82,class:'xSub'},'L '+Math.round(d.props.L*1e9)+' nm');
    paint('path',{d:'M'+(x+114)+' '+(y+34)+'v46m-7 -44v42',class:'xSymbol'});
    if(/^P/i.test(d.model))paint('circle',{cx:x+102,cy:y+56,r:4,class:'xSymbol'});
   }else paint('path',{d:'M'+(x+114)+' '+(y+32)+(d.kind==='R'?'v10l-5 4 10 6 -10 6 10 6 -5 4v14':'v20m-10 0h20m0 8h-20m10 0v22'),class:'xSymbol'});
   d.nets.forEach((net,k)=>{
    const yy=y+(m?[20,46,98,72]:[32,82])[k];
    const route=m?['M114 36h20V20H162','M'+(/^P/i.test(d.model)?98:107)+' 56H94V10H144V46H162','M114 78h20V98H162','M114 57h18V72H162'][k]:('M114 '+(yy-y)+'H162');
    wire(paint('path',{d:route,transform:'translate('+x+' '+y+')',class:'xWire'}),net);
    wire(paint('circle',{cx:x+162,cy:yy,r:3,class:'xDot'}),net);
    const txt=paint('text',{x:x+171,y:yy+4,class:'xTerm'},terms(d)[k]+' '+(net.length>8?net.slice(0,7)+'…':net));txt.dataset.device=d.name;wire(txt,net,true)
   })
  });
  view.append(svg);box.append(traces,links,view);
  trace(nets.includes(state.focus)?state.focus:nets.find(n=>n.startsWith('N_'))||nets[0]);return box
 }
 function openSpice(value){
  let raw=state.custom||value;
  const msg=msg6(),src=field('SPICE subcircuit',raw,v=>raw=v,8);
  wide('Visualize a netlist',line12('Load a small .SUBCKT with MOS devices, resistors or capacitors. Names and node labels are shown locally.'),src.wrap,msg,bar(upload('Open SPICE','.sp,.cir,.spi,.spice,.txt',t=>{src.el.value=raw=t},msg,120000),action('Draw circuit',safe(()=>{circuit(raw);state.custom=raw;state.mode='My netlist';state.focus='';go('LVS desk')},msg),'nodes',true)))
 }
 function physical(layout,t){
  const scale=480/2660,w=Math.max(...layout.shapes.map(r=>r.box[2]))+100;
  const {svg,paint}=svg7(w*scale,480,'Cell geometry at 1 nm per database unit');
  for(const layer of [3,4,5,1,2,10,12,6,11])for(const shape of layout.shapes.filter(s=>s.layer===layer)){
   const [x,y,u,v]=shape.box;
   paint('rect',{x:x*scale,y:470-v*scale,width:(u-x)*scale,height:(v-y)*scale,fill:palette[layer],opacity:[3,4,5].includes(layer)?.18:[6,11].includes(layer)?1:.67,rx:1})
  }
  for(const a of layout.labels)paint('text',{x:a.at[0]*scale,y:470-a.at[1]*scale+4,fill:'#121723','font-weight':800,'font-size':12},a.name);
  const markers=t.choices.map(c=>{
   const [x,y,u,v]=c.box;
   return [c.id,paint('circle',{cx:(x+u)*scale/2,cy:470-(y+v)*scale/2,r:11,stroke:'#ffb247','stroke-width':3,fill:'none',opacity:0})]
  });
  const view=group('xBoard',svg);
  function highlight(){for(const [id,node] of markers)node.setAttribute('opacity',state.actions.includes(id)?1:0)}
  view.highlight=highlight;highlight();return view
 }
 function lvs(){
  const t=B.caseAt(F.templates,state.n),{layout,z}=B.solve(t,state.applied||[]);
  const selection=selectList('Select ticket',test().filter(a=>a.current!=='Match'||a.n===state.n).map(a=>[String(a.n),a.id+' · '+a.base+(done.has('field-lvs-'+a.id)?' ✓':'')]),v=>ticket(+v),String(state.n));
  const next=()=>{const i=B.broken.indexOf(t.n),queue=[...B.broken.slice(i+1),...B.broken.slice(0,i+1)];ticket(queue.find(n=>!done.has('field-lvs-'+B.caseAt(F.templates,n).id))||queue[0])};
  const intro=group('xBanner',stack(make('strong','','Release review · 17 regressions in 120 cells'),hint('Find the cause, make the smallest repair and verify the new extraction.')),bar(selection,chip('All cells',()=>loadBatch(),'list')));
  const modes=['Extracted','Reference','Layout','SPICE',...(state.custom?['My netlist']:[])];
  const left=panel(head(t.id+'  ·  '+t.base,status(z.status==='Match',z.status)),segment8('Inspect',list(modes),state.mode,v=>{state.mode=v;draw()}));
  const board=physical(layout,t);
  if(state.mode==='Layout')left.append(board,hint('Blue M1 · Gold M2 · Yellow vias · Coral poly · Green active. Orange rings mark proposed edits.'));
  else if(state.mode==='SPICE')left.append(textBox('Extracted',z.spice),textBox('Reference',t.reference));
  else{
   try{left.append(circuit(state.mode==='My netlist'?state.custom:state.mode==='Reference'?t.reference:z.spice))}
   catch(e){left.append(line12(e.message),textBox('Extraction',z.spice))}
   if(state.mode==='My netlist')left.append(hint('Independent viewer. Ticket checks still use the selected layout.'))
  }
  left.append(bar(chip('Open netlist',()=>openSpice(t.reference),'up'),chip('Inspect GDS',()=>see(Extract9.gds(layout),t.id),'layers'),chip('Baseline',()=>see(Extract9.gds(t.clean),t.id),'history'),chip('Save GDS',()=>downloadGDS(Extract9.gds(layout),t.id),'down')));
  const right=panel(head('Run findings',hint(z.issues.length+' reported')),z.issues.length?stack(...z.issues.slice(0,5).map(i=>line12(i.message))):line12('All extracted devices agree with the schematic.'));
  if(z.issues.length>5)right.append(reveal('Remaining findings',...z.issues.slice(5).map(i=>line12(i.message))));
  if(!t.faults.length){right.append(hint('Clean control cell. Select a failing case to start a repair.'),action('Next ticket',next,'play'));return stack(intro,split(left,right))}
  const msg=msg6();msg.textContent=state.feedback;
  const dirty=()=>{state.feedback='';msg.textContent='Changes pending. Rerun to update extraction.'};
  right.append(choose('Root cause',[['','Choose a diagnosis'],...list(B.causes)],state.cause,v=>{state.cause=v;dirty()}));
  const opts=make('div','xCheck');
  for(const c of t.choices){
   const lab=make('label'),el=make('input');el.type='checkbox';el.checked=state.actions.includes(c.id);lab.title=c.box.join(', ')+' nm';
   el.onchange=()=>{state.actions=el.checked?[...state.actions,c.id]:state.actions.filter(k=>k!==c.id);board.highlight();dirty()};
   lab.append(el,make('span','',c.label));opts.append(lab)
  }
  function rerun(){
   if(!state.cause){msg.textContent='Select a root cause first.';return}
   const r=B.confirmRepair(t,state.actions,state.cause);state.applied=[...state.actions];
   state.mode='Extracted';state.focus='';
   if(!r.match)state.feedback='The mismatch remains. Trace the affected pins in both circuits.';
   else if(!r.minimal)state.feedback='The circuit matches. Remove redundant edits to pass.';
   else if(!r.diagnosis)state.feedback='The repair works. Reconsider the root cause.';
   else{pass('lvs-'+t.id);state.feedback='Verified · Correct diagnosis and minimal repair.'}
   draw()
  }
  right.append(opts,msg,bar(action('Rerun LVS',rerun,'play',true),chip('Reset',()=>ticket(t.n),'history'),chip('Next ticket',next,'list')));
  return stack(intro,split(left,right))
 }


 const titleCase=s=>s[0].toUpperCase()+s.slice(1);
 const verdict=x=>x===undefined?'—':x?'Flag':'Clear';
 function paged(headers,rows){
  const wrap=stack();let p=0;
  function show(){
   const back=chip('Previous',()=>{p--;show()}),fwd=chip('Next',()=>{p++;show()});
   back.disabled=p===0;fwd.disabled=p*25+25>=rows.length;
   wrap.replaceChildren(rows.length?table5(headers,rows.slice(p*25,p*25+25).map(fn=>fn())):hint('No matching rows.'));
   if(rows.length>25)wrap.append(group('rPanelTop',hint((p*25+1)+'–'+Math.min(p*25+25,rows.length)+' of '+rows.length),bar(back,fwd)))
  }
  show();return wrap
 }
 function patterns(){
  const s=state,report=stack(),msg=msg6(),unit=s.kind==='area'?'nm²':'nm';
  const dirty=()=>{s.run=null;s.kl=null;report.replaceChildren();msg.textContent='Qualify again to check these edits.'};
  function reset(cmp='<'){
   s.code=B.profile(s.kind,s.limit,s.lang,cmp);s.run=null;s.kl=null;draw()
  }
  const pick=choose('Rule',B.kinds.map(k=>[k,{space:'Spacing',enclose:'Enclosure'}[k]||titleCase(k)]),s.kind,k=>{s.kind=k;s.limit=B.points[k];reset()});
  const lang=choose('Profile',list(B.languages),s.lang,k=>{s.lang=k;reset()});
  const limit=field('Target · '+unit,s.limit,v=>{s.limit=Number(v);dirty()},0,'number');
  const count=field('Groups · 1–30',s.count,v=>{s.count=Number(v);dirty()},0,'number');
  const src=field('Candidate fragment',s.code,v=>{s.code=v;dirty()},6);
  const control=panel(head('Pattern generator',chip('KLayout steps',guide,'help')),group('xFields',pick,limit.wrap,count.wrap,lang),
   hint('Each group has 10 cells. The target flags values below the limit. Editing the target leaves the candidate unchanged until you load a template.'),
   src.wrap,bar(chip('Strict rule',()=>reset()),chip('Boundary bug',()=>reset('<=')),chip('Trace layers',()=>fromCode(s.code,s.lang),'nodes')),
   bar(action('Qualify',safe(()=>{s.run=null;s.kl=null;report.replaceChildren();s.run=B.assess(s);render(true)},msg),'play',true),chip('Save draft',()=>editSource('check.'+s.lang.toLowerCase(),s.lang,'Rules',s.code),'folder')),msg);
  function render(earned=false){
   const r=s.run;msg.textContent='';
   const errors=r.rows.filter(a=>a.expected!==a.observed);
   const bad=errors.filter(a=>a.expected).length;
   if(earned&&r.native&&s.count>=3){
    if(!errors.length&&r.native.cmp==='<'&&r.native.limit===s.limit)pass('strict-'+s.kind);
    if(r.native.cmp==='<='&&r.native.limit===s.limit&&errors.length===2*s.count)pass('bug')
   }
   const bytes=B.gds(r.cells),name=s.kind+'-'+s.limit,kl=s.kl;
   const tabs=make('div'),feedback=msg6(),version=hint('KLayout runs externally. Import the JSON from this exact job to compare engines.');
   const run=()=>downloadBlob(zipX({'job.json':JSON.stringify(B.runImage(r),null,2),'patterns.gds':bytes,'klayout_check.py':F.runner,'START_HERE.txt':F.guide}),name+'-klayout.zip');
   const buttons=bar(chip('GDS',()=>downloadGDS(bytes,name),'down'),chip('CSV',()=>fileSave(name+'.csv',B.benchCsv(r.rows)),'down'),chip('Compare runs',()=>{
    const a=B.assess({...r.spec,code:B.profile(s.kind,s.limit,s.lang)}).rows;
    setBatch(a,r.rows,'Strict baseline · '+s.kind,false)
   },'chart'));
   if(r.native){
    buttons.append(action('KLayout ZIP',run,'zip'),upload('Import KLayout','.json',raw=>{
     const obj=JSON.parse(raw);s.kl={version:obj.version,rows:B.classifyImport(obj,r)};
     if(s.kl.rows.every((x,i)=>x.observed===r.rows[i].observed))pass('klayout');render()
    },feedback))
   }else version.textContent='For KLayout export, use the selected probe and original layer maps.';
   if(kl){
    const diff=kl.rows.filter((x,i)=>x.observed!==r.rows[i].observed).length;
    version.textContent='KLayout '+kl.version+' · '+diff+' engine differences · '+kl.rows.filter(x=>x.expected!==x.observed).length+' target differences';
    buttons.append(chip('KLayout CSV',()=>fileSave(name+'-klayout.csv',B.benchCsv(kl.rows)),'down'))
   }
   const opts=[['all','All cells'],['wrong','Target differences'],['limit','At the limit'],...(kl?[['engine','Engine differences']]:[])];
   function filter(v){
    const items=r.rows.map((a,i)=>({...a,ext:kl?.rows[i].observed})).filter(a=>v==='all'||(v==='wrong'?a.expected!==a.observed:v==='limit'?a.value===s.limit:a.observed!==a.ext));
    tabs.replaceChildren(paged(['Cell',unit,'Target','Browser',...(kl?['KLayout']:[]),'Browser vs target'],items.map(a=>()=>[chip(a.id,()=>see(bytes,a.id)),a.value,verdict(a.expected),verdict(a.observed),...(kl?[verdict(a.ext)]:[]),status(a.expected===a.observed,a.classification)])))
   }
   const selection=selectList('Pattern view',opts,filter,'all');filter('all');
   report.replaceChildren(panel(head('Qualification',status(!errors.length,errors.length?'Review':'Passed')),
    stats([['Cells',r.rows.length],['Correct',r.rows.length-errors.length],['Missed',bad],['False alarms',errors.length-bad]]),
    buttons,version,feedback,head('Case details',selection),hint('Open a cell ID to inspect the generated GDS.'),tabs))
  }
  if(s.run===undefined)s.run=B.assess(s);
  if(s.run)render();else report.append(panel(head('Ready to qualify'),line12('Run the candidate fragment to see the new GDS cells, expected results and any differences.'),hint('The independent target uses a strict lower bound. Test the supplied boundary bug to see the equality cases fail.')));
  return stack(group('xBanner',stack(make('strong','','Qualify a rule on both sides of its limit'),hint('Try Boundary bug, then Qualify. V and H are the two orientations. The // @ lines are teaching probes.'))),split(control,report))
 }
 function setBatch(a,b,label,live){
  state.comparison={a,b,label,live};state.filter='All';state.query='';go('Regressions')
 }
 function loadBatch(){const rows=candidate();setBatch(rows.map(x=>({...x,observed:false})),rows,'LVS release · 120 cells',true)}
 function demoBatch(){
  const cfg={kind:'width',limit:100,count:30,lang:'SVRF',code:B.profile('width',100)};
  setBatch(B.assess(cfg).rows,B.assess({...cfg,code:B.profile('width',100,'SVRF','<=')}).rows,'Width · inclusive boundary',false)
 }
 function regression(){
  if(!state.comparison){const b=candidate();state.comparison={a:b.map(x=>({...x,observed:false})),b,label:'LVS release · 120 cells',live:true}}
  const {a,b,label,live}=state.comparison,rows=B.delta(a,b),msg=msg6(),table=stack(),total=k=>rows.filter(x=>x.state===k).length;
  const use=(raw,base)=>{const data=B.parseCsv(raw);setBatch(base?data:a,base?b:data,base?'Imported baseline · current candidate':'Current baseline · imported candidate',false)};
  const buttons=bar(chip('120 LVS cells',loadBatch,'chip'),chip('300 patterns',demoBatch,'layers'),chip('Scripts',()=>go('Scripts'),'terminal'));
  const inputs=bar(upload('Load baseline','.csv',raw=>use(raw,true),msg),upload('Load candidate','.csv',raw=>use(raw,false),msg),
   chip('Baseline CSV',()=>fileSave('baseline.csv',B.benchCsv(a)),'down'),chip('Candidate CSV',()=>fileSave('candidate.csv',B.benchCsv(b)),'down'));
  const selection=selectList('Report status',list(['All','Regression','Unresolved','Fixed','Stable','Missing','Added','Spec change']),v=>{state.filter=v;show()},state.filter||'All');
  const search=field('Find cell',state.query||'',v=>{state.query=v;show()}).wrap;
  const activeReport=live?new Map(test().map(t=>[t.id,t])):null;
  function filtered(){return rows.filter(x=>(!state.filter||state.filter==='All'||x.state===state.filter)&&x.id.toUpperCase().includes((state.query||'').toUpperCase()))}
  function show(){
   const selected=filtered().sort((x,y)=>Number(x.state==='Stable')-Number(y.state==='Stable'));
   table.replaceChildren(hint(selected.length+' results'+(live?' · Open a cell to investigate the original incident. Repairs are tracked separately.':'')),paged(['Cell','Target','Baseline','Candidate','Change',...(live?['Ticket']:[])],selected.map(x=>()=>{
    const row=activeReport?.get(x.id);
    return [row?chip(x.id,()=>ticket(row.n)):x.id,verdict(x.expected),verdict(x.base),verdict(x.current),status4(['Regression','Unresolved','Missing'].includes(x.state)?'error':x.state==='Fixed'?'match':'pending',x.state),...(live?[done.has('field-lvs-'+x.id)?'Verified':row.current==='Match'?'Control':'Investigate']:[])]
   })))
  }
  function exportRows(){
   const bit=x=>x===undefined?'':Number(x);
   fileSave('delta.csv',['id,expected,baseline,candidate,state',...filtered().map(x=>[x.id,bit(x.expected),bit(x.base),bit(x.current),x.state].join(','))].join('\n')+'\n')
  }
  show();
  return stack(panel(head(label,buttons),stats([['Compared IDs',rows.length],['Regressions',total('Regression')],['Fixed',total('Fixed')],['Unresolved',total('Unresolved')],['Added / missing',total('Added')+' / '+total('Missing')]]),
   inputs,hint('Load two unquoted CSVs with id,expected,observed and up to 5,000 unique IDs per file. Use 1 for a finding and 0 for clear. Changing the target counts as a spec change.'),msg),
   panel(head('Change report',bar(search,selection,chip('Export selection',exportRows,'down'))),table))
 }
 function scripts(){
  const s=state,result=stack(),msg=msg6();
  const select=(title,keys,k)=>choose(title,keys,s[k],v=>{s[k]=v;refresh()});
  const prefix=field('ID prefix · optional',s.prefix,v=>{s.prefix=v;refresh()});
  const name=field('File stem',s.filename,v=>{s.filename=v;refresh()});
  function refresh(){
   result.replaceChildren();msg.textContent='';
   safe(()=>{
    if(!/^[A-Za-z_][A-Za-z0-9_-]{0,45}$/.test(s.filename))throw Error('Use a simple file stem starting with a letter or underscore.');
    const text=triageX(F.scripts,s.script,s.modeScript,s.prefix);
    const [ext,cmd]={Python:['py','python3'],Bash:['sh','bash'],Tcl:['tcl','tclsh']}[s.script],file=s.filename+'.'+ext;
    const rows=s.input==='Dashboard'&&s.comparison?s.comparison.b:candidate(),csv=B.benchCsv(rows);
    const sample=rows.filter(r=>r.id.startsWith(s.prefix)&&r.expected!==r.observed&&(s.modeScript==='ALL'||s.modeScript===(r.expected?'MISSING':'EXTRA')));
    const command=cmd+' '+file+' candidate.csv > changes.csv';
    result.append(panel(head(file,chip('Save revision',()=>editSource(file,s.script,'Reports',text),'folder')),textBox('Run in WSL',command),
     bar(action('Script ZIP',()=>downloadBlob(zipX({[file]:text,'candidate.csv':csv,'RUN.txt':command+'\nUse a fresh output path.\n'}),s.filename+'-kit.zip'),'zip',true),chip('Source',()=>fileSave(file,text),'down'),chip('Input CSV',()=>fileSave('candidate.csv',csv),'down')),
     hint('Preview · '+sample.length+' discrepancies from '+rows.length+' inputs. The preview uses JavaScript. Run the downloaded file to produce the submission.'),
     table5(['First matches','Classification'],sample.slice(0,4).map(x=>[x.id,x.expected?'MISSING':'EXTRA'])),textBox(s.script+' source',text)))
   },msg)()
  }
  refresh();
  return split(panel(head('Generate a triage script'),line12('Filter discrepancies in an unquoted id,expected,observed report. EXTRA means a finding was added. MISSING means an expected finding was absent.'),
   group('xFields',select('Language',list(Object.keys(F.scripts)),'script'),select('Change',list(['ALL','EXTRA','MISSING']),'modeScript'),prefix.wrap,name.wrap),
   choose('Input CSV',[['Release','120-cell release'],['Dashboard','Current dashboard candidate']],s.input||'Release',v=>{s.input=v;refresh()}),msg,
   hint('For the assignment use the 120-cell release, ALL changes and a blank prefix.'),chip('Grade a submission',()=>go('Assignments'),'shield')),result)
 }


 const depSample='LAYER MAP 1 DATATYPE 0 101\nLAYER ACTIVE 101\nLAYER MAP 2 DATATYPE 0 102\nLAYER POLY 102\nLAYER MAP 3 DATATYPE 0 103\nLAYER WELL 103\nSPARE = OR ACTIVE POLY\nGATE = AND ACTIVE POLY\nOUT = NOT GATE WELL';
 function fromCode(code,lang){state.dep=code;state.depLang=lang;go('Dependencies')}
 function dependencies(){
  const s=state,msg=msg6(),output=stack();
  if(!s.dep)s.dep=depSample;
  const clear=()=>{output.replaceChildren();msg.textContent='Analyze the updated fragment.'};
  const editor=field('Runset fragment',s.dep,v=>{s.dep=v;clear()},12);
  const lang=choose('Syntax',list(B.languages),s.depLang,v=>{s.depLang=v;clear()});
  function scan(earned=false){
   output.replaceChildren();msg.textContent='';
   safe(()=>{
    const rows=B.dependencies(s.dep,s.depLang),unused=rows.filter(x=>!x.used),depth=Math.max(...rows.map(x=>x.depth));
    const expected=B.dependencies(depSample,'SVRF').filter(x=>x.used);
    if(earned&&unused.length===0&&rows.length===expected.length&&expected.every(a=>rows.some(b=>a.name===b.name&&a.op===b.op&&a.source===b.source&&a.parents.join()===b.parents.join())))pass('dependency');
    const graph=make('div','xTree'),focus=make('div','xHint'),nodes=new Map();
    function highlight(k){
     const row=rows.find(x=>x.name===k),reach=new Set();
     function walk(x,key){if(reach.has(x))return;reach.add(x);rows.find(r=>r.name===x)[key].forEach(v=>walk(v,key))}
     walk(k,'parents');reach.delete(k);walk(k,'consumers');
     for(const [id,node] of nodes){node.classList.toggle('on',reach.has(id));node.setAttribute('aria-pressed',id===k)}
     focus.textContent=k+' · Line '+row.line+' · Inputs '+(row.parents.join(', ')||row.source)+' · Used by '+(row.consumers.join(', ')||(k==='OUT'?'final output':'none'))
    }
    for(let i=0;i<=depth;i++){
     const col=group('xLevel',hint(i?'Stage '+i:'Inputs'));
     for(const row of rows.filter(r=>r.depth===i)){
      const node=btn(row.name,null,row.used?'':'unused',()=>highlight(row.name));
      node.append(hint(row.source||row.op+'  ←  '+row.parents.join(' + ')));nodes.set(row.name,node);col.append(node)
     }
     graph.append(col)
    }
    highlight('OUT');
    output.append(panel(head('Layer dependencies',status(!unused.length,unused.length+' unused')),graph,focus,
     hint(unused.length?'Outside the OUT path · '+unused.map(r=>r.name).join(', '):'Every defined layer contributes to OUT.'),
     table5(['Line','Layer','Operation','Inputs','In use'],rows.map(x=>[x.line,chip(x.name,()=>highlight(x.name)),x.op,x.source||x.parents.join(', '),x.used?'Yes':'No'])),
     chip('Export graph JSON',()=>fileSave('dependencies.json',JSON.stringify(rows,null,2)),'down')))
   },msg)()
  }
  scan();
  return split(panel(head('Trace a runset',lang),hint('Use a supported studio fragment with up to 50 definitions. Select any layer to trace its inputs and consumers.'),editor.wrap,
   bar(action('Analyze',()=>scan(true),'play',true),chip('Example',()=>fromCode(depSample,'SVRF'),'history'),chip('Studio draft',()=>fromCode(source8(),lab8.lang),'code')),
   bar(upload('Open file','.txt,.svrf,.pvl,.pxl,.rs',v=>{s.dep=editor.el.value=v;scan()},msg,8000),chip('Save draft',()=>editSource('layers.'+s.depLang.toLowerCase(),s.depLang,'Rules',s.dep),'folder')),msg,
   hint('Assignment · Remove only the unused layer from the example, then analyze again.')),output)
 }
 const groups=['LVS','DRC','Rules','Reports','Other'],langs=['Python','Bash','Tcl',...B.languages,'SPICE','Text'];
 function history(){
  const all=recall('field-repo',[]);
  try{return validateRepoX(all)}catch{throw Error('Stored revisions need recovery. Export your backup before editing.')}
 }
 function storeHistory(next){
  validateRepoX(next);
  localStorage.setItem('eda-field-repo',JSON.stringify(next));
  if(JSON.stringify(history())!==JSON.stringify(next))throw Error('Storage unavailable. Save a separate copy.');
  if(next.some(x=>x.rev>=2))pass('revisions')
 }
 function editSource(name='',lang='Python',group='LVS',code='',note=''){
  const msg=msg6(),file=field('File name',name,v=>name=v),details=field('Revision note',note,v=>note=v);
  const src=field('Source',code,v=>code=v,11);
  function save(){
   const records=history();name=name.trim();
   const rev=records.filter(x=>x.name===name).length+1;
   storeHistory([...records,{name,group,lang,note,code,rev,at:Date.now()}]);state.repoName=name;state.repoSearch='';state.repoGroup='All';state.repoLang='All';
   go('Repository');toast('Saved '+name+' · r'+rev)
  }
  wide('Save a revision',line12('A matching file name creates a new revision. Prior source is kept.'),group2(),src.wrap,details.wrap,msg,bar(action('Save revision',safe(save,msg),'folder',true),upload('Read source','.py,.sh,.tcl,.svrf,.rs,.pxl,.pvl,.txt,.sp,.cir,.spice',(raw,n)=>{code=src.el.value=raw;if(!name)name=file.el.value=n},msg,120000)))
  function group2(){return stack(file.wrap,choose('Language',list(langs),lang,v=>lang=v),choose('Category',list(groups),group,v=>group=v))}
 }
 function repository(){
  const msg=msg6(),all=history(),files=new Map(all.map(r=>[r.name,r])),left=stack(),right=stack(),s=state;
  function display(){
   const visible=[...files.values()].filter(r=>(!s.repoGroup||s.repoGroup==='All'||r.group===s.repoGroup)&&(!s.repoLang||s.repoLang==='All'||r.lang===s.repoLang)&&[r.name,r.note,r.code].join(' ').toLowerCase().includes((s.repoSearch||'').toLowerCase()));
   const record=visible.find(r=>r.name===s.repoName)||visible[0];
   left.replaceChildren(...visible.map(r=>{const b=btn(r.name,null,'xFile',()=>{s.repoName=r.name;display()});b.append(hint(r.group+' · '+r.lang+' · r'+r.rev));b.setAttribute('aria-pressed',r===record);return b}));
   if(!record){right.replaceChildren(panel(head(files.size?'No matching files':'Start your collection'),line12('Use New file or save a draft from Scripts, Patterns or Dependencies.'),chip('Open script generator',()=>go('Scripts'),'terminal')));return}
   const versions=all.filter(x=>x.name===record.name).reverse();
   function view(v){
    const pick=selectList('Revision',versions.map(x=>[String(x.rev),'r'+x.rev+' · '+new Date(x.at).toLocaleString()]),k=>view(versions.find(x=>String(x.rev)===k)),String(v.rev));
    const controls=bar(action(v===record?'Edit revision':'Restore as new',()=>editSource(v.name,v.lang,v.group,v.code,v===record?'':'Restore r'+v.rev),'code',true),chip('Download',()=>fileSave(v.name,v.code),'down'));
    if(B.languages.includes(v.lang))controls.append(chip('Analyze',()=>fromCode(v.code,v.lang),'nodes'));
    if(v.lang==='SPICE')controls.append(chip('Visualize',()=>{state.custom=v.code;openSpice(v.code)},'nodes'));
    right.replaceChildren(panel(head(v.name,pick),hint(v.group+' · '+v.lang+' · '+(v.note||'No note')),controls,textBox('Revision '+v.rev,v.code)))
   }
   view(record)
  }
  function merge(raw){
   const backup=JSON.parse(raw);if(backup?.format!=='rahul.repository.1')throw Error('Choose a repository JSON export.');
   const additions=validateRepoX(backup.records),next=history().slice();
   for(const item of additions){
    const old=next.find(r=>r.name===item.name&&r.rev===item.rev);
    if(!old)next.push(item);
    else if(['code','group','note','lang','at'].some(k=>old[k]!==item[k]))throw Error('Conflicting revision for '+item.name+'. Existing records kept.')
   }
   storeHistory(next);draw();toast('Repository merged · '+(next.length-all.length)+' new revisions')
  }
  display();
  const options=(name,key,items)=>choose(name,list(['All',...items]),s[key]||'All',v=>{s[key]=v;display()});
  return stack(group('xBanner',stack(make('strong','',files.size+(files.size===1?' file · ':' files · ')+all.length+(all.length===1?' revision':' revisions')),hint('Local to this browser and page. Back up JSON to your HDD before moving the site.')),
   bar(action('New file',()=>editSource(),'plus',true),chip('Export JSON',()=>fileSave('Rahul-repository.json',JSON.stringify({format:'rahul.repository.1',records:all})),'down'),upload('Merge JSON','.json',merge,msg,4900000))),
   msg,split(panel(head('My automation'),field('Search source and notes',s.repoSearch||'',v=>{s.repoSearch=v;display()}).wrap,group('xFields',options('Category','repoGroup',groups),options('Language','repoLang',langs)),left),right))
 }
 function assignments(){
  const s=state,clock=Number(notes.get('field-clock'))||0,has=k=>Number(done.has('field-'+k)),job=msg6();
  const targets=[
   [1,'Triage the release','Generate a script, run it on candidate.csv and submit the complete discrepancy list below.',has('triage'),1,15,'Scripts'],
   [1,'Close three tickets','Correctly diagnose and minimally repair three distinct failing cells.',Math.min(3,solved()),3,15,'LVS desk'],
   [2,'Find a boundary error','Load Boundary bug and qualify at least three groups.',has('bug'),1,10,'Patterns'],
   [2,'Qualify all four checks','Use Strict rule and Qualify for width, spacing, enclosure and area with at least three groups each.',B.kinds.reduce((v,k)=>v+has('strict-'+k),0),4,20,'Patterns'],
   [3,'Remove dead logic','Load Example, remove the unused definition and reanalyze the remaining layer graph.',has('dependency'),1,10,'Dependencies'],
   [3,'Verify with KLayout','Run a direct probe externally and import matching engine results.',has('klayout'),1,10,'Patterns'],
   [4,'Keep revision history','Save two revisions of the same source file.',has('revisions'),1,5,'Repository'],
   [4,'Close the release','Finish the complete set of failing tickets.',solved(),17,15,'LVS desk']
  ];
  const records=targets.map(([day,title,brief,n,total,points,tab])=>({day,title,brief,n,total,points,tab,earned:Math.floor(n*points/total),due:clock?clock+day*86400000:null}));
  const score=records.reduce((sum,a)=>sum+a.earned,0);
  function start(){notes.set('field-clock',String(Date.now()));savePref('notes3',[...notes]);draw()}
  const board=group('xBanner',stack(make('strong','','Four-day practice · '+score+' / 100'),hint(clock?'Started '+new Date(clock).toLocaleString()+' · Late work still earns credit.':'Start when ready. Exercises completed early count toward your grade.')),
   bar(...(clock?[]:[action('Start four days',start,'play',true)]),chip('Grade report',()=>fileSave('Rahul-assessment.json',JSON.stringify({started:clock||null,score,records,verified:F.failing.filter(id=>done.has('field-lvs-'+id))},null,2)),'down')));
  const cards=make('div','xCards');
  for(const a of records){
   const info=a.due?(a.due<Date.now()&&a.n<a.total?'Overdue · ':'Due ')+new Date(a.due).toLocaleString():'Day '+a.day;
   const meter=make('progress');meter.max=a.total;meter.value=a.n;meter.setAttribute('aria-label',a.title);
   cards.append(panel(head(a.title,status4(a.n===a.total?'match':'pending',a.earned+' / '+a.points+' pts')),line12(a.brief),meter,group('rPanelTop',hint(info+' · '+a.n+'/'+a.total),chip(a.tab,()=>go(a.tab),'play'))))
  }
  const submit=panel(head('Triage submission',upload('Grade CSV','.csv',raw=>{
   const result=B.auditScript(raw,candidate());
   if(result.pass){pass('triage');s.grade='Verified all 17 rows. Full triage credit awarded.';draw()}
   else job.textContent='Review '+result.missing.length+' missing or misclassified rows and '+result.extra.length+' unexpected rows. Received '+result.count+' rows. Check duplicate IDs and the filter.'
  },job)),hint('Submit changes.csv with the header id,classification and one row per discrepancy. Use EXTRA or MISSING. The grader checks the output, independent of language.'),job);
  job.textContent=s.grade||'';
  return stack(board,submit,cards,hint('Grades and dates are local. Use the library progress backup and the separate repository export to move your work.'))
 }
 $('fieldNav').onclick=()=>go();
 $('search').addEventListener('focus',()=>{if(!root.hidden)navigate('all')})
 return {group,panel,split,stack,head,hint,chip,status,choose,field,safe,upload,downloadGDS,see,paged,stats,editSource,circuit,go,test,candidate,history,pass}
})();
