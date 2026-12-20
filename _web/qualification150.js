'use strict';
(()=>{
 const P=Practicum150,K=PV150,V=seed.q150,L=Lex150,root=$('fieldView');
 const {group:g,stack,head,field,upload,hint}=FieldDesk;
 const labels=['Analog layout','Hierarchy','Devices','Languages','Rule editor','Atlas deck','Regressions','Native runs','Projects'];
 const icons=['chip','nodes','gates','bracket','code','layers','chart','terminal','flow'];
 const text=s=>make('p','qCopy',s),big=s=>make('strong','',s),minor=s=>make('span','qMeta',s);
 const box=(...nodes)=>g('qBox',...nodes),pre=s=>make('pre','qCode',s),row=(...v)=>g('qRow',...v),pair=(a,b)=>g('qPair',a,b);
 const b=(name,fn,ic,pri=false)=>action(name,()=>{try{fn()}catch(e){toast(e.message)}},ic,pri);
 const pick=(label,names,current,fn)=>select6(label,names.map((s,i)=>[String(i),s]),String(current),v=>fn(+v)).wrap;
 const opt=(label,names,current,fn)=>select6(label,names.map(s=>[s,s]),current,fn).wrap;
 const tag=(label,ok=true)=>make('span','qTag '+(ok?'ok':'attention'),label);
 const code=x=>JSON.stringify(x,null,2),bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const save=(name,data)=>fileSave(name,typeof data==='string'?data:code(data)),saveZip=(name,files)=>downloadBlob(zipX(files),name+'.zip');
 const packed=()=>downloadBlob(new Blob([bytes(V.kit)],{type:'application/zip'}),'Qualification_v15.150.zip');
 const link=(title,url)=>{const a=make('a','qLink',title);a.href=url;a.target='_blank';a.rel='noreferrer noopener';return a};
 const metric=(name,value)=>g('qMetric',minor(name),big(value)),metrics=(...xs)=>g('qMetrics',...xs.map(x=>metric(...x)));
 const nav=(list,sel,fn)=>g('qSeg',...list.map((s,i)=>{let el=b(s,()=>fn(i));el.setAttribute('aria-pressed',String(sel===i));return el}));
 function table(headers,rows){
  const t=make('table','qTable');for(const [i,r] of [headers,...rows].entries()){const tr=t.insertRow();for(const x of r){const td=make(i?'td':'th');td.append(x instanceof Node?x:String(x));tr.append(td)}}
  return g('qTableWrap',t)
 }
 const complete=k=>{done.add('q150-'+k);savePref('done3',[...done])},solved=k=>done.has('q150-'+k);
 const collect=(type,total)=>Array.from({length:total},(_,i)=>solved(type+i)).filter(Boolean).length;
 let which=0;
 function go(i=which){
  if(busy)return;
  mobile(false);closePop();
  for(const k of ['catalogView','academyView','matchingView','hierarchyView','extractView','rulesView','runView','pvView','ppaView','pdkView','projectsView'])$(k).hidden=true;
  document.querySelectorAll('[data-nav],#areas button,.benchNav button').forEach(el=>el.classList.remove('selected'));
  $('qualNav').classList.add('selected');root.hidden=false;which=i;draw();window.scrollTo(0,0)
 }
 function draw(){
  const choices=labels.map((s,i)=>{const el=btn(s,icons[i],'qNavBtn',()=>go(i));el.setAttribute('aria-pressed',String(i===which));return el});
  const nav=g('qNav',...choices);nav.setAttribute('aria-label','Qualification tools');
  const h=g('qTop',g('qTitle',minor('PHYSICAL VERIFICATION'),make('h1','','Qualification lab')),
   row(b('Guide',()=>wide('Qualification guide',pre(V.guide.replace(/\bV1[567](?:\.\d+)?\b\s*/g,'').replace(/\b1[67]\.(\d{3,4})\b/g,'#$1')),b('Get lab files',packed,'down',true)),'help'),b('Lab files',packed,'down',true)));
  let body;try{body=[analog,hierarchy,exceptions,languages,rulePage,deck,regression,native,projects][which]()}catch(e){body=box(head('Check your inputs'),text(e.message),b('Return to library',()=>navigate('all'),'grid'))}
  const f=g('qFoot',hint('Training data   ·   Local calculations   ·   Commercial validation requires licensed tools'),b('My progress',()=>progressPanel(),'chart'));
  root.replaceChildren(g('q150',h,nav,body,f))
 }
 const colors={OD:'#52dfa5',PO:'#ff888b',CA:'#faf5ce',M1:'#69adff',M2:'#bc97ff',V1:'#ffd173',NP:'#65eec1',PP:'#efadff',NW:'#67c2fe',MIM:'#f8dd5d',HVO:'#e7b870',RPO:'#dca6ff',OP:'#67f5ff',DUMMY:'#a3b0ce',Actual:'#71ddc4',Extra:'#ff8e65',Missing:'#f8cc54'};
 const layerMap=Object.fromEntries(Object.entries(P.material).map(([k,v])=>[v,k]));layerMap[90]='DUMMY';
 function diagram(shapes,marks=[],title='Layout in database units',hide=[]){
  if(!shapes.length)return g('qNoShapes',hint('No boundaries in this cell.'));
  const canvas=make('canvas','qCanvas');canvas.width=1400;canvas.height=710;canvas.setAttribute('aria-label',title);canvas.setAttribute('role','img');
  const ctx=canvas.getContext('2d'),layers=[...new Set(shapes.map(s=>s[0]))],invisible=new Set(hide);
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
  for(const [,pts] of shapes)for(const [x,y] of pts){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const scale=Math.min(1250/Math.max(1,x1-x0),525/Math.max(1,y1-y0)),loc=make('span','qLoc','Move over geometry'),legend=g('qLegend');
  let zoom=1,dx=0,dy=0,drag;
  const X=x=>700+dx+(x-(x0+x1)/2)*scale*zoom,Y=y=>355+dy-(y-(y0+y1)/2)*scale*zoom;
  function drawAll(){
   ctx.fillStyle='#0c1629';ctx.fillRect(0,0,1400,710);ctx.fillStyle='#293958';
   for(let i=0;i<1400;i+=24)for(let j=0;j<710;j+=24)ctx.fillRect(i,j,2,2);
   for(const [layer,poly] of shapes){
    if(invisible.has(layer))continue;
    const color=colors[layer]||'#82c9ff';ctx.fillStyle=ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();
    poly.forEach(([x,y],i)=>i?ctx.lineTo(X(x),Y(y)):ctx.moveTo(X(x),Y(y)));ctx.closePath();ctx.globalAlpha=['V1','CA','Missing','Extra'].includes(layer)?.86:.29;ctx.fill();ctx.globalAlpha=1;ctx.stroke()
   }
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 28px system-ui';
   for(const [x,y,str,color,style] of marks){
    const a=X(x),b=Y(y);ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=4;
    if(style==='cross'){ctx.beginPath();ctx.arc(a,b,18,0,2*Math.PI);ctx.moveTo(a-30,b);ctx.lineTo(a+30,b);ctx.moveTo(a,b-30);ctx.lineTo(a,b+30);ctx.stroke()}
    else{ctx.fillStyle='#0d1528';ctx.beginPath();ctx.roundRect(a-27,b-21,54,42,10);ctx.fill();ctx.fillStyle=color;ctx.fillText(str,a,b)}
   }
  }
  for(const layer of layers){
   const el=make('button','qLayer',layer);el.style.setProperty('--lc',colors[layer]||'#82c9ff');el.setAttribute('aria-pressed',String(!invisible.has(layer)));
   el.onclick=()=>{if(invisible.has(layer))invisible.delete(layer);else invisible.add(layer);el.setAttribute('aria-pressed',String(!invisible.has(layer)));drawAll()};legend.append(el)
  }
  const reset=()=>{zoom=1;dx=dy=0;drawAll()};
  const adjust=f=>{const old=zoom;zoom=Math.max(.5,Math.min(32,zoom*f));dx*=zoom/old;dy*=zoom/old;drawAll()};
  canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,dx,dy];canvas.setPointerCapture(e.pointerId)};
  canvas.onlostpointercapture=()=>drag=null;
  canvas.onpointermove=e=>{const q=canvas.getBoundingClientRect(),k=1400/q.width;
   if(drag){dx=drag[2]+k*(e.clientX-drag[0]);dy=drag[3]+k*(e.clientY-drag[1]);drawAll()}
   loc.textContent='X '+Math.round(((e.clientX-q.left)*k-700-dx)/(scale*zoom)+(x0+x1)/2)+'    Y '+Math.round((355+dy-(e.clientY-q.top)*k)/(scale*zoom)+(y0+y1)/2)
  };
  drawAll();
  return g('qDrawing',g('qDHead',make('span','',title),loc),canvas,g('qDTools',legend,row(b('−',()=>adjust(.72)),b('Fit',reset),b('+',()=>adjust(1.4)))))
 }
 const shapes=c=>c.shapes.map(s=>[layerMap[s.layer]||String(s.layer),s.pts]);
 let aIdx=0,sp=null,customCell=null;
 function analog(){
  const item=V.devices[aIdx],cell=customCell||K.gds(bytes(item.gds).buffer).cells.get(item.key);
  sp??=item.spice;
  const status=msg6(),viewer=stack(),findings=stack(),edit=field('Pin map in SPICE order',sp,v=>sp=v,10);
  function analyze(){
   try{
    const {motif,issues,mos,arms,delta}=K.devices(cell,sp,item.ratio),markers=mos.map(m=>[m.x,m.y,m.group||'×',m.dummy?'#bdc6d9':m.group==='A'?'#65efc9':'#ffcf7e']);
    const layout=diagram(shapes(cell),markers,(customCell?'Custom':item.key)+'   /   nm');
    viewer.replaceChildren(layout,metrics(['Active fingers',mos.filter(m=>!m.dummy).length],['End dummies',mos.filter(m=>m.dummy).length],['Centroid gap',delta===null?'Review':Number(delta.toFixed(2))+' nm']));
    findings.replaceChildren(row(tag(issues.length?'Review':'Checks agree',!issues.length),minor('Target B/A  '+item.ratio)),head(motif),
     table(['Arm','D / G / S','W total'],arms.map(a=>[a.group,[a.d,a.g,a.s].join(' / '),a.width+' nm'])),
     ...issues.map(e=>g('qWarn',e)),...(!issues.length?[text('The branch ratio, device dimensions, bodies, end dummies and area centroids agree with the exercise constraints.')]:[]),
     reveal('Finger measurements',table(['Finger','Arm','Body','W × L (nm)','X, Y (nm)'],mos.filter(m=>!m.dummy).map(m=>[m.id,m.group,m.b,m.w+' × '+m.l,m.x+', '+m.y]))),
     reveal('Area-weighted centers',table(['Arm','X (nm)','Y (nm)'],arms.map(a=>[a.group,a.cx.toFixed(2),a.cy.toFixed(2)]))));
    status.textContent=''
   }catch(e){viewer.replaceChildren(diagram(shapes(cell)));findings.replaceChildren(text(e.message));status.textContent=e.message}
  }
  const up=reader6('.gds,.gdsii',async ([f])=>{
   if(f.size>3000000)throw Error('Choose a pair cell below 3 MB.');
   const d=K.gds(await f.arrayBuffer());
   if(Math.abs(d.dbu-1)>1e-5||d.roots.length!==1||d.cells.get(d.roots[0]).refs.length||d.ignored||d.cells.get(d.roots[0]).shapes.length>5000)throw Error('Choose one flat top, 1 nm units, boundaries only, up to 5,000 shapes.');
   customCell=d.cells.get(d.roots[0]);draw()
  },status);
  analyze();
  return stack(g('qControls',pick('Layout and reference',V.devices.map(x=>x.title),aIdx,i=>{aIdx=i;sp=customCell=null;draw()}),row(b('Open GDS',()=>up.click(),'up'),up,b('Example files',()=>saveZip(item.key,{[item.key+'.gds']:bytes(item.gds),[item.key+'.sp']:item.spice}),'down'))),
   pair(box(head('Finger placement',minor('A and B are electrical branches')),viewer),box(findings)),
   box(head('Test a change',b('Recalculate',analyze,'play',true)),status,pair(edit.wrap,stack(text('Try changing one body or gate pin. The lab measures the OD and PO crossings in GDS and uses the pin map to identify branches. It does not extract electrical nets from routing.'),
   text('Use layer 2 for active, 5 for vertical poly and 90 for dummy coverage, all datatype 0. Rows are 1,600 nm high. Number active fingers from the bottom row, left to right. Enter one W and L per device.'),
   text('The checks do not measure routing symmetry, stress, bias or operating point.'),row(b('Reset example',()=>{customCell=sp=null;draw()},'history'),b('Extraction cases',()=>go(2),'gates'))))))
 }
 let db=null,top='SENSOR',target='VIA_OPEN',mark=[500,500],offset=0,hCustom=false;
 function hierarchy(){
  db??=K.gds(bytes(V.sensor).buffer);
  const h=K.trace(db,top,target,mark,offset),master=db.cells.get(target),msg=msg6(),goRoot=s=>{top=s;target=top;offset=0;mark=[0,0];draw()};
  const uploadGds=reader6('.gds,.gdsii',async([f])=>{if(f.size>50000000)throw Error('Choose a stream up to 50 MB.');const d=K.gds(await f.arrayBuffer());db=d;hCustom=true;goRoot(db.roots[0])},msg);
  const arr=[...h.reachable.keys()].sort(),mX=field('Marker X',mark[0],()=>{}),mY=field('Marker Y',mark[1],()=>{});
  const move=()=>{const xy=[mX.el.value,mY.el.value].map(Number);if(!xy.every(Number.isFinite))throw Error('Use numeric coordinates.');mark=xy;offset=0;draw()};
  const pName=p=>p.path.map(x=>x.name+(x.ref?' #'+x.i+(x.ref.n*x.ref.m>1?' ['+x.col+','+x.row+']':''):'')).join(' / ');
  const paths=h.paths.map((x,i)=>g('qHit',row(big('Occurrence '+(offset+i+1)),tag(x.coord.join(', ')+' DBU')),make('code','',pName(x)),minor(x.path.filter(p=>p.ref&&(p.ref.turn||p.ref.flip)).map(p=>p.name+' '+p.ref.turn+'°'+(p.ref.flip?' mirrored':'')).join('   ')||'No rotation or reflection')));
  const next=b('Next',()=>{offset+=8;draw()}),prev=b('Previous',()=>{offset=Math.max(0,offset-8);draw()});prev.disabled=!offset;next.disabled=BigInt(offset+8)>=h.total;
  const chooseCell=s=>{target=s;offset=0;draw()};
  const detail=master.refs.length?stack(text('Each reference can place one master or an array. Choose a child to inspect every use of that master under the selected top.'),table(['Child','References','Placements here'],[...new Set(master.refs.map(r=>r.name))].slice(0,100).map(n=>{const l=master.refs.filter(r=>r.name===n);return [b(n,()=>chooseCell(n)),l.length,l.reduce((a,r)=>a+r.n*r.m,0)]}))):null;
  return stack(g('qControls',row(opt('Top cell',db.roots,top,goRoot),opt('Trace master',arr,target,chooseCell)),row(uploadGds,b('Import GDS',()=>uploadGds.click(),'up'),hCustom?b('Restore sensor',()=>{db=null;hCustom=false;top='SENSOR';target='VIA_OPEN';mark=[500,500];offset=0;draw()}):b('Sensor GDS',()=>downloadBlob(new Blob([bytes(V.sensor)]),'sensor.gds'),'down'))),
   msg,metrics(['Leaf placements',db.cells.get(top).leaves.toLocaleString('en-US')],['Reachable cells',arr.length],['Uses of '+target,h.total.toLocaleString('en-US')],['One DBU',+db.dbu.toPrecision(5)+' nm']),
   pair(box(head('Local marker'),...(master.shapes.length?[diagram((hCustom?master.shapes.slice(0,4000).map(s=>[s.layer+'/'+s.datatype,s.pts]):shapes(master)),[[...mark,'','#ffba58','cross']],target+'   /   DBU')]:[]),...(detail?[detail]:[]),g('qFields',mX.wrap,mY.wrap,b('Trace',move,'trace',true)),
   text(hCustom?'This view traces SREF and AREF paths, including relative rotation, scaling and reflection. It draws up to 4,000 local boundaries or boxes. Other elements skipped across the library include paths and labels ('+db.ignored+').':'The sensor contains a missing V1 cut at (500, 500) in VIA_OPEN. Compare VIA_GOOD, then trace the two ECO placements before choosing a master-level repair.')),
   box(head('Top-level coordinates'),...paths,row(prev,next,b('Export page',()=>save('occurrences.json',h.paths.map(p=>({path:pName(p),xy:p.coord,matrix:p.mat}))), 'down')),hint('Reference numbers start at 1. Array columns and rows start at 0. Coordinates use database units.'))))
 }

 let ex=0,response='';
 function deviceReview(t){
  const out=stack(),a=field('Schematic MOS',t.source,()=>{},6),b2=field('Extracted MOS',t.layout,()=>{},6);
  const config={a:ex===4?'Unknown':'Per finger',b:'Per finger',ltol:ex===25?2:0,wtol:ex===26?1:0,alias:ex===19,ratio:ex===26,swap:true,merge:true};
  const picks=['Unknown','Per finger','Device total'];
  function run(){
   try{
    const q=K.compareMOS(a.el.value,b2.el.value,config);
    out.replaceChildren(row(tag(q.issues.length?'Mismatch':'Match',!q.issues.length),minor('Fixed top pins and classes')),table(['Model · D G S B','Source W or fins / L','Layout W or fins / L'],q.rows),
     ...q.issues.map(s=>g('qWarn',s)))
   }catch(e){out.replaceChildren(tag('Review',false),text(e.message))}
  }
  const onoff=(name,k)=>opt(name,['On','Off'],config[k]?'On':'Off',x=>config[k]=x==='On');
  return box(head('Try a policy change'),text('Edit the cards and inspect which groups the policy joins. The live check supports flat four-terminal MOS, explicit lengths and widths, and integer NF, M or NFIN.'),
   pair(a.wrap,b2.wrap),g('qFields',opt('Source W',picks,config.a,x=>config.a=x),opt('Layout W',picks,config.b,x=>config.b=x),
   field('L tolerance (nm)',config.ltol,v=>config.ltol=v===''?NaN:+v,0,'number').wrap,field('W tolerance (%)',config.wtol,v=>config.wtol=v===''?NaN:+v,0,'number').wrap),
   row(onoff('NSYM D/S swap','swap'),onoff('NU reduction','merge'),onoff('NX_15 alias','alias'),...(ex===26?[onoff('Check 4:1 ratio','ratio')]:[]),b('Compare cards',run,'play',true)),out)
 }

 function exceptions(){
  const t=V.exceptions[ex],out=stack(),key='device'+ex;
  function decide(s){
   const right=s===t.expected;
   if(right&&!response)complete(key);
   response=s;
   out.replaceChildren(row(tag(right?'Correct':'Review the policy',right),big('Expected '+t.expected)),text(t.reason),head('Next check'),text(t.repair),g('qWarn',t.trap),
     ...([0,1,2,3,4,5,19,20,25,26].includes(ex)?[deviceReview(t)]:[]),b('Next case',()=>{ex=(ex+1)%V.exceptions.length;response='';draw()},'play'))
  }
  const names=V.exceptions.map((a,i)=>(solved('device'+i)?'✓ ':'')+(i+1)+' · '+a.title);
  if(response)decide(response);
  return stack(g('qControls',pick('Extraction exception',names,ex,i=>{ex=i;response='';draw()}),row(tag(collect('device',30)+' / 30 solved'),b('SPICE pair',()=>saveZip('case-'+(ex+1),{'source.sp':t.source,'layout.sp':t.layout,'policy.txt':t.policy}),'down'))),
   box(row(minor(t.family),head(t.title)),text(t.policy),pair(stack(big('Schematic'),pre(t.source)),stack(big('Extracted'),pre(t.layout))),
   head('What should the comparison report?'),row(...['match','mismatch','review'].map(s=>b(s==='review'?'Needs review':s==='match'?'Match':'Mismatch',()=>decide(s),null,!!(response===s)))),out,
   hint('Apply the stated policy. Choose review when the supplied information cannot justify a decision. These cases use fictional models and fixed external pins.')))
 }
 let lx=0,query='',family='All topics',solo='Compare';
 function languages(){
  const detail=stack(),list=g('qIndex'),hits=minor(''),search=field('Find a concept or keyword',query,v=>{query=v;refresh()}),names=['SVRF','PVL','PXL'];
  const families=['All topics',...new Set(L.rows.map(r=>r.family))];
  function refresh(){
   const rows=L.rows.map((r,i)=>({r,i})).filter(({r})=>(family===families[0]||r.family===family)&&query.toLowerCase().split(/\s+/).every(word=>Object.values(r).join(' ').toLowerCase().includes(word)));
   hits.textContent=rows.length+' of '+L.rows.length;
   if(!rows.some(r=>r.i===lx))lx=rows[0]?.i??0;
   const top=list.scrollTop;
   list.replaceChildren(...rows.map(({r,i})=>{const el=btn('',null,'qPick',()=>{lx=i;refresh()});el.append(big(r.topic),minor(r.family));el.setAttribute('aria-pressed',String(lx===i));return el}));
   list.scrollTop=top;
   if(!rows.length){detail.replaceChildren(text('No entries. Try a shorter keyword or clear the category.'));return}
   const t=L.rows[lx];
   detail.replaceChildren(minor(t.family),head(t.topic),text(t.meaning),g('qTerms',...names.filter(n=>solo==='Compare'||solo===n).map(n=>{
    const term=t[n.toLowerCase()];return g('qTerm',minor(n),make('code',term.startsWith('Look up ')?'qUnverified':'',term))
   })),hint('Entries identify keywords or search terms. “Look up” means the exact spelling needs your release manual.'),head('Experiment'),text(t.example),g('qWarn',t.pitfall),head('References'),...t.refs.map(i=>link(L.sources[i].title,L.sources[i].url)),row(b('Practice rules',()=>go(4),'code',true),b('Browse deck',()=>go(5),'layers')))
  }
  refresh();
  return stack(g('qControls',g('qFields',search.wrap,opt('Family',families,family,v=>{family=v;refresh()}),opt('Language',['Compare',...names],solo,v=>{solo=v;refresh()})),hits),
   g('qDict',box(list),box(detail)))
 }
 let rule=0,lang='SVRF',variant=1;
 const buffers={},helped=new Set();
 function editor(){
  const k=lang+rule,key='rule'+k,info=P.rules[rule],out=stack(),msg=msg6();
  const inp=field(lang+' fragment',buffers[k]??P.program(rule,lang),v=>buffers[k]=v,13);
  function run(){
   try{
    msg.textContent='';
    const tests=P.grade(rule,lang,inp.el.value,variant),bad=tests.filter(x=>x.extra+x.missing);
    if(!bad.length&&!helped.has(k))complete(key);
    const item=bad[0]||tests.find(r=>r.a.length);
    const poly=(boxes,l)=>boxes.map(([a,b,c,d])=>[l,[[a,b],[c,b],[c,d],[a,d]]]);
    out.replaceChildren(row(tag((48-bad.length)+' / 48 exact regions',!bad.length),minor(helped.has(k)?'Assisted attempt':'Independent attempt')),
     text(bad.length?item.id+' differs by '+item.missing+' nm² missing and '+item.extra+' nm² extra.':'Every result has an empty XOR against the target region.'),
     diagram([...poly(item.a,'Actual'),...poly(item.minus,'Missing'),...poly(item.plus,'Extra')],[],item.id+'   /   nm'),
     reveal('All cases',table(['Cell','Missing nm²','Extra nm²'],tests.map(r=>[r.id,r.missing,r.extra]))),
     b('Save results',()=>save('comparison.json',tests),'down'))
   }catch(e){out.replaceChildren();msg.textContent=e.message}
  }
  const synth=()=>{const s=BenchX.gds(P.suite(rule,variant));downloadBlob(new Blob([s]),'boolean-'+variant+'.gds')};
  const ref=()=>{helped.add(k);wide('Worked fragment',pre(P.program(rule,lang,true)),text('Review this fragment, then try a fresh test set for independent credit.'))};
  const total=['SVRF','PVL','PXL'].reduce((n,l)=>n+collect('rule'+l,12),0);
  return stack(g('qControls',pick('Boolean operation',P.rules.map(a=>a[0]),rule,i=>{rule=i;draw()}),row(opt('Dialect',['SVRF','PVL','PXL'],lang,v=>{lang=v;draw()}),tag(total+' / 36 passed'))),
   pair(box(head(info[0]),text(info[1]),inp.wrap,row(b('Check 48 cells',run,'play',true),b('New test set',()=>{variant++;delete buffers[k];helped.delete(k);draw()},'history')),msg,
    row(b('Save draft',()=>save('fragment.'+({SVRF:'svrf',PVL:'pvl',PXL:'rs'})[lang],inp.el.value),'down'),b('Test GDS',synth,'down'),b('Show solution',ref,'help'))),
   box(head('Geometry comparison',minor('Set '+variant)),out,text('Define OUT using mapped layers and Boolean operations. One statement per line. The grader checks missing and extra geometry on overlapping rectangles, disjoint shapes and absent layers.'),
    pre(({SVRF:'T = AND A B\nU = OR T C\nOUT = NOT U D',PVL:'and A B T;\ncat T C U;\nnot U D OUT;',PXL:'T = and(A, B);\nU = or(T, C);\nOUT = not(U, D);'})[lang]),
    hint('The browser accepts a teaching subset. Full vendor syntax requires a licensed compiler. Drafts stay in this tab until you save them.'),row(b('Runset studio',()=>openRules8(),'code'),b('Language index',()=>go(3),'bracket')))))
 }
 let exerciseMode=0,dim=0;
 const M=Dimensions150;
 function dimensionEditor(){
  const checks=M.checks(V.rules),r=checks[dim],k='dim'+lang+dim,output=stack(),msg=msg6();
  const edit=field(lang+' rule',buffers[k]??M.fragment(r,lang,true),s=>buffers[k]=s,7);
  const run=()=>{
   try{
    msg.textContent='';const a=M.measure(r,lang,edit.el.value,V);
    if(a.pass)complete(k);
    const status=x=>x?'Marker':'Clear';
    output.replaceChildren(row(tag(a.pass?'Passed':'Check the limit',a.pass),minor('Entered '+Number(a.limit.toFixed(6))+' nm')),table(['Input','nm','Target','Draft'],a.rows.map(t=>[t.label,t.value,status(t.expect),tag(status(t.verdict),t.ok)])),
    text(a.pass?'The strict threshold matches all three layout measurements and five probes.':'Use the exact threshold in micrometres. Equality must stay clear.'))
   }catch(e){output.replaceChildren();msg.textContent=e.message}
  };
  const bundle=()=>{
   const files={'readme.txt':'Draft for uncompiled language practice. Check local syntax and output directives. The included GDS cells use the Atlas map.'};
   files[r.id+'.'+M.formats[M.langs.indexOf(lang)]]=edit.el.value;
   for(const s of ['clean','boundary','fail']){const file=r.id+'_'+s+'.gds';files[file]=bytes(V.gds[file])}
   saveZip(r.id+'-'+lang,files)
  };
  const count=M.langs.reduce((n,l)=>n+collect('dim'+l,checks.length),0);
  return stack(g('qControls',pick('Measurement',checks.map(s=>s.id+' · '+s.title),dim,i=>{dim=i;draw()}),row(opt('Dialect',M.langs,lang,v=>{lang=v;draw()}),tag(count+' / 45 passed'))),
   pair(box(head(r.title,tag(r.limit)),text('Replace the question mark with the exact threshold in µm. Check the operator and layer binding. Then try an inclusive comparator and inspect the boundary.'),edit.wrap,
    row(b('Test rule',run,'play',true),b('Draft and GDS',bundle,'down')),msg,
    text('Supported form for a different rule'),pre(M.fragment({id:r.id.endsWith('_W')?'M2_S':'M1_W',limit:'≥ 550 nm'},lang)),
    hint('This training parser models strict and inclusive comparisons on isolated rectangles. Native syntax and output settings must be checked against your installed release.')),
   box(head('Measurements'),output,diagram(V.preview[r.id].boundary,[],r.id+'   /   boundary   /   nm'),
    row(b('Atlas details',()=>{di=V.rules.indexOf(r);version=1;deckFamily='All sections';go(5)},'layers'),b('All three drafts',()=>saveZip('Atlas-fragments',Object.fromEntries(M.langs.map((l,i)=>['atlas.'+M.formats[i],M.moduleText(V.rules,l)]))),'down')))))
 }
 function rulePage(){return stack(nav(['Boolean layers','Width and spacing'],exerciseMode,i=>{exerciseMode=i;draw()}),exerciseMode?dimensionEditor():editor())}

 let di=20,version=2,deckFamily='All sections',dReport='';
 function deck(){
  const C=V.rules,entries=C.filter(r=>deckFamily==='All sections'||r.category===deckFamily);
  if(!entries.includes(C[di]))di=C.indexOf(entries[0]);
  const r=C[di],v=['clean','boundary','fail'][version],filename=r.id+'_'+v+'.gds',ds=V.preview[r.id][v],msg=msg6(),result=stack();
  const summary=raw=>{
   const files=JSON.parse(raw);if(!Array.isArray(files)||!files.length||files.length>123)throw Error('Choose the output summary from check.py.');
   let seen=new Set(),bad=[];
   for(const rec of files){
    const truth=V.manifest.find(x=>x.file===rec.file);
    if(!truth||seen.has(rec.file))throw Error('Unknown or repeated fixture.');seen.add(rec.file);
    if(rec.error||!rec.passed||!Array.isArray(rec.actual)||code([...rec.actual].sort())!==code([...truth.expected].sort()))bad.push(rec.file)
   }
   dReport=(files.length-bad.length)+' / '+files.length+' agree with the Atlas manifest. '+(123-files.length)+' untested. '+(bad.length?'Inspect '+bad.slice(0,6).join(', '):'');
   result.replaceChildren(text(dReport))
  };
  if(dReport)result.append(text(dReport));
  return stack(g('qControls',row(opt('Deck section',['All sections',...new Set(C.map(r=>r.category))],deckFamily,s=>{deckFamily=s;draw()}),pick('Rule',entries.map(x=>x.id+' · '+x.title),entries.indexOf(r),i=>{di=C.indexOf(entries[i]);draw()})),b('Save Atlas deck',()=>save('atlas.drc',V.deck),'down')),
   pair(box(head(r.title,tag(r.limit)),nav(['Clean','Boundary','Fail'],version,i=>{version=i;draw()}),diagram(ds,[],r.id+'   /   nm'),row(tag(version===2?'Expected marker':'Expected clear',version!==2),b('Save cell',()=>downloadBlob(new Blob([bytes(V.gds[filename])]),filename),'down'))),
   box(minor('ATLAS   /   13 LAYERS   /   40 RULES'),head('Rule intent'),text(r.description),pre(r.expression+'.output("'+r.id+'", "'+r.title+'")'),head('Boundary test'),text(r.probe),reveal('Layer map',pre(V.layers)),reveal('Complete KLayout deck',pre(V.deck)))),
   box(head('Check the expected markers',upload('Open summary','.json',summary,msg)),text('Atlas is an original fictional process. From the lab files, open the deck directory. The first command audits fixtures. The second runs KLayout and compares all 123 reports.'),pre('python3 check.py\npython3 check.py --full --out atlas_run'),msg,result))
 }

 let results=null,filter=0,page=0,searchText='';
 function regression(){
  const msg=msg6(),out=stack(),overview=stack(),limit=16;
  function readReport(d){const r=K.results(d);results=r;page=filter=0;searchText='';draw()}
  if(!results)results=K.results(V.demo);
  const uploadBtn=upload('Open results','.json',s=>readReport(JSON.parse(s)),msg,85000000);
  const {rows,bad,changes,hold,missing}=results,sim=rows.every(r=>r.tool==='Fixture');
  const query=field('Case, tool or verdict',searchText,v=>{searchText=v;page=0;render()});
  function render(){
   const filtered=[rows,bad,changes,rows.filter(r=>r.flaky),rows.filter(r=>r.verdict==='INCOMPLETE')][filter].filter(r=>[r.id,r.tool,r.mode,r.verdict].join(' ').toLowerCase().includes(searchText.toLowerCase()));
   const prev=b('Previous',()=>{page--;render()}),next=b('Next',()=>{page++;render()});prev.disabled=page===0;next.disabled=(page+1)*limit>=filtered.length;
   const detail=r=>wide(r.id,tag(r.pass?'As expected':'Investigate',r.pass),pre(code(r)),text('Check the corresponding run directory and audit file before deciding whether to update the baseline.'));
   out.replaceChildren(g('qControls',nav(['All','Unexpected','Changed','Flaky','Incomplete'],filter,i=>{filter=i;page=0;render()}),minor(filtered.length.toLocaleString('en-US')+' cases')),
    table(['Case','Tool','Mode','Expected','Observed','Baseline'],filtered.slice(page*limit,page*limit+limit).map(r=>[b(r.id,()=>detail(r)),r.tool,r.mode,r.expect,tag(r.verdict,r.pass),r.delta])),
    row(prev,minor((page+1)+' / '+Math.max(1,Math.ceil(filtered.length/limit))),next,b('Export selection',()=>save('triage.json',filtered),'down')))
  }
  render();
  const tally=new Map();
  for(const r of rows){const k=r.tool+' · '+r.mode,a=tally.get(k)||[0,0];a[0]++;if(!r.pass)a[1]++;tally.set(k,a)}
  overview.append(...[...tally].map(([k,[n,m]])=>{const p=make('progress');p.max=n;p.value=n-m;return g('qBar',big(k),p,minor((n-m)+' of '+n+' expected'))}));
  return stack(g('qControls',row(head('Regression gate'),tag(hold?'HOLD':'PASS',!hold),minor(sim?'Synthetic verdicts':'Imported report')),row(uploadBtn,b('Sample',()=>readReport(V.demo),'history'),b('Local runner',()=>go(7),'terminal'))),msg,
   metrics(['Cases',rows.length.toLocaleString('en-US')],['Unexpected',bad.length],['Changed',changes.length],['Missing',missing.length]),
   box(overview,...(missing.length?[reveal('Missing from baseline',pre(missing.join('\n')))]:[]),hint('A DIRTY result can be correct for an intentional violation. Baseline drift, incomplete coverage and flaky runs hold the gate.')),
   box(query.wrap,out),reveal('Reproduce a 12,000-case comparison',pre(V.commands),text('Run inside Qualification. The injected faults should hold the second run. Import candidate/results.json to inspect them here.')))
 }
 let tool='Calibre',mode='DRC';
 const profileDrafts={};
 function native(){
  const key=tool+'_'+mode,template=V.profiles[key],cfg=profileDrafts[key]??code(template),msg=msg6();
  const edit=field('Local job manifest',cfg,s=>profileDrafts[key]=s,16);
  const check=()=>{
   const d=JSON.parse(edit.el.value),p=d.profiles[key],c=d.cases[0];
   if(!p||!c||d.schema!=='pvflow/1'||!Array.isArray(p.argv)||p.tool!==tool||c.mode!==mode||!p.patterns)throw Error('Edit the current profile. Keep the schema and mode.');
   const gaps=['complete','clean','dirty','fatal'].filter(x=>!p.patterns[x]||p.patterns[x].includes('REPLACE'));
   if(p.release==='REPLACE'||!p.release)gaps.push('release');
   msg.textContent=gaps.length?'Draft only. Set '+gaps.join(', ')+'.':'Required fields present. Run the Python preflight on the licensed host.';
   return d
  };
  const exportProfile=()=>{const d=check();saveZip(key,{[key+'.json']:code(d),'pvflow.py':V.runner,'native-guide.md':V.native,'README.md':V.guide})};
  const tips={Calibre:'Use a resolved SVRF control file. It must bind the approved layout, top and reports, plus the source for LVS. Paths listed for hashing do not override the control file.',Pegasus:'Verify the PVL deck, top names, selected stack, UI database and CDL ports. Use the configured release’s help to check the options.',ICV:'The .rs runset selects the flow. Confirm the stream override and comparison settings before passing -i.'};
  const name=key+'.json';
  return stack(g('qControls',row(opt('Executable profile',['Calibre','Pegasus','ICV'],tool,x=>{tool=x;draw()}),opt('Check',['DRC','LVS'],mode,x=>{mode=x;draw()})),b('Export runner and job',exportProfile,'down',true)),
   pair(box(head('Configure '+tool),edit.wrap,row(b('Check fields',check,'check'),b('Restore template',()=>{delete profileDrafts[key];draw()},'history')),msg),
    stack(box(head('Run on your licensed host'),text(tips[tool]),pre('python3 pvflow.py '+name+'\npython3 pvflow.py '+name+' --execute --out run01'),text('Set the tool and deck release, input paths, summary filename and four report patterns. Begin with a known clean and a deliberately broken control cell. Downloaded templates block execution until configured.'),
     g('qWarn','Inspect every manifest before running it. Commands execute with your account permissions. Keep confidential inputs and logs on approved machines.')),
     box(head('Inspect the result'),text('Only bring a permitted results.json back into the regression view. Keep raw reports, viewer databases and audit logs with the job.'),row(b('Results',()=>go(6),'chart'),b('Run guide',()=>wide('Native runs',pre(V.native)),'help'),b('Download guide',()=>save('native-guide.md',V.native),'down'))))))
 }
 let proj=0,pVersion=1;
 function projects(){
  const q=P.project(proj,pVersion),id='project'+proj,d=q.data,msg=msg6(),out=stack();
  const check=raw=>{
   const misses=P.assess(q,JSON.parse(raw)),n=d.records.length;
   if(!misses.length)complete(id);
   out.replaceChildren(row(tag((n-misses.length)+' / '+n+' correct',!misses.length)),text(misses.length?'Review these records first. '+misses.slice(0,10).join(', '):'All outputs agree. Record the invariant you tested and a counterexample before adding this to your portfolio.'),b('Save review',()=>save('review.json',{title:d.title,variant:pVersion,checked:n,failed:misses}),'down'))
  };
  const notebook=field('Design decisions and failure analysis',notes.get('q150-'+id)||'',s=>{notes.set('q150-'+id,s.slice(0,7900));savePref('notes3',[...notes])},7);notebook.el.maxLength=7900;
  const pkg=()=>saveZip('Project-'+(proj+1)+'-set-'+pVersion,{'input.json':code(d),'BRIEF.md':V.brief,'output.example.json':code({Q001:'replace',Q002:'replace'})});
  return stack(g('qControls',pick('Independent project',P.briefs.map(x=>x[0]),proj,i=>{proj=i;pVersion=1;draw()}),row(tag(collect('project',8)+' / 8 solved'),minor('Set '+pVersion),b('Fresh inputs',()=>{pVersion++;draw()},'history'))),
   pair(box(minor('BRIEF   /   144 RECORDS'),head(d.title),text(d.brief),big('Expected output per ID'),pre(d.format),text('Write a script in your own environment. Return one JSON object keyed by record ID. For the same set number, inputs are reproducible.'),row(b('Download inputs',pkg,'down',true),upload('Grade output','.json',check,msg)),msg,out),
    box(head('Engineering record'),notebook.wrap,hint('These notes stay in the current browser. My progress includes them in the exported backup.'),b('Export notes',()=>save('design-notes.md',notebook.el.value),'down'),reveal('First record',pre(code(d.records[0]))),reveal('Review criteria',text(V.brief)))))
 }
 window.addEventListener('atlasCommand',e=>{lx=e.detail;query='';family='All topics';solo='Compare';go(3)});
 window.addEventListener('openQualification',e=>go(e.detail));
 $('qualNav').onclick=$('qualificationAction').onclick=()=>go();
 if(location.hash==='#qualification')go();
 window.addEventListener('hashchange',()=>{if(location.hash==='#qualification')go()});
})();
