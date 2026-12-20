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
