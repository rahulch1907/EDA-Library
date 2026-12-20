'use strict';
// Flat training technology. All coordinates are integer nm.
function makeExtractor9(){
 const layers={1:'ACTIVE',2:'POLY',3:'NWELL',4:'NIMP',5:'PIMP',6:'CONT',10:'M1',11:'VIA1',12:'M2'};
 const must=(v,m)=>{if(!v)throw Error(m)};
 const point=(r,x,y)=>x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3];
 const covers=(a,b)=>point(a,b[0],b[1])&&point(a,b[2],b[3]);
 const gap=(a,b,i)=>Math.min(a[i+2],b[i+2])-Math.max(a[i],b[i]);
 const intersect=(a,b)=>gap(a,b,0)>0&&gap(a,b,1)>0;
 const meets=(a,b)=>{const x=gap(a,b,0),y=gap(a,b,1);return x>=0&&y>=0&&x+y>0};
 const goodName=n=>typeof n==='string'&&/^[A-Za-z][A-Za-z0-9_]{0,30}$/.test(n);
 const coords=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(x=>Number.isInteger(x)&&Math.abs(x)<=1000000);
 function validate(l){
  must(l&&goodName(l.name),'Use a cell name starting with a letter, up to 31 alphanumeric characters or underscores.');
  must(Array.isArray(l.shapes)&&l.shapes.length>=1&&l.shapes.length<=350,'Use 1–350 rectangular shapes.');
  must(Array.isArray(l.labels)&&l.labels.length>0&&l.labels.length<=32,'Supply 1–32 unique M2 pin labels.');
  const ids=new Set(),pins=new Set();
  for(const r of l.shapes){
   must(r&&goodName(r.id)&&!ids.has(r.id),'Give each shape a unique alphanumeric ID.');ids.add(r.id);
   must(Number.isInteger(r.layer)&&Object.hasOwn(layers,r.layer),'Unknown layer on '+r.id+'.');
   must(coords(r.box,4)&&r.box[0]<r.box[2]&&r.box[1]<r.box[3],'Invalid rectangle on '+r.id+'. Use increasing coordinates in integer nm.')
  }
  for(const p of l.labels){
   must(p&&goodName(p.name)&&!pins.has(p.name.toUpperCase())&&coords(p.at,2),'Use unique M2 labels and integer pin coordinates.');
   pins.add(p.name.toUpperCase())
  }
  return l
 }
 function edit(task,actions){
  const items=new Map(task.layout.shapes.map(r=>[r.id,r]));
  for(const id of actions){
   const opt=task.choices.find(x=>x.id===id);must(opt,'Unknown edit.');
   if(opt.shape)items.set(opt.target,opt.shape);else items.delete(opt.target)
  }
  return {...task.layout,shapes:[...items.values()]}
 }
 function extract(layout,reference=''){
  validate(layout);
  const by=k=>layout.shapes.filter(r=>r.layer===k);
  const nodes=[],devices=[],issues=[],cuts=[],wellNodes=new Map();
  const add=(type,shape,box=shape?.box)=>{
   const id=nodes.length;
   nodes.push({id,type,shape:shape?.id||null,box:box||null,neighbors:[],net:''});return id
  };
  const join=(i,j)=>{nodes[i].neighbors.push(j);nodes[j].neighbors.push(i)};
  const linkLayer=ids=>{
   for(const [j,x] of ids.entries())for(const y of ids.slice(0,j))if(meets(nodes[x].box,nodes[y].box))join(x,y)
  };
  const issue=(kind,message,ids=[])=>issues.push({kind,message,ids});
  const sub=add('SUB',null),wells=by(3),actives=by(1);
  for(const r of wells)wellNodes.set(r.id,add('NWELL',r));
  linkLayer([...wellNodes.values()]);
  const paths=k=>{const ids=by(k).map(r=>add(layers[k],r));linkLayer(ids);return ids};
  const poly=paths(2),m1=paths(10),m2=paths(12),diff=[];
  for(const [idx,a] of actives.entries()){
   const [x,y,u,v]=a.box;
   must(!actives.slice(0,idx).some(b=>meets(a.box,b.box)),'Use separate ACTIVE rectangles. Merge each continuous stripe first.');
   const inside=wells.filter(r=>intersect(a.box,r.box));
   must(!inside.length||inside.length===1&&covers(inside[0].box,a.box),'One well must fully contain the active stripe at '+a.id+'.');
   const nwell=inside.length===1,bulk=nwell?wellNodes.get(inside[0].id):sub;
   const implants=layout.shapes.filter(r=>[4,5].includes(r.layer)&&intersect(r.box,a.box));
   must(implants.length===1&&covers(implants[0].box,a.box),'Each ACTIVE needs one complete implant. Check '+a.id+'.');
   const ptype=implants[0].layer===5;
   const channels=poly.filter(i=>intersect(nodes[i].box,a.box)).sort((i,j)=>nodes[i].box[0]-nodes[j].box[0]);
   const tap=ptype!==nwell;
   must(!(tap&&channels.length),'This model excludes poly across a body tap at '+a.id+'.');
   const islands=[];let left=x;
   const island=right=>{const i=add(tap?'TAP':'DIFF',a,[left,y,right,v]);diff.push(i);islands.push(i);if(tap)join(i,bulk)};
   for(const i of channels){
    const [l,d,r,t]=nodes[i].box;
    must(l>left&&r<u&&d<=y&&t>=v,'Require distinct vertical gates across the full ACTIVE height at '+a.id+'.');
    island(l);left=r
   }
   island(u);
   for(const [j,i] of channels.entries()){
    const [l,,r]=nodes[i].box;
    devices.push({type:ptype?'PMOS':'NMOS',width:v-y,length:r-l,box:[l,y,r,v],pins:{D:islands[j+1],G:i,S:islands[j],B:bulk}})
   }
  }
  must(devices.length>0&&devices.length<=32,'Expected 1–32 vertical MOS gate intersections.');
  for(const k of [6,11])for(const cut of by(k)){
   const bottom=(k===6?diff.concat(poly):m1).filter(i=>intersect(nodes[i].box,cut.box));
   const top=(k===6?m1:m2).filter(i=>intersect(nodes[i].box,cut.box));
   const id=add(layers[k],cut);
   cuts.push({id,bottom,top});
   if(!bottom.length||!top.length)issue('Landing',layers[k]+' '+cut.id+' lacks a '+(!bottom.length?'lower':'top')+' landing.',[id]);
   else{
    if(k===6&&bottom.length>1)issue('Ambiguous contact','Contact '+cut.id+' overlaps multiple lower shapes.',[id,...bottom]);
    for(const other of [...bottom,...top])join(id,other)
   }
  }
  const comps=[],seen=new Set(),walk=[];
  for(const n of nodes)if(!seen.has(n.id)){
   const ids=[n.id];seen.add(n.id);
   for(const i of ids)for(const j of nodes[i].neighbors)if(!seen.has(j)){ids.push(j);seen.add(j)}
   comps.push({ids,pins:[],terms:[],name:''});
   for(const id of ids)walk[id]=comps.at(-1)
  }
  const labels=[];
  for(const p of layout.labels){
   const hits=m2.filter(i=>point(nodes[i].box,...p.at)),id=hits[0];
   if(id==null){issue('Pin',p.name+' has no M2 shape at its label.');continue}
   if(hits.some(i=>walk[i]!==walk[id]))issue('Pin',p.name+' lands on separate M2 components.',hits);
   labels.push({...p,id});walk[id].pins.push(p.name)
  }
  const taken=new Set(layout.labels.map(p=>p.name.toUpperCase()));let count=0;
  for(const c of comps){
   if(c.pins.length>1)issue('Short',c.pins.join(' and ')+' share one physical conductor.',c.ids);
   if(c.pins.length)c.name=c.pins[0];
   else{
    do{c.name='N_'+(++count)}while(taken.has(c.name));
    taken.add(c.name)
   }
   for(const i of c.ids)nodes[i].net=c.name
  }
  devices.sort((a,b)=>a.type===b.type?a.box[0]-b.box[0]||b.box[1]-a.box[1]:a.type==='PMOS'?-1:1);
  const serial={PMOS:0,NMOS:0};
  for(const d of devices){
   d.name='M'+d.type[0]+(++serial[d.type]);
   const p=d.pins,supply=d.type==='PMOS'?'VDD':'VSS';
   if(walk[p.D].pins.includes(supply)&&!walk[p.S].pins.includes(supply))[p.S,p.D]=[p.D,p.S];
   d.nets={};
   for(const [t,id] of Object.entries(p)){d.nets[t]=walk[id].name;walk[id].terms.push(d.name+'.'+t)}
   if(!walk[p.B].pins.length)issue('Bulk',d.name+'.B has no labelled body tie.',[p.B]);
   d.card=[d.name,d.nets.D,d.nets.G,d.nets.S,d.nets.B,d.type,'W='+d.width+'n','L='+d.length+'n'].join(' ')
  }
  const nets=comps.filter(c=>c.terms.length||c.pins.length);
  for(const c of nets){
   if(c.terms.length===1&&!c.pins.length&&!c.terms[0].endsWith('.B'))issue('Open',c.terms[0]+' is isolated on '+c.name+'.',c.ids);
   else if(!c.pins.length&&c.terms.length&&c.terms.every(t=>t.endsWith('.G')))issue('Open',c.terms.join(' and ')+' have no input path.',c.ids);
   else if(c.pins.length&&!c.terms.length)issue('Pin',c.name+' reaches no MOS terminal.',c.ids)
  }
  const spice=['.SUBCKT '+layout.name+' '+layout.labels.map(p=>p.name).join(' '),...devices.map(d=>d.card),'.ENDS '+layout.name,''].join('\n');
  let comparison=null;
  if(reference.trim()){
   const v=PV7.compare(reference,spice,{swap:true});
   comparison={state:v.state,findings:v.findings,match:v.match};
   for(const f of v.findings){
    if(!['Model','Property','Ports','Anchors','Inconclusive'].includes(f.type))continue;
    const part=devices.find(d=>d.name===f.right[0]?.name);
    issue(f.type,f.detail,part?[part.pins.G]:[])
   }
   if(v.state!=='Match'&&!issues.length){
    for(const f of v.findings.slice(0,6)){
     const part=devices.find(d=>d.name===f.right[0]?.name);
     issue(f.type,f.detail,part?Object.values(part.pins):[])
    }
   }
  }
  const status=issues.length||comparison?.state==='Mismatch'?'Review':comparison?.state||'Extracted';
  return {name:layout.name,status,spice,comparison,labels,nodes,nets,devices,cuts,issues}
 }
 function trace(result,start,goal){
  must(result.nodes[start],'Missing starting terminal.');
  const net=result.nets.find(n=>n.ids.includes(start));
  const ports=result.labels.filter(p=>p.id!==undefined&&(!goal||p.name===goal));
  const targets=Number.isInteger(goal)?[goal]:ports.map(x=>x.id);
  const queue=[start],via=new Map([[start,null]]);
  for(const i of queue){
   if(targets.includes(i)){
    const path=[];for(let k=i;k!==null;k=via.get(k))path.push(k);
    return {ok:true,path:path.reverse(),label:ports.find(p=>p.id===i)?.name||null}
   }
   for(const j of result.nodes[i].neighbors)if(!via.has(j)){via.set(j,i);queue.push(j)}
  }
  return {ok:false,path:net?.ids||[start],label:null}
 }
 const signature=[62,65,137,55,75,198,167,240,57,68,184,47,160,155,90,84];
 function gds(layout,streamLayers={}){
  validate(layout);
  const raw=[],int=n=>[n>>>8&255,n&255],rec=(k,t,a=[])=>{
   const len=4+a.length+a.length%2;raw.push(...int(len),k,t,...a);if(a.length%2)raw.push(0)
  };
  const num=(k,...a)=>rec(k,2,a.flatMap(int)),text=(k,s)=>rec(k,6,Array.from(s,c=>c.charCodeAt(0)));
  const xy=p=>rec(16,3,p.flatMap(n=>[n>>>24,n>>>16&255,n>>>8&255,n&255]));
  const dates=[2026,12,17,0,0,0,2026,12,17,0,0,0];
  num(0,600);num(1,...dates);text(2,'LVS_LAB');rec(3,5,signature);num(5,...dates);text(6,layout.name);
  for(const r of layout.shapes){
   const [x,y,u,v]=r.box;
   rec(8,0);num(13,streamLayers[r.id]??r.layer);num(14,0);xy([x,y,u,y,u,v,x,v,x,y]);rec(17,0)
  }
  for(const p of layout.labels){
   rec(12,0);num(13,12);num(22,1);xy(p.at);text(25,p.name);rec(17,0)
  }
  rec(7,0);rec(4,0);return new Uint8Array(raw)
 }
 function readGDS(bytes){
  must(bytes.byteLength<=1000000,'Choose a GDS file up to 1 MB.');
  const b=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),decoder=new TextDecoder('utf-8',{fatal:true});
  let pos=0;
  function read(kind,type,size){
   must(pos+4<=b.byteLength,'Truncated GDS stream.');
   const n=b.getUint16(pos);
   must(n>=4&&n%2===0&&pos+n<=b.byteLength&&b.getUint8(pos+2)===kind&&b.getUint8(pos+3)===type&&(size===undefined||n===size+4),'Unsupported record at byte '+pos+'. Use the single-cell 1 nm training format.');
   const at=pos+4;pos+=n;return at
  }
  function name(kind){const at=read(kind,6);return decoder.decode(bytes.subarray(at,pos)).replace(/\0$/,'')}
  const val=kind=>b.getUint16(read(kind,2,2));
  const pts=n=>{const at=read(16,3,n*4);return Array.from({length:n},(_,i)=>b.getInt32(at+4*i))};
  read(0,2,2);read(1,2,24);name(2);
  const units=read(3,5,16);
  must(signature.slice(8).every((n,i)=>Math.abs(b.getUint8(units+8+i)-n)<=(i===7?1:0)),'Expected 1 nm database units.');
  read(5,2,24);
  const cell={name:name(6),shapes:[],labels:[]};
  while(pos+4<=b.byteLength&&b.getUint8(pos+2)!==7){
   if(b.getUint8(pos+2)===8){
    read(8,0,0);const layer=val(13);
    must(val(14)===0,'Use drawing datatype 0.');
    const q=pts(10),xs=new Set(),ys=new Set(),corners=new Set();
    for(let i=0;i<8;i+=2){
     xs.add(q[i]);ys.add(q[i+1]);corners.add(q[i]+','+q[i+1]);
     must(q[i]===q[i+2]||q[i+1]===q[i+3],'Only axis-aligned rectangles are supported.')
    }
    must(q[0]===q[8]&&q[1]===q[9]&&xs.size===2&&ys.size===2&&corners.size===4,'Use closed rectangle boundaries.');
    cell.shapes.push({id:'R'+(cell.shapes.length+1),layer,box:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]})
   }else{
    read(12,0,0);must(val(13)===12&&val(22)===1,'Use M2 text on 12/1.');
    cell.labels.push({at:pts(2),name:name(25)})
   }
   read(17,0,0);must(cell.shapes.length<=350&&cell.labels.length<=32,'Layout exceeds the training limits.')
  }
  read(7,0,0);read(4,0,0);must(pos===b.byteLength,'Remove trailing records.');
  return validate(cell)
 }
 return {layers,extract,edit,trace,gds,readGDS,validate}
}
const Extract9=makeExtractor9();
