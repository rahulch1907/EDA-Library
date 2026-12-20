'use strict';
const PV150=(()=>{
 const need=(v,msg)=>{if(!v)throw Error(msg)},unit=[1,0,0,1,0,0];
 const point=([a,b,c,d,x,y],[u,v])=>[a*u+b*v+x,c*u+d*v+y].map(t=>Math.round(t*1e6)/1e6);
 const chain=([a,b,c,d,x,y],[i,j,k,l,u,v])=>[a*i+b*k,a*j+b*l,c*i+d*k,c*j+d*l,a*u+b*v+x,c*u+d*v+y];
 function matrix(r,col=0,row=0){
  const a=r.turn*Math.PI/180,cs=Math.cos(a)*r.mag,sn=Math.sin(a)*r.mag,m=r.flip?-1:1;
  const [x,y]=r.pts[0],origin=[x,y].map((p,i)=>p+col*((r.pts[1]?.[i]??p)-p)/r.n+row*((r.pts[2]?.[i]??p)-p)/r.m);
  return [cs,-sn*m,sn,cs*m,...origin]
 }
 // Hierarchy stays compressed. Do not flatten arrays into a polygon list.
 function gds(data){
  const v=new DataView(data),cells=new Map(),used=new Set(),decode=new TextDecoder();
  let p=0,c=null,e=null,done=false,objects=0,dbu=null,ignored=0,vertices=0;
  const real=j=>{let n=0;for(let i=1;i<8;i++)n=n*256+v.getUint8(j+i);return (v.getUint8(j)&128?-1:1)*n*16**((v.getUint8(j)&127)-64)/2**56};
  const check=x=>need(x,'Invalid or unsupported GDS record at byte '+p);
  check(v.byteLength>=6&&v.getUint8(2)===0&&v.byteLength<=50000000);
  while(p+4<=v.byteLength){
   const k=v.getUint8(p+2),len=v.getUint16(p),j=p+4,end=p+len;
   check(len>=4&&!(len%2)&&end<=v.byteLength);
   const str=()=>decode.decode(new Uint8Array(data,j,len-4)).replace(/\x00+$/,'');
   if(k===3){check(len===20);dbu=real(j+8)*1e9}
   if(k===4){done=true;break}
   if(k===6){const name=str();check(!c&&name&&name.length<=256&&!cells.has(name)&&cells.size<25000);c={name,refs:[],shapes:[]};cells.set(name,c)}
   if(k===7){check(!e);c=null}
   if([8,9,10,11,12,20,21,45].includes(k)){
    check(!e&&c&&++objects<400000);e={k,layer:0,datatype:0,pts:[],n:1,m:1,turn:0,mag:1,flip:false}
   }
   if(e){
    if(k===13)e.layer=v.getUint16(j);
    if([14,46].includes(k))e.datatype=v.getUint16(j);
    if(k===18)e.name=str();
    if(k===19){check(len===8);e.n=v.getInt16(j);e.m=v.getInt16(j+2);check(e.n>0&&e.m>0)}
    if(k===26){const flags=v.getUint16(j);need(!(flags&6),'Absolute angle or magnification needs KLayout.');e.flip=!!(flags&32768)}
    if(k===27||k===28){check(len===12);e[k===27?'mag':'turn']=real(j)}
    if(k===16){check((len-4)%8===0);vertices+=(len-4)/8;check(vertices<1800000);for(let a=j;a<end;a+=8)e.pts.push([v.getInt32(a),v.getInt32(a+4)])}
    if(k===17){
     if(e.k===10||e.k===11){check(e.name&&e.pts.length===(e.k===10?1:3)&&e.mag>0);c.refs.push(e);used.add(e.name)}
     else if([8,45].includes(e.k)){check(e.pts.length>=4);c.shapes.push(e)}
     else ignored++;
     e=null
    }
   }
   p=end
  }
  check(done&&!c&&!e&&dbu>0&&cells.size);
  for(const name of used)need(cells.has(name),'Unresolved reference '+name);
  const roots=[...cells.keys()].filter(n=>!used.has(n)),visiting=new Set(),order=[],seen=new Set();
  function visit(name,d){
   need(!visiting.has(name)&&d<=128,'Cycle or excessive hierarchy depth at '+name);
   if(seen.has(name))return;
   visiting.add(name);const cell=cells.get(name);let leaves=0n;
   for(const r of cell.refs){visit(r.name,d+1);leaves+=cells.get(r.name).leaves*BigInt(r.n*r.m)}
   cell.leaves=leaves||1n;visiting.delete(name);seen.add(name);order.push(name)
  }
  for(const name of cells.keys())visit(name,0);
  return {cells,order,roots,dbu,ignored}
 }
 function trace(db,top,target,mark=[0,0],offset=0){
  const counts=new Map(),reachable=new Map([[top,1n]]),paths=[];
  for(const name of db.order){
   let n=target===name?1n:0n;
   for(const r of db.cells.get(name).refs)n+=counts.get(r.name)*BigInt(r.n*r.m);
   counts.set(name,n)
  }
  for(const name of db.order.slice().reverse()){
   const mult=reachable.get(name)||0n;
   if(mult)for(const r of db.cells.get(name).refs)reachable.set(r.name,(reachable.get(r.name)||0n)+mult*BigInt(r.n*r.m))
  }
  const total=counts.get(top)||0n;
  function locate(name,index,mat,path){
   need(path.length<=128,'Hierarchy exceeds path limit.');
   if(name===target){paths.push({path,coord:point(mat,mark),mat});return}
   let i=0;
   for(const r of db.cells.get(name).refs){
    const child=counts.get(r.name),n=child*BigInt(r.n*r.m);i++;
    if(index>=n){index-=n;continue}
    const ix=Number(index/child),col=ix%r.n,row=Math.floor(ix/r.n);
    return locate(r.name,index%child,chain(mat,matrix(r,col,row)),path.concat({name:r.name,i,col,row,ref:r}))
   }
  }
  for(let i=BigInt(offset);i<total&&i<BigInt(offset)+8n;i++)locate(top,i,unit,[{name:top}]);
  return {paths,reachable,total}
 }
 const bounds=a=>[Math.min(...a.map(p=>p[0])),Math.min(...a.map(p=>p[1])),Math.max(...a.map(p=>p[0])),Math.max(...a.map(p=>p[1]))];
 function devices(cell,sp,ratio=1){
  const boxes=l=>cell.shapes.filter(s=>s.layer===l&&!s.datatype).map(s=>{
   const b=bounds(s.pts);need(s.pts.length===5&&s.pts.every(([x,y])=>[b[0],b[2]].includes(x)&&[b[1],b[3]].includes(y)),'Use rectangular OD, PO and dummy markers.');return b});
  const poly=boxes(5),od=boxes(2),dummy=boxes(90),mos=[];
  need(poly.length*od.length<200000&&dummy.length<500,'Use a smaller pair cell.');
  for(const [x,y,u,v] of poly)for(const [a,b,c,d] of od){
   if(!(x>a&&u<c&&y<b&&v>d))continue;
   const X=(x+u)/2,Y=(b+d)/2;
   mos.push({x:X,y:Y,l:u-x,w:d-b,dummy:dummy.some(([x,y,u,v])=>x<=X&&y<=Y&&u>=X&&v>=Y)})
  }
  need(mos.length>=2&&mos.length<=512,'Expected 2–512 OD/PO crossings.');
  mos.sort((a,b)=>Math.floor(a.y/1600)-Math.floor(b.y/1600)||a.x-b.x);
  const lines=sp.split(/\r?\n/).map(s=>s.trim()).filter(s=>/^m/i.test(s)),nets=new Map();
  for(const line of lines){
   const [id,d,g,s,b,model,...params]=line.toUpperCase().split(/\s+/);
   need(model&&/^M[1-9]\d*$/.test(id)&&!nets.has(id),'Use one unique M1, M2, … record per active finger.');
   const num=k=>{const m=params.find(t=>t.startsWith(k+'='))?.match(/^[WL]=(\d+(?:\.\d+)?)(N|U)$/);need(m,'Write W and L in n or u.');return Number(m[1])*(m[2]==='U'?1000:1)};
   need(params.length===2,'This probe takes unit fingers only. Remove additional properties.');
   nets.set(id,{id,d,g,s,b,model,wref:num('W'),lref:num('L')})
  }
  const active=mos.filter(m=>!m.dummy),groups=new Map(),issues=[];
  need(active.length===nets.size&&nets.size>=2,'Reference and active finger counts differ.');
  active.forEach((m,i)=>{
   const ref=nets.get('M'+(i+1));need(ref,'Number devices consecutively from M1.');Object.assign(m,ref);
   const k=[ref.d,ref.g,ref.s].join('/');if(!groups.has(k))groups.set(k,[]);
   m.group=String.fromCharCode(64+groups.size);groups.get(k).push(m)
  });
  const avg=(list,key)=>list.reduce((sum,m)=>sum+m[key]*m.w*m.l,0)/list.reduce((s,m)=>s+m.w*m.l,0);
  const arms=[...groups.values()].map(ms=>({...ms[0],cx:avg(ms,'x'),cy:avg(ms,'y'),width:ms.reduce((s,m)=>s+m.w,0),ms}));
  if(arms.length===2&&arms[1].g===arms[1].d&&arms[1].g===arms[0].g)arms.reverse();
  arms.forEach((arm,i)=>{arm.group=String.fromCharCode(65+i);for(const m of arm.ms)m.group=arm.group});
  let motif='Unresolved branches',delta=null;
  if(arms.length===2){
   const [a,b]=arms;
   if(a.s===b.s&&a.d!==b.d){
    if(a.d===b.g&&b.d===a.g)motif='Cross-coupled pair';
    else if(a.g===b.g&&[a.d,b.d].includes(a.g))motif='Current mirror';
    else if(a.g!==b.g)motif='Differential pair candidate'
   }
   delta=Math.hypot(a.cx-b.cx,a.cy-b.cy);
   if(delta>1)issues.push('Area centroids differ by '+delta.toFixed(2)+' nm.');
   if(Math.abs(b.width/a.width-ratio)>0.001)issues.push('B/A width is '+(b.width/a.width).toFixed(3)+' against '+ratio+'.');
  }
  if(motif.startsWith('Unresolved'))issues.push('Inspect split gates, shared sources and drain labels.');
  if(new Set(active.map(m=>m.b)).size!==1)issues.push('Body nets disagree.');
  if(new Set(active.map(m=>m.model)).size!==1)issues.push('Different device classes.');
  if(active.some(m=>Math.abs(m.w-m.wref)>.001||Math.abs(m.l-m.lref)>.001))issues.push('The reference W or L disagrees with a drawn crossing.');
  if(new Set(active.map(m=>m.w+'/'+m.l)).size>1)issues.push('Finger dimensions differ.');
  for(const j of new Set(active.map(m=>Math.floor(m.y/1600)))){
   const row=mos.filter(m=>Math.floor(m.y/1600)===j);
   if(!row[0].dummy||!row.at(-1).dummy)issues.push('Row '+(j+1)+' lacks an end dummy.')
  }
  return {mos,arms,motif,issues,delta}
 }
 function results(d){
  const ids=new Set();
  need(d.schema==='pv-results/1'&&Array.isArray(d.rows)&&d.rows.length&&d.rows.length<=250000&&Array.isArray(d.missing)&&d.missing.every(x=>typeof x==='string')&&typeof d.partial==='boolean','Expected a pvflow results.json report.');
  const rows=d.rows.map(r=>{
   need(typeof r.id==='string'&&!ids.has(r.id)&&['DRC','LVS'].includes(r.mode)&&['CLEAN','DIRTY'].includes(r.expect)&&['CLEAN','DIRTY','INCOMPLETE','ERROR','TIMEOUT'].includes(r.verdict)&&typeof r.tool==='string'&&['new','same','changed'].includes(r.delta)&&typeof r.flaky==='boolean','Duplicate or invalid case record.');
   ids.add(r.id);return {...r,pass:r.expect===r.verdict&&!r.flaky}
  });
  const bad=rows.filter(r=>!r.pass),changes=rows.filter(r=>r.delta==='changed');
  return {rows,bad,changes,hold:d.partial||d.gate!=='PASS'||!!(bad.length||changes.length||d.missing.length),missing:d.missing}
 }
 // A deliberately strict subset for inspecting the effect of declared device policies.
 function compareMOS(source,layout,settings){
  function records(raw,kind,side){
   const lines=raw.trim().toUpperCase().split(/\r?\n/).map(s=>s.trim()).filter(x=>x&&!x.startsWith('*'));
   need(lines.length>=3&&lines.length<=260&&/^\.SUBCKT\s+/.test(lines[0])&&/^\.ENDS(?:\s+.*)?$/.test(lines.at(-1)),'Supply one flat subcircuit with at least one MOS.');
   const pins=lines.shift().split(/\s+/).slice(1).join(' ');lines.pop();
   const map=new Map(),ids=new Set();
   for(const line of lines){
    const [id,d,g,s,b,model,...props]=line.split(/\s+/);
    need(/^M\w+$/.test(id)&&model&&!ids.has(id),'Check instance identifiers. Only distinct four-terminal MOS rows are supported.');ids.add(id);
    const p={};
    for(const t of props){
     const part=/^(W|L|NFIN|M|NF)=(\d+(?:\.\d+)?)(N|U)?$/.exec(t);
     need(part&&+part[2]>0&&!Object.hasOwn(p,part[1]),'Unsupported or duplicate property '+t);
     const size=['W','L'].includes(part[1]);
     need(size?part[3]:!part[3]&&Number.isInteger(+part[2]),'Use n or u on W and L, and integers on NF, M and NFIN.');
     p[part[1]]=+part[2]*(part[3]==='U'?1000:1)
    }
    const mf=p.M??1,nf=p.NF??1;
    need(p.L&&!!p.W!==!!p.NFIN,'Specify L and exactly one of W or NFIN.');
    need(!(nf>1&&kind==='Unknown'&&p.W),'Resolve the exporter width convention before comparing fingers.');
    const mod=side&&model==='NX_15'&&settings.alias?'NSTD':model,ends=[d,s];if(mod==='NSYM'&&settings.swap)ends.sort();
    const key=[mod,ends[0],g,ends[1],b].join(' ');
    const w=p.W?p.W*mf*(kind==='Per finger'?nf:1):null;
    const list=map.get(key)||[],match=settings.merge&&mod==='NU'&&w&&list.find(x=>x.l===p.L&&x.w);
    if(match){match.w+=w;match.ids.push(id)}else list.push({key,l:p.L,w,fins:p.NFIN?nf+' × '+p.NFIN+' × '+mf:'',ids:[id]});
    map.set(key,list)
   }
   return {pins,map}
  }
  const a=records(source,settings.a,false),b=records(layout,settings.b,true);
  need(Number.isFinite(settings.ltol)&&settings.ltol>=0&&Number.isFinite(settings.wtol)&&settings.wtol>=0,'Set a nonnegative tolerance.');
  const issues=[],rows=[];
  if(a.pins!==b.pins)issues.push('Subcircuit name or ordered top pins differ.');
  let ratio;
  for(const key of new Set([...a.map.keys(),...b.map.keys()])){
   const left=a.map.get(key)||[],right=b.map.get(key)||[];
   need(left.length<=1&&right.length<=1,'Ambiguous parallel group. Enable the permitted NU reduction or compare devices separately.');
   const x=left[0],y=right[0],fmt=m=>m?m.ids.join('+')+'  ·  '+(m.fins||Number(m.w.toFixed(5))+' nm')+'  /  '+Number(m.l.toFixed(5))+' nm':'—';
   rows.push([key,fmt(x),fmt(y)]);
   if(!x||!y){issues.push(key+' is present only in '+(x?'source.':'layout.'));continue}
   if(Math.abs(x.l-y.l)>settings.ltol+1e-8)issues.push(key+' exceeds L tolerance.');
   if(x.fins!==y.fins)issues.push(key+' has different NF, NFIN or M.');
   if(x.w&&y.w&&Math.abs(x.w-y.w)>x.w*settings.wtol/100+1e-8)issues.push(key+' exceeds W tolerance.');
  }
  if(settings.ratio){
   const arms=[...b.map.values()].map(l=>l[0]),out=arms.find(x=>x.key.split(' ')[1]==='OUT'),ref=arms.find(x=>x.key.split(' ')[1]==='REF');
   need(out?.w&&ref?.w&&arms.length===2,'Expected two branches, OUT and REF.');
   ratio=out.w/ref.w;if(Math.abs(ratio-4)>.04+1e-9)issues.push('OUT/REF = '+ratio.toFixed(5)+'. Allowed ratio is 3.96 through 4.04.')
  }
  return {issues,rows,ratio}
 }

 return {compareMOS,trace,gds,point,matrix,devices,results,bounds}
})();

