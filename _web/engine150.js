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
