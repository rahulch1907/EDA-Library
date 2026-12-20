'use strict';
/* Deterministic teaching models shared by the browser and optional CLI. */
const AdvancedPV=(()=>{
 const requirePV=(p,s)=>{if(!p)throw Error(s)},round=(x,n=4)=>+x.toFixed(n),seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)),unique=a=>[...new Set(a)];
 const limit=(x,lo,hi,k)=>{requirePV(typeof x==='number'&&Number.isFinite(x)&&x>=lo&&x<=hi,k+' must be between '+lo+' and '+hi+'.');return x};
 function rows(s,cols,min=1,max=64){
  requirePV(typeof s==='string'&&s.length<64000,'Use a small plain-text input.');
  const a=s.split(/\r?\n/).map(t=>t.replace(/#.*/,'').trim()).filter(Boolean).map((t,i)=>{
   const cells=t.split(/[\s,]+/);requirePV(cells.length===cols,'Row '+(i+1)+' needs '+cols+' fields.');return cells});
  requirePV(a.length>=min&&a.length<=max,'Use '+min+' to '+max+' data rows.');return a
 }
 const word=s=>typeof s==='string'&&/^[A-Za-z0-9_$][\w.$!\[\]-]{0,63}$/.test(s);
 function parseMOS(raw){
  requirePV(typeof raw==='string'&&raw.length<=16000,'Enter up to 16 kB of flat SPICE.');
  const lines=raw.toUpperCase().split(/\r?\n/).map(s=>s.trim()).filter(s=>s&&!s.startsWith('*'));
  const header=(lines.shift()||'').split(/\s+/),tail=(lines.pop()||'').split(/\s+/);
  requirePV(header[0]==='.SUBCKT'&&word(header[1])&&tail[0]==='.ENDS'&&tail.length<=2&&(!tail[1]||tail[1]===header[1]),'Start with .SUBCKT NAME pins and finish with .ENDS.');
  const ports=header.slice(2),ids=new Set();
  requirePV(ports.length>0&&ports.length<=32&&ports.every(word)&&unique(ports).length===ports.length,'Use distinct named ports.');
  requirePV(lines.length>0&&lines.length<=24,'Use 1–24 MOS devices.');
  const devices=lines.map((line,i)=>{
   const [id,d,g,s,b,model,...props]=line.split(/\s+/);
   requirePV(/^M[A-Z0-9_]+$/.test(id)&&!ids.has(id)&&[d,g,s,b,model].every(word),'Check four-terminal MOS row '+(i+1)+'.');ids.add(id);
   const sizes={};
   for(const p of props){
    const m=/^([WL])=((?:\d+\.?\d*|\.\d+))([NU])$/.exec(p);
    requirePV(m&&!sizes[m[1]]&&Number(m[2])>0&&Number(m[2])<=1e8,'Use positive W and L with n or u units. Expand M and NF into separate fingers first.');
    sizes[m[1]]=round(+m[2]*(m[3]==='U'?1000:1),8)
   }
   requirePV(sizes.W&&sizes.L,'Include W and L for '+id+'.');
   return {id,t:[d,g,s,b],model,...sizes}
  });
  const names=unique([...ports,...devices.flatMap(m=>m.t)]);
  return {ports,devices,names}
 }
 // Exact injective terminal and device assignments for small flat subcircuits.
 function compare(a,b,options={}){
  const max=options.max||48,cap=options.cap||60000,tol=limit(options.tol??0,0,30,'Width tolerance');
  const symmetric=m=>options.swap!==false&&['NMOS','PMOS','NSYM','PSYM'].includes(m.model);
  const maps=[],fixed=new Map(),inverse=new Map(),issues=[],ambiguous=new Set();
  function bind(m,n,f,r){if(f.has(m))return f.get(m)===n;if(r.has(n))return false;f.set(m,n);r.set(n,m);return true}
  for(const name of a.ports)if(!b.ports.includes(name))issues.push('Port '+name+' is missing from the layout.');
  for(const name of b.ports)if(!a.ports.includes(name))issues.push('Unexpected layout port '+name+'.');
  for(const name of a.ports)bind(name,name,fixed,inverse);
  if(a.names.includes('0')||b.names.includes('0')){if(!a.names.includes('0')||!b.names.includes('0'))issues.push('Ground 0 appears on only one side.');bind('0','0',fixed,inverse)}
  if(a.devices.length!==b.devices.length)issues.push('Device counts differ.');
  if(a.names.length!==b.names.length)issues.push('Net counts differ. Check for splits and merges.');
  const signatures=x=>{
   const sig=new Map(x.names.map(n=>[n,[]]));
   for(const m of x.devices)m.t.forEach((n,j)=>sig.get(n).push(m.model+'.'+(symmetric(m)&&[0,2].includes(j)?'SD':'DGSB'[j])));
   return new Map([...sig].map(([n,v])=>[n,v.sort().join(' ')]))
  };
  const A=signatures(a),B=signatures(b);
  for(const [src,dst] of fixed)if(A.get(src)!==B.get(dst))issues.push('Terminal roles disagree at '+src+'.');
  if(options.anchors?.trim())for(let [x,y] of rows(options.anchors.toUpperCase(),2)){
   requirePV(A.has(x)&&B.has(y),'Anchor names must occur in their respective netlists.');
   requirePV(bind(x,y,fixed,inverse),'Contradictory net anchors.');if(A.get(x)!==B.get(y))issues.push('Anchor roles disagree at '+x+'.')
  }
  const candidates=a.devices.map(m=>b.devices.flatMap((v,j)=>{
   if(m.model!==v.model||m.L!==v.L||Math.abs(m.W-v.W)>tol*m.W/100+1e-8)return [];
   const ts=[v.t];if(symmetric(m)&&v.t[0]!==v.t[2])ts.push([v.t[2],v.t[1],v.t[0],v.t[3]]);
   return ts.map((t,x)=>({j,t,swap:!!x})).filter(o=>m.t.every((n,i)=>A.get(n)===B.get(o.t[i])))
  }));
  if(!issues.length)for(const [i,list] of candidates.entries())if(!list.length)issues.push('No candidate has the model, dimensions and terminal roles of '+a.devices[i].id+'.');
  const order=seq(a.devices.length,i=>i).sort((i,j)=>candidates[i].length-candidates[j].length);
  let visits=0,cut=false;
  function search(index,f,r,used,assign){
   if(++visits>cap||maps.length>=max){cut=true;return}
   if(index===order.length){maps.push({nets:[...f.entries()],devices:assign});return}
   const i=order[index],m=a.devices[i];
   for(const {j,t,swap} of candidates[i]){
    if(cut)break;if(used.has(j))continue;
    const nf=new Map(f),nr=new Map(r);
    if(!m.t.every((n,l)=>bind(n,t[l],nf,nr)))continue;
    used.add(j);search(index+1,nf,nr,used,assign.concat([[m.id,b.devices[j].id,swap?'D/S swapped':'Direct']]));used.delete(j)
   }
  }
  if(!issues.length)search(0,fixed,inverse,new Set(),[]);
  if(!maps.length&&!issues.length)issues.push(cut?'Search budget reached. Add an anchor.':'No single bijection satisfies all terminals. Check cross-connections.');
  if(maps.length>1)for(const [n] of maps[0].nets)if(unique(maps.map(m=>new Map(m.nets).get(n))).length>1)ambiguous.add(n);
  return {verdict:maps.length>1?'Ambiguous':maps.length?'Equivalent':cut?'Inconclusive':'Mismatch',cut,maps,ambiguity:[...ambiguous],issues,visits,sourceNets:a.names.length,candidateNets:b.names.length,sourceDevices:a.devices.length,layoutDevices:b.devices.length}
 }
 function lvs(c){return compare(parseMOS(c.source),parseMOS(c.layout),c)}
 function repair(c){
  const a=parseMOS(c.source),b=parseMOS(c.layout),result=[];
  requirePV(b.devices.length<=9&&b.names.length<=16,'Use a smaller failing cone for one-pin repair search.');
  requirePV(!c.anchors?.trim(),'Clear placement anchors before searching for a one-pin edit.');
  if(compare(a,b,c).maps.length)return result;
  let count=0;
  for(const m of b.devices)for(let i=0;i<4;i++){
   const old=m.t[i];
   for(const n of unique([...b.names,...a.ports])){
    if(n===old)continue;
    m.t[i]=n;const names=unique([...b.ports,...b.devices.flatMap(q=>q.t)]);
    const r=compare(a,{...b,names},{...c,max:1,cap:1500,anchors:''});
    if(r.maps.length)result.push({id:m.id,terminal:'DGSB'[i],old,replacement:n});
    m.t[i]=old;if(++count>600||result.length>=8)return result
   }
  }
  return result
 }
 function pattern(c){
  const {base,high,voltage,mask}=c;
  requirePV(['Radial','Projection'].includes(c.metric),'Choose Radial or Projection.');
  for(const [k,x] of Object.entries({base,high,mask,voltage}))limit(x,0,100000,k);
  requirePV(high>=base&&base>0&&mask>0,'Use a positive spacing and a high-voltage gap at least as large.');
  const shapes=rows(c.shapes,8,2,80).map(([id,net,...values])=>{
   requirePV(word(id)&&word(net),'Use short valid shape and net names.');
   const [x,y,w,h,lo,hi]=values.map(Number);for(const n of [x,y])limit(n,-1e6,1e6,'Origin');for(const n of [w,h])limit(n,1,1e6,'Size');
   limit(lo,-100,100,'Voltage');limit(hi,lo,100,'Maximum voltage');requirePV([x,y,w,h].every(Number.isInteger),'Enter integer nm.');
   return {id,net,x,y,w,h,lo,hi}
  });
  requirePV(unique(shapes.map(o=>o.id)).length===shapes.length,'Use unique shape IDs.');
  const pairs=[],edges=shapes.map(()=>[]),colors=shapes.map(()=>-1),parent=shapes.map(()=>-1);let cycle=[];
  shapes.forEach((a,i)=>shapes.slice(0,i).forEach((b,j)=>{
   const dx=Math.max(b.x-a.x-a.w,a.x-b.x-b.w),dy=Math.max(b.y-a.y-a.h,a.y-b.y-b.h);
   const distance=Math.hypot(Math.max(0,dx),Math.max(0,dy)),facing=dx<0||dy<0;
   const dv=Math.max(Math.abs(a.hi-b.lo),Math.abs(a.lo-b.hi)),different=a.net!==b.net;
   const required=dv>voltage+1e-9?high:base;
   const short=distance===0&&different,violation=short||different&&(c.metric!=='Projection'||facing)&&distance<required;
   const conflict=distance<mask;
   requirePV(distance||different,'Merge touching same-net shapes before mask decomposition.');
   if(conflict){edges[i].push(j);edges[j].push(i)}
   pairs.push({i,j,id:a.id+' · '+b.id,distance:round(distance),facing,dv:different?round(dv):0,required:different?required:0,short,violation,conflict})
  }));
  for(let start=0;start<shapes.length;start++){
   if(colors[start]>=0)continue;
   const queue=[start];colors[start]=0;
   for(const i of queue)for(const j of edges[i]){
    if(colors[j]===-1){parent[j]=i;colors[j]=1-colors[i];queue.push(j)}
    else if(colors[j]===colors[i]&&!cycle.length){
     const path=k=>{let p=[];while(k!==-1){p.push(k);k=parent[k]}return p};
     const a=path(i),b=path(j),common=a.find(t=>b.includes(t));
     cycle=a.slice(0,a.indexOf(common)+1).concat(b.slice(0,b.indexOf(common)).reverse(),i)
    }
   }
  }
  return {shapes,pairs,colors,cycle,violations:pairs.filter(t=>t.violation),conflicts:pairs.filter(t=>t.conflict),feasible:!cycle.length}
 }
 function antenna(c){
  const gate=limit(c.gate,.000001,1e5,'Gate area');
  let total=0;
  return rows(c.steps,4,1,20).map(([name,area,pmax,cmax])=>{
   const par=limit(+area,0,1e7,'Area')/gate;
   total+=par;
   return {name,par:round(par),car:round(total),pmax:limit(+pmax,0,1e10,'PAR limit'),cmax:limit(+cmax,0,1e10,'CAR limit'),fail:par>+pmax+1e-8||total>+cmax+1e-8}
  })
 }
 function analog(c){
  const grid=c.grid.trim().toUpperCase().split(/\r?\n/).map(s=>s.replace(/\s+/g,'').split(''));
  const w=grid[0].length,h=grid.length;requirePV(w>=2&&w<=16&&h<=12&&grid.every(r=>r.length===w&&r.every(x=>'ABX.'.includes(x))),'Use equal rows of A, B, X or dot, up to 16 columns × 12 rows.');
  for(const k of ['gx','gy','well','stress'])limit(c[k],-2000,2000,k);
  for(const k of ['thick','width','height'])limit(c[k],1,200,k);
  requirePV(Number.isInteger(c.count)&&c.count>=1&&c.count<=32,'Use a whole number of fins or sheets, 1–32.');
  const vals=[];
  grid.forEach((r,j)=>r.forEach((letter,i)=>{
   if(!'AB'.includes(letter))return;
   const x=i-(w-1)/2,y=(h-1)/2-j;
   const edges=[i-1,i+1].filter(k=>!r[k]||r[k]==='.').length;
   const gradient=c.gx*x+c.gy*y,well=c.well/(1+i)**2,stress=edges*c.stress;
   vals.push({letter,i,j,x,y,edges,gradient,well,stress,ppm:gradient+well+stress})
  }));
  const branches=['A','B'].map(letter=>{
   const v=vals.filter(t=>t.letter===letter),n=v.length;requirePV(n,'Place at least one A and B.');
   const mean=key=>v.reduce((s,x)=>s+x[key],0)/n;
   return {letter,n,x:mean('x'),y:mean('y'),gradient:mean('gradient'),well:mean('well'),stress:mean('stress'),ppm:mean('ppm'),edges:v.reduce((s,t)=>s+t.edges,0)}
  });
  const [a,b]=branches;
  return {grid,vals,branches,gap:round(Math.hypot(a.x-b.x,a.y-b.y)),delta:round(a.ppm-b.ppm),fin:c.count*(2*c.height+c.width),sheet:2*c.count*(c.width+c.thick),rotation:grid.every((r,j)=>r.every((d,i)=>d===grid[h-1-j][w-1-i]))}
 }

 function rc(c){
  const factor=limit(c.factor,0,2,'Coupling factor'),rScale=limit(c.rScale,.1,10,'R multiplier'),cScale=limit(c.cScale,.1,10,'C multiplier');
  const tree=new Map([['IN',{name:'IN',children:[],r:0,cap:0}]]);
  for(const [parent,name,r,cg,cc] of rows(c.tree,5,1,80)){
   requirePV(!tree.has(name)&&name!=='0'&&word(name)&&word(parent),'Use distinct node names. The ideal root is IN.');
   const ground=limit(+cg,0,1e6,'Ground capacitance'),coupling=limit(+cc,0,1e6,'Coupling');
   tree.set(name,{name,parent,children:[],r:rScale*limit(+r,.0001,1e7,'Resistance'),cap:(ground+factor*coupling)*cScale,ground,coupling})
  }
  for(const node of tree.values())if(node.parent){requirePV(tree.has(node.parent),'Unknown parent '+node.parent);tree.get(node.parent).children.push(node.name)}
  let visited=0;
  function total(n){visited++;const t=tree.get(n);return t.total=t.cap+t.children.reduce((k,a)=>k+total(a),0)}
  const load=total('IN');requirePV(visited===tree.size,'A disconnected cycle cannot be timed as an RC tree.');
  const nodes=[];
  function walk(n,delay,path){
   const t=tree.get(n);t.ps=t.r*t.total*.001;t.delay=delay+t.ps;t.path=path.concat(n);
   nodes.push(t);t.children.forEach(x=>walk(x,t.delay,t.path))
  }
  walk('IN',0,[]);
  const worst=nodes.filter(n=>!n.children.length).sort((a,b)=>b.delay-a.delay)[0];
  return {load,nodes,worst}
 }
 function spice(c){
  const r=rc(c);
  requirePV(new Set(r.nodes.map(n=>n.name.toUpperCase())).size===r.nodes.length&&r.nodes.every(n=>/^[a-z0-9_]+$/i.test(n.name)),'Use simple alphanumeric or underscore node names, distinct ignoring case, for SPICE export.');
  const net=['* Reduced RC tree, coupling folded into ground capacitance','VDRV IN 0 PULSE(0 1 50p 2p 2p 1n 2n)'];
  for(const [i,t] of r.nodes.entries())if(i){
   net.push('R'+i+' '+t.parent+' '+t.name+' '+t.r);
   if(t.cap>0)net.push('C'+i+' '+t.name+' 0 '+t.cap+'f')
  }
  return net.concat('.tran 0.2p 2n','.print tran v(IN) v('+r.worst.name+')','.end','').join('\n')
 }
 function discharge(c){
  requirePV(word(c.pad)&&word(c.returnNet)&&c.pad!==c.returnNet,'Set distinct launch and return nets.');
  limit(c.budget,.001,1000,'Path budget');
  const links=rows(c.links,5,1,80).map(([a,b,type,r,state],i)=>{
   requirePV(word(a)&&word(b)&&a!==b&&['wire','diode','clamp'].includes(type)&&['on','off'].includes(state),'Check edge '+(i+1)+' type, endpoints and state.');
   return {a,b,type,r:limit(+r,0,1e6,'Edge resistance'),state,i}
  });
  const init={name:c.pad,seen:false,r:0,path:[],nodes:[c.pad]},pending=[init];let budget=12000;
  let path=null;
  while(pending.length){
   pending.sort((a,b)=>a.r-b.r);
   requirePV(--budget>0&&pending.length<3000,'Reduce this discharge graph before enumerating paths.');
   const next=pending.shift();
   if(next.name===c.returnNet){if(next.seen){path=next;break}continue}
   for(const t of links){
    if(t.state!=='on')continue;
    const dst=t.a===next.name?t.b:t.type==='wire'&&t.b===next.name?t.a:null;
    if(!dst||next.nodes.includes(dst))continue;
    pending.push({name:dst,seen:next.seen||t.type==='clamp',r:next.r+t.r,path:next.path.concat(t.i),nodes:next.nodes.concat(dst)})
   }
  }
  return {path,links,pass:!!path&&path.r<=c.budget+1e-10}
 }
 function grid(c){
  const {r,cap,vdd,area,crowd,em,maxDrop}=c;
  for(const k of ['r','cap','vdd','area','crowd','em','maxDrop'])limit(c[k],k==='crowd'?1:1e-6,1e6,k);
  const wave=rows(c.wave,2,1,80),tau=r*cap*.001,states=[{t:0,drop:0,current:0,load:0}];
  let drop=0,time=0,square=0,charge=0,peakCurrent=0;
  for(const [dt,val] of wave){
   const duration=limit(+dt,.0001,1e7,'Segment length'),load=limit(+val,0,1e6,'Load'),start=drop,dc=load*r;
   charge+=duration*load;const diff=start/r-load,decay=-Math.expm1(-duration/tau);
   square+=load*load*duration+2*load*diff*tau*decay+diff*diff*tau*(-Math.expm1(-2*duration/tau))/2;
   for(let k=0;k<=24;k++){
    const t=duration*k/24;drop=dc+(start-dc)*Math.exp(-t/tau);peakCurrent=Math.max(peakCurrent,drop/r);
    states.push({t:time+t,drop,current:drop/r,load})
   }
   time+=duration
  }
  const rms=Math.sqrt(Math.max(0,square/time)),density=crowd*rms*.1/area,peak=Math.max(...states.map(x=>x.drop));
  requirePV(peak<1000*vdd,'The load collapses the rail. Use a smaller current or resistance for this linear model.');
  return {tau,states,peak,rms,density,avgLoad:charge/time,steady:charge*r/time,peakCurrent,minV:vdd-peak/1000,emPass:density<=em,irPass:peak<=maxDrop}
 }
 const tools=['Calibre','Pegasus','ICV'];
 function release(c){
  const spec=typeof c.spec==='string'?JSON.parse(c.spec):c.spec;
  requirePV(spec&&word(spec.release)&&Array.isArray(spec.layers)&&Array.isArray(spec.rules)&&spec.layers.length&&spec.rules.length&&spec.layers.length<=300&&spec.rules.length<=300,'Use a named release with 1–300 layers and rules.');
  const defects=[],map=new Map(),names=new Set(),previous=new Set(),rules=new Set(),known=new Map(),expected=new Map(),ledger=[];
  function fail(stage,key,reason){defects.push({stage,key,reason})}
  for(const l of spec.layers){
   requirePV(word(l.name)&&[l.old,l.next].every(s=>typeof s==='string'&&/^\d{1,5}\/\d{1,5}$/.test(s)&&s.split('/').every(v=>+v<=65535)),'Use a logical name and layer/datatype pairs in old and next.');
   const canon=p=>p.split('/').map(Number).join('/');
   requirePV(canon(l.old)===l.old&&canon(l.next)===l.next,'Remove leading zeroes in layer and datatype numbers.');
   if(previous.has(l.old))fail('Map',l.name,'Duplicate source stream '+l.old+'.');previous.add(l.old);
   if(names.has(l.name))fail('Map',l.name,'Duplicate logical name.');names.add(l.name);
   if(map.has(l.next))fail('Map',l.name,'Stream '+l.next+' is also assigned to '+map.get(l.next)+'.');map.set(l.next,l.name);
   if(l.old!==l.next&&(!word(l.approval)||l.approval==='PENDING'))fail('Map',l.name,'Missing migration approval for '+l.old+' to '+l.next+'.')
  }
  for(const r of spec.rules){
   requirePV(word(r.id)&&['min','max'].includes(r.kind)&&Array.isArray(r.layers)&&r.layers.length&&r.layers.every(word),'Use a rule ID, min or max and at least one layer.');
   if(rules.has(r.id))fail('Deck',r.id,'Duplicate rule ID.');rules.add(r.id);
   for(const n of r.layers)if(!names.has(n))fail('Deck',r.id,'Unresolved layer '+n+'.');
   limit(r.oldNm,1,1e6,'Previous threshold');limit(r.newNm,1,1e6,'New threshold');
   requirePV([r.oldNm,r.newNm].every(Number.isInteger),'Use integer thresholds on the 1 nm grid.');
   if(r.oldNm!==r.newNm&&(!word(r.approval)||r.approval==='PENDING'))fail('Deck',r.id,'No change approval for '+r.oldNm+' to '+r.newNm+' nm.');
   for(const tool of tools)for(const d of [-1,0,1]){
    const value=r.newNm+d,k=[tool,r.id,value].join('/');
    expected.set(k,{tool,rule:r.id,value,expected:(r.kind==='min'?d<0:d>0)?'DIRTY':'CLEAN'})
   }
  }
  for(const [revision,tool,id,value,actual] of rows(c.ledger,5,1,6000)){
   const key=[tool,id,value].join('/');
   if(revision!==spec.release){fail('Evidence',key,'Stale revision '+revision+'.');continue}
   if(!expected.has(key)){fail('Evidence',key,'Unplanned tool, rule or probe.');continue}
   if(known.has(key))fail('Evidence',key,'Duplicate evidence.');else known.set(key,actual)
  }
  for(const [key,t] of expected){
   const actual=known.get(key)||'MISSING';ledger.push({...t,actual});
   if(actual!==t.expected)fail('Evidence',key,'Expected '+t.expected+', observed '+actual+'.')
  }
  return {revision:spec.release,coverage:known.size,total:expected.size,ledger,defects,pass:!defects.length}
 }
 const header=(line,devices)=>'.SUBCKT '+line+'\n'+devices.split('\n').map(t=>t+' W=1u L=180n').join('\n')+'\n.ENDS';
 const cases=[
  ['Matched branches',header('PAIR A B Y Z VSS','M1 Y A INT VSS NMOS\nM2 Z B INT VSS NMOS\nM3 INT A VSS VSS NMOS'),header('PAIR A B Y Z VSS','M7 T1 B Z VSS NMOS\nM8 T1 A VSS VSS NMOS\nM9 Y A T1 VSS NMOS')],
  ['Symmetric switch tree',header('SW G Y VSS','M1 Y G X VSS NMOS\nM2 X G VSS VSS NMOS\nM3 Y G Z VSS NMOS\nM4 Z G VSS VSS NMOS'),header('SW G Y VSS','M8 P G VSS VSS NMOS\nM5 Y G Q VSS NMOS\nM6 Q G VSS VSS NMOS\nM7 Y G P VSS NMOS')],
  ['Crossed gate',header('GAIN A B OUT VSS','M1 OUT A X VSS NMOS\nM2 X B VSS VSS NMOS'),header('GAIN A B OUT VSS','M4 OUT B P VSS NMOS\nM7 P B VSS VSS NMOS')],
  ['Directional device',header('PAD IO EN VSS','M1 IO EN VSS VSS HVN'),header('PAD IO EN VSS','M5 VSS EN IO VSS HVN')],
  ['Width drift',header('INV A Y VSS VDD','M1 Y A VSS VSS NMOS\nM2 Y A VDD VDD PMOS'),header('INV A Y VSS VDD','M1 Y A VSS VSS NMOS\nM2 Y A VDD VDD PMOS').replace('PMOS W=1u','PMOS W=1010n')]
 ];
 function fixture(i){const [,source,layout]=cases[i];return {source,layout,anchors:'',swap:true,tol:0}}
 function demoRelease(){
  const spec={release:'A17',layers:[{name:'M1',old:'10/0',next:'20/0',approval:'ECO17'},{name:'V1',old:'11/0',next:'20/0'},{name:'M2',old:'12/0',next:'12/0'}],
   rules:[{id:'MET_W',layers:['M1'],kind:'min',oldNm:80,newNm:90,approval:'ECO17'},{id:'VIA_ENC',layers:['M1','V1'],kind:'min',oldNm:40,newNm:40},{id:'SLOT_MAX',layers:['M2'],kind:'max',oldNm:500,newNm:500}]};
  const lines=[];
  for(const t of tools)for(const r of spec.rules)for(const d of [-1,0,1]){
   const wrong=t==='Pegasus'&&r.id==='MET_W'&&d===0,missing=t==='ICV'&&r.id==='VIA_ENC'&&d===1;
   if(!missing)lines.push(['A17',t,r.id,r.newNm+d,wrong||(r.kind==='min'?d<0:d>0)?'DIRTY':'CLEAN'].join(' '))
  }
  return {spec:JSON.stringify(spec,null,2),ledger:lines.join('\n')}
 }
 const defaults=()=>({
  lvs:fixture(1),
  pattern:{shapes:'A OUT 0 0 120 90 0 0.8\nB IN 205 0 120 90 0 1.8\nC BIAS 105 165 120 90 0.4 0.8\nD VSS 390 165 100 90 0 0',base:70,high:105,voltage:1,mask:115,metric:'Radial'},
  antenna:{gate:.05,steps:'M1 3.5 100 100\nM2 4.0 95 140\nM3 1.5 80 210'},
  analog:{grid:'XABBAX\nXBAABX',gx:90,gy:30,well:600,stress:180,width:12,height:40,thick:6,count:3},
  rc:{tree:'IN N1 120 8 4\nN1 OUT1 260 14 6\nN1 N2 95 6 1\nN2 OUT2 320 10 8',factor:1,rScale:1,cScale:1},
  discharge:{pad:'PAD',returnNet:'VSS',budget:1.2,links:'PAD CL_IN wire 0.4 on\nCL_IN VDD diode 0.15 on\nVDD VSS clamp 0.9 on\nPAD NEAR wire 0.12 on\nNEAR VSS clamp 0.6 off'},
  grid:{wave:'100 6\n60 60\n180 9\n120 40\n140 6',vdd:.8,r:1.4,cap:75000,area:.008,crowd:1.4,em:350,maxDrop:40},
  release:demoRelease()
 });
 const engines={lvs,pattern,antenna,analog,rc,discharge,grid,release};
 return {engines,defaults,cases,fixture,repair,spice,rows,parseMOS,compare}
})();

