'use strict';
const Dept40=(()=>{
 const D=Department40,W=Workshop40,E=Extract9,B=BenchX,R=Rules8,F=seed.fieldX,V=seed.dept40,A=FieldDesk;
 const {group,panel,split,stack,head,hint,chip,status,choose,field,safe,upload,downloadGDS,see,paged,stats,editSource,pass}=A;
 const {ok,clone,range,pad}=D;
 const root=$('fieldView'),pick=(title,items,v,fn)=>selectList(title,items,fn,v),pairs=a=>a.map(x=>[x,x]);
 const phases=['LVS lab','Rule lab','Automation','Storage','Assignments'];
 const pages=[['Layout editor','Root causes','Devices','Hierarchy'],['Runset IDE','Geometry','Coverage','Mutations','Revisions'],['Workflow','Parser','Log groups','Minimizer','History','Release gate'],['Disk usage','Duplicates','Organize','Tool inventory','Backup','Notes','Search'],['Brief','Investigation','Repair','Review']];
 const state={tab:4,sub:[0,0,0,0,0]},now=()=>new Date().toISOString(),count=n=>n.toLocaleString('en-IN');
 const save=(key,data)=>{localStorage.setItem('eda-pv40-'+key,JSON.stringify(data))},read=(key,def)=>recall('pv40-'+key,def);
 const info=(name,desc,...buttons)=>group('xBanner',stack(make('strong','',name),hint(desc)),bar(...buttons));
 const controls=(...kids)=>group('xFields',...kids);
 const download=(name,obj)=>fileSave(name,JSON.stringify(obj,null,2));
 const next=(name,t,s,main=false)=>action(name,()=>go(t,s),'play',main);
 const showGuide=()=>wide('Working in the PV department',...V.guide.split('\n\n').map(v=>make('div','xGuide',v)));
 const marker=()=>range(50).filter(i=>done.has('dept40-'+(i+1))).length;
 const saveGuide=()=>downloadBlob(new Blob([Uint8Array.from(atob(V.kit),c=>c.charCodeAt(0))],{type:'application/zip'}),'PV_Department_v15.40.zip');
 function go(tab=state.tab,sub=state.sub[tab]){
  if(busy)return;
  closePop();mobile(false);
  for(const k of ['catalogView','academyView','matchingView','hierarchyView','extractView','rulesView','runView','pvView','ppaView','pdkView','projectsView'])$(k).hidden=true;
  document.querySelectorAll('[data-nav],#areas button,.benchNav button').forEach(b=>b.classList.remove('selected'));
  $('opNav').classList.add('selected');root.hidden=false;state.tab=tab;state.sub[tab]=sub;draw();window.scrollTo(0,0)
 }
 function draw(){
  const t=state.tab,s=state.sub[t];
  const nav=segment8('Department workspaces',pairs(phases),phases[t],k=>go(phases.indexOf(k)));nav.classList.add('xNav');
  const sub=segment8('Workspace sections',pairs(pages[t]),pages[t][s],k=>go(t,pages[t].indexOf(k)));sub.classList.add('dTabs');
  const header=group('rHeading',make('h1','','PV department'),bar(chip('Guide',showGuide,'help'),action('Department ZIP',saveGuide,'zip')));
  const crumb=group('rTitle',chip('Library',()=>navigate('all'),'grid'),make('span','','/'),make('span','','PV department'),chip(marker()+' / 50 complete',()=>go(4,0),'chart'));
  let content;
  try{content=[layoutPage,rulePage,automation,vault,missions][t](s)}catch(e){content=panel(head('Review input'),line12(e.message),chip('Guide',showGuide,'help'))}
  root.replaceChildren(crumb,header,nav,sub,content,group('pdFooter',hint('Local training data · Simplified processes · No signoff'),chip('Engineering lab',()=>A.go('LVS desk'),'trace')))
 }
 const blankPick=()=>({shape:'',dev:'',pin:'G',mode:'Select',layer:11,stage:4,snap:5,hidden:new Set(),undos:[],note:'',z:null});
 function initial(n=3,clean=false){
  const t=B.caseAt(F.templates,n);
  return {...blankPick(),n,base:t.clean,layout:clone(clean?t.clean:t.layout),ref:t.reference}
 }
 let edit=initial();
 const coords=b=>b.join(', ');
 function selected(){
  const a=edit.layout;
  return a.shapes.find(r=>r.id===edit.shape)||a.labels.find(r=>'@'+r.name===edit.shape)
 }
 function pushEdit(){edit.undos.push(clone(edit.layout));if(edit.undos.length>40)edit.undos.shift()}
 function change(fn){
  const s=edit;pushEdit();
  try{fn();E.validate(s.layout);s.note='';draw()}catch(e){s.layout=s.undos.pop();toast(e.message);draw()}
 }
 function extractNow(){
  const s=edit;
  try{s.z=E.extract(s.layout,s.ref);s.error=''}catch(e){s.error=e.message;s.z=null}
  if(s.z&&!s.z.devices.some(d=>d.name===s.dev))s.dev=s.z.devices[0]?.name||''
 }
 function layoutPage(tab){
  if(tab===2)return devices40();
  if(tab===3)return hierarchy40();
  const s=edit,a=s.layout;extractNow();
  const options=pick('Training cell',range(120).map(i=>[String(i+1),'CELL_'+pad(i+1,3)+' · '+F.templates[i%5].layout.name]),String(s.n),n=>{edit=initial(+n);draw()});
  function inject(){
   const seedNumber=crypto.getRandomValues(new Uint32Array(1))[0];
   const fault=D.inject(s.base,seedNumber,s.amount||1);
   change(()=>{s.layout=fault.layout;s.shape='';s.stage=4});s.note='Injected '+fault.keys.length+' faults · seed '+seedNumber;draw()
  }
  const header=info(a.name+' · '+(s.z?.status||'Geometry error'),s.note||'Choose a cell or inject faults into its baseline. Export your edits before changing cells.',options,pick('Fault count',[['1','1 fault'],['2','2 faults'],['3','3 faults']],String(s.amount||1),v=>s.amount=+v),action('Inject',inject,'bug'));
  const undo=chip('Undo',()=>{if(s.undos.length){s.layout=s.undos.pop();s.shape='';s.note='';draw()}},'history');undo.disabled=!s.undos.length;
  const restore=chip('Clean baseline',()=>change(()=>{s.layout=clone(s.base);s.shape=''}),'layers');
  const z=s.z,feedback=msg6();
  if(tab===1){
   const out=stack(),report=stack();
   safe(()=>{
    const {minimum,scores,now}=D.analyze(s.base,a,s.ref);
    const groupIssue=new Map();
    for(const i of z?.issues||[])groupIssue.set(i.kind,(groupIssue.get(i.kind)||0)+1);
    const summary=minimum.length?'Restoring '+minimum.map(d=>d.id).join(' + ')+' alone recovers a match.':now.status==='Match'?'The layout already matches.':'No verified correction from this baseline. Check your reference.';
    report.append(panel(head('Isolation result',status(now.status==='Match',now.status)),stats([['Changed items',scores.length],['Findings',now.n??'—'],['Repair set',minimum.length]]),line12(summary),
     hint('Each row reverses one change, then re-extracts. The combined repair uses a deletion trial for each change. Other valid repair sets may exist.'),
     ...minimum.length?[action('Apply verified repair',()=>change(()=>{s.layout=D.revert(a,minimum);s.shape=''}),'play',true)]:[],
     bar(undo,restore,next('Editor',0,0))));
    out.append(panel(head('Fault evidence'),line12(s.error||[...groupIssue].map(([k,v])=>k+' × '+v).join(' · ')||'No reported faults.'),
     paged(['Item','Change','Remaining','Trial'],scores.map(d=>()=>[chip(d.id,()=>{s.shape=(d.kind==='labels'?'@':'')+d.id;go(0,0)}),!d.old?'Added':!d.now?'Missing':'Moved',d.after.n??'Error',status(d.after.status==='Match',d.after.status)])),
     ...scores.map(x=>reveal(x.id+' · '+x.after.first,line12('Baseline '+(x.old?coords(x.old.box||x.old.at):'absent')),line12('Current '+(x.now?coords(x.now.box||x.now.at):'absent')))),
     chip('Download evidence',()=>download('causes.json',{cell:a.name,now,scores,minimum}),'down')))
   },feedback)();
   return stack(header,feedback,split(report,out))
  }
  const stages=['Active','Poly','Channels','Terminals','Connectivity'];
  const board=make('div','dBoard'),detail=stack(),stage=selectList('Extraction stage',stages.map((v,i)=>[String(i),(i+1)+' · '+v]),v=>{s.stage=+v;draw()},String(s.stage));
  const item=selected();
  const loc=field('Coordinates in nm',item?coords(item.box||item.at):'',()=>{}),title=field('Pin name',item?.name||'OUT',()=>{});
  const tools=segment8('Edit mode',pairs(['Select','Move','Resize','Draw','Label']),s.mode,k=>{s.mode=k;draw()});
  const layer=pick('Drawing layer',Object.entries(E.layers).map(([k,v])=>[k,v]),String(s.layer),v=>s.layer=+v);
  const options2=pick('Object',[['','Choose geometry'],...a.shapes.map(r=>[r.id,r.id+' · '+E.layers[r.layer]]),...a.labels.map(p=>['@'+p.name,'Pin '+p.name])],s.shape||'',v=>{s.shape=v;draw()});
  function update(){
   const p=loc.el.value.trim().split(/[,\s]+/).map(Number);
   if(!item)return toast('Choose an object first.');
   change(()=>{if(item.box)item.box=p;else{item.at=p;item.name=title.el.value.trim();s.shape='@'+item.name}})
  }
  const d=z?.devices.find(x=>x.name===s.dev),net=d?.nets[s.pin],paths=z?.nets.find(n=>n.name===net);
  function paint(){
   const boxes=[...a.shapes,...s.base.shapes].map(o=>o.box);
   const l=Math.min(0,...boxes.map(b=>b[0]))-110,bottom=Math.min(0,...boxes.map(b=>b[1]))-100,top=Math.max(2600,...boxes.map(b=>b[3]))+100,r=Math.max(1950,...boxes.map(b=>b[2]))+110;
   const w=r-l,h=top-bottom;
   const {svg,paint:p}=svg7(w,h,'Layout of '+a.name+' in nanometres');board.replaceChildren(svg);
   const scale=(u,v)=>[u-l,top-v];
   const rect=([x,y,u,v],props)=>p('rect',{x:x-l,y:top-v,width:u-x,height:v-y,...props});
   for(let x=0;x<w;x+=Math.max(100,Math.ceil(w/60)))p('path',{d:'M'+x+' 0v'+h,stroke:'#212633','stroke-width':3});
   for(let y=0;y<h;y+=Math.max(100,Math.ceil(h/60)))p('path',{d:'M0 '+y+'h'+w,stroke:'#212633','stroke-width':3});
   for(const k of [3,4,5,1,2,10,12,6,11]){
    if(s.hidden.has(k)||s.stage<3&&k>5||s.stage<1&&k===2)continue;
    for(const shape of a.shapes.filter(o=>o.layer===k)){
     const sel=s.shape===shape.id,lit=s.stage===4&&net&&z.nodes.some(n=>n.shape===shape.id&&n.net===net&&n.type!=='DIFF');
     const node=rect(shape.box,{fill:palette[k],'fill-opacity':[3,4,5].includes(k)?.15:[6,11].includes(k)?.98:.57,stroke:sel?'#fff':lit?'#66ffe9':palette[k],'stroke-width':sel?14:lit?10:2});
     node.dataset.id=shape.id
    }
   }
   if(s.stage>=2)for(const dev of z?.devices||[]){
    const n=rect(dev.box,{fill:dev===d?'#ffea76':'#f88959','fill-opacity':.7,stroke:dev===d?'#fff':'#ffc884','stroke-width':dev===d?12:3});
    n.dataset.device=dev.name;
    const gate=z.nodes[dev.pins.G];n.dataset.id=gate.shape;
    const label=p('text',{x:dev.box[0]-l-20,y:top-dev.box[3]-32,'font-size':56,fill:'#fff','font-weight':700},dev.name);label.dataset.device=dev.name;label.dataset.id=gate.shape
   }
   if(s.stage>=3&&d){
    for(const [key,id] of Object.entries(d.pins)){
     const node=z.nodes[id];if(!node.box)continue;
     const [x,y,u,v]=node.box;const [cx,cy]=scale((x+u)/2,(y+v)/2);
     p('circle',{cx,cy,r:42,fill:s.pin===key?'#7bfdea':'#fff','pointer-events':'none'});
     p('text',{x:cx,y:cy+19,'font-size':55,'text-anchor':'middle',fill:'#131620','font-weight':800,'pointer-events':'none'},key)
    }
   }
   if(s.stage===4){
    for(const n of z?.nodes||[])if(n.net===net&&n.box&&n.type==='DIFF')rect(n.box,{fill:'none',stroke:'#66ffe9','stroke-width':10,'pointer-events':'none'});
    for(const pin of a.labels){
     const [x,y]=scale(...pin.at);const label=p('text',{x:x-35,y:y+19,fill:s.shape==='@'+pin.name?'#fff':'#1b1724',stroke:'#fff','stroke-width':3,'paint-order':'stroke','font-size':64,'font-weight':850},pin.name);label.dataset.id='@'+pin.name
    }
   }
   if(item?.box&&s.mode==='Resize'){
    const [x,y]=scale(item.box[2],item.box[3]);const handle=p('circle',{cx:x,cy:y,r:43,fill:'#fff'});handle.dataset.id=s.shape
   }
   const pointer=e=>{const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()),snap=v=>Math.round(v/s.snap)*s.snap;return [snap(pt.x+l),snap(top-pt.y)]};
   let drag;
   svg.onpointerdown=e=>{
    if(e.button!==0)return;e.preventDefault();
    const start=pointer(e),id=e.target.dataset.id;
    if(s.mode==='Label'){
     change(()=>{const name=title.el.value.trim();a.labels.push({name,at:start});s.shape='@'+name;s.mode='Select'});return
    }
    if(s.mode==='Select'){
     s.shape=id||'';if(e.target.dataset.device)s.dev=e.target.dataset.device;
     else if(id&&z){const node=z.nodes.find(n=>n.shape===id),hit=node&&z.devices.find(dev=>Object.values(dev.nets).includes(node.net));if(hit){s.dev=hit.name;s.pin=Object.keys(hit.nets).find(k=>hit.nets[k]===node.net)}}
     draw();return
    }
    if(s.mode==='Move'&&id)s.shape=id;
    const old=selected();
    if(s.mode!=='Draw'&&(!old||s.mode==='Resize'&&!old.box)){toast('Select a rectangle or label first.');return}
    drag={start,old};svg.setPointerCapture(e.pointerId)
   };
   svg.onpointermove=e=>{
    if(!drag)return;
    const [x,y]=pointer(e),[x0,y0]=drag.start,old=drag.old;
    const box=s.mode==='Draw'?[Math.min(x0,x),Math.min(y0,y),Math.max(x0,x),Math.max(y0,y)]:s.mode==='Resize'?[old.box[0],old.box[1],x,y]:(old.box||old.at).map((n,i)=>n+(i%2?y-y0:x-x0));
    drag.box=box;drag.preview?.remove();
    if(box.length===4&&box[0]<box[2]&&box[1]<box[3])drag.preview=rect(box,{fill:'#91ecff66',stroke:'#fff','stroke-width':9});
    else if(box.length===2)drag.preview=p('circle',{cx:x-l,cy:top-y,r:40,fill:'#fff'});
    feedback.textContent=coords(box)+' nm'
   };
   svg.onpointerup=()=>{
    if(!drag)return;
    const {old,box}=drag;drag=null;if(!box){draw();return}
    change(()=>{
     if(s.mode==='Draw'){
      let n=1;while(a.shapes.some(x=>x.id==='edit'+n))n++;
      s.shape='edit'+n;a.shapes.push({id:s.shape,box,layer:s.layer});s.stage=4
     }else if(old.box)old.box=box;else old.at=box
    })
   };
   svg.onpointercancel=()=>{drag=null;paint()}
  }
  paint();
  const toggles=group('xTraces',...Object.entries(E.layers).map(([n,k])=>{const b=btn(k,null,'',()=>{s.hidden.has(+n)?s.hidden.delete(+n):s.hidden.add(+n);draw()});b.setAttribute('aria-pressed',!s.hidden.has(+n));return b}));
  const left=panel(head('Physical view',stage),tools,board,feedback,
   hint(['Active and implant regions establish the device body.','Poly crossings define possible channels.','Yellow marks the selected channel. Choose one to probe its device.','Inspect the selected terminal and contact landings.','Select a channel, metal or terminal to cross-probe its net. Cyan outlines follow the selected path.'][s.stage]),
   toggles,bar(layer,pick('Grid snap',['1','5','10','20'].map(x=>[x,x+' nm grid']),String(s.snap),v=>s.snap=+v),undo,restore));
  if(z){
   const buttons=group('xTraces',...z.devices.map(v=>{const b=btn(v.name,null,'',()=>{s.dev=v.name;s.stage=4;draw()});b.setAttribute('aria-pressed',d===v);return b}));
   detail.append(head('Schematic probe',status(z.status==='Match',z.status)),buttons);
   if(d){
    const diagram=A.circuit(z.spice);
    for(const el of diagram.querySelectorAll('text.xDeviceTitle')){
     el.style.cursor='pointer';el.onclick=()=>{s.dev=el.textContent;s.stage=4;draw()};
     if(el.textContent===s.dev)el.style.fill='var(--accent)'
    }
    for(const pin of diagram.querySelectorAll('text.xTerm[data-wire]')){
     const key=pin.textContent[0],wire=pin.dataset.wire;
     pin.onclick=()=>{const v=z.devices.find(dev=>dev.name===pin.dataset.device&&dev.nets[key]===wire);if(v){s.dev=v.name;s.pin=key;s.stage=4;draw()}}
    }
    const buttons=[...diagram.querySelectorAll('.xTraces button')];
    buttons.find(v=>v.textContent===net)?.click();
    for(const v of buttons)v.addEventListener('click',()=>{const dev=z.devices.find(dev=>Object.values(dev.nets).includes(v.textContent));if(dev){s.dev=dev.name;s.pin=Object.keys(dev.nets).find(k=>dev.nets[k]===v.textContent);s.stage=4;draw()}});
    detail.append(segment8('Probe terminal',Object.keys(d.nets).map(k=>[k,k+' · '+d.nets[k]]),s.pin,k=>{s.pin=k;s.stage=4;draw()}),hint(d.name+' · '+d.type+' · '+d.width+' × '+d.length+' nm · '+(paths?.terms.join(', ')||'')),diagram)
   }
   detail.append(...z.issues.slice(0,3).map(x=>line12(x.message)),reveal('Netlists',textBox('Extracted',z.spice),textBox('Schematic',s.ref)))
  }else detail.append(head('Geometry diagnostic'),line12(s.error));
  const actions=panel(head('Edit geometry',options2),hint('Draw rectangular polygons by dragging. Move a shape or label directly. Resize sets the selected upper-right corner. Label places the pin name below on M2.'),loc.wrap,title.wrap,
   bar(chip('Apply coordinates',update,'check'),chip('Delete selected',()=>{if(item)change(()=>{a.shapes=a.shapes.filter(x=>x!==item);a.labels=a.labels.filter(x=>x!==item);s.shape=''})},'x'),next('Find cause',0,1,true)),
   bar(chip('Save GDS',()=>downloadGDS(E.gds(a),a.name),'down'),chip('Save project',()=>download(a.name+'.json',{layout:a,baseline:s.base,ref:s.ref}),'down'),
   upload('Open project','.json',raw=>{const o=JSON.parse(raw);E.validate(o.layout);E.validate(o.baseline);PV7.flatten(o.ref);edit={...blankPick(),layout:o.layout,base:o.baseline,n:s.n,ref:o.ref};draw()},feedback)));
  const input=reader6('.gds',async([f])=>{
   if(f.size>1000000)throw Error('Use a single training GDS up to 1 MB.');
   const v=E.readGDS(new Uint8Array(await f.arrayBuffer()));edit={...blankPick(),layout:v,base:clone(v),n:s.n,ref:''};draw()
  },feedback);
  actions.append(bar(input,chip('Open flat GDS',()=>input.click(),'up'),upload('Load reference','.sp,.cdl,.spi,.txt',raw=>{PV7.flatten(raw);s.ref=raw;draw()},feedback)),hint('Imports use the 1 nm rectangular teaching stack and M2 labels. Save a project to keep the baseline and reference together.'));
  return stack(header,split(stack(left,actions),panel(detail)))
 }


 const parts=[
  ['NMOS','M','D G S B','NMOS','Check channel length and prove the substrate path is labelled.'],
  ['PMOS','M','D G S B','PMOS','Confirm the well tap reaches the intended body potential.'],
  ['High threshold MOS','M','D G S B','N_HVT','Keep model selection separate from geometry matching.'],
  ['Low threshold MOS','M','D G S B','P_LVT','Compare the threshold marker and polarity before folding.'],
  ['Dummy MOS','M','D G S B','N_DUMMY','A dummy marker needs an explicit inclusion policy. Check for connections before excluding a device.'],
  ['Poly resistor','R','P N','R_POLY','Confirm the body length excludes the terminal lands.'],
  ['Metal capacitor','C','TOP BOT','C_MIM','Use overlapping plate area and check the terminal order.'],
  ['Junction diode','D','ANODE CATHODE','D_PN','Do not interchange anode and cathode during comparison.'],
  ['Vertical NPN','Q','C B E','Q_NPN','A collector and emitter swap changes this device.'],
  ['Lateral PNP','Q','C B E','Q_PNP','Inspect the base isolation and the emitter marker.']
 ];
 let part=0;
 function devices40(){
  const [name,k,ports,model,note]=parts[part],drawn=stack(),msg=msg6(),pins=ports.split(' ');
  const inputs=pins.map(p=>field(p,p,update));
  const w=field('Width · nm',320,update,0,'number'),l=field('Length · nm',100,update,0,'number'),factor=field(k==='R'?'Ω per square':k==='C'?'fF per µm²':'Multiplicity',1,update,0,'number');
  function update(){
   drawn.replaceChildren();msg.textContent='';
   safe(()=>{
    const W=+w.el.value,L=+l.el.value,f=+factor.el.value,nets=inputs.map(i=>i.el.value.trim());
    ok(nets.every(x=>/^[A-Za-z0-9_]+$/.test(x))&&[W,L,f].every(x=>x>0&&x<1000000)&&Number.isInteger(W)&&Number.isInteger(L)&&(['R','C'].includes(k)||Number.isInteger(f)),'Use simple node names, integer sizes and a positive scale. Multiplicity must be an integer.');
    const area=W*L/1e6,params=k==='R'?String(+(f*L/W).toPrecision(6)):k==='C'?(+(f*area).toPrecision(6))+'f':model+' '+(k==='M'?'W='+W+'n L='+L+'n ':'AREA='+area+' ')+'M='+f;
    const card=k+'1 '+nets.join(' ')+' '+params;
    const {svg,paint:p}=svg7(440,176,name+' terminal diagram');
    p('rect',{x:128,y:30,width:184,height:116,rx:25,class:'xDevice'});
    p('text',{x:220,y:90,'text-anchor':'middle',class:'xDeviceTitle'},model);
    pins.forEach((pin,i)=>{
     const left=i%2===0,x=left?65:375,y=53+Math.floor(i/2)*70;
     p('path',{d:'M'+x+' '+y+'H'+(left?128:312),class:'xWire'});p('circle',{cx:x,cy:y,r:6,class:'xDot lit'});
     p('text',{x,y:y-15,'text-anchor':'middle'},pin);p('text',{x,y:y+22,'text-anchor':'middle',class:'xTerm lit'},nets[i].slice(0,13))
    });
    drawn.append(group('xGraph',svg),textBox('Illustrative SPICE',card),hint(k==='R'?'R = sheet resistance × length / width.':k==='C'?'C = plate area × area density.':k==='M'?'W and L describe one device. M repeats it.':'AREA uses an illustrative normalized scale relative to 1 µm².'),line12(note),chip('Save device card',()=>editSource(model+'.sp','SPICE','LVS',card),'folder'));
    if(new Set(nets).size<nets.length)drawn.append(hint('Some terminals share a node. Confirm this connection is intentional.'))
   },msg)()
  }
  update();
  return split(panel(head('Device library'),pick('Device type',parts.map((x,i)=>[String(i),x[0]]),String(part),v=>{part=+v;draw()}),controls(...inputs.map(i=>i.wrap),w.wrap,l.wrap,factor.wrap),msg,hint('Parametric terminal models for practice. Physical extraction in the editor supports CMOS only. Diodes and BJTs are independent device cards.')),panel(head(name),drawn))
 }
 let hier={path:'TOP',pose:{},leaf:0};
 function hierarchy40(){
  const paths=range(6).map(i=>'TOP/BANK'+Math.floor(i/3)+'/U'+(i%3)),choices=['R0','MX','MY','R180'],colors=palette;
  const s=hier,tops=['TOP','TOP/BANK0','TOP/BANK1',...paths],ids=paths.map((p,i)=>i).filter(i=>paths[i].startsWith(s.path));
  const {svg,paint:p}=svg7(ids.length===1?3200:9600,ids.length===6?5800:2900,'Hierarchical cell placement');
  const select=v=>{s.path=v;draw()};
  const rows=[];
  ids.forEach((i,j)=>{
   const path=paths[i],t=B.caseAt(F.templates,1+i),a=t.clean,pose=s.pose[path]||choices[i%4],dx=i%3*3200,dy=Math.floor(i/3)*2900,x0=j%3*3200,y0=Math.floor(j/3)*2900;
   const map=(x,y)=>[(pose==='MY'||pose==='R180'?3110-x:x),(pose==='MX'||pose==='R180'?2600-y:y)];
   for(const shape of a.shapes){
    const [x,y,u,v]=shape.box,[x1,y1]=map(x,y),[x2,y2]=map(u,v);
    p('rect',{x:x0+Math.min(x1,x2),y:y0+2630-Math.max(y1,y2),width:u-x,height:v-y,fill:colors[shape.layer],opacity:[3,4,5].includes(shape.layer)?.2:.68})
   }
   p('text',{x:x0+95,y:y0+2820,'font-size':163,fill:'#fff'},path+' · '+t.base+' · '+pose);
   const hit=p('rect',{x:x0+40,y:y0+25,width:3080,height:2840,rx:90,fill:'transparent',stroke:'#7584a9','stroke-width':9});hit.style.cursor='pointer';hit.onclick=()=>select(path);
   const pins=a.labels.map(v=>{const [x,y]=map(...v.at);return v.name+' ('+(x+dx)+', '+(y+dy)+')'});
   rows.push([chip(path,()=>select(path)),t.base,pick('Orientation '+path,pairs(choices),pose,v=>{s.pose[path]=v;draw()}),dx+', '+dy,reveal('Pins',...pins.map(v=>hint(v)))])
  });
  return stack(info('TOP · two banks · six instances','Select an instance to descend. Mirror or rotate a master to recompute global pin locations in nm.',pick('Hierarchy path',pairs(tops),s.path,select),chip('Parent',()=>select(s.path.split('/').slice(0,-1).join('/')||'TOP'),'layers')),
   split(panel(head('Instance tree'),...tops.map(v=>chip(v,()=>select(v),v===s.path?'check':'nodes')),next('Inspect layout',0,0)),panel(head('Placement preview'),group('xBoard',svg),hint('Transforms apply to the placement view. Open a master to work in local coordinates.'),...ids.length===1?[action('Edit master',()=>{edit=initial(1+ids[0],true);go(0,0)},'chip')]:[])),panel(table5(['Path','Master','Transform','Origin','Global nm'],rows)))
 }
 const rules=seed.rules8.tasks;
 let deck={idx:0,lang:'SVRF',code:rules[0].programs.SVRF.start,previous:rules[0].programs.SVRF.answer,exclude:[],cell:0};
 const sampleRule=()=>rules[deck.idx];
 const trialCells=()=>sampleRule().cells.filter((_,i)=>!deck.exclude.includes(i));
 function switchRule(v,lang=deck.lang){
  const p=rules[v].programs[lang];deck={idx:v,lang,code:p.start,previous:p.answer,exclude:[],cell:0};draw()
 }
 function deckEditor(){
  const box=make('div','rsEditor8'),area=make('textarea'),g=make('pre','rsGutter8'),pre=make('pre','rsMirror8'),suggest=group('xTraces'),note=msg6();
  box.append(g,pre,area);area.setAttribute('aria-label','Candidate rule');area.spellcheck=false;area.wrap='off';area.maxLength=8000;area.value=deck.code;
  const sync=()=>{g.scrollTop=pre.scrollTop=area.scrollTop;pre.scrollLeft=area.scrollLeft};
  area.onscroll=sync;
  function suggestNow(){
   const prefix=area.value.slice(0,area.selectionStart).match(/[@\w]+$/)?.[0]||'';
   const tokens=[...new Set([...(deck.lang==='SVRF'?['LAYER MAP','DATATYPE','LAYER','AND','OR','NOT','OUT']:deck.lang==='PVL'?['layer_map','layer_def','-datatype','and','cat','not']:['assign','and','or','not']),...['@width','@space','@area','@enclose','@trace','@interact','@inside','@disjoint'],...area.value.match(/[a-zA-Z_]\w*/g)||[]])];
   const hints=tokens.filter(x=>prefix&&x!==prefix&&x.toUpperCase().startsWith(prefix.toUpperCase())).slice(0,6);
   suggest.replaceChildren(...hints.map(x=>btn(x,null,'',()=>insert(x,prefix.length))))
  }
  function paint(){
   deck.code=area.value;highlighted8(deck.code,pre);g.textContent=deck.code.split('\n').map((_,i)=>i+1).join('\n')+'\n';sync();suggestNow();
   try{const ops=R.compile(deck.code,deck.lang);note.textContent=ops.length+' definitions · Ready to test'}catch(e){note.textContent=e.message}
   results.replaceChildren(hint('Run to update evidence and translations.'))
  }
  function insert(t,len=0){area.setRangeText(t,area.selectionStart-len,area.selectionEnd,'end');area.focus();paint()}
  area.oninput=paint;area.onclick=suggestNow;area.onkeydown=e=>{if(e.key==='Tab'&&suggest.children.length&&!e.shiftKey){e.preventDefault();suggest.firstChild.click()}};
  const results=stack();
  function run(){
   results.replaceChildren();
   safe(()=>{
    const q=sampleRule(),ops=R.compile(deck.code,deck.lang),grade=R.grade(q,deck.lang,deck.code);
    const translated=B.languages.map(l=>[l,W.render(ops,l)]);
    const reports=translated.map(([l,v])=>[l,R.grade(q,l,v)]);
    const cards=translated.map(([l,text],i)=>panel(head(l,status(reports[i][1].passed===grade.total,reports[i][1].passed+' / '+grade.total)),textBox('Fragment',text),chip('Use '+l,()=>{const prev=W.render(R.compile(deck.previous,deck.lang),l);Object.assign(deck,{previous:prev,lang:l,code:text});draw()},'code')));
    results.append(head('Geometry verdict',status(grade.passed===grade.total,grade.passed+' / '+grade.total)),table5(['Cell','Missing nm²','Extra nm²'],grade.tests.map(r=>[r.cell,r.omitted,r.added])),
     bar(chip('Compare three profiles',()=>wide('Equivalent studio fragments',hint('The three profiles share the teaching grammar. Double slash probes are browser directives.'),group('dTriplet',...cards)),'nodes'),chip('Build documentation',()=>documentRule(q,ops,grade,translated),'sheet')));
    note.textContent='Checked '+grade.total+' cells · '+ops.length+' definitions'
   },note)()
  }
  paint();run();
  const snippets=deck.lang==='SVRF'?['LAYER MAP 10 DATATYPE 0 111\nLAYER METAL 111','OUT = AND ACTIVE POLY']:deck.lang==='PVL'?['layer_map 10 -datatype 0 111;\nlayer_def METAL 111;','and ACTIVE POLY OUT;']:['METAL = assign({{10, 0}});','OUT = and(ACTIVE, POLY);'];
  return split(panel(head('Candidate · '+deck.lang,chip('Save draft',()=>editSource('rule.'+deck.lang.toLowerCase(),deck.lang,'Rules',deck.code),'folder')),box,suggest,note,bar(...[...snippets,'// @width METAL < 100'].map((s,i)=>chip(['+ Map','+ Boolean','+ Probe'][i],()=>insert(s+'\n')))),
   bar(action('Run checks',run,'play',true),chip('Reference',()=>{area.value=sampleRule().programs[deck.lang].answer;paint();run()},'check'),chip('Reset',()=>switchRule(deck.idx),'history')),hint('Type a prefix, then select a suggestion or press Tab. Switching examples loads the starter draft.')),panel(results))
 }
 function documentRule(q,ops,g,all){
  const coverage=W.coverage(ops,q.cells),deps=B.dependencies(deck.code,deck.lang),mut=W.mutants(ops,q.cells);
  const text=['# '+q.title,q.goal,'Teaching profiles only. Geometry checked on '+g.total+' cells. '+g.passed+' passed.','## Layers',...deps.map(x=>'- '+x.name+' ← '+(x.source||x.parents.join(', '))+' · '+x.op+(x.used?'':' · unused')),'## Coverage',...coverage.map(x=>'- '+x.name+' · '+(x.need.join(', ')||'both outcomes exercised')),'## Case results',...g.tests.map(x=>'- '+x.cell+' · '+(x.ok?'pass':'missing '+x.omitted+' nm², extra '+x.added+' nm²')),'## Mutation checks',...mut.map(v=>'- '+v.change+' · '+v.caught.length+' detections, '+v.invalid.length+' errors'),...all.map(([l,t])=>'## '+l+'\n\n    '+t.replaceAll('\n','\n    '))].join('\n\n');
  wide('Rule documentation',textBox('Markdown',text),action('Download Markdown',()=>fileSave(q.id+'-qualification.md',text),'down',true))
 }
 function rulePage(tab){
  if(tab===1)return geometry();
  const q=sampleRule(),intro=info(q.title,q.goal,pick('Rule example',rules.map((r,i)=>[String(i),r.title]),String(deck.idx),v=>switchRule(+v)),pick('Rule profile',pairs(B.languages),deck.lang,v=>switchRule(deck.idx,v)));
  if(!tab)return stack(intro,deckEditor());
  if(tab===4)return stack(intro,revisions());
  const list=group('xCheck'),output=stack(),msg=msg6();
  for(const [i,c] of q.cells.entries()){
   const lab=make('label'),box=make('input');box.type='checkbox';box.checked=!deck.exclude.includes(i);
   box.onchange=()=>{deck.exclude=box.checked?deck.exclude.filter(n=>n!==i):deck.exclude.concat(i);draw()};
   lab.append(box,make('span','',c.name));list.append(lab)
  }
  safe(()=>{
   const cells=trialCells(),ops=R.compile(deck.code,deck.lang);ok(cells.length,'Select a test cell.');
   if(tab===2){
    const cov=W.coverage(ops,cells);
    output.append(head('Coverage gaps'),table5(['Layer','Hit','Empty','Still needed'],cov.map(r=>[r.name,r.hit,r.empty,r.need.join(', ')||'—'])),hint('Each layer should have an empty and a nonempty result. Dimensional probes also check for tests exactly at and one unit either side of the limit.'))
   }else{
    const m=W.mutants(ops,cells),detected=m.filter(x=>x.caught.length).length;
    output.append(head('Mutation report'),stats([['Detected',detected],['Total',m.length],['Score',m.length?Math.round(detected*100/m.length)+'%':'—']]),hint('A mutation is detected if its output geometry differs. Invalid executions are shown separately. Surviving variants may be equivalent.'),
     table5(['Change','Detected by','Errors'],m.map(x=>[chip(x.change,()=>{deck.previous=deck.code;deck.code=W.render(x.ops,deck.lang);go(1,4)}),x.caught.join(', ')||'Survived',x.invalid.length])),hint('Select a mutation to stage it in Revisions. The prior fragment becomes the baseline.'))
   }
  },msg)();
  return stack(intro,split(panel(head('Active tests'),list,chip('Include all',()=>{deck.exclude=[];draw()},'check'),textBox('Current draft',deck.code)),panel(msg,output)))
 }
 function revisions(){
  const out=stack(),msg=msg6();
  const prev=field('Previous version',deck.previous,v=>{deck.previous=v;compare()},8),curr=field('Candidate',deck.code,v=>{deck.code=v;compare()},8);
  function compare(){
   out.replaceChildren();msg.textContent='';
   safe(()=>{
    const a=R.compile(deck.previous,deck.lang),b=R.compile(deck.code,deck.lang),v=W.changes(a,b),cases=sampleRule().cells;
    const rows=cases.map(c=>{const x=R.execute(a,c),y=R.execute(b,c);return [c.name,R.area(R.combine(y.boxes,x.boxes,'NOT')),R.area(R.combine(x.boxes,y.boxes,'NOT'))]});
    out.append(head('Changed definitions'),v.rows.length?table5(['Layer','Before','After'],v.rows):hint('No semantic changes detected.'),line12('Affected layers · '+(v.affected.join(' → ')||'none')),table5(['Cell','Added nm²','Removed nm²'],rows),chip('Export differences',()=>download('revision.json',{...v,rows}),'down'))
   },msg)()
  }
  compare();return split(panel(prev.wrap,curr.wrap,bar(chip('Promote draft',()=>{prev.el.value=deck.previous=deck.code;compare()},'check'),next('Edit',1,0))),panel(msg,out))
 }
 function geometry(){
  const a=[50,85,245,200],b=[185,60,350,170],board=group('xGraph'),report=stack(),inputs=stack();let op='AND';
  const f=[a,b].map((r,i)=>field('Rectangle '+(i?'B':'A')+' · x1, y1, x2, y2',coords(r),v=>{const values=v.trim().split(/[,\s]+/).map(Number);if(values.length!==4||!values.every(x=>Number.isInteger(x)&&x>=0)||values[0]>=values[2]||values[1]>=values[3]||values[2]>420||values[3]>260){report.replaceChildren(hint('Keep coordinates increasing inside 420 × 260 nm.'));return}r.splice(0,4,...values);paint()}));
  function paint(){
   const {svg,paint:p}=svg7(420,260,'Editable rectangles A and B');board.replaceChildren(svg);svg.style.touchAction='none';
   for(const [i,r] of [a,b].entries()){
    const rect=p('rect',{x:r[0],y:260-r[3],width:r[2]-r[0],height:r[3]-r[1],fill:i?'#fc7188':'#479efe','fill-opacity':.4,stroke:i?'#fc7188':'#479efe','stroke-width':2});
    p('text',{x:r[0]+7,y:279-r[3],'pointer-events':'none'},i?'B':'A');
    rect.style.cursor='grab';rect.onpointerdown=e=>{
     e.preventDefault();const mat=svg.getScreenCTM().inverse(),old=r.slice(),start=new DOMPoint(e.clientX,e.clientY).matrixTransform(mat);
     const move=ev=>{const cur=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(mat),dx=Math.max(-old[0],Math.min(420-old[2],Math.round(cur.x-start.x))),dy=Math.max(-old[1],Math.min(260-old[3],Math.round(start.y-cur.y)));old.forEach((n,j)=>r[j]=n+(j%2?dy:dx));f[i].el.value=coords(r);paint()};
     const end=()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',end)};
     window.addEventListener('pointermove',move);window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end)
    }
   }
   const v=W.play(a,b,op);
   for(const [x,y,u,t] of v.boxes)p('rect',{x,y:260-t,width:u-x,height:t-y,fill:'#27e2b6','fill-opacity':.62,'pointer-events':'none'});
   report.replaceChildren(stats([['Output nm²',R.area(v.boxes)],['Overlap nm²',v.area],['Edge gap nm',+v.gap.toFixed(2)],['A in B margin',v.margin]]),hint('A is blue, B is coral and the result is green. Positive margin means A is inside B. Touch requires an edge of nonzero length.'))
  }
  paint();
  return split(panel(head('Geometry playground'),pick('Operation',pairs(['AND','OR','NOT','TOUCH','INSIDE','INTERACT']),op,v=>{op=v;paint()}),...f.map(x=>x.wrap),hint('Drag either shape or edit the coordinates. NOT subtracts B from A. The grid uses nm.')),panel(board,report,chip('Save GDS',()=>downloadGDS(B.gds([{name:'PLAY',layers:{'10/0':[a],'12/0':[b],'13/0':W.play(a,b,op).boxes}}]),'PLAY'),'down')))
 }


 const pipeline={keys:read('workflow',smoke4).filter(k=>byKey4.has(k)),spec:{delimiter:',',columns:'id,status,rule',flag:'FAIL ERROR REVIEW SHORT',skip:true},raw:'cell,status,rule\nINV,PASS,LVS\nNAND,ERROR,GATE\nNOR,FAIL,OPEN\nBUF,PASS,LVS',log:'ERROR net_17 open at pin 8\nERROR net_22 open at pin 9\nWARN isolated contact 31\nPASS cell 123',waive:'',name:'Run 1'};
 function records(){return read('runs',[])}
 const normalizeRows=rows=>rows.map(x=>({id:x.id,expected:x.expected,observed:x.observed}));
 function currentRuns(){
  const release=A.candidate();
  pipeline.rows??=normalizeRows(release);
  pipeline.baseline??=release.map(x=>({...x,observed:false}));
  return pipeline
 }
 function archiveRun(rows,name,ms=null){
  const v={at:now(),name:name.slice(0,70),csv:B.benchCsv(rows),ms};
  const all=[v,...records()].slice(0,40);ok(JSON.stringify(all).length<1700000,'History is full. Export and prune a saved result first.');save('runs',all)
 }
 function automation(t){currentRuns();return [workflowPage,parserPage,logsPage,reducePage,historyPage,gatePage][t]()}
 const chain=read('chain',{steps:['New failures','Sort by ID','First N'],limit:25,prefix:''});
 function reportFlow(){
  const msg=msg6(),graph=stack(),output=stack(),s=pipeline;
  let drag='';
  function apply(){
   output.replaceChildren();msg.textContent='';
   safe(()=>{
    const result=W.runFlow(s.rows,s.baseline,chain);
    const bundle=()=>downloadBlob(zipX({'flow.py':V.pipeline,'steps.json':JSON.stringify(chain),'candidate.csv':B.benchCsv(s.rows),'baseline.csv':B.benchCsv(s.baseline),'RUN.txt':'Extract to a new folder. Run python3 -I -B flow.py to create result.csv.\n'}),'report-flow.zip');
    output.append(head('Output · '+result.rows.length+' rows'),table5(['Stage','Input','Output'],result.events.map(x=>[x.op,x.from,x.to])),
     bar(action('Python ZIP',bundle,'zip',true),chip('Final CSV',()=>fileSave('result.csv',B.benchCsv(result.rows)),'down'),chip('Save steps',()=>{safe(()=>{save('chain',chain);toast('Report steps saved in this browser.')},msg)()},'check')),
     paged(['Cell','Expected','Observed'],result.rows.map(r=>()=>[r.id,+r.expected,+r.observed])))
   },msg)()
  }
  function place(k,i){
   if(!W.operations.includes(k))return;
   chain.steps=chain.steps.filter(t=>t!==k);chain.steps.splice(i,0,k);refresh()
  }
  function refresh(){
   graph.replaceChildren();
   const available=group('xTraces');
   for(const k of W.operations.filter(t=>!chain.steps.includes(t))){
    const b=btn('+ '+k,null,'',()=>place(k,chain.steps.length));b.draggable=true;b.ondragstart=e=>{drag=k;e.dataTransfer.setData('text/plain',k)};b.ondragend=()=>drag='';available.append(b)
   }
   graph.append(available,hint('Candidate CSV · '+s.rows.length+' rows'));
   chain.steps.forEach((k,i)=>{
    const el=group('dStep',make('strong','',pad(i+1)),make('b','',k),bar(chip('↑',()=>place(k,Math.max(0,i-1))),chip('↓',()=>place(k,i+1)),chip('Remove',()=>{chain.steps.splice(i,1);refresh()},'x')));
    el.draggable=true;el.ondragstart=e=>{drag=k;e.dataTransfer.setData('text/plain',k)};el.ondragend=()=>drag='';
    el.ondragover=e=>e.preventDefault();el.ondrop=e=>{e.stopPropagation();e.preventDefault();place(drag,i);drag=''};
    if(i)graph.append(make('div','dJoint','↓'));graph.append(el)
   });
   graph.append(make('div','dDrop','Drop step here'));graph.ondragover=e=>e.preventDefault();graph.ondrop=e=>{e.preventDefault();place(drag,chain.steps.length);drag=''};apply()
  }
  refresh();
  return split(panel(head('Report pipeline'),hint('Each block passes rows to the next. New failures requires a matching baseline ID with a previously correct result. Drag or add steps, then export the same flow for Python.'),bar(upload('Candidate CSV','.csv',t=>{s.rows=B.parseCsv(t);s.waive='';refresh()},msg),upload('Baseline CSV','.csv',t=>{s.baseline=B.parseCsv(t);s.waive='';refresh()},msg)),
  controls(field('Prefix',chain.prefix,v=>{chain.prefix=v;apply()}).wrap,field('N',chain.limit,v=>{chain.limit=+v;apply()},0,'number').wrap),graph,msg),panel(output))
 }
 function workflowPage(){
  const toggle=segment8('Execution mode',pairs(['Script queue','Report pipeline']),pipeline.kind||'Script queue',k=>{pipeline.kind=k;draw()});
  if(pipeline.kind==='Report pipeline')return stack(toggle,reportFlow());
  return stack(toggle,scriptQueue())
 }
 function scriptQueue(){
  const s=pipeline,feedback=msg6(),canvas=stack(),catalog=stack(),query=field('Filter 245 approved scripts','',filter);
  let dragged='';
  function update(){
   canvas.replaceChildren();filter();
   const keys=s.keys;
   keys.forEach((key,i)=>{
    const item=byKey4.get(key);
    const move=n=>{if(i+n>=0&&i+n<keys.length)reorder(key,i+n)};
    const card=group('dStep',make('strong','',pad(i+1)),stack(make('b','',item.name),hint(item.language+' · '+item.area)),bar(chip('↑',()=>move(-1)),chip('↓',()=>move(1)),chip('Remove',()=>{s.keys=keys.filter(k=>k!==key);update()},'x')));
    card.draggable=true;card.ondragstart=e=>{dragged=key;e.dataTransfer.setData('text/plain',key)};card.ondragover=e=>e.preventDefault();card.ondrop=e=>{e.stopPropagation();e.preventDefault();if(dragged)reorder(dragged,i);dragged=''};card.ondragend=()=>dragged='';
    if(i)canvas.append(make('div','dJoint','↓'));canvas.append(card)
   });
   canvas.append(make('div','dDrop','Drop another package here'));
   canvas.ondragover=e=>e.preventDefault();canvas.ondrop=e=>{e.preventDefault();if(dragged)reorder(dragged,s.keys.length);dragged=''};
   safe(()=>save('workflow',s.keys),feedback)()
  }
  function reorder(key,i){
   if(!byKey4.has(key))return;
   s.keys=s.keys.filter(x=>x!==key);s.keys.splice(i,0,key);update()
  }
  function filter(){
   const text=query.el.value.toLowerCase(),available=runnable.filter(r=>!s.keys.includes(r.key)&&[r.name,r.language,r.area,r.description].join(' ').toLowerCase().includes(text));
   catalog.replaceChildren(hint(available.length+' packages available'),...available.map(r=>{
    const b=btn(r.name,'plus','xFile',()=>reorder(r.key,s.keys.length));b.append(hint(r.area+' · '+r.language));b.draggable=true;b.ondragstart=e=>{dragged=r.key;e.dataTransfer.setData('text/plain',r.key)};b.ondragend=()=>dragged='';return b
   }))
  }
  catalog.classList.add('dShelf');update();
  function handoff(){if(!s.keys.length)throw Error('Choose at least one package.');launchSelection(s.keys.map(k=>byKey4.get(k)))}
  return stack(info('Execution order',runtime4?'Connected to '+runtime4.distro+' · Review the queue before running.':'Use a portable job or launch Start_WSL.cmd from the full archive to connect WSL.',chip('WSL setup',()=>openRun4('environment'),'terminal'),next('History',2,4)),
   split(panel(head('Package palette'),query.wrap,catalog),panel(head('Workflow',chip('Starter flow',()=>{s.keys=[...smoke4];update()},'history')),hint('Drag or add blocks, then reorder by dropping on a step. Each block runs its own two examples, in sequence. Only hash-checked library packages run.'),canvas,feedback,
   bar(action('Review queue',safe(handoff,feedback),'play',true),chip('Portable Python job',safe(()=>{ok(s.keys.length,'Select scripts first.');fileSave('workflow.py',portable4(s.keys.map(key=>({key,mode:'both'}))))},feedback),'down')),
   bar(chip('Export order',()=>download('workflow.json',{keys:s.keys}),'down'),upload('Import order','.json',raw=>{const v=JSON.parse(raw);ok(Array.isArray(v.keys)&&v.keys.length<=245&&v.keys.every(k=>byKey4.has(k))&&v.keys.length===new Set(v.keys).size,'Unknown or repeated workflow step.');s.keys=v.keys;update()},feedback)))))
 }
 function parserPage(){
  const s=pipeline,p=s.spec,out=stack(),msg=msg6(),src=field('Input report',s.raw,v=>{s.raw=v;preview()},10),cols=field('Column names',p.columns,v=>{p.columns=v;preview()}),flags=field('Failure words',p.flag,v=>{p.flag=v;preview()});
  function preview(){
   out.replaceChildren();msg.textContent='';
   safe(()=>{
    const {rows,ignored}=W.parseReport(s.raw,p);
    function load(key){
     ok(!ignored.length,'Resolve skipped rows before using this report.');
     s[key]=normalizeRows(rows);s.waive='';go(2,5)
    }
    out.append(head('Parsed records'),stats([['Cells',rows.length],['Flags',rows.filter(r=>r.observed).length],['Skipped',ignored.length]]),...(ignored.length?[line12('Review lines '+ignored.slice(0,12).join(', '))]:[]),
     bar(chip('Baseline',safe(()=>load('baseline'),msg),'history'),chip('Candidate',safe(()=>load('rows'),msg),'chart'),chip('Normalized CSV',()=>fileSave('parsed.csv',B.benchCsv(rows)),'down'),chip('Group log',()=>{s.log=s.raw;go(2,2)},'list')),
     paged(['Line','Cell','Expected','Observed'],rows.map(r=>()=>[r.line,r.id,+r.expected,+r.observed])))
   },msg)()
  }
  preview();
  return split(panel(head('Report parser',upload('Open text','.csv,.txt,.log,.rpt',v=>{s.raw=src.el.value=v;preview()},msg)),src.wrap,
   controls(choose('Separator',[[',','Comma'],['space','Whitespace'],['|','Pipe'],['\t','Tab'],[';','Semicolon']],p.delimiter,v=>{p.delimiter=v;preview()}),choose('Header',[['yes','Skip first row'],['no','Read first row']],p.skip?'yes':'no',v=>{p.skip=v==='yes';preview()})),
   cols.wrap,flags.wrap,hint('Name columns in order with the same separator. Include id, status and optionally expected (0 or 1). Extra fields use unique names. Clear values include 0, PASS, OK, MATCH, CLEAN and CLEAR. Unquoted rows only.'),
   bar(chip('Save parser',()=>download('parser.json',p),'down'),upload('Load parser','.json',t=>{const a=JSON.parse(t);ok(typeof a.columns==='string'&&typeof a.flag==='string'&&typeof a.skip==='boolean'&&[',','space','|','\t',';'].includes(a.delimiter),'Invalid parser settings.');s.spec=a;draw()},msg)),msg),panel(out))
 }
 function logsPage(){
  const s=pipeline,msg=msg6(),out=stack(),txt=field('Log',s.log,v=>{s.log=v;run()},15);
  function run(){
   safe(()=>{
    const groups=W.logs(s.log);
    out.replaceChildren(head('Repeated messages',chip('Export',()=>download('log-groups.json',groups),'down')),hint('Groups use severity and normalized text. Numeric IDs and addresses collapse to #. Review the first occurrence before inferring a cause.'),
     ...(groups.length?[paged(['Count','Signature','First line'],groups.map(x=>()=>[x.lines.length,chip(x.code,()=>wide('Occurrences',textBox('Example',x.example),line12('Lines '+x.lines.join(', ')))),x.lines[0]]))]:[line12('No diagnostic keywords found.')]))
   },msg)()
  }
  run();return split(panel(head('Log analyzer',upload('Open log','.txt,.rpt,.log',raw=>{s.log=txt.el.value=raw;run()},msg)),txt.wrap,msg),panel(out))
 }
 function reducePage(){
  const q=sampleRule(),s=deck,msg=msg6(),out=stack();
  const pickCase=pick('Input cell',q.cells.map((c,i)=>[String(i),c.name]),String(s.cell),v=>{s.cell=+v;show()});
  function show(){
   out.replaceChildren();msg.textContent='';
   safe(()=>{
    const cell=q.cells[s.cell],candidate=R.compile(s.code,s.lang),gold=R.compile(q.programs[s.lang].answer,s.lang);
    const rects=Object.entries(cell.layers).flatMap(([key,boxes])=>boxes.map(box=>({key,box})));
    const build=arr=>{const layers=Object.fromEntries(Object.keys(cell.layers).map(k=>[k,[]]));for(const x of arr)layers[x.key].push(x.box);return {...cell,layers}};
    const signature=arr=>{
     const c=build(arr),a=R.execute(candidate,c).boxes,b=R.execute(gold,c).boxes;
     return [R.combine(a,b,'NOT').length?'extra':'',R.combine(b,a,'NOT').length?'missing':''].filter(Boolean).join('+')
    };
    const sig=signature(rects);ok(sig,'This cell matches. Select a failing cell or change the rule draft.');
    const reduced=W.minimize(rects,arr=>{try{return signature(arr)===sig}catch{return false}}),small=build(reduced.keep);
    out.append(head('Reduced witness'),stats([['Before',rects.length],['After',reduced.keep.length],['Trials',reduced.checks]]),hint('Preserved discrepancy · '+sig+(reduced.limited?' · trial limit reached':'')),table5(['Layer','Remaining rectangles'],reduced.keep.map(x=>[x.key,coords(x.box)])),
     bar(chip('View GDS',()=>see(B.gds([small]),small.name),'layers'),chip('Save witness',()=>downloadBlob(zipX({'reduced.gds':B.gds([small]),'case.json':JSON.stringify(small),'candidate.txt':s.code,'reference.txt':q.programs[s.lang].answer}),'witness.zip'),'down')))
   },msg)()
  }
  show();
  return split(panel(head('Testcase minimizer'),line12(q.title),pickCase,textBox('Active draft',s.code),hint('Remove batches of rectangles and rerun both rules. Keep the same missing or extra geometry category. This is a local reduction, without a guarantee of global minimality.'),next('Change example',1,0),msg),panel(out))
 }
 function historyPage(){
  const s=pipeline,runs=records(),msg=msg6(),title=field('Snapshot name',s.name,v=>s.name=v);
  const freq=new Map(),width=520,height=128,{svg,paint:p}=svg7(width,height,'Mismatch percentage by run, oldest first');
  const rows=runs.map((r,i)=>{
   const items=B.parseCsv(r.csv),bad=items.filter(x=>x.observed!==x.expected);
   for(const x of bad)freq.set(x.id,1+(freq.get(x.id)||0));
   const w=500/runs.length,h=90*bad.length/items.length;
   p('rect',{x:10+(runs.length-i-1)*w,y:102-Math.max(2,h),width:w*.8,height:Math.max(2,h),rx:4,fill:bad.length?'#f78971':'#3abb95'});
   return [r.name,new Date(r.at).toLocaleString(),bad.length+' / '+items.length,r.ms==null?'—':r.ms+' ms',bar(chip('Base',()=>{s.baseline=items;s.waive='';go(2,5)}),chip('Current',()=>{s.rows=items;s.waive='';go(2,5)}),chip('Remove',()=>wide('Remove snapshot',line12(r.name),action('Remove saved snapshot',safe(()=>{save('runs',runs.filter((_,j)=>j!==i));closePop();draw()}),'x')), 'x'))]
  });
  function capture(r){
   validateReport4(r);
   const data=r.rows.map(x=>({id:x.key,expected:false,observed:x.status!=='match'}));
   ok(!r.rows.some(x=>x.mode==='custom'),'Only runs with reference outputs can be used.');
   B.parseCsv(B.benchCsv(data));
   archiveRun(data,r.environment.distro+' · '+r.rows.length+' packages',r.rows.reduce((n,x)=>n+x.ms,0));draw()
  }
  return stack(panel(head('Regression archive',next('Review gate',2,5)),bar(title.wrap,action('Save candidate',safe(()=>{ok(s.name.trim(),'Name the snapshot.');archiveRun(s.rows,s.name);draw()},msg),'plus',true),chip('Export history',()=>download('history.json',runs),'down'),upload('Merge history','.json',raw=>{
   const a=JSON.parse(raw);ok(Array.isArray(a)&&a.length<=40,'Use a history export.');
   for(const v of a){ok(typeof v.name==='string'&&v.name.length<=70&&Number.isFinite(Date.parse(v.at))&&(v.ms==null||Number.isFinite(v.ms)),'Invalid history record.');B.parseCsv(v.csv)}
   const combined=[...new Map([...a,...runs].map(r=>[r.at,r])).values()].sort((a,b)=>b.at.localeCompare(a.at));ok(combined.length<=40&&JSON.stringify(combined).length<1700000,'Merge exceeds archive limit.');save('runs',combined);draw()
  },msg,2000000)),hint('Up to 40 snapshots in browser storage. Export them before moving to another page. Execution time is available for Run center reports.'),msg,
   bar(chip('Capture last run',safe(()=>{const v=results4||history4[0];ok(v,'Run a queue first or load a report.');capture(v)},msg),'terminal'),upload('Run center JSON','.json',raw=>capture(JSON.parse(raw)),msg,16000000),chip('Demo report',safe(()=>capture(seed.demoReport),msg),'chart'))),
   panel(head('Mismatch rate · oldest first'),...(rows.length?[group('xGraph',svg),table5(['Snapshot','Saved','Mismatches','Time','Compare'],rows),head('Recurring failures'),table5(['ID','Runs flagged'],[...freq].sort((a,b)=>b[1]-a[1]).slice(0,15))]:[hint('Save your first candidate or capture the demo report.')]))
  )
 }
 function gatePage(){
  const s=pipeline,feedback=msg6(),out=stack(),notes=field('Waivers · id,YYYY-MM-DD,reason',s.waive,v=>{s.waive=v;review()},4);
  function review(){
   const gate=W.qualify(s.baseline,s.rows,s.waive,now()),open=gate.blocks;
   out.replaceChildren(head('Release decision',status(gate.ready,gate.ready?'Ready':'Hold')),stats([['Coverage',gate.coverage+'%'],['Blocking',open.length],['Waived',gate.waived.length],['Invalid',gate.bad.length]]),
    ...(gate.bad.length?[line12('Expired, duplicate or invalid · '+gate.bad.join(' / '))]:[]),paged(['ID','Change'],open.map(x=>()=>[x.id,x.state])),chip('Export gate report',()=>download('release.json',{at:now(),...gate,waiverReasons:s.waive}),'down'))
  }
  review();
  const load=(raw,key)=>{s[key]=B.parseCsv(raw);s.waive='';draw()};
  return split(panel(head('Release qualification'),line12(s.baseline.length+' baseline rows · '+s.rows.length+' candidate rows'),bar(upload('Baseline CSV','.csv',r=>load(r,'baseline'),feedback),upload('Candidate CSV','.csv',r=>load(r,'rows'),feedback),chip('Reset to 120 cells',()=>{delete s.rows;delete s.baseline;s.waive='';draw()},'history')),
   hint('Use id,expected,observed. Added and missing IDs or a changed target block the release. Only outstanding discrepancies accept dated waivers. Dates use UTC.'),notes.wrap,feedback,bar(next('Snapshots',2,4),next('Parser',2,1))),panel(out))
 }


 const disk={files:[],raw:new Map(),scope:'No folder selected',environment:null,errors:[],query:'',filter:'All',previous:[],previousLoaded:false,busy:false,stop:false};
 const kb=n=>n>=1e9?(n/1e9).toFixed(2)+' GB':n>=1e6?(n/1e6).toFixed(2)+' MB':n>=1e3?(n/1000).toFixed(1)+' KB':n+' B';
 const noteList=()=>read('notes',[]);
 function manifest(files=disk.files,contents=false){return {format:'rahul.vault.1',files:contents?files:files.map(({path,size,sha256})=>({path,size,sha256})),errors:disk.errors,environment:disk.environment}}
 function checkManifest(raw){
  const obj=JSON.parse(raw),paths=new Set();
  ok(obj?.format==='rahul.vault.1'&&Array.isArray(obj.files)&&obj.files.length<=250000,'Use a vault manifest with up to 250,000 files.');
  for(const item of obj.files){
   ok(typeof item?.path==='string'&&item.path.length&&item.path.length<=4096&&!paths.has(item.path)&&Number.isSafeInteger(item.size)&&item.size>=0&&(item.sha256==null||/^[0-9a-f]{64}$/.test(item.sha256))&&(item.text==null||typeof item.text==='string'),'Invalid or duplicate inventory record.');
   paths.add(item.path)
  }
  return obj
 }
 async function scanLocal(files,progress){
  ok(files.length<=250000,'Use a subfolder or the WSL scanner for a larger index.');
  const raw=new Map(),entries=[],errors=[];disk.busy=true;disk.stop=false;let budget=20000000;
  try{
   for(const [i,file] of files.entries()){
    if(disk.stop){progress.textContent='';toast('Scan cancelled. Current inventory kept.');return}
    const relative=file.webkitRelativePath||file.name,path=relative.split('/').slice(1).join('/')||file.name;
    ok(!raw.has(path),'Two files share a path. Select a single folder.');
    raw.set(path,file);const row={path,size:file.size,sha256:null};entries.push(row);
    if(file.size<=32000000)try{
     const bytes=await file.arrayBuffer();
     if(crypto.subtle)row.sha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
     if(budget>0&&['Python','Tcl','Shell','Rules','Reports','Netlists','Documents','RTL'].includes(W.bucket(path))&&!/\.pdf$/i.test(path)){
      row.text=new TextDecoder().decode(bytes.slice(0,Math.min(120000,budget)));budget-=row.text.length
     }
    }catch{errors.push('Unable to read '+path)}
    if(i%25===0){progress.textContent='Scanning '+(i+1)+' / '+files.length;await new Promise(resolve=>setTimeout(resolve,0))}
   }
   Object.assign(disk,{raw,files:entries,errors,scope:files[0].webkitRelativePath?.split('/')[0]||'Selected files'});
   toast('Folder scan finished.')
  }finally{disk.busy=false;progress.textContent='';if(!root.hidden&&$('opNav').classList.contains('selected')&&state.tab===3)draw()}
 }
 function vault(t){
  const s=disk,msg=msg6(),meter=msg6();if(s.busy)meter.textContent='Scan in progress…';
  const input=reader6('',async files=>{ok(!s.busy,'One scan is already running.');try{await scanLocal(files,meter)}catch(e){toast(e.message)}},msg,true);
  input.setAttribute('webkitdirectory','');
  const importIndex=upload('Open index','.json',(raw,name)=>{
   ok(!s.busy,'Wait for the folder scan or cancel it.');const data=checkManifest(raw);
   if(data.files.length||!data.environment)Object.assign(s,{files:data.files,scope:name,raw:new Map(),errors:Array.isArray(data.errors)?data.errors:[]});
   if(data.environment)s.environment=data.environment;
   draw()
  },msg,85000000);
  const top=info(s.scope+' · '+count(s.files.length)+' files','Folder reads stay local. For PDF contents, large files and installed tools, use the WSL scanner.',input,action('Scan folder',()=>input.click(),'folder',true),importIndex,chip('WSL scanner',scannerGuide,'terminal'));

  const body=[usage,duplicates,organize,toolList,backups,knowledge,searchAll][t]();
  return stack(top,group('dMeter',meter,chip('Cancel scan',()=>{s.stop=true},'x')),msg,...s.errors.length?[reveal(s.errors.length+' scan warnings',...s.errors.slice(0,10).map(v=>hint(String(v))))]:[],body)
 }
 function scannerGuide(){
  wide('Local storage companion',line12('In WSL, use a project folder that you own. Start in the directory containing vault40.py. Replace the example paths with mounted drive paths. Run the commands you need separately.'),textBox('Scan with SHA-256 and optional text previews','python3 -I -B vault40.py scan "/mnt/d/EDA" index.json --index'),textBox('List available tools','python3 -I -B vault40.py tools tools.json'),line12('Choose Open index to load the JSON. The optional text index includes file content. Keep it private. PDF search needs pdftotext from poppler-utils. Scans read up to the first 50 PDF pages and 120 KB per text excerpt, with a shared text budget of 22 million characters. Scanned images require OCR elsewhere.'),action('Get vault40.py',()=>fileSave('vault40.py',V.scanner),'down',true))
 }
 const totals=()=>W.inventory(disk.files);
 function usage(){
  const s=disk,v=totals(),unchecked=s.files.filter(r=>!r.sha256).length;
  const {svg,paint:p}=svg7(290,220,'Bytes by category'),cx=145,cy=110,colors=['#8273ff','#28c9a5','#ffb353','#f87499','#59adff','#b384eb','#5acbde','#f48156','#688599'];
  const pie=group('dPie',svg);let offset=0;
  p('circle',{cx,cy,r:78,fill:'none',stroke:'var(--soft)','stroke-width':28});
  const entries=v.groups.map(([k,n],i)=>{
   const size=v.size?n/v.size*100:0,c=colors[i%colors.length];
   p('circle',{cx,cy,r:78,fill:'none',stroke:c,'stroke-width':28,pathLength:100,'stroke-dasharray':size+' '+(100-size),'stroke-dashoffset':-offset,transform:'rotate(-90 145 110)'});offset+=size;
   const sw=make('i','dSwatch');sw.style.background=c;
   return [bar(sw,chip(k,()=>{s.query='';s.filter=k;go(3,6)})),kb(n),size.toFixed(1)+'%']
  });
  p('text',{x:cx,y:115,'text-anchor':'middle',fill:'var(--ink)','font-size':20,'font-weight':700},kb(v.size));
  return stack(stats([['Selected size',kb(v.size)],['Hashed',count(s.files.length-unchecked)],['Unchecked',count(unchecked)],['Duplicate bytes',kb(v.extra)]]),split(panel(head('Folder composition'),pie,hint('Only selected files are counted. The browser skips hashing files above 32 MB. The WSL scanner streams larger files.'),
   bar(chip('Save manifest',()=>download('vault-manifest.json',manifest()),'down'),next('Duplicates',3,1))),
   panel(head('Categories'),entries.length?table5(['Type','Size','Share'],entries):line12('Select a folder on your HDD or USB drive, or import its index. No drive access is assumed.'),
   head('Largest files'),table5(['Name','Bytes'],s.files.slice().sort((a,b)=>b.size-a.size).slice(0,6).map(x=>[x.path,kb(x.size)])))))
 }
 function duplicates(){
  const v=totals();
  return panel(head('Duplicate review',chip('Save report',()=>download('duplicate-groups.json',v.duplicates.map(rows=>({sha256:rows[0].sha256,paths:rows.map(r=>r.path)}))),'down')),stats([['Matching groups',v.duplicates.length],['Extra copies',v.duplicates.reduce((n,x)=>n+x.length-1,0)],['Duplicate bytes',kb(v.extra)]]),hint('Only equal sizes and nonempty files with matching SHA-256 hashes are grouped. Separate backups may be intentional. Originals stay untouched.'),
   paged(['Group','Extra size','Files'],v.duplicates.map((rows,i)=>()=>[String(i+1),kb(rows[0].size*(rows.length-1)),reveal(rows.length+' copies',hint(rows[0].sha256),...rows.map(x=>line12(x.path)))])))
 }
 function organize(){
  const rows=disk.files.filter(x=>['Python','Shell','Tcl','Rules','RTL','Netlists'].includes(W.bucket(x.path))).map((x,i)=>{
   const kind=W.bucket(x.path),stem=x.path.split('/').at(-1).replace(/[^a-zA-Z0-9_.-]/g,'_').slice(-96);
   const area=/lvs|schem|netlist/i.test(x.path)?'LVS':/drc|width|space|encl/i.test(x.path)?'DRC':'Shared';
   return {...x,out:area+'/'+kind+'/'+pad(i+1,5)+'_'+stem}
  }),msg=msg6();
  async function pack(){
   ok(rows.length&&rows.every(x=>disk.raw.has(x.path)),'Select the original folder with Scan folder to package copies.');
   ok(rows.length<10000&&rows.reduce((n,x)=>n+x.size,0)<=64000000,'Choose a smaller folder for a browser ZIP (under 64 MB and 10,000 files).');
   const files={'names.json':JSON.stringify(rows.map(x=>[x.path,x.out]))};
   for(const row of rows)files[row.out]=new Uint8Array(await disk.raw.get(row.path).arrayBuffer());
   downloadBlob(zipX(files),'Organized_EDA.zip')
  }
  return panel(head('Organize copies',bar(chip('Name plan',()=>download('naming-plan.json',rows.map(x=>[x.path,x.out])),'down'),action('Build ZIP',()=>pack().catch(e=>msg.textContent=e.message),'zip',true))),msg,hint('Classify by extension and path keywords, then prefix a unique number. Review the plan before using the copies. Relative imports and include paths may need updates. The selected folder is never changed.'),paged(['Source','Proposed copy'],rows.map(x=>()=>[x.path,x.out])))
 }
 function toolList(){
  const env=disk.environment,live=runtime4,toolMap=env?.tools||{};
  const keys=[...new Set([...Object.keys(live?.tools||{}),...Object.keys(toolMap)])].sort();
  return panel(head('EDA environment',chip('Scanner instructions',scannerGuide,'help')),line12(env?.platform||live?.distro||'No active inventory. Import tools.json or connect the local WSL session.'),
   hint('Python '+(env?.python||live?.python||'unknown')+' · Checks PATH visibility only. Tool licences and functionality require separate validation.'),
   table5(['Tool','Scanner path','WSL session'],keys.map(k=>[k,toolMap[k]||'—',live?.tools?.[k]===undefined?'—':live.tools[k]?'Found':'Missing'])),
   table5(['Workflow','Dependencies'],[['Offline site','Modern browser'],['Local run queue','Python 3.9+, Bash and Tcl for their respective jobs'],['PDF text index','pdftotext'],['Independent geometry checks','KLayout Python API'],['Department replay','Node.js 20+']]),chip('View live session setup',()=>openRun4('environment'),'terminal'))
 }
 function backups(){
  const s=disk,msg=msg6(),diff=W.compareFiles(s.previous,s.files);
  return split(panel(head('Compare integrity'),line12('Load the current folder first, then select a previous SHA-256 manifest for the same folder.'),
   bar(chip('Current manifest',()=>download('vault-manifest.json',manifest()),'down'),upload('Previous manifest','.json',raw=>{const v=checkManifest(raw);s.previous=v.files;s.previousLoaded=true;draw()},msg,85000000)),msg,
   ...(s.previousLoaded?[stats(['Verified','Changed','Added','Missing','Unchecked'].map(k=>[k,diff.filter(x=>x.status===k).length])),paged(['File','State'],diff.filter(x=>x.status!=='Verified').map(x=>()=>[x.path,x.status])),chip('Save comparison',()=>download('integrity.json',diff),'down')]:[hint('The browser checks paths relative to your selected folder. Unhashed files remain unchecked.')])),
   panel(head('Verified recovery'),line12('In WSL, change the paths to your mounted drives. Use new destination folders. Run each step separately.'),
    textBox('Back up a folder','python3 -I -B vault40.py backup "/mnt/d/EDA" "/mnt/e/EDA_copy"'),
    textBox('Verify the backup','python3 -I -B vault40.py verify "/mnt/e/EDA_copy/data" "/mnt/e/EDA_copy/manifest.json"'),
    textBox('Restore into a new folder','python3 -I -B vault40.py restore "/mnt/e/EDA_copy" "/mnt/d/EDA_restored"'),
    hint('Choose ordinary project files. The copy excludes symlinks, empty directories and filesystem metadata. Stop active applications before backing up their data. Use the WSL export workflow separately for your Ubuntu installation.'),chip('Download scanner',()=>fileSave('vault40.py',V.scanner),'down')))
 }
 function knowledge(){
  const notes=noteList(),msg=msg6(),tree=stack();let selected=null;
  const title=field('Title','',()=>{}),tags=field('Tags','',()=>{}),body=field('Observation, evidence and resolution','',()=>{},10);
  function load(n){selected=n;title.el.value=n?.title||'';tags.el.value=n?.tags||'';body.el.value=n?.body||''}
  function storeNotes(items){
   ok(items.length<=400&&JSON.stringify(items).length<900000&&items.every(n=>[n.title,n.tags,n.body,n.at].every(x=>typeof x==='string')&&n.title.trim()&&n.body.trim()),'Use a title and body. Keep the collection below 400 notes and 900,000 characters.');
   save('notes',items);draw()
  }
  const saveNote=()=>{const n={title:title.el.value.trim(),tags:tags.el.value,body:body.el.value,at:now()};storeNotes([n,...notes.filter(v=>v!==selected)])};
  tree.classList.add('dShelf');
  for(const n of notes){const b=btn(n.title,null,'xFile',()=>load(n));b.append(hint(n.tags+' · '+n.at.slice(0,10)));tree.append(b)}
  return split(panel(head('Knowledge base',chip('New',()=>load(null),'plus')),tree,bar(chip('Export',()=>download('engineering-notes.json',notes),'down'),upload('Merge notes','.json',r=>{const v=JSON.parse(r);ok(Array.isArray(v),'Choose your notes export.');storeNotes([...new Map([...notes,...v].map(n=>[JSON.stringify(n),n])).values()])},msg))),
   panel(title.wrap,tags.wrap,body.wrap,msg,action('Save note',safe(saveNote,msg),'check',true),hint('Stored in this browser. Use Export before moving the page or changing devices.')))
 }
 function searchAll(){
  const s=disk,results=stack(),list=[],add=(kind,title,text,fn)=>list.push({kind,title,text,fn});
  for(const f of s.files)add(W.bucket(f.path),f.path,f.text||'',()=>wide('File detail',line12(f.path),hint(f.sha256||'No hash'),hint(f.warning||''),f.text?textBox('Indexed preview',f.text):hint('Name only. For searchable PDF contents use the WSL index.')));
  for(const row of seed.rows)add('Packages',row.name,[row.description,row.tool,...Object.values(row.texts||{})].join('\n'),()=>showPackage(row,'Files'));
  for(const n of noteList())add('Notes',n.title,n.tags+'\n'+n.body,()=>wide(n.title,textBox(n.tags,n.body)));
  for(const r of A.history())add('Revisions',r.name+' r'+r.rev,r.code,()=>wide(r.name,textBox('Source',r.code)));
  for(const q of rules)add('Examples',q.title,[q.goal,...Object.values(q.programs).map(x=>x.answer)].join('\n'),()=>{switchRuleQuiet(rules.indexOf(q));go(1,0)});
  add('Guides','PV department',V.guide,showGuide);add('Guides','Engineering lab',F.guide,()=>wide('Guide',textBox('Practice',F.guide)));
  const types=['All',...new Set(list.map(r=>r.kind))];if(!types.includes(s.filter))s.filter='All';
  let timer;
  const input=field('Find packages, file text and notes',s.query,v=>{s.query=v;clearTimeout(timer);timer=setTimeout(filter,180)});
  function filter(){
   const terms=s.query.trim().toLowerCase().split(/\s+/).slice(0,10);
   const hits=list.filter(v=>(s.filter==='All'||s.filter===v.kind)&&terms.every(k=>!k||v.title.toLowerCase().includes(k)||v.text.toLowerCase().includes(k)));
   results.replaceChildren(hint(hits.length+' of '+list.length+' entries · previews are local'),paged(['Source','Open','Excerpt'],hits.map(v=>()=>{const j=Math.max(0,v.text.toLowerCase().indexOf(terms[0])-40);return [v.kind,chip(v.title,v.fn),v.text.slice(j,j+130)||'File name only']})))
  }
  filter();return panel(head('Universal search',pick('Search scope',pairs(types),s.filter,v=>{s.filter=v;filter()})),input.wrap,results)
 }
 function switchRuleQuiet(i){const p=rules[i].programs.SVRF;deck={idx:i,lang:'SVRF',code:p.start,previous:p.answer,exclude:[],cell:0}}


 const missionState={n:1,cache:new Map(),filter:'Failing',focus:null};
 const answersFor=m=>({code:m.initial,aliases:[],tests:'',csv:'',notes:''});
 function loadMission(n){
  const m=D.brief(n);
  if(!missionState.cache.has(n)){
   const draft=read('assignment-'+n,null);
   missionState.cache.set(n,{a:draft?.a||answersFor(m),started:draft?.started||null,grade:null,initial:null})
  }
  return {m,s:missionState.cache.get(n)}
 }
 function storeDraft(m,s){
  try{save('assignment-'+m.n,{a:s.a,started:s.started})}
  catch{toast('Browser storage full. Export your draft before closing.')}
 }
 const introRows=(m,s)=>s.initial??=D.run(F.templates,m,m.initial);
 function answerZip(m,s){
  const files=D.releaseFiles(F.templates,m,introRows(m,s),m.initial);
  files['README.txt']=V.guide;files['replay.cjs']=V.cli;
  files['triage.py']=triageX(F.scripts,'Python','ALL','');
  files['assignment.txt']=m.id+' · '+m.name+'\n'+m.size+' cells · '+m.fail+' failures.\nnode replay.cjs '+m.n+' release.map\n';
  downloadBlob(zipX(files),m.id+'-investigation.zip')
 }
 function missions(t){
  const {m,s}=loadMission(missionState.n),a=s.a,msg=msg6(),tag='dept40-'+m.n;
  const prior=read('score-'+m.n,null);
  function chooseMission(v){
   missionState.n=+v;missionState.filter='Failing';missionState.focus=null;go(4,0)
  }
  function invalidate(){s.grade=null;storeDraft(m,s)}
  function start(){
   if(!s.started){s.started=Date.now();storeDraft(m,s)}
   go(4,1)
  }
  const picker=pick('Assignment',range(50).map(i=>{const v=D.brief(i+1);return [String(i+1),v.id+' · '+v.name+(done.has('dept40-'+(i+1))?' ✓':'')]}),String(m.n),chooseMission);
  const due=s.started?new Date(s.started+m.hours*3600000):null;
  const deadline=due?(+due<Date.now()?'Past target · ':'Due ')+due.toLocaleString():m.hours+' h from Start';
  const top=info(m.id+' · '+m.name,'Level '+m.level+' of 5 · '+deadline+(prior?' · Best '+prior.score+'/100':''),picker);
  const titles=['Diagnosis','Correctness','Automation','Regression coverage','Documentation','Justification'];
  const weights=[20,25,20,15,10,10];
  const criteria=['Select exactly the stream aliases omitted or misassigned by the candidate map.','Restore every required mapping and match every cell.','Run a triage script on candidate.csv. Import its id,classification CSV. Exact output earns credit.','List witness cell IDs covering every affected alias and at least one clean control.','Cite a failing cell ID and the original number of failures.','Explain the wiring issue. Include each faulty alias number and its required layer name.'];
  if(!t){
   const hero=group('dMission',stack(make('small','','RELEASE QUALIFICATION    /    '+m.id),make('h2','','Investigate '+m.fail+' failing cells'),line12('The previous CMOS release passed. Diagnose the new extraction map, reproduce the failures and verify a correction across the complete batch.'),
    bar(action(s.started?'Resume investigation':'Start assignment',start,'play',true),action('Case ZIP',safe(()=>answerZip(m,s),msg),'zip'))),
    group('dGauge',make('strong','',String(m.size-m.fail)),make('span','','of '+m.size+' matching')));
   hero.lastChild.style.setProperty('--fraction',((m.size-m.fail)/m.size*100)+'%');
   const chooser=group('dMissions',...range(50).map(i=>{
    const b=btn(pad(i+1),null,done.has('dept40-'+(i+1))?'done':'',()=>chooseMission(i+1));b.title=D.brief(i+1).name;b.setAttribute('aria-pressed',i+1===m.n);return b
   }));
   return stack(top,hero,msg,split(panel(head('50 assignments',hint(marker()+' verified')),chooser,hint('Ten cases per level. Each level adds another mapping defect. Cases at higher levels combine multiple broken connections in one cell. The timer is optional and never locks your work.')),
    panel(head('What to submit'),...titles.map((v,i)=>reveal(v+' · '+weights[i]+' pts',line12(criteria[i]))),hint('All practice layouts and reports are generated locally. The case ZIP contains a GDS, reference, extracted netlist and diagnostic log for each cell.'))))
  }
  const rows=introRows(m,s),red=rows.filter(x=>x.observed);
  function sendToGate(after){
   const p=currentRuns();p.baseline=rows.map(x=>({id:x.id,expected:false,observed:false}));p.rows=normalizeRows(after);p.name=m.id+' '+(after===rows?'candidate':'repair');p.waive='';go(2,5)
  }
  if(t===1){
   const r=missionState,chosen=r.focus==null?(r.filter==='Clean'?rows.find(x=>!x.observed):r.filter==='All'?rows[0]:red[0]):rows[r.focus],test=D.cell(F.templates,m,chosen.index),trial=D.evaluate(test,D.parseDeck(m,m.initial)),selected=new Set(a.tests.trim().split(/[\s,]+/).filter(Boolean));
   const filtered=rows.filter(x=>r.filter==='All'||x.observed===(r.filter==='Failing'));
   const filter=pick('Cell verdict',pairs(['Failing','Clean','All']),r.filter,v=>{r.filter=v;r.focus=null;draw()});
   const raw=E.gds(test.clean,test.raw);
   function capture(){
    if(selected.has(chosen.id))selected.delete(chosen.id);else selected.add(chosen.id);
    a.tests=[...selected].join(', ');invalidate();draw()
   }
   return stack(top,stats([['Cells',m.size],['Failing',red.length],['Symptoms',red.reduce((n,x)=>n+x.count,0)],['Witnesses',selected.size]]),
    panel(head('Raw evidence',bar(chip('Case ZIP',safe(()=>answerZip(m,s),msg),'zip'),chip('Candidate CSV',()=>fileSave('candidate.csv',B.benchCsv(rows)),'down'),chip('Release gate',()=>sendToGate(rows),'chart'),next('Repair map',4,2,true))),msg,
     table5(['Alias','Physical role','Used by','Failing'],m.choices.map(v=>[v.alias,v.label,rows.filter(x=>x.aliases.includes(v.alias)).length,red.filter(x=>x.aliases.includes(v.alias)).length]))),
    split(panel(head('Batch',filter),paged(['Open cell','Aliases','First finding'],filtered.map(x=>()=>[chip(x.id,()=>{r.focus=x.index;draw()}),x.aliases.join(', '),x.issue]))),
     panel(head(chosen.id,status(!chosen.observed,chosen.observed?'Review':'Match')),hint(chosen.base+' · stream '+chosen.aliases.join(', ')),line12(chosen.detail||'All compared devices match.'),
      bar(chip('Inspect GDS',()=>see(raw,test.id),'layers'),chip('GDS',()=>downloadGDS(raw,test.id),'down'),chip(selected.has(chosen.id)?'Remove witness':'Add witness',capture,'check')),
      bar(chip('Probe extracted layout',()=>{edit={...blankPick(),n:1,base:test.clean,layout:trial.layout,ref:test.reference,note:'Mapped geometry from '+test.id};go(0,1)},'nodes'),chip('Group errors',()=>{pipeline.log=rows.map(x=>x.id+' '+(x.observed?'ERROR':'PASS')+' '+x.issue+' '+x.detail).join('\n');go(2,2)},'bug')),
      textBox('Extracted',trial.z.spice),textBox('Schematic',test.reference))))
  }
  const rerun=()=>{
   const after=D.run(F.templates,m,a.code);
   const g=D.grade(m,rows,after,a);
   s.grade={...g,after,at:now()};
   if(!prior||g.score>prior.score)save('score-'+m.n,{score:g.score,at:s.grade.at,scores:g.scores});
   if(g.score===100){done.add(tag);savePref('done3',[...done])}
   storeDraft(m,s);go(4,3)
  };
  if(t===2){
   const aliases=group('xCheck',...m.choices.map(v=>{
    const lab=make('label'),el=make('input');el.type='checkbox';el.checked=a.aliases.includes(v.alias);
    el.onchange=()=>{a.aliases=el.checked?a.aliases.concat(v.alias):a.aliases.filter(n=>n!==v.alias);invalidate()};
    lab.append(el,make('span','',v.alias+' · '+v.label));return lab
   }));
   const form=(title,key,len)=>field(title,a[key],v=>{a[key]=v;invalidate()},len);
   const result=form('Triage output','csv',5);
   return stack(top,split(panel(head('1 · Diagnose'),hint(criteria[0]),aliases,head('2 · Correct the map'),hint('The synthetic process uses MAP <stream> <role>. An IGNORE value discards shapes. Only VIA1, CONT and M1 are accepted drawing roles.'),form('Map draft','code',10).wrap,
    reveal('Process contract',table5(['Stream','Physical role','Required'],m.choices.map(x=>[x.alias,x.label,E.layers[x.layer]]))),bar(chip('Save map',()=>fileSave('repair.map',a.code),'down'),upload('Load map','.map,.txt',v=>{D.parseDeck(m,v);a.code=v;invalidate();draw()},msg,6000))),
    panel(head('3 · Automate triage'),hint('Run the supplied Python script or your own. Use the original candidate CSV. Output EXTRA for every new failure.'),
     textBox('In the case directory','python3 triage.py candidate.csv > changes.csv'),bar(chip('Triage script',()=>fileSave('triage.py',triageX(F.scripts,'Python')),'down'),chip('Input CSV',()=>fileSave('candidate.csv',B.benchCsv(rows)),'down'),upload('Import changes','.csv',v=>{result.el.value=a.csv=v;invalidate()},msg,150000)),result.wrap,
     head('4 · Prove the fix'),hint(criteria[3]),form('Witness IDs','tests',3).wrap,
     hint('Cite a failing ID, initial failure count, alias numbers and required layer names. Explain why the fix works.'),form('Engineering report','notes',5).wrap)),
    panel(msg,bar(action('Rerun and grade',safe(rerun,msg),'play',true),chip('Export draft',()=>download(m.id+'-draft.json',{id:m.id,answers:a}),'down'),upload('Import draft','.json',raw=>{const v=JSON.parse(raw);ok(v.id===m.id&&Array.isArray(v.answers?.aliases)&&v.answers.aliases.every(k=>m.choices.some(c=>c.alias===k))&&['code','notes','tests','csv'].every(k=>typeof v.answers[k]==='string'),'Choose a draft from this assignment.');s.a=v.answers;invalidate();draw()},msg,500000),next('Evidence',4,1))))
  }
  if(!s.grade)return stack(top,panel(head('Review your submission'),line12('Run all '+m.size+' cells to grade the current draft. Edits invalidate previous results.'),bar(next('Repair map',4,2),action('Rerun and grade',safe(rerun,msg),'play',true)),msg));
  const g=s.grade;
  function report(){
   const lines=[m.id+' · '+m.name,g.at,'Original failures  '+red.length,'Remaining failures  '+g.failed,'Score  '+g.score+' / 100',...titles.map((title,i)=>title+'  '+g.scores[i]+' / '+weights[i]),'Map',a.code,'Witnesses',a.tests,'Engineering report',a.notes,'Local evidence checks only. Prose quality and implementation need human review.'];
   downloadBlob(zipX({'review.txt':lines.join('\n\n'),'repair.map':a.code,'input.csv':B.benchCsv(rows),'rerun.csv':B.benchCsv(g.after),'changes.csv':a.csv,'draft.json':JSON.stringify({id:m.id,answers:a})}),m.id+'-review.zip')
  }
  return stack(top,stats([['Score',g.score+' / 100'],['Before',red.length],['After',g.failed],['Aliases tested',g.coverage+' / '+m.level]]),panel(head(g.clean?'Extraction verified':'Release on hold',status(g.score===100,g.score===100?'Complete':'Review')),
   table5(['Criterion','Points','Evidence required'],titles.map((v,i)=>[v,g.scores[i]+' / '+weights[i],g.scores[i]===weights[i]?'Verified':criteria[i]])),hint('This rubric checks observable outputs and required evidence terms. Script quality and technical reasoning still need human review.'),
   ...g.failed?[reveal('Remaining failures',...g.after.filter(x=>x.observed).slice(0,10).map(x=>line12(x.id+' · '+x.detail)))]:[],bar(action('Review ZIP',report,'down',true),next('Revise',4,2),chip('Release gate',()=>sendToGate(g.after),'shield'),chip('Next assignment',()=>chooseMission(m.n%50+1),'play'))))
 }
 $('opNav').onclick=()=>go();
 return {go,assignment(n){missionState.n=n;missionState.filter='Failing';missionState.focus=null;go(4,0)}};
})();

