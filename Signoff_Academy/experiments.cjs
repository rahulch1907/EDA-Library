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

'use strict';
const Experiments17=(()=>{
 const specs=[],seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)),sum=a=>a.reduce((p,x)=>p+x,0),mean=a=>sum(a)/a.length,max=a=>Math.max(...a),min=a=>Math.min(...a),fmt=x=>+x.toFixed(4);
 const add=(name,goal,method,fields,calc)=>specs.push({name,goal,method,fields,calc});
 function run(id,p){
  const spec=specs[id];
  for(const [k,l,a,b,step] of spec.fields){let v=p[k];if(!Number.isFinite(v)||v<a||v>b||Math.abs((v-a)/step-Math.round((v-a)/step))>.00001)throw Error(l+' must be '+a+' to '+b+' in steps of '+step+'.')}
  const r=spec.calc(p);return {...r,success:r.checks.every(c=>c[1])}
 }
 const defaults=j=>Object.fromEntries(specs[j].fields.map(([k,,,,,v])=>[k,v]));
 function rng(seed){let n=seed;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return (n+.5)/4294967296}}
 function standard(rand){return Math.sqrt(-2*Math.log(rand()))*Math.cos(2*Math.PI*rand())}
 const csv=(header,rows)=>[header,...rows].map(r=>r.join(',')).join('\n')+'\n';
 add('Qualify a spacing rule','Recover the short and long M1 limits from the supplied clean and dirty controls. Protect legal equality and exempt same-net pairs.',
 'Rill exercise definition. Check gaps along projected, parallel edges. Switch limits at the breakpoint, inclusive. Equality is legal unless the inclusive-failure mutation is enabled. Compare expected polarity, missed detections and false alarms. The exported CSV contains the exact test matrix.',
 [['s','Short gap · nm',130,190,5,170],['l','Long gap · nm',190,270,5,210],['p','Breakpoint · nm',400,800,20,500],['mut','Fail equality · 0 or 1',0,1,1,1],['net','Exempt same net · 0 or 1',0,1,1,0]],
 ({s,l,p,mut,net})=>{
  const rows=[];for(const prl of [395,580,599,600,601,820])for(const gap of [149,159,160,161,200,229,230,231,275])for(const same of [0,1]){
   const expected=!same&&gap<(prl>=600?230:160),n=prl>=p?l:s,actual=!(same&&net)&&(mut?gap<=n:gap<n);
   rows.push([prl,gap,same,+expected,+actual,expected===actual?'OK':actual?'False alarm':'Miss'])
  }
  const a=rows.filter(x=>x.at(-1)==='Miss'),b=rows.filter(x=>x.at(-1)==='False alarm'),c=rows.filter(x=>x[2]&&x[4]);
  return {stats:{Probes:rows.length,Missed:a.length,False:b.length,'Same-net hits':c.length},columns:['PRL','Gap','Same net','Expected','Actual','Verdict'],rows:[...a,...b,...rows.filter(x=>x.at(-1)==='OK')],checks:[['No missed violations',!a.length],['No false alarms',!b.length],['Same-net controls clean',!c.length]],series:[['Passed',rows.length-a.length-b.length],['Missed',a.length],['False',b.length]],files:{'rule.txt':'IF '+(net?'different_net AND ':'')+'gap '+(mut?'<=':'<')+' (projection >= '+p+' ? '+l+' : '+s+') nm THEN report M1.S\n'}}
 });
 add('Recover a directional device','Find a valid extraction policy. Preserve the drift-side drain, isolate the bulk, recognize the HV option and reduce only electrically equivalent fingers.',
 'This fictional layout stores source, gate, drift-side drain and actual well net per finger. Directed devices use the drift terminal as D. With the wrong orientation D/S are reversed. The reference has a 2400 nm group in B1 and a 1200 nm group in B2. Width bias is applied per finger.',
 [['drift','Drain at drift · 0 or 1',0,1,1,0],['bulk','Preserve wells · 0 or 1',0,1,1,0],['hv','HV marker enabled · 0 or 1',0,1,1,1],['bias','Width offset · nm',-50,50,5,10],['merge','Merge equal keys · 0 or 1',0,1,1,1]],
 ({drift,bulk,hv,bias,merge})=>{
  const raw=[['S','EN','OUT','B1',1000],['S','EN','OUT','B1',1400],['S','EN','OUT','B2',1200]],groups=new Map();
  for(const [i,[s,g,d,b,w]] of raw.entries()){const k=[drift?d:s,g,drift?s:d,bulk?b:'B1',hv?'LDMOS':'CORE',merge?'':i].join(' ');groups.set(k,(groups.get(k)||0)+w+bias)}
  const rows=[...groups].map(([k,w])=>[...k.split(' ').slice(0,5),w]);
  const netlist=v=>['.SUBCKT DRIVER OUT EN S B1 B2',...v.map((a,i)=>'M'+i+' '+a.slice(0,5).join(' ')+' W='+a[5]+'n L=400n'),'.ENDS DRIVER',''].join('\n');
  const src=[['OUT','EN','S','B1','LDMOS',2400],['OUT','EN','S','B2','LDMOS',1200]],same=JSON.stringify(rows)===JSON.stringify(src);
  return {stats:{Fingers:3,Groups:rows.length,'Width · nm':sum(rows.map(t=>t[5])),LVS:same?'Match':'Mismatch'},columns:['D','G','S','B','Class','W · nm'],rows,series:rows.map((a,i)=>['M'+i,a[5]]),checks:[['Drift-side drain preserved',!!drift],['Separate bulk groups',!!bulk&&rows.length===2],['Correct model and exact group dimensions',same]],files:{'driver_ref.cdl':netlist(src),'driver_layout.cdl':netlist(rows),'islands.csv':csv(['source','gate','drift','well','widthNm'],raw)}}
 });
 add('Build a PDK release coupon','Generate a revision B MOS cell with total width 6 µm, no DRC violations, exact terminal correspondence and a gate area no larger than 1.2 µm².',
 'Rill 180 revision B uses a minimum standard length of 180 nm and requires 90 nm M1 landing. The comparison evaluates one flat active row with an implicit bulk. The package includes GDS, extracted and source SPICE, layer map and a KLayout standard gate check. Use Engineering studio → Foundry for the full mask controls.',
 [['n','Fingers',1,10,1,4],['w','Width · nm',500,3000,50,1200],['l','Length · nm',140,300,10,180],['land','M1 landing · nm',40,140,5,80],['open','Remove first cut · 0 or 1',0,1,1,1]],
 ({n,w,l,land,open})=>{
  const F=Rill16,c={...F.defaults,fingers:n,width:w,length:l,land,rev:'B',fault:open?'Open first contact':'None'},a=F.generate(c),bytes=F.stream(a),r=F.evaluate(F.read(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)),c),rows=r.devices.map((z,i)=>['M'+i,z.d,z.g,z.s,z.W,z.L]);
  const files={'layout.gds':bytes,'reference.spice':F.spice(c),'extracted.spice':F.spice(c,r),'config.json':JSON.stringify(c,null,2),'layers.csv':csv(['name','layer','datatype'],Object.entries(F.layers).map(([k,v])=>[k,v,0])),'markers.json':JSON.stringify({drc:r.markers,lvs:r.issues},null,2),'gate.drc':'source("layout.gds")\nreport("Core gate control", "gate.lyrdb")\ngate = input(2, 0) & input(5, 0)\ngate.width(0.180).output("GATE_L", "Minimum gate")\n'};
  return {stats:{'W · µm':w*n/1000,'Area · µm²':fmt(r.gateArea),DRC:r.markers.length,LVS:r.issues.length},columns:['MOS','D','G','S','W','L'],rows,layout:a,markers:r.markers,checks:[['Width equals 6 µm',w*n===6000],['Channel area ≤ 1.2 µm²',r.gateArea<=1.20000001],['No DRC findings',!r.markers.length],['All fingers connected',!r.issues.length]],files}
 });
 add('Separate mismatch from process spread','Meet 99% sampled yield within ±10 mV using a combined pair area of at most 10 µm². Then vary the random seed to check sensitivity.',
 'Synthetic matched pair. Each threshold has common Gaussian process shift plus an independent term σ = 4 mV / √(area per device). A deterministic proximity offset enters the second device. Subtraction cancels the common term. The displayed spread uses the population denominator. A finite experiment cannot certify field yield.',
 [['a','Area per device · µm²',1,10,1,2],['edge','Systematic offset · mV',0,10,1,6],['proc','Common σ · mV',0,40,1,15],['n','Samples',500,5000,500,2000],['seed','Seed',1,99,1,17]],
 ({a,edge,proc,n,seed})=>{
  const rand=rng(seed),s=4/Math.sqrt(a),hist=Array(9).fill(0),diff=[],rows=seq(n,i=>{let g=proc*standard(rand),x=g+s*standard(rand),y=g+s*standard(rand)+edge,d=y-x;diff.push(d);hist[Math.max(0,Math.min(8,Math.floor((d+14)/4)+1))]++;return [i,fmt(g),fmt(x),fmt(y),fmt(d),Math.abs(d)<=10?'Pass':'Fail']});
  const m=mean(diff),sigma=Math.sqrt(mean(diff.map(x=>(x-m)**2))),yieldPct=100*diff.filter(x=>Math.abs(x)<=10).length/n;
  return {stats:{'Mean · mV':fmt(m),'Pair σ · mV':fmt(sigma),'Yield · %':fmt(yieldPct),'Area · µm²':2*a},columns:['Sample','Common','V1 shift','V2 shift','Δ mV','Yield'],rows,series:hist.map((x,i)=>[i===0?'<−14':i===8?'≥14':String(-12+(i-1)*4),x]),checks:[['Sampled yield ≥ 99%',yieldPct>=99],['Pair area ≤ 10 µm²',2*a<=10]]}
 });
 add('Stabilize an electrothermal rail','Meet a 45 mV loss limit, a peak metal temperature of 105 °C and 6 mA per cut. Use at most 12 units of combined wire width and via cost.',
 'At 25 °C the wire resistance is 6 Ω divided by width. Apply 0.0039/K to the wire only. Add 2 Ω divided by via count. Each iteration uses T = ambient + θ × I²R, with I in amperes and θ in K/W. This steady-state example omits current crowding, transient behavior and foundry lifetime models.',
 [['width','Wire width · µm',1,12,1,2],['cuts','Via count',1,12,1,2],['ma','Load · mA',24,40,1,24],['ambient','Ambient · °C',25,100,5,85],['theta','Thermal R · K/W',1000,20000,500,8000]],
 ({width,cuts,ma,ambient,theta})=>{
  let t=ambient,r,rows=[],delta;for(let j=0;j<100;j++){r=6/width*(1+.0039*(t-25))+2/cuts;let v=ambient+theta*(ma/1000)**2*r;delta=Math.abs(v-t);rows.push([j,fmt(t),fmt(r),fmt(ma*r),fmt(v)]);t=v;if(delta<1e-8)break}
  return {stats:{'Loss · mV':fmt(ma*r),'Metal · °C':fmt(t),'mA / cut':fmt(ma/cuts),Cost:width+cuts},columns:['Step','Tin °C','Ω','mV','Tout °C'],rows,series:rows.map(a=>['#'+a[0],a[4]]),checks:[['Converged below 105 °C limit',delta<1e-8&&t<=105],['Loss ≤ 45 mV',ma*r<=45],['Each cut ≤ 6 mA',ma/cuts<=6],['Cost ≤ 12',width+cuts<=12]]}
 });

 add('Schedule a license-limited farm','Finish the full regression in 135 minutes or less, using no more than 16 cost units. Never skip a shard.',
 'Each job needs one slot, a fixed amount of RAM and one or more license tokens. FIFO waits for the head. Backfill takes the first job that fits. Longest-first sorts by duration before backfilling. Release simultaneous completions together. Fixed 32 GB pool. Cost is 2 per slot plus 1 per token.',
 [['slots','Worker slots',1,8,1,2],['tokens','Tokens',1,12,1,4],['policy','0 FIFO · 1 Backfill · 2 Longest',0,2,1,0]],
 ({slots,tokens,policy})=>{
  const jobs=[[40,3,9],[38,3,16],[35,2,11],[20,1,4],[20,2,10],[16,1,6],[36,2,11],[28,2,6],[21,3,10],[20,1,6],[28,2,10],[18,2,5],[14,1,5],[12,2,6],[26,1,4],[9,2,6],[10,1,4]].map(([dur,lic,gb],i)=>({id:i,dur,lic,gb}));
  let q=jobs.filter(x=>x.lic<=tokens),skip=jobs.length-q.length,t=0,active=[],rows=[],series=[],peak=0;
  if(policy===2)q.sort((a,b)=>b.dur-a.dur);
  while(q.length||active.length){active=active.filter(x=>x.end>t);let lic=sum(active.map(x=>x.lic)),gb=sum(active.map(x=>x.gb));
   while(q.length&&active.length<slots){const i=q.findIndex(x=>x.lic+lic<=tokens&&x.gb+gb<=32);if(i<0||!policy&&i>0)break;
    const [e]=q.splice(i,1);gb+=e.gb;lic+=e.lic;active.push({...e,end:t+e.dur});rows.push([e.id,t,t+e.dur,e.lic,e.gb]);peak=Math.max(peak,gb)
   }series.push([t+'m',lic]);if(active.length)t=min(active.map(x=>x.end))
  }
  const cost=2*slots+tokens;return {stats:{'Minutes':t,Rejected:skip,'Peak GB':peak,Cost:cost},columns:['ID','Start','Finish','Tokens','GB'],rows,series,checks:[['All 17 jobs admitted',skip===0],['Finish by minute 135',t<=135],['Cost ≤ 16',cost<=16]],files:{'jobs.json':JSON.stringify(jobs,null,2)}}
 });
 add('Characterize an inverter','Complete the full load and slew matrix under the area proxy. Meet 55 ps worst propagation delay and 110 ps worst output slew at 20 fF.',
 'This first-order inverter model uses Rn = 3500 / N Ω and Rp = 6200 / P Ω. Effective capacitance is load plus 0.55 × (N + P) fF. Each response begins at the input midpoint plus 0.2 × input slew. For an exponential response the 50% delay adds ln(2) RC and 20–80% slew is ln(4) RC. Export a synthetic Liberty table for practice only.',
 [['n','NMOS strength',1,6,1,1],['p','PMOS strength',1,8,1,2],['rc','R multiplier · %',90,120,5,100]],
 ({n,p,rc})=>{
  const slews=[5,20,40],loads=[2,8,20],rows=[];
  for(const s of slews)for(const l of loads){let k=(l+.55*(p+n))*rc/100/1000,a=k*6200/p,b=k*3500/n;rows.push([s,l,...[.2*s+a*Math.LN2,.2*s+b*Math.LN2,a*Math.log(4),b*Math.log(4)].map(fmt)])}
  const delay=max(rows.map(x=>max(x.slice(2,4)))),slew=max(rows.map(x=>max(x.slice(4))));
  const tables=['cell_rise','cell_fall','rise_transition','fall_transition'].map((t,i)=>'      '+t+'(arc3) { values ('+slews.map(s=>'"'+rows.filter(a=>a[0]===s).map(a=>a[i+2]).join(', ')+'"').join(', ')+'); }').join('\n');
  const lib='library(rill_lab) {\n time_unit : "1ps";\n capacitive_load_unit(1,ff);\n delay_model : table_lookup;\n slew_lower_threshold_pct_rise : 20;\n slew_upper_threshold_pct_rise : 80;\n slew_lower_threshold_pct_fall : 20;\n slew_upper_threshold_pct_fall : 80;\n input_threshold_pct_rise : 50;\n output_threshold_pct_rise : 50;\n input_threshold_pct_fall : 50;\n output_threshold_pct_fall : 50;\n lu_table_template(arc3) {\n    variable_1 : input_net_transition;\n    variable_2 : total_output_net_capacitance;\n    index_1("5, 20, 40");\n    index_2("2, 8, 20");\n }\n cell(INVLAB) {\n  area : '+(n+p)+';\n  pin(A) { direction : input; capacitance : '+fmt(.55*(n+p))+'; }\n  pin(Y) { direction : output; function : "!A";\n    timing() { related_pin : "A"; timing_sense : negative_unate;\n'+tables+'\n    }\n  }\n }\n}\n';
  return {stats:{'Max delay · ps':delay,'Max slew · ps':slew,Area:n+p,Measurements:36},columns:['Input ps','Load fF','Rise ps','Fall ps','Rise slew','Fall slew'],rows,series:rows.map(a=>[a[0]+'/'+a[1],max(a.slice(2,4))]),checks:[['Delay ≤ 55 ps',delay<=55],['Slew ≤ 110 ps',slew<=110],['Strength sum ≤ 8',n+p<=8]],files:{'INVLAB.lib':lib}}
 });
 add('Register two stacked dies','Recover a mirrored and rotated die from four named fiducials. Align all 24 nets with zero residual and correct lane identities.',
 'Points are in integer µm. Mirror X about x = 200 before counterclockwise rotation about (200,200). Add a translation after rotation. The independent substrate map is indexed by lane ID. Manhattan residual uses the expected matching lane, even if another lane is nearby.',
 [['mirror','Mirror X · 0 or 1',0,1,1,0],['turn','Quarter turns',0,3,1,0],['x','X shift · µm',-80,80,5,0],['y','Y shift · µm',-80,80,5,0],['reverse','Reverse lanes · 0 or 1',0,1,1,0]],
 ({mirror,turn,x,y,reverse})=>{
  const a=seq(24,i=>[60+55*(i%6),80+70*Math.floor(i/6)]),b=a.map(([u,v])=>[430-v,380-u]);
  const rows=a.map(([u,v],i)=>{let p=(mirror?400-u:u)-200,q=v-200;for(let j=0;j<turn;j++)[p,q]=[-q,p];let dx=200+p+x,dy=200+q+y,[m,n]=b[reverse?23-i:i];return ['B'+i,u,v,dx,dy,m,n,Math.abs(m-dx)+Math.abs(n-dy)]});
  return {stats:{Bumps:24,Aligned:rows.filter(t=>!t[7]).length,'Worst · µm':max(rows.map(t=>t[7])),'Mean · µm':fmt(mean(rows.map(t=>t[7])))},columns:['ID','Die X','Die Y','X′','Y′','Pad X','Pad Y','Error'],rows,points:rows,checks:[['Lane order preserved',!reverse],['All pads aligned',rows.every(t=>!t[7])]]}
 });
 add('Train a failure predictor','Train a logistic classifier on a synthetic corpus of EDA blocks. Catch at least 85% of failures on validation designs and keep false positives at or below 12. Compare the holdout result only after choosing the threshold.',
 'Three disjoint family sets are used. Train on 300 examples using gradient descent with a bias and two standardized features, congestion index and via stress. Tune on 150 validation examples. Freeze the decision before inspecting a further 150 examples. Export the model and fixed split for audit. The label uses noisy generated features, never a signoff decision.',
 [['epochs','Training epochs',1,160,1,5],['threshold','Threshold · %',10,90,1,80],['penalty','L2 penalty · %',0,20,1,5],['feature','Use via stress · 0 or 1',0,1,1,0]],
 ({epochs,threshold,penalty,feature})=>{
  let rand=rng(62),sig=z=>1/(1+Math.exp(-z)),w=[0,0,0],loss=[],all=seq(600,i=>{let c=2*rand()-1,v=2*rand()-1;return {group:Math.floor(i/30),c,v,label:+(3*c+2*v+.6*standard(rand)>.7)}}),train=all.slice(0,300);
  const m=[mean(train.map(a=>a.c)),mean(train.map(a=>a.v))],sd=[0,1].map((j)=>Math.sqrt(mean(train.map(a=>((j?a.v:a.c)-m[j])**2))));
  const vec=a=>[1,(a.c-m[0])/sd[0],feature*(a.v-m[1])/sd[1]],predict=a=>sig(sum(vec(a).map((x,i)=>x*w[i])));
  for(let epoch=1;epoch<=epochs;epoch++){let g=[0,0,0],err=0;for(let a of train){let p=predict(a);err-=Math.log(a.label?p:1-p);vec(a).forEach((v,k)=>g[k]+=(p-a.label)*v)}
   loss.push([String(epoch),fmt(err/train.length)]);w=w.map((x,j)=>x-.45*(g[j]/train.length+(j?x*penalty/100:0)))
  }
  function score(rows){let tp=0,fp=0,fn=0;for(let a of rows)if(predict(a)>=threshold/100){if(a.label)tp++;else fp++}else if(a.label)fn++;
   return {tp,fp,fn,recall:fmt(100*tp/(tp+fn||1)),precision:fmt(100*tp/(tp+fp||1)),f1:fmt(2*tp/(2*tp+fp+fn||1))}}
  const a=score(all.slice(300,450)),holdout=score(all.slice(450)),rows=all.slice(300,450).map(t=>[t.group,fmt(t.c),fmt(t.v),t.label,fmt(predict(t)),+(predict(t)>=threshold/100)]);
  return {stats:{'Recall %':a.recall,'Precision %':a.precision,'False hits':a.fp,'F1':a.f1},columns:['Family','Congestion','Via stress','Label','Score','Flag'],rows,series:loss,holdout,checks:[['Validation recall ≥ 85%',a.recall>=85],['False hits ≤ 12',a.fp<=12],['Both features enabled',feature===1]],files:{'corpus.csv':csv(['group','congestion','viaStress','failure','split'],all.map((t,i)=>[t.group,t.c,t.v,t.label,i<300?'train':i<450?'validation':'test'])),'model.json':JSON.stringify({weights:w,means:m,stdev:sd,threshold:threshold/100,feature},null,2)}}
 });
 return {specs,run,defaults}
})();