'use strict';
const BenchX=(()=>{
 const check=(v,m)=>{if(!v)throw Error(m)};
 const kinds=['width','space','enclose','area'],languages=['SVRF','PVL','PXL'];
 const points={width:100,space:80,enclose:40,area:30000};
 const faces=['V','H'];
 const profile=(kind,limit,lang='SVRF',cmp='<')=>{
  const pair=(n,id,code)=>lang==='SVRF'?'LAYER MAP '+id+' DATATYPE 0 '+code+'\nLAYER '+n+' '+code:lang==='PVL'?'layer_map '+id+' -datatype 0 '+code+';\nlayer_def '+n+' '+code+';':n+' = assign({{'+id+', 0}});';
  return pair('M1',10,101)+'\n'+(kind==='enclose'?pair('VIA1',11,102)+'\n':'')+'// @'+kind+' '+(kind==='enclose'?'VIA1 ':'')+'M1 '+cmp+' '+limit
 };
 function generate(kind,limit,count){
  check(kinds.includes(kind)&&Number.isInteger(limit)&&limit>=(kind==='area'?100:5)&&limit<=(kind==='area'?99999:5000),'Use 5–5000 nm for a distance or 100–99999 nm² for area.');
  check(Number.isInteger(count)&&count>=1&&count<=30,'Choose 1–30 groups.');
  const cells=[],swing=Math.max(2,Math.round(limit*.2));
  for(let j=0;j<count;j++)for(const face of faces)for(const [i,val] of [limit-swing,limit-1,limit,limit+1,limit+swing].entries()){
   const w=70+j*5,h=limit*2+75+j*7;
   let layers={};
   if(kind==='width')layers={'10/0':[[0,0,val,h]]};
   if(kind==='space')layers={'10/0':[[0,0,w,h],[w+val,10,w*2+val,h-10]]};
   if(kind==='enclose'){
    const b=limit+swing+20;
    layers={'10/0':[[0,0,b*2+w,b*2+w]],'11/0':[[val,b,val+w,b+w]]}
   }
   if(kind==='area'){
    let a=Math.floor(Math.sqrt(val));while(val%a)a--;
    layers={'10/0':[[0,0,a,val/a]]}
   }
   for(const k of Object.keys(layers))layers[k]=layers[k].map(([x,y,u,v])=>face==='V'?[x+j*7,y,u+j*7,v]:[y,x+j*7,v,u+j*7]);
   cells.push({name:kind.toUpperCase()+'_'+String(j+1).padStart(2,'0')+'_'+face+(i+1),label:face+' · '+val,value:val,expected:val<limit,layers});
  }
  return cells
 }
 const flagName=(want,seen)=>want===seen?'Correct':want?'Missed':'False alarm';
 function assess(cfg){
  const {kind,limit,count,lang,code}=cfg;
  const cells=generate(kind,limit,count),ops=Rules8.compile(code,lang);
  const rows=cells.map(cell=>{
   const result=Rules8.execute(ops,cell),seen=!!result.boxes.length;
   return {id:cell.name,value:cell.value,expected:cell.expected,observed:seen,classification:flagName(cell.expected,seen)}
  });
  const final=ops.at(-1),native=final.kind===kind&&ops.length===(kind==='enclose'?3:2)&&final.args.every((key,i)=>ops.find(o=>o.out===key)?.pair===(kind==='enclose'&&!i?'11/0':'10/0'));
  const spec={kind,limit,count,lang,code};
  return {spec,cells,rows,native:native?{kind,limit:final.limit,cmp:final.cmp}:null}
 }
 function runImage(result){
  check(result.native,'KLayout export requires the selected probe on the original drawing layers. Restore the template and edit its limit or comparator.');
  return {format:'rahul.qualification.1',spec:result.spec,probe:result.native,cells:result.cells}
 }
 function classifyImport(file,r){
  const m=runImage(r);
  check(file?.format==='rahul.klayout.1'&&file.version&&typeof file.version==='string'&&file.version.length<60&&Array.isArray(file.rows)&&file.rows.length===r.cells.length,'Use the matching KLayout results JSON.');
  for(const k of Object.keys(m.spec))check(file.spec?.[k]===m.spec[k],'The imported rule or pattern settings differ. Reopen the matching qualification first.');
  return r.rows.map((v,i)=>{
   const t=file.rows[i];check(t?.id===v.id&&typeof t.observed==='boolean'&&t.expected===v.expected,'A cell, its verdict or its expected result differs from the selected job.');
   return {...v,observed:t.observed,classification:flagName(v.expected,t.observed)}
  })
 }
 function gds(cells){
  const raw=[],int=n=>[n>>>8&255,n&255],rec=(k,t,a=[])=>{const len=4+a.length+a.length%2;raw.push(...int(len),k,t,...a);if(a.length%2)raw.push(0)};
  const num=(k,...a)=>rec(k,2,a.flatMap(int)),text=(k,s)=>rec(k,6,Array.from(s,c=>c.charCodeAt(0))),xy=p=>rec(16,3,p.flatMap(n=>[n>>>24,n>>>16&255,n>>>8&255,n&255]));
  const d=[2026,12,18,0,0,0,2026,12,18,0,0,0];
  num(0,600);num(1,...d);text(2,'EDGE_SUITE');rec(3,5,[62,65,137,55,75,198,167,240,57,68,184,47,160,155,90,84]);
  for(const c of cells){
   num(5,...d);text(6,c.name);
   for(const [k,rs] of Object.entries(c.layers)){
    const [l,dt]=k.split('/').map(Number);
    for(const [x,y,u,v] of rs){
     rec(8,0);num(13,l);num(14,dt);xy([x,y,u,y,u,v,x,v,x,y]);rec(17,0)
    }
   }
   for(const {pts,layer,dt=0} of c.polygons||[]){rec(8,0);num(13,layer);num(14,dt);xy([...pts,pts[0]].flat());rec(17,0)}
   rec(7,0)
  }
  rec(4,0);return new Uint8Array(raw)
 }
 function dependencies(code,lang){
  const ops=Rules8.compile(code,lang),byName=new Map(ops.map(o=>[o.out,o])),live=new Set(),depth=new Map();
  function visit(k){if(live.has(k))return;live.add(k);for(const n of byName.get(k).args||[])visit(n)}
  visit('OUT');
  return ops.map(o=>{
   const parents=o.args||[],level=parents.length?Math.max(...parents.map(k=>depth.get(k)))+1:0;
   depth.set(o.out,level);
   return {line:o.line,name:o.out,op:o.kind,parents,source:o.pair||'',used:live.has(o.out),depth:level,consumers:ops.filter(v=>v.args?.includes(o.out)).map(x=>x.out)}
  })
 }
 function benchCsv(rows){
  return ['id,expected,observed',...rows.map(r=>[r.id,Number(r.expected),Number(r.observed)].join(','))].join('\n')+'\n'
 }
 function parseCsv(raw){
  check(typeof raw==='string'&&raw.length<1200000,'Choose a CSV below 1.2 MB.');
  const [h,...lines]=raw.trim().replace(/^\uFEFF/,'').split(/\r?\n/);
  check(h==='id,expected,observed'&&lines.length>0&&lines.length<=5000,'Use id,expected,observed and 1–5000 unquoted rows. Use 1 for a finding and 0 for clear.');
  const ids=new Set();
  return lines.map((l,i)=>{
   const match=l.match(/^([A-Za-z0-9_][A-Za-z0-9_.-]{0,62}),([01]),([01])$/);check(match&&!ids.has(match[1]),'Invalid or duplicate row on line '+(i+2)+'.');
   const [,id,e,o]=match;ids.add(id);
   return {id,expected:e==='1',observed:o==='1',classification:flagName(e,o)}
  })
 }
 function delta(a,b){
  const A=new Map(a.map(x=>[x.id,x])),B=new Map(b.map(x=>[x.id,x]));
  return Array.from(new Set([...A.keys(),...B.keys()]),id=>{
   const x=A.get(id),y=B.get(id);
   const state=!x?'Added':!y?'Missing':x.expected!==y.expected?'Spec change':x.observed===y.observed?x.observed===x.expected?'Stable':'Unresolved':y.observed===y.expected?'Fixed':'Regression';
   return {id,base:x?.observed,current:y?.observed,expected:y?.expected??x?.expected,state}
  })
 }
 const causes=['Open','Short','Body tie','Dimension','Multiple faults'];
 const broken=[3,8,12,19,24,28,37,41,48,56,63,70,75,87,94,105,118];
 function caseAt(data,n){
  check(Number.isInteger(n)&&n>=1&&n<=120,'Select a cell from 1 to 120.');
  const family=(n-1)%5,copy=Math.floor((n-1)/5),t=data[family],id='CELL_'+String(n).padStart(3,'0');
  const layout=structuredClone(t.layout);layout.name=id;
  const L=82+2*copy;
  for(const shape of layout.shapes.filter(r=>r.layer===2)){
   const x=(shape.box[0]+shape.box[2])/2;
   shape.box[0]=x-L/2;shape.box[2]=x+L/2
  }
  const reference=t.reference.replaceAll(t.layout.name,id).replaceAll('L=100n','L='+L+'n');
  const ticket=broken.indexOf(n);
  const clean=structuredClone(layout);
  const table=[
   ['vGA'],['bridge'],['cTP'],['width'],['vLower','vTN'],['vLower'],['length'],['cTN'],['bridge','width'],['cGA'],['bridge'],['vTP'],['width'],['length','cTP'],['vUpper'],['vTN'],['bridge','vTN']
  ];
  const faults=table[ticket]||[];
  const options=[
   ['vGA','Restore input via','Open'],['cGA','Restore gate contact','Open'],['vLower','Restore lower output via','Open'],['vUpper','Restore upper output via','Open'],
   ['bridge','Remove left M2 strap','Short'],['vTN','Restore substrate via','Body tie'],['cTN','Restore substrate contact','Body tie'],['cTP','Restore well contact','Body tie'],['vTP','Restore well via','Body tie'],
   ['width','Reset N active height','Dimension'],['length','Reset gate A width','Dimension']
  ];
  for(const f of faults){
   if(f==='bridge')layout.shapes.push({id:'link',layer:12,box:[270,830,338,1025]});
   else if(f==='width')layout.shapes.find(x=>x.id==='aN').box[3]-=50;
   else if(f==='length'){const b=layout.shapes.find(x=>x.id==='gA').box;b[0]-=10;b[2]+=10}
   else layout.shapes=layout.shapes.filter(x=>x.id!==f)
  }
  const choices=options.map(([key,label])=>{
   const target={width:'aN',length:'gA',bridge:'link'}[key]||key;
   const shape=clean.shapes.find(s=>s.id===target),rect=shape?.box||[270,830,338,1025];
   return {id:key,label,target,shape,box:rect}
  });
  const cause=faults.length===1?options.find(x=>x[0]===faults[0])[2]:faults.length?'Multiple faults':'Clean';
  return {n,id,base:t.layout.name,layout,clean,reference,choices,cause,faults}
 }
 function solve(t,actions=[]){
  const layout=Extract9.edit(t,actions);
  const z=Extract9.extract(layout,t.reference);
  return {layout,z}
 }
 function investigate(data){
  return Array.from({length:120},(_,i)=>{
   const t=caseAt(data,i+1),a=Extract9.extract(t.clean,t.reference),b=solve(t).z;
   return {id:t.id,base:t.base,n:t.n,before:a.status,current:b.status,summary:b.issues[0]?.message||'Matched',cause:t.cause}
  })
 }
 function confirmRepair(t,actions,cause){
  const result=solve(t,actions).z;
  return {match:result.status==='Match',minimal:actions.length===t.faults.length&&actions.every(k=>t.faults.includes(k)),diagnosis:cause===t.cause}
 }
 function assignmentRows(bench){
  return bench.map(t=>({id:t.id,expected:false,observed:t.current!=='Match'}))
 }
 const sorted=a=>[...a].sort();
 function auditScript(raw,rows){
  const lines=raw.trim().split(/\r?\n/);check(lines.shift()==='id,classification','Expected id,classification as the first line.');
  const got=sorted(lines),target=sorted(rows.filter(r=>r.expected!==r.observed).map(r=>r.id+','+(r.expected?'MISSING':'EXTRA')));
  return {pass:got.length===target.length&&got.every((v,i)=>v===target[i]),missing:target.filter(x=>!got.includes(x)),extra:got.filter(x=>!target.includes(x)),count:got.length}
 }
 return {generate,profile,kinds,languages,points,assess,runImage,classifyImport,gds,dependencies,benchCsv,parseCsv,delta,broken,causes,caseAt,solve,investigate,confirmRepair,assignmentRows,auditScript}
})();


