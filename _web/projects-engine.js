'use strict';
// Same deterministic checks in the page and the local command-line tool.
function analyze15(id,source){
 const need=(v,msg)=>{if(!v)throw Error(msg)};
 need(typeof source==='string'&&source.trim().length&&source.length<=65536&&!source.includes('\0'),'Use 1 to 65,536 text characters.');
 const text=source.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim();
 const evidence=[];let summary='',flags=0;
 const add=(issue,location,detail)=>{if(issue)flags++;evidence.push([issue||'OK',String(location),String(detail)])};
 const parts=text.split(/\n[ \t]*---[ \t]*\n/);
 const pair=()=>{need(parts.length===2&&parts.every(x=>x.trim()),'Separate two complete input blocks with --- on a line of its own.');return parts};
 const num=(v,min=0,max=1000000)=>{need(/^-?\d+$/.test(v)&&Number(v)>=min&&Number(v)<=max,'Expected an integer from '+min+' to '+max+'.');return Number(v)};
 const table=(s,header)=>{
  const [h,...rows]=s.trim().split('\n').map(v=>v.trim()).filter(Boolean);
  need(h===header&&rows.length&&rows.length<=300,'Expected header '+header+' and 1–300 unquoted rows.');
  return rows.map((line,i)=>{
   const row=line.split(',').map(x=>x.trim());
   need(row.length===h.split(',').length&&row.every(x=>/^[A-Za-z0-9_./:+@#\[\]!-]{1,90}$/.test(x)),'Invalid fields on row '+(i+2)+'.');
   return row
  })
 };
 const group=(rows,key)=>{
  const bins=new Map();for(const r of rows){const k=key(r);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(r)}return bins
 };
 const index=rows=>{
  const m=new Map();for(const [k,...v] of rows){need(!m.has(k),'Duplicate key '+k);m.set(k,v)}return m
 };
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const status=s=>{need(['PASS','FAIL','SKIP','ERROR'].includes(s),'Expected PASS, FAIL, SKIP or ERROR.');return s};
 if(id==='inventory'){
  const [net,spec]=pair(),db=PV7.flatten(net),expected=index(table(spec,'kind,expected'));
  const items=group(db.devices,d=>d.kind==='M'?d.model:d.kind);
  for(const k of new Set([...expected.keys(),...items.keys()])){
   const list=items.get(k)||[],count=num(expected.get(k)?.[0]??'0');
   add(list.length!==count?'Count':'',k,list.length+' cards, expected '+count+' · '+(list.map(x=>x.name).join(', ')||'absent'))
  }
  summary=db.top+' · '+db.instances.length+' expanded scopes · '+db.devices.length+' leaf cards'
 }else if(id==='syntax'){
  try{
   const db=PV7.flatten(text);
   for(const d of db.devices)add('',d.name,'Line '+d.sources[0].line+' · '+d.kind+' '+d.nets.join(' '));
   summary='Parsed '+db.top+' · '+db.devices.length+' leaf cards'
  }catch(e){add('Parse','Input',e.message);summary='Expansion stopped at the first error'}
 }else if(id==='masters'){
  const defs=new Map(),calls=[];let scope='';let i=0;
  for(const raw of text.split('\n')){
   i++;const s=raw.replace(/;.*$/,'').trim();if(!s||s[0]==='*')continue;
   const [op,...args]=s.split(/\s+/),kind=op.toUpperCase();
   if(kind==='.SUBCKT'){need(!scope&&args.length&&!defs.has(args[0]),'Check the definition on line '+i);scope=args[0];defs.set(scope,args.length-1)}
   else if(kind==='.ENDS'){need(scope&&(!args.length||args[0]===scope),'Wrong .ENDS at line '+i);scope=''}
   else if(kind[0]==='X'){
    need(args.length&&!args.some(x=>x.includes('=')),'Use an X call without parameters.');const master=args.pop();if(args.at(-1)==='/')args.pop();
    calls.push([scope+'/'+op,master,args.length,i])
   }else need(/^[MRC]/.test(kind)||kind==='.END','Use explicit, single-line calls and local definitions.')
  }
  need(!scope&&calls.length,'Close all definitions and include at least one call.');
  for(const [path,m,n,line] of calls)add(!defs.has(m)?'Missing':n!==defs.get(m)?'Arity':'',path+' · L'+line,m+' · '+n+' nodes · '+(defs.has(m)?defs.get(m)+' pins':'definition unavailable'));
  summary=calls.length+' calls · '+defs.size+' local definitions'
 }else if(id==='ports'){
  const [a,b]=pair().map(x=>PV7.flatten(x));
  need(a.pins.length&&b.pins.length,'Provide two .SUBCKT roots with explicit pins.');
  if(a.top!==b.top)add('Top',a.top,b.top);
  for(let i=0;i<Math.max(a.pins.length,b.pins.length);i++)add(a.pins[i]!==b.pins[i]?'Order':'','Slot '+(i+1),(a.pins[i]||'missing')+' → '+(b.pins[i]||'missing'));
  summary='Ordered root interfaces · '+a.top+' and '+b.top
 }else if(id==='properties'){
  const [a,b]=pair().map(v=>new Map(PV7.flatten(v).devices.filter(x=>x.kind==='M').map(d=>[d.name,d])));
  need(a.size&&b.size,'Each side needs at least one MOS card.');
  for(const path of new Set([...a.keys(),...b.keys()])){
   const x=a.get(path),y=b.get(path);
   if(!x||!y){add('Unpaired',path,x?'Missing on candidate':'New on candidate');continue}
   if(!same(x.nets,y.nets))add('Terminals',path,x.nets.join(' ')+' → '+y.nets.join(' '));
   if(x.model!==y.model)add('Model',path,x.model+' → '+y.model);
   for(const k of ['W','L','M','NF']){
    const scale=['W','L'].includes(k)?1e9:1,ref=x.props[k],now=y.props[k],delta=(now-ref)*100/ref;
    const fmt=v=>Number((v*scale).toPrecision(9));
    add(ref!==now?'Delta':'',path+' · '+k,fmt(ref)+' → '+fmt(now)+(scale===1?'':' nm')+' · '+Number(delta.toPrecision(6))+'%')
   }
  }
  summary='Same-path MOS audit · exact W, L, M and NF'
 }else if(id==='reduce'){
  const [a,b]=pair(),strict=PV7.compare(a,b),z=PV7.compare(a,b,{parallel:true,series:true});
  for(const [i,side] of z.sides.entries())for(const step of side.steps)add('',(i?'Candidate':'Reference')+' · '+step.mode,step.name+' · '+JSON.stringify(step.props));
  add(z.state==='Match'?'':'Review','After reduction',z.state+' · '+z.findings.map(f=>f.detail).join(' '));
  summary='Strict '+strict.state+' · reduced '+z.state
 }else if(id==='islands'){
  const data=table(text,'terminal,schematic,extracted');index(data);
  for(const [n,m,label] of [[1,2,'Split'],[2,1,'Merge']]){
   for(const [net,rows] of group(data,x=>x[n])){
    const bins=group(rows,x=>x[m]);
    add(bins.size>1?label:'',label+' test · '+net,[...bins].map(([k,v])=>k+' ('+v.map(t=>t[0]).join(', ')+')').join(' · '))
   }
  }
  summary=data.length+' aligned endpoints · two directions'
 }else if(id==='paths'){
  const z=hierarchy10(...pair());
  for(const v of z.issues)add('Contract',v.path+' · '+v.field,v.from+' → '+v.to+' · lines '+v.left+' / '+v.right);
  if(!z.issues.length)add(z.flat==='Match'?'':'Topology','Expanded circuit',z.flat);
  summary=z.nodes.length+' scopes · flat comparison '+z.flat
 }else if(id==='logs'){
  const z=PV7.report(text);
  for(const v of z.evidence)add(v.flag?'Investigate':'','L'+v.line+' · '+v.kind,v.text);
  const records=text.split('\n').filter(x=>/^RESULT\b/i.test(x.trim()));
  const ok=records.length===1&&/^RESULT PASS$/i.test(records[0].trim())&&text.endsWith(records[0]);
  add(ok?'':'Incomplete','Final verdict',ok?'Explicit training PASS':'Require exactly one final RESULT PASS and reconcile earlier evidence.');
  if(z.total>z.evidence.length)add('Limit','Evidence','Use a smaller section to see all findings.');
  summary=z.tool+' · '+z.total+' evidence lines · review only'
 }else if(id==='batch'){
  const jobs=text.split(/\n===\n/);need(jobs.length<=30,'Use up to 30 jobs.');const ids=new Set();
  for(const job of jobs){
   const [key,...body]=job.trim().split('\n');need(/^JOB [\w.-]+$/.test(key)&&!ids.has(key),'Give every job a unique JOB name.');ids.add(key);
   try{
    const decks=body.join('\n').split(/\n---\n/);need(decks.length===2,'Expected two decks.');
    const z=PV7.compare(...decks);
    add(z.state==='Match'?'':z.state,key,z.findings[0]?.detail||z.state)
   }catch(e){add('Error',key,e.message)}
  }
  summary=jobs.length+' independent circuit comparisons'
 }else if(id==='delta'){
  const [before,after]=pair().map(v=>index(table(v,'cell,status')));
  for(const cell of new Set([...before.keys(),...after.keys()])){
   const a=before.has(cell)?status(before.get(cell)[0]):'Absent',b=after.has(cell)?status(after.get(cell)[0]):'Absent';
   add(b==='Absent'?'Missing':b==='PASS'?'':a==='PASS'?'Regression':'Review',cell,a+' → '+b)
  }
  summary='Baseline '+before.size+' · candidate '+after.size+' jobs'
 }else if(id==='publish'){
  const rows=table(text,'job,status,revision,required,issues');index(rows);
  for(const [job,state,actual,want,n] of rows){
   const errors=[status(state)!=='PASS'&&state,actual!==want&&'stale revision',num(n)>0&&n+' open issues'].filter(Boolean);
   add(errors.length?'Hold':'',job,errors.join(' · ')||'PASS · '+actual)
  }
  summary=(flags?'Hold':'Ready for review')+' · '+rows.length+' declared jobs'
 }else if(id==='coverage'){
  const rows=table(text,'rule,case,expected,observed');index(rows.map(([r,c])=>[r+'|'+c]));
  for(const [rule,tests] of group(rows,r=>r[0])){
   for(const kind of ['PASS','FAIL'])if(!tests.some(r=>r[2]===kind))add('Missing',rule,kind+' control absent');
   for(const [,name,expected,observed] of tests){
    need(['PASS','FAIL'].includes(expected),'Use PASS or FAIL for control expectations.');
    add(status(observed)!==expected?'Unexpected':'',rule+' · '+name,expected+' → '+observed)
   }
  }
  summary=rows.length+' control runs · paired coverage'
 }else if(['duplicates','changes','clusters','hotspots'].includes(id)){
  const [base,now]=id==='changes'?pair():[PV7.header,text],z=PV7.drc(base,now,50);
  need(z.rows.length&&z.rows.length<=600,'Use 1–600 markers across both inputs.');
  const box=r=>[r.x1,r.y1,r.x2,r.y2].join(','),key=r=>[r.cell,r.rule,r.layer].join(' / ');
  if(id==='changes'){
   for(const r of z.rows)add(r.status==='New'?'New':'',key(r),r.status+' · '+box(r));
   for(const warning of z.warnings)add('Scope','Comparison',warning);
   summary=z.counts.new+' new · '+z.counts.existing+' retained · '+z.counts.removed+' removed'
  }else{
   const bins=group(z.rows,r=>id==='duplicates'?key(r)+' '+box(r):id==='clusters'?r.cluster:key(r));
   for(const [label,rows] of [...bins].sort((a,b)=>b[1].length-a[1].length)){
    const n=rows.length,limit=id==='duplicates'?2:3;
    add(n>=limit?(id==='duplicates'?'Duplicate':'Hotspot'):'',id==='clusters'?key(rows[0])+' · #'+label:label,n+' markers · lines '+rows.map(v=>v.line).join(', '))
   }
   summary=z.rows.length+' markers · '+bins.size+' groups'
  }
 }else if(id==='waivers'){
  const [head,body]=pair();
  const valid=s=>{need(/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s,'Use a valid YYYY-MM-DD date.');return s};
  const date=valid(head.trim()),items=table(body,'id,cell,rule,approved_cell,approved_rule,expiry');
  index(items);
  for(const [name,c,r,ac,ar,until] of items){
   const why=[c!==ac&&'cell differs',r!==ar&&'rule differs',valid(until)<date&&'expired'].filter(Boolean);
   add(why.length?'Review':'',name,c+' / '+r+' · '+(why.join(', ')||'in scope through '+until))
  }
  summary='Waiver scope at '+date+' · no results suppressed'
 }else if(['width','spacing','enclosure','area','density'].includes(id)){
  const [params,body]=pair(),limit=num(params.trim(),1,id==='density'?100:1000000);
  const shapes=table(body,'layer,x1,y1,x2,y2');need(shapes.length<=80,'Limit each layout to 80 rectangles.');
  const by=new Map();
  for(const [layer,...coords] of shapes){
   const r=coords.map(x=>num(x,-1000000));need(r[0]<r[2]&&r[1]<r[3],'Each rectangle needs positive dimensions.');
   if(!by.has(layer))by.set(layer,[]);by.get(layer).push(r)
  }
  const requireLayer=k=>{need(by.has(k),'Missing layer '+k);return by.get(k)};
  const a=requireLayer('M1'),size=r=>(r[2]-r[0])*(r[3]-r[1]);
  need([...by.keys()].every(k=>['M1',...({enclosure:['M2','V1'],density:['WINDOW']}[id]||[])].includes(k)),'Unexpected layer for this project.');
  if(id==='density'){
   const covered=Rules8.combine(a,[],'OR');
   for(const w of requireLayer('WINDOW')){
    const filled=Rules8.area(Rules8.combine(covered,[w],'AND')),total=size(w);
    add(filled*100<total*limit?'Underfill':'',w.join(','),filled+' / '+total+' nm² · '+(100*filled/total).toFixed(3)+'%')
   }
  }else if(id==='area'){
   for(const r of a)add(size(r)<limit?'Small':'',r.join(','),size(r)+' nm² · deficit '+Math.max(0,limit-size(r)))
  }else{
   const measure=(kind,x,y,label)=>{
    const ops=[{kind:'MAP',pair:'x',out:'A'},{kind:'MAP',pair:'y',out:'B'},{kind,args:['A','B'],cmp:'<',limit,out:'OUT',line:1}];
    const z=Rules8.execute(ops,{layers:{x,y}});
    for(const m of z.measurements)add(m.flagged?m.label:'',label+' · '+m.box.join(','),m.value==null?'Uncovered':m.value+' nm · margin to limit '+(m.value-limit)+' nm');
    if(!z.measurements.length)add('',label,'No qualifying facing pairs')
   };
   if(id==='enclosure')for(const layer of ['M1','M2'])measure('enclose',requireLayer('V1'),requireLayer(layer),layer);
   else measure(id==='spacing'?'space':'width',a,[],'M1')
  }
  summary=shapes.length+' rectangles · limit '+limit+(id==='density'?'%':id==='area'?' nm²':' nm')
 }else if(id==='boundary'){
  const data=table(text,'rule,limit,measured,observed');
  for(const [key,rows] of group(data,r=>r[0])){
   const lim=num(rows[0][1],1),set=new Set();
   for(const [,l,v,observed] of rows){
    const value=num(v);need(num(l)===lim&&!set.has(value),'Use one limit and distinct measurements per rule.');set.add(value);
    const expected=value<lim?'FAIL':'PASS';add(status(observed)===expected?'':'Boundary',key+' · '+value+' nm','Expected '+expected+' · observed '+observed)
   }
   for(const k of [lim-1,lim,lim+1])if(!set.has(k))add('Missing',key,k+' nm control absent')
  }
  summary='Strict minimum · equality passes'
 }else if(id==='release'){
  const data=table(text,'cell,rule,baseline,retained,new,removed,current,reviewed');
  index(data.map(([c,r])=>[c+'|'+r]));
  for(const [cell,rule,...fields] of data){
   const [base,retained,fresh,removed,current,reviewed]=fields.map(n=>num(n));
   const fail=[base!==retained+removed&&'baseline unbalanced',current!==fresh+retained&&'current unbalanced',reviewed>fresh&&'review count invalid',fresh>reviewed&&(fresh-reviewed)+' new markers unreviewed'].filter(Boolean);
   add(fail.length?'Hold':'',cell+' / '+rule,fail.join(' · ')||current+' current · '+removed+' resolved')
  }
  summary=flags?'Hold the comparison':'Ledger balanced · verify scope separately'
 }else throw Error('Unknown project.');
 return {project:id,summary,flags,evidence}
}
function export15(result,kind){
 const rows=[['Finding','Location','Evidence'],...result.evidence];
 if(kind==='csv')return rows.map(row=>row.map(x=>'"'+String(x).replace(/^\s*[=@+\-]/,m=>"'"+m).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
 if(kind==='html'){
  const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  return '<!doctype html><meta charset="utf-8"><title>Verification review</title><style>body{max-width:1000px;margin:5% auto;padding:20px;font:16px/1.55 system-ui;color:#202236}td,th{padding:12px;text-align:left;border-bottom:1px solid #ddd;overflow-wrap:anywhere}table{width:100%;border-collapse:collapse}th{background:#efefff}small{color:#52516c}</style><small>Rahul’s EDA Library · Training report</small><h1>'+esc(result.project)+'</h1><p>'+esc(result.summary)+' · '+result.flags+' flagged rows</p><table>'+rows.map((row,i)=>'<tr>'+row.map(x=>i?'<td>'+esc(x)+'</td>':'<th>'+esc(x)+'</th>').join('')+'</tr>').join('')+'</table>'
 }
 return JSON.stringify(result,null,2)+'\n'
}