const fs17=require('node:fs'),path17=require('node:path'),lab17=Experiments17;
const example17=[[160,230,600,0,1],[1,1,1,0,1],[5,1200,180,90,0],[4,0,15,2000,17],[6,4,24,85,8000],[4,8,2],[2,3,100],[1,1,30,-20,0],[90,40,1,1]];
if(process.argv[2]==='list')lab17.specs.forEach((s,i)=>console.log(i+1,s.name,s.fields));
else if(process.argv[2]==='examples'){
 lab17.specs.forEach((s,i)=>{const p=Object.fromEntries(s.fields.map(([k],j)=>[k,example17[i][j]]));const r=lab17.run(i,p);
 if(!r.success)throw Error(s.name+' failed');console.log(s.name,p,r.stats)})
}else if(process.argv[2]==='run'){
 const i=Number(process.argv[3])-1,folder=process.argv[4],file=process.argv[5],spec=lab17.specs[i];
 if(!spec||!folder)throw Error('Choose an experiment from 1 to 9 and a new folder.');
 const p=file?JSON.parse(fs17.readFileSync(file,'utf8')):lab17.defaults(i);
 const {files={},...r}=lab17.run(i,p);
 fs17.mkdirSync(folder);
 for(const [k,v] of Object.entries({...files,'parameters.json':JSON.stringify(p,null,2),'experiment.json':JSON.stringify(r,null,2)}))fs17.writeFileSync(path17.join(folder,k),v);
 console.log(r.stats,r.checks);if(!r.success)process.exitCode=1
}else console.log('Use list, examples or run ID NEW_DIRECTORY [parameters.json].')