function triageX(templates,lang,mode='ALL',prefix=''){
 if(!['Python','Bash','Tcl'].includes(lang)||!['ALL','EXTRA','MISSING'].includes(mode)||typeof prefix!=='string'||!/^[A-Za-z0-9_.-]{0,63}$/.test(prefix))throw Error('Use letters, digits, dots, hyphens and underscores in your filter.');
 return templates[lang].replaceAll('__MODE__',mode).replaceAll('__PREFIX__',prefix)
}
// Store small offline bundles without loading a compression library.
function zipX(files){
 const enc=new TextEncoder(),list=[],dir=[],short=n=>[n&255,n>>8&255],long=n=>[...short(n),...short(n>>>16)];
 let offset=0,size=0;
 for(const [name,value] of Object.entries(files)){
  const n=enc.encode(name),bytes=typeof value==='string'?enc.encode(value):value;
  let crc=-1;
  for(const b of bytes){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  const meta=[...short(20),0,8,0,0,0,0,146,93,...long(~crc),...long(bytes.length),...long(bytes.length),...short(n.length),0,0];
  const h=Uint8Array.from([80,75,3,4,...meta,...n]),index=Uint8Array.from([80,75,1,2,20,0,...meta,...Array(10).fill(0),...long(offset),...n]);
  list.push(h,bytes);dir.push(index);offset+=h.length+bytes.length;size+=index.length
 }
 return new Blob([...list,...dir,new Uint8Array([80,75,5,6,0,0,0,0,...short(dir.length),...short(dir.length),...long(size),...long(offset),0,0])],{type:'application/zip'})
}
function validateRepoX(records){
 const check=(v,msg)=>{if(!v)throw Error(msg)};
 check(Array.isArray(records)&&records.length<=400&&JSON.stringify(records).length<=1200000,'The repository supports up to 400 revisions and 1.2 million characters. Export a backup before starting another collection.');
 const versions=new Map();
 for(const x of records){
  check(x&&typeof x.name==='string'&&/^[a-zA-Z0-9_][a-zA-Z0-9_.-]{0,63}$/.test(x.name)&&['Python','Bash','Tcl','SVRF','PVL','PXL','SPICE','Text'].includes(x.lang),'Use a supported language and a filename of 1–64 characters.');
  check(['LVS','DRC','Rules','Reports','Other'].includes(x.group)&&typeof x.note==='string'&&x.note.length<=160&&typeof x.code==='string'&&x.code.trim()&&x.code.length<=120000,'Supply source text up to 120,000 characters, a category and a short note.');
  check(Number.isSafeInteger(x.at)&&x.at>0&&x.at<8640000000000000&&x.rev===(versions.get(x.name)||0)+1,'Invalid revision history or timestamp.');
  versions.set(x.name,x.rev)
 }
 return records
}

'use strict';
// Rill 180. Geometry is integer nm. Only this declared family of test structures is supported.
const Rill16=(()=>{
 const layers={NW:1,OD:2,NP:3,PP:4,PO:5,HV:6,CA:8,M1:10,V1:11,M2:12};
 const defaults={kind:'NMOS',fingers:4,width:1200,length:180,land:80,gap:740,rev:'A',fault:'None'};
 const faults=['None','Open first contact','Bridge source to drain','Split gate','Wrong implant','Missing well','Partial HV marker','Length bias','Via open'];
 const roles=['NMOS','PMOS','NHV','PHV'];
 const guard=(b,msg)=>{if(!b)throw Error(msg)};
 const deckA={gate:180,active:600,implant:140,well:300,extension:180,contact:160,enclosure:60,metal:200,spacing:220,via:200,upper:80,hv:320};
 const limits=rev=>({...deckA,...(rev==='B'?{enclosure:90,spacing:250}:{})});
 function validate(c){
  guard(roles.includes(c.kind)&&faults.includes(c.fault)&&['A','B'].includes(c.rev),'Choose a device, revision and requested defect.');
  for(const [k,lo,hi] of [['fingers',1,12],['width',480,4000],['length',120,540],['land',0,160],['gap',520,1400]])guard(Number.isInteger(c[k])&&c[k]>=lo&&c[k]<=hi,k+' must be a whole number from '+lo+' to '+hi+'.')
 }
 function generate(c){
  validate(c);
  const f=c.fingers,w=c.width,L=c.length+(c.fault===faults[7]?20:0),gap=c.gap,pitch=gap+L,end=f*pitch+gap;
  const a=[],add=(layer,x,y,u,v)=>a.push({layer,x,y,u,v}),pm=c.kind[0]==='P';
  const implant=pm!==(c.fault===faults[4])?'PP':'NP';
  if(pm&&c.fault!==faults[5])add('NW',-380,-380,end+380,w+380);
  add(implant,-160,-160,end+160,w+160);
  if(c.fault===faults[6])add('HV',-180,-180,gap+Math.floor(L/2),w+180);
  else if(c.kind.endsWith('HV'))add('HV',-180,-180,end+180,w+180);
  add('OD',0,0,end,w);
  for(let i=0;i<f;i++)add('PO',gap+i*pitch,-200,gap+i*pitch+L,w+(c.fault===faults[3]&&i===0?300:860));
  add('PO',gap-120,w+620,end-gap+120,w+860);
  const y=Math.floor(w/2),half=80+c.land;
  for(let i=0;i<=f;i++){
   const x=Math.floor(gap/2)+pitch*i;
   if(i!==0||c.fault!==faults[1])add('CA',x-80,y-80,x+80,y+80);
   add('M1',x-half,i%2?y-half:-660,x+half,i%2?w+660:y+half)
  }
  add('M1',-220,-800,end+220,-400);add('M1',-220,w+400,end+220,w+800);
  if(c.fault===faults[2])add('M1',-200,-700,0,w+700);
  if(c.fault!==faults[8])add('V1',-100,w+500,100,w+700);
  add('M2',-220,w+400,220,w+1200);
  return a
 }
 const width=r=>r.u-r.x,height=r=>r.v-r.y;
 const touch=(a,b)=>a.x<=b.u&&b.x<=a.u&&a.y<=b.v&&b.y<=a.v;
 const hit=(a,b)=>a.x<b.u&&b.x<a.u&&a.y<b.v&&b.y<a.v;
 const contains=(a,b,d=0)=>a.x<=b.x-d&&a.u>=b.u+d&&a.y<=b.y-d&&a.v>=b.v+d;
 const dist=(a,b)=>Math.hypot(Math.max(0,a.x-b.u,b.x-a.u),Math.max(0,a.y-b.v,b.y-a.v));
 function stream(a){
  const groups={};for(const r of a)(groups[layers[r.layer]+'/0']??=[]).push([r.x,r.y,r.u,r.v]);
  return BenchX.gds([{name:'RILL',layers:groups}])
 }
 function read(buffer){
  const d=PV150.gds(buffer);
  guard(Math.abs(d.dbu-1)<.00001&&d.cells.size===1&&!d.ignored,'Use one flat 1 nm cell with rectangular boundaries only.');
  const cell=[...d.cells.values()][0];guard(!cell.refs.length&&cell.shapes.length<=200,'Use at most 200 Rill rectangles.');
  return cell.shapes.map(e=>{
   const layer=Object.keys(layers).find(l=>layers[l]===e.layer),xs=e.pts.map(p=>p[0]),ys=e.pts.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys),u=Math.max(...xs),v=Math.max(...ys);
   guard(layer&&!e.datatype&&[x,y,u,v].every(n=>Math.abs(n)<1000000)&&e.pts.length===5&&new Set(e.pts.map(v=>v.join(','))).size===4&&xs[0]===xs[4]&&ys[0]===ys[4]&&x<u&&y<v&&e.pts.every(([a,b],i)=>[x,u].includes(a)&&[y,v].includes(b)&&(!i||(a===xs[i-1])!==(b===ys[i-1]))),'Use only closed Rill layer rectangles on datatype 0.');
   return {layer,x,y,u,v}
  })
 }
 function evaluate(a,c){
  validate(c);
  const rule=limits(c.rev),all=l=>a.filter(r=>r.layer===l),markers=[],issues=[];
  const check=(condition,id,r,message)=>{if(!condition)markers.push({id,rect:r,message})};
  const od=all('OD')[0];guard(all('OD').length===1&&od.x===0&&od.y===0,'Rill extraction needs a single OD starting at (0,0).');
  const gates=all('PO').filter(r=>hit(od,r)).sort((a,b)=>a.x-b.x);
  guard(gates.length>0&&gates.length<=24&&gates.every((r,i)=>r.y<=0&&r.v>=od.v&&r.u<od.u&&r.x>(i?gates[i-1].u:0)),'Use distinct vertical gate strips crossing the entire active row.');
  const sd=Array.from({length:gates.length+1},(_,i)=>({layer:'SD',x:i?gates[i-1].u:0,y:0,u:i<gates.length?gates[i].x:od.u,v:od.v}));
  const net=new Map(),find=n=>{while(net.has(n))n=net.get(n);return n};
  function join(a,b){const x=find(a),y=find(b);if(x!==y)net.set(x,y)}
  for(const layer of ['M1','M2','PO'])for(const r of all(layer))for(const s of all(layer))if(r!==s&&touch(r,s))join(r,s);
  for(const r of all('CA').concat(all('V1'))){
   const ca=r.layer==='CA',cut=ca?rule.contact:rule.via;
   check(width(r)===cut&&height(r)===cut,r.layer+'_SIZE',r,'Expected a '+cut+' nm square.');
   for(const landings of ca?[sd,all('M1')]:[all('M1'),all('M2')]){
    const layer=landings[0]?.layer||'missing',margin=ca?(layer==='SD'?80:rule.enclosure):rule.upper;
    check(landings.some(t=>contains(t,r,margin)),r.layer+'_'+layer,r,'Enclose by '+margin+' nm on '+layer+'.');
    for(const s of landings)if(hit(r,s))join(r,s)
   }
  }
  const pp=all('PP').some(s=>contains(s,od)),np=all('NP').some(s=>contains(s,od)),well=all('NW').some(s=>contains(s,od));
  const valid=pp!==np&&well===pp;
  check(valid,'BODY',od,'Require one implant and NW for P devices only.');
  check(all(pp?'PP':'NP').some(s=>contains(s,od,rule.implant)),'IMP_ENC',od,'Implant needs '+rule.implant+' nm.');
  if(pp)check(all('NW').some(s=>contains(s,od,rule.well)),'WELL_ENC',od,'NW needs '+rule.well+' nm.');
  check(height(od)>=rule.active,'OD_W',od,'Active width below '+rule.active+' nm.');
  const wires=all('M1');
  wires.forEach((r,i)=>{
   check(Math.min(width(r),height(r))>=rule.metal,'M1_W',r,'Primitive width below '+rule.metal+' nm.');
   for(const t of wires.slice(0,i))if(find(r)!==find(t))check(dist(r,t)>=rule.spacing,'M1_S',r,'Separate disconnected routes by '+rule.spacing+' nm.')
  });
  const pins=new Map();
  for(const [n,l,x,y] of [['S','M1',0,-600],['G','PO',gates[0].x,od.v+740],['D','M2',0,od.v+1050]]){
   const metal=all(l).find(t=>x>=t.x&&x<=t.u&&y>=t.y&&y<=t.v);
   if(!metal){issues.push('Missing port '+n);continue}
   const k=find(metal);if(pins.has(k))issues.push('Short between '+pins.get(k)+' and '+n);else pins.set(k,n)
  }
  let count=0;
  function name(r){const k=find(r);if(!pins.has(k))pins.set(k,'N'+(++count));return pins.get(k)}
  const devices=gates.map((r,i)=>{
   const channel={...r,y:0,v:od.v},hv=all('HV').some(t=>hit(channel,t));
   check(width(r)>=(hv?rule.hv:rule.gate),'GATE_L',channel,'Minimum length is '+(hv?rule.hv:rule.gate)+' nm.');
   check(-r.y>=rule.extension&&r.v-od.v>=rule.extension,'PO_EXT',r,'Extend gate '+rule.extension+' nm past both ends.');
   if(hv)check(all('HV').some(t=>contains(t,channel,120)),'HV_ENC',channel,'HV marker needs 120 nm enclosure.');
   const d=name(sd[i+1]),s=name(sd[i]),g=name(r),kind=valid?(pp?'P':'N')+(hv?'HV':'MOS'):'UNKNOWN',W=height(od),L=width(r);
   if([s,d].sort().join('')!=='DS')issues.push('M'+(i+1)+' diffusion nets '+s+' / '+d+' expected S and D.');
   if(g!=='G')issues.push('M'+(i+1)+' gate resolves to '+g+'.');
   if(kind!==c.kind||W!==c.width||L!==c.length)issues.push('M'+(i+1)+' type or dimensions disagree with the reference.');
   return {kind,d,g,s,W,L}
  });
  if(devices.length!==c.fingers)issues.push('Finger count differs.');
  return {devices,markers,issues,sd,gateArea:devices.reduce((sum,t)=>sum+t.W*t.L/1e6,0),pass:!issues.length&&!markers.length}
 }
 function spice(c,r){
  const rows=r?r.devices:Array.from({length:c.fingers},()=>({d:'D',s:'S',g:'G',kind:c.kind,W:c.width,L:c.length}));
  return ['.SUBCKT RILL D G S B',...rows.map((m,i)=>'M'+(i+1)+' '+m.d+' '+m.g+' '+m.s+' B '+m.kind+' W='+m.W+'n L='+m.L+'n'),'.ENDS RILL',''].join('\n')
 }
 return {defaults,limits,faults,layers,roles,generate,stream,read,evaluate,spice}
})();