'use strict';
const AdvancedProjects=(()=>{
 const E=AdvancedPV,engines=E.engines;
 const titles=['Identify real LVS escapes','Qualify a two-mask route','Audit precision arrays','Review an extracted signal and its supply','Approve or hold a PDK migration'];
 const tasks=[
  'Compare the source and extracted MOS networks. Report the number of legal device and net bijections. Pin names are fixed. NMOS and PMOS allow source and drain exchange only when swap is true. Use the given per-device W tolerance in percent, compare L exactly, and treat every anchor as a forced internal-net correspondence. Different transistor pairings count separately. Use 0 when no assignment exists.',
  'Read rectangular conductors as ID, net, x, y, width, height, low voltage and high voltage. Compute the largest possible absolute voltage difference between each pair of distinct nets. Use high instead of base when that difference exceeds voltage. Distances are Euclidean in nm. Count distinct pairs strictly below the applicable gap. Separately connect every pair closer than mask and test whether that graph is bipartite. Return the violation count and YES or NO for two-mask feasibility.',
  'Each letter A or B is one active finger. X is a dummy and a dot is empty. Pitch is one. x increases to the right, y upward. Each finger sees gx·x + gy·y + well/(column+1)² + stress·exposedSides ppm. Column numbers start at zero. Count the left and right edges adjacent to a dot or outside the row. Average separately within A and B. Return signed A minus B offset and centroid distance. Report four decimal places.',
  'For the signal tree, fold coupling into ground using the specified factor, then apply the corner multipliers. Calculate the largest leaf Elmore first moment in ps. The supply starts fully charged. For each constant-current interval, evolve drop toward I·R with time constant R·C. Report the largest drop in mV. For the protection network, wires are bidirectional and other edges conduct forward only when on. Find a simple path from pad to return through at least one clamp, within the resistance budget. Return YES or NO.',
  'Check the release map for stream collisions and unapproved remaps. An approval must be a nonempty change ID other than PENDING. Apply the same policy to changed rule thresholds and require that every layer resolves. For each rule, require one result per tool (Calibre, Pegasus, ICV) at newNm minus 1, newNm and newNm plus 1, on the specified revision only. Minimum rules flag values below the threshold, maximum rules flag values above. Classify map, deck and evidence independently as PASS or HOLD. Reject duplicates, missing entries, unexpected probes, stale reports and wrong verdicts.'
 ];
 const deliver=[
  'Include one correspondence table and a counterexample showing how a permissive pin swap hides a defect.',
  'Supply an odd cycle as evidence and a revised placement that clears both checks.',
  'Submit one layout that cancels a linear gradient but retains an edge-dependent offset. Explain the result.',
  'Draw the worst path. Give a reduction or routing change and quantify its effect on delay or peak drop.',
  'Archive a manifest diff, a change ticket, and the smallest retest matrix that can resolve a hold.'
 ];
 const fields=[['bijections'],['violations','twoMasks'],['deltaPpm','gapPitch'],['worstPs','peakMv','protected'],['map','deck','evidence']];
 function project(track,set=1){
  if(!Number.isSafeInteger(track)||track<0||track>4||!Number.isSafeInteger(set)||set<1||set>999)throw Error('Unknown project or set.');
  let s=918771+set*7431+track*17;
  const rng=n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(s/4294967296*n)};
  const choose=a=>a[rng(a.length)],test=[],gold={};
  const yes=x=>x?'YES':'NO',fmt=x=>Number(x.toFixed(4));
  for(let z=0;z<36;z++){
   const id='RUN_'+String(z+1).padStart(2,'0'),d=E.defaults();
   let input,expected;
   if(track===0){
    const a=2+rng(3),bar=()=>Array.from({length:a},(_,j)=>j),width=1000+50*rng(8),mangled=rng(6),flip=rng(2),label='X'+rng(20)+'_';
    let nets=bar();for(let k=nets.length-1;k>0;k--){const r=rng(k+1);[nets[r],nets[k]]=[nets[k],nets[r]]}
    const netlist=layout=>['.SUBCKT MUX G Y Z VSS',...bar().flatMap(j=>{
     const dev=layout?nets[j]:j,mid=layout?label+dev:'N'+dev,g=layout&&mangled===0&&dev===0?'Y':'G',W=width+(layout&&mangled===1&&dev===0?10:0);
     const out=dev===0?'Z':'Y',ends=layout&&flip?[mid,out]:[out,mid];
     return ['M'+(j*2+1)+' '+ends[0]+' '+g+' '+ends[1]+' VSS NMOS W='+W+'n L=180n','M'+(j*2+2)+' '+mid+' G VSS VSS NMOS W=500n L=180n']
    }),'.ENDS'].join('\n');
    input={source:netlist(false),layout:netlist(true),swap:!!rng(4),tol:rng(3),anchors:mangled===2?'N1 '+label+'1':''};
    expected={bijections:engines.lvs(input).maps.length}
   }else if(track===1){
    const step=155+rng(85),y=135+rng(72);
    input={...d.pattern,mask:85+rng(73),base:50+rng(35),high:100+rng(45),shapes:'A OUT 0 0 100 80 0 0.8\nB IN '+step+' 0 100 80 0 1.8\nC REF '+Math.floor(step/2)+' '+y+' 100 80 0.5 0.7\nD VSS '+(step+110)+' '+(y+40)+' 100 80 0 0'};
    const q=engines.pattern(input);expected={violations:q.violations.length,twoMasks:yes(q.feasible)}
   }else if(track===2){
    const one=()=>choose(['X','X','.'])+choose(['ABBA','ABAB','BAAB','BABA','AABB','BBAA'])+choose(['X','.']);
    input={...d.analog,grid:one()+'\n'+one(),gx:rng(150)-65,gy:rng(90)-45,well:100+rng(375),stress:60+rng(200)};
    const q=engines.analog(input);expected={deltaPpm:fmt(q.delta),gapPitch:fmt(q.gap)}
   }else if(track===3){
    const rc={...d.rc,factor:rng(3),rScale:choose([.8,1,1.25]),cScale:choose([.9,1,1.1]),tree:d.rc.tree.replace('260',String(145+rng(455)))};
    const grid={...d.grid,cap:1000*(20+rng(150)),r:(8+rng(20))/10,wave:'50 8\n'+(45+rng(110))+' '+(30+rng(60))+'\n100 10'};
    const discharge={...d.discharge,budget:(6+rng(12))/10};if(rng(2))discharge.links=discharge.links.replace('off','on');
    input={rc,grid,discharge};expected={worstPs:fmt(engines.rc(rc).worst.delay),peakMv:fmt(engines.grid(grid).peak),protected:yes(engines.discharge(discharge).pass)}
   }else{
    const spec=JSON.parse(d.release.spec);
    const rev='D'+(10+rng(50)),mapFault=rng(4),ruleFault=rng(4),evid=rng(6);
    spec.release=rev;
    spec.layers[1].next=mapFault===0?'20/0':'21/0';
    if(mapFault!==1)spec.layers[1].approval='TICKET42';
    if(!ruleFault)spec.rules[0].approval='PENDING';
    if(ruleFault===1)spec.rules[1].layers[1]='CUT1';
    let ledger=(d.release.ledger.replace('Pegasus MET_W 90 DIRTY','Pegasus MET_W 90 CLEAN')+'\nA17 ICV VIA_ENC 41 CLEAN').replaceAll('A17',rev).split('\n');
    const j=rng(ledger.length);
    if(!evid)ledger.splice(j,1);
    if(evid===1)ledger[j]=ledger[j].replace(/(CLEAN|DIRTY)$/,'SKIPPED');
    if(evid===2)ledger.push(ledger[j]);
    if(evid===3)ledger[j]=ledger[j].replace(rev,'OLD');
    input={spec,ledger:ledger.join('\n')};const r=engines.release(input);
    expected=Object.fromEntries(['Map','Deck','Evidence'].map(k=>[k.toLowerCase(),r.defects.some(x=>x.stage===k)?'HOLD':'PASS']))
   }
   gold[id]=expected;test.push({id,input})
  }
  const format=Object.fromEntries(fields[track].map(k=>[k,['protected','twoMasks'].includes(k)?'YES or NO':track===4?'PASS or HOLD':'number']));
  return {data:{schema:'pv-project/1',project:track+1,set,title:titles[track],task:tasks[track],format,deliverable:deliver[track],cases:test},gold}
 }
 function grade({gold},reply){
  const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
  if(!obj(reply)||Object.keys(reply).some(k=>!Object.hasOwn(gold,k)))throw Error('Submit one JSON object keyed by the supplied RUN IDs.');
  const failures=[];
  for(const [id,ref] of Object.entries(gold)){
   const a=reply[id],bad=Object.keys(ref).filter(k=>!obj(a)||(typeof ref[k]==='number'?typeof a[k]!=='number'||!Number.isFinite(a[k])||Math.abs(a[k]-ref[k])>0.00010000001:a[k]!==ref[k]));
   if(obj(a))for(const k of Object.keys(a))if(!Object.hasOwn(ref,k))bad.push(k);
   if(bad.length)failures.push({id,fields:bad})
  }
  return {total:Object.keys(gold).length,passed:Object.keys(gold).length-failures.length,failures}
 }
 return {titles,tasks,fields,project,grade}
})();

// Concatenated with the two browser model files by packs300.py.
const fs=require('node:fs'),[cmd,id,set,file]=process.argv.slice(2);
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),out=x=>console.log(JSON.stringify(x,null,2));
try{
 if(cmd==='defaults')out(AdvancedPV.defaults());
 else if(cmd==='run'&&Object.hasOwn(AdvancedPV.engines,id))out(AdvancedPV.engines[id](set?read(set):AdvancedPV.defaults()[id]));
 else if(cmd==='assignment')out(AdvancedProjects.project(+id-1,+set).data);
 else if(cmd==='grade'){
   const status=AdvancedProjects.grade(AdvancedProjects.project(+id-1,+set),read(file));
   out(status);if(status.failures.length)process.exitCode=1
 }else throw Error('Usage: node pv.cjs defaults | run <model> [config.json] | assignment <1–5> <1–999> | grade <project> <set> <output.json>')
}catch(e){console.error(e.message);process.exitCode=2}
