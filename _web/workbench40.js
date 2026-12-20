'use strict';
const Workshop40=(()=>{
 const {ok,clone}=Department40;
 const bool=['AND','OR','NOT'];
 function render(ops,lang){
  const lines=[];
  ops.forEach((o,i)=>{
   const {kind:k,out:x,args:a}=o;
   if(k==='MAP'){
    const [l,d]=o.pair.split('/'),n=100+i;
    if(lang==='PXL')lines.push(x+' = assign({{'+l+', '+d+'}});');
    else if(lang==='PVL')lines.push('layer_map '+l+' -datatype '+d+' '+n+';','layer_def '+x+' '+n+';');
    else lines.push('LAYER MAP '+l+' DATATYPE '+d+' '+n,'LAYER '+x+' '+n)
   }else if(bool.includes(k)){
    lines.push(lang==='PXL'?x+' = '+k.toLowerCase()+'('+a.join(', ')+');':lang==='PVL'?(k==='OR'?'cat':k.toLowerCase())+' '+a.join(' ')+' '+x+';':x+' = '+k+' '+a.join(' '))
   }else lines.push('// @'+k+' '+a.join(' ')+(o.limit?' '+o.cmp+' '+o.limit:''))
  });
  return lines.join('\n')
 }
 const describe=o=>o?[o.kind,o.pair,...(o.args||[]),o.cmp,o.limit].filter(x=>x!=null).join(' '):'—';
 function changes(a,b){
  const affected=new Set(),rows=[];
  for(const x of new Set([...a,...b].map(o=>o.out))){
   const before=a.find(v=>v.out===x),now=b.find(v=>v.out===x);
   if(describe(before)!==describe(now)){affected.add(x);rows.push([x,describe(before),describe(now)])}
  }
  for(const o of b)if(o.args?.some(k=>affected.has(k)))affected.add(o.out);
  return {rows,affected:[...affected]}
 }
 const equal=(a,b)=>!Rules8.combine(a,b,'NOT').length&&!Rules8.combine(b,a,'NOT').length;
 function mutants(ops,cells){
  const results=[],base=cells.map(c=>Rules8.execute(ops,c).boxes);
  function add(i,name,patch){
   const v=clone(ops);Object.assign(v[i],patch);
   const caught=[],invalid=[];
   cells.forEach((c,j)=>{
    try{if(!equal(base[j],Rules8.execute(v,c).boxes))caught.push(c.name)}catch{invalid.push(c.name)}
   });
   results.push({change:ops[i].out+' · '+name,caught,invalid,ops:v})
  }
  ops.forEach((o,i)=>{
   if(o.kind==='MAP')add(i,'drop mapping',{pair:'32767/32767'});
   if(bool.includes(o.kind))for(const k of bool)if(k!==o.kind)add(i,o.kind+' → '+k,{kind:k});
   if(o.kind==='NOT'||o.kind==='inside')add(i,'swap inputs',{args:o.args.slice().reverse()});
   if(['inside','interact','disjoint'].includes(o.kind))add(i,'invert relation',{kind:o.kind==='disjoint'?'interact':'disjoint'});
   if(o.limit){
    add(i,'toggle equality',{cmp:o.cmp==='<'?'<=':'<'});
    for(const d of [-1,1])if(o.limit+d>0&&o.limit+d<=99999)add(i,'threshold '+(d>0?'+1':'−1'),{limit:o.limit+d})
   }
  });
  return results
 }
 function coverage(ops,cells){
  const results=cells.map(c=>Rules8.execute(ops,c));
  return ops.map((o,i)=>{
   const steps=results.map(r=>r.steps[i]),empty=steps.filter(s=>!s.boxes.length).length;
   const need=[];
   if(!empty)need.push('empty output');if(empty===steps.length)need.push('nonempty output');
   if(o.limit)for(const n of [o.limit-1,o.limit,o.limit+1])if(!results.some(r=>r.measurements.some(x=>x.value===n)))need.push('value '+n);
   return {name:o.out,empty,hit:steps.length-empty,need}
  })
 }
 function play(a,b,k){
  const overlap=[0,1].map(i=>Math.min(a[i+2],b[i+2])-Math.max(a[i],b[i]));
  const gap=Math.hypot(...overlap.map(v=>Math.max(0,-v)));
  const area=Rules8.area(Rules8.combine([a],[b],'AND')),margin=Math.min(a[0]-b[0],a[1]-b[1],b[2]-a[2],b[3]-a[3]);
  const boxes=bool.includes(k)?Rules8.combine([a],[b],k):k==='INSIDE'?margin>=0?[a]:[]:k==='TOUCH'?Math.min(...overlap)===0&&Math.max(...overlap)>0?[a]:[]:area?[a]:[];
  return {boxes,area,margin,gap,projection:Math.max(0,...overlap)}
 }
 function parseReport(text,spec){
  ok(text.length<=1800000,'Limit text to 1.8 million characters.');
  const lines=text.trim().split(/\r?\n/),seen=new Set(),out=[],ignored=[];
  ok(lines.length<=10001,'Use at most 10,000 records.');
  const {delimiter,columns,flag,skip}=spec;
  const split=s=>delimiter==='space'?s.trim().split(/\s+/):s.split(delimiter).map(x=>x.trim());
  const keys=split(columns).map(x=>x.toLowerCase()),index=keys.indexOf('id'),value=keys.indexOf('status'),want=keys.indexOf('expected');
  ok(index>=0&&value>=0&&new Set(keys).size===keys.length,'Assign unique fields including id and status.');
  const flags=flag.toUpperCase().split(/[\s,]+/).filter(Boolean);
  ok(flags.length,'Enter the words that indicate a failure.');
  for(const [i,l] of lines.entries()){
   if(!i&&skip||!l.trim())continue;
   const parts=split(l),id=parts[index],v=parts[value]?.toUpperCase();
   if(!/^[A-Za-z0-9_][A-Za-z0-9_.-]{0,62}$/.test(id||'')||!v||!(flags.includes(v)||['0','OK','MATCH','PASS','CLEAN','CLEAR'].includes(v))||want>=0&&!['0','1'].includes(parts[want])){ignored.push(i+1);continue}
   ok(!seen.has(id),'Duplicate ID on line '+(i+1)+'.');seen.add(id);
   out.push({id,expected:want>=0&&parts[want]==='1',observed:flags.includes(v),line:i+1})
  }
  ok(out.length&&out.length<=5000,'Parse 1–5,000 valid rows. Check the separator, field names and flag words.');
  return {rows:out,ignored}
 }
 function logs(text){
  ok(text.length<=1800000,'Use at most 1.8 million characters.');
  const by=new Map();
  text.split(/\r?\n/).forEach((s,i)=>{
   const m=s.match(/\b(FATAL|ERROR|WARN(?:ING)?|FAIL(?:ED)?|MISMATCH|REVIEW|SHORT|OPEN)\b/i);if(!m)return;
   const code=s.slice(m.index).replace(/0x[\da-f]+|\b(?:cell|inst|net|pv\d+_c)[_-]?\d+\b|\d+(?:\.\d+)?/gi,'#').replace(/\s+/g,' ').trim().toUpperCase().slice(0,180);
   if(!by.has(code))by.set(code,{code,lines:[],example:s.slice(0,500)});
   by.get(code).lines.push(i+1)
  });return [...by.values()].sort((a,b)=>b.lines.length-a.lines.length)
 }
 function minimize(items,test){
  ok(test(items),'The original input does not reproduce the selected failure.');
  let keep=items.slice(),size=2,checks=1;
  while(keep.length>1&&checks<=3000){
   const step=Math.ceil(keep.length/size);let changed=false;
   for(let i=0;i<keep.length;i+=step){
    const rest=keep.slice(0,i).concat(keep.slice(i+step));checks++;
    if(rest.length&&test(rest)){keep=rest;size=Math.max(2,size-1);changed=true;break}
   }
   if(!changed){if(size>=keep.length)break;size=Math.min(size*2,keep.length)}
  }
  return {keep,checks,limited:checks>3000}
 }
 function qualify(base,rows,waivers,date){
  const ids=new Set(),bad=[];
  const changes=BenchX.delta(base,rows),today=date.slice(0,10);
  for(const l of waivers.trim().split(/\r?\n/).filter(Boolean)){
   const [id,until,...words]=l.split(','),day=new Date(until);
   if(!rows.some(r=>r.id===id&&r.expected!==r.observed)||!words.join().trim()||!Number.isFinite(+day)||day.toISOString().slice(0,10)!==until||until<today||ids.has(id))bad.push(l);
   else ids.add(id)
  }
  const blocks=changes.filter(x=>['Spec change','Added','Missing'].includes(x.state)||(['Regression','Unresolved'].includes(x.state)&&!ids.has(x.id)));
  return {ready:!!base.length&&!bad.length&&!blocks.length,bad,blocks,waived:[...ids],changes,coverage:Math.round(100*changes.filter(x=>x.base!=null&&x.current!=null).length/Math.max(1,base.length))}
 }
 function bucket(path){
  const ext=path.toLowerCase().split('.').pop();
  return ({py:'Python',sh:'Shell',bash:'Shell',tcl:'Tcl',svrf:'Rules',pvl:'Rules',pxl:'Rules',rs:'Rules',gds:'Layout',gdsii:'Layout',oas:'Layout',spice:'Netlists',sp:'Netlists',cir:'Netlists',cdl:'Netlists',v:'RTL',sv:'RTL',pdf:'Documents',txt:'Documents',md:'Documents',csv:'Reports',rpt:'Reports',log:'Reports',json:'Reports',zip:'Archives',gz:'Archives'})[ext]||'Other'
 }
 function inventory(files){
  const groups=new Map(),hashes=new Map();
  let size=0;
  for(const f of files){
   const kind=bucket(f.path);size+=f.size;
   groups.set(kind,(groups.get(kind)||0)+f.size);
   if(f.sha256&&f.size){const k=f.sha256+'_'+f.size;if(!hashes.has(k))hashes.set(k,[]);hashes.get(k).push(f)}
  }
  const duplicates=[...hashes.values()].filter(a=>a.length>1);
  return {size,groups:[...groups].sort((a,b)=>b[1]-a[1]),duplicates,extra:duplicates.reduce((a,r)=>a+r[0].size*(r.length-1),0)}
 }
 function compareFiles(a,b){
  const A=new Map(a.map(x=>[x.path,x])),B=new Map(b.map(x=>[x.path,x]));
  return [...new Set([...A.keys(),...B.keys()])].map(k=>{
   const x=A.get(k),y=B.get(k);
   return {path:k,status:!x?'Added':!y?'Missing':x.size!==y.size?'Changed':!x.sha256||!y.sha256?'Unchecked':x.sha256===y.sha256?'Verified':'Changed'}
  })
 }
 const operations=['ID prefix','Differences','New failures','Only flagged','Sort by ID','Reverse order','First N'];
 function runFlow(input,baseline,config){
  const {steps,prefix,limit}=config;
  ok(Array.isArray(steps)&&steps.every(x=>operations.includes(x))&&new Set(steps).size===steps.length&&typeof prefix==='string'&&prefix.length<64&&Number.isInteger(limit)&&limit>0&&limit<=5000,'Use valid report steps and a limit of 1 to 5000.');
  const ref=new Map(baseline.map(x=>[x.id,x])),events=[];
  let rows=input.slice();
  for(const op of steps){
   const from=rows.length;
   if(op==='ID prefix')rows=rows.filter(r=>r.id.startsWith(prefix));
   if(op==='Differences')rows=rows.filter(r=>r.expected!==r.observed);
   if(op==='Only flagged')rows=rows.filter(r=>r.observed);
   if(op==='New failures')rows=rows.filter(r=>{const x=ref.get(r.id);return x&&x.expected===r.expected&&x.observed===x.expected&&r.observed!==r.expected});
   if(op==='Sort by ID')rows.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
   if(op==='Reverse order')rows.reverse();
   if(op==='First N')rows=rows.slice(0,limit);
   events.push({op,from,to:rows.length})
  }
  return {rows,events}
 }
 return {runFlow,operations,render,changes,mutants,coverage,play,parseReport,logs,minimize,qualify,bucket,inventory,compareFiles}
})();