// The release concatenates the same geometry engines as the website above this line.
const fs=require('fs'),F16=Rill16;
const emit16=q=>process.stdout.write(JSON.stringify(q,null,2)+'\n');
function fixture16(c) {
 const a=F16.generate(c),bytes=F16.stream(a),r=F16.evaluate(F16.read(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)),c);
 return {c,bytes,r}
}
function samples16(){
 const rows={};
 for(const [id,opts] of Object.entries({boundary179:{length:179},boundary180:{},boundary181:{length:181},controlP:{kind:'PMOS'},controlNHV:{kind:'NHV',length:320},controlPHV:{kind:'PHV',length:320},revisionB:{rev:'B'},repairedB:{rev:'B',land:90},...Object.fromEntries(F16.faults.slice(1).map((fault,i)=>['defect'+(i+1),{fault,kind:i===4?'PMOS':'NMOS'}]))})){
  const {c,bytes,r}=fixture16({...F16.defaults,...opts});
  rows[id]={config:c,gds:Buffer.from(bytes).toString('base64'),reference:F16.spice(c),layout:F16.spice(c,r),checks:r.markers.map(x=>x.id),lvs:r.issues}
 }
 return rows
}
if(process.argv[2]==='samples')emit16(samples16());
else if(process.argv[2]==='test'){
 let pass=0;
 for(const kind of F16.roles) for(const rev of ['A','B']) for(const fingers of [1,2,3,4,7,12]) for(const width of [600,1200,4000]){
  const c={...F16.defaults,kind,rev,fingers,width,length:kind.endsWith('HV')?320:180,land:rev==='A'?60:90};
  for(const [opts,ok] of [[{},true],[{land:c.land-1},false],[{land:c.land+1},true],[{length:c.length-1},false],[{length:c.length+1},true],...[1,2,3,4,6,7,8].map(i=>[{fault:F16.faults[i]},false])]){
   const {r}=fixture16({...c,...opts});if(r.pass!==ok)throw Error(JSON.stringify([c,opts,r]));pass++
  }
 }
 emit16({roundTrips:pass})
}else if(['build','check'].includes(process.argv[2])){
 const c={...F16.defaults,...JSON.parse(fs.readFileSync(process.argv[3],'utf8'))},base=process.argv[4];
 if(!base)throw Error('Provide config.json and a new output directory or a GDS to check.');
 let r;
 if(process.argv[2]==='build'){
  const f=fixture16(c);r=f.r;fs.mkdirSync(base);
  for(const [name,b] of Object.entries({'layout.gds':f.bytes,'reference.spice':F16.spice(c),'layout.spice':F16.spice(c,r),'result.json':JSON.stringify(r,null,2)}))fs.writeFileSync(base+'/'+name,b);
 }else{
  const z=fs.readFileSync(base);r=F16.evaluate(F16.read(z.buffer.slice(z.byteOffset,z.byteOffset+z.byteLength)),c)
 }
 emit16(r);if(!r.pass)process.exitCode=1
}else emit16({commands:['test','samples','build config.json NEW_DIR','check config.json layout.gds'],defaults:F16.defaults,defects:F16.faults});

