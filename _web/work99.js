'use strict';
const Work99=(()=>{
 const D=Department40,B=BenchX,E=Extract9,R=Rules8,{ok,pad,random,range,shuffled}=D;
 const groups=['LVS connectivity','Device recognition','Property mismatches','Hierarchy','DRC debugging','SVRF development','Cross-tool correlation','Automation debugging','Performance','Release qualification'];
 const counts=[100,100,75,75,100,100,50,100,50,50];
 const first=g=>counts.slice(0,g).reduce((a,b)=>a+b,1);
 const csv=rows=>rows.map(r=>r.join(',')).join('\n')+'\n';
 const json=v=>JSON.stringify(v,null,2);
 function suite(kind,limit,n,seed){
  ok(Number.isInteger(n)&&n>=1&&n<=3000&&Number.isSafeInteger(seed),'Choose 1–3000 cases and an integer seed.');
  B.generate(kind,limit,1);
  const r=random(seed),int=k=>Math.floor(r()*k);
  return range(n).map(i=>{
   const w=64+int(230),h=limit*2+w,x=int(600),y=int(600),a=1+int(Math.max(1,Math.floor(limit*.45)));
   const v=limit+[-a,0,a,-1,1][i%5];let layers;
   if(kind==='width')layers={'10/0':[[0,0,v,h]]};
   if(kind==='space')layers={'10/0':[[0,0,w,h],[w+v,5,2*w+v,h+10]]};
   if(kind==='enclose'){const m=limit+10;layers={'10/0':[[0,0,v+w+m,w+2*m]],'11/0':[[v,m,v+w,m+w]]}}
   if(kind==='area'){let f=Math.floor(Math.sqrt(v));while(v%f)f--;layers={'10/0':[[0,0,f,v/f]]}}
   const flip=r()<.5;
   for(const k in layers)layers[k]=layers[k].map(([l,b,u,t])=>flip?[x+b,y+l,x+t,y+u]:[x+l,y+b,x+u,y+t]);
   return {name:kind.toUpperCase()+'_'+pad(i+1,4),layers,value:v,expected:v<limit}
  })
 }
 function normalize(raw){
  const map=new Map();
  for(let line of raw.trim().split(/\r?\n/)){
   if(!line.trim()||/^cell[,\s|]/i.test(line))continue;
   let [id,state,...extra]=line.trim().split(/[,\s|]+/);state=state?.toUpperCase();id=id.toUpperCase();
   ok(!extra.length&&/^[A-Z_0-9./:-]{1,120}$/.test(id)&&/^(CLEAN|MATCH|OK|PASS|0|FAIL|ERROR|MISMATCH|1)$/.test(state)&&!map.has(id),'Use a unique cell and PASS / FAIL per row. Check '+line.slice(0,55));
   map.set(id,/^(CLEAN|MATCH|OK|PASS|0)$/.test(state)?'Pass':'Fail')
  }
  ok(map.size&&map.size<=10000,'Use 1–10,000 rows per tool.');return map
 }
 function correlate(a,b,c){
  const maps=[a,b,c].map(normalize);
  return [...new Set(maps.flatMap(m=>[...m.keys()]))].sort().map(id=>{
   const states=maps.map(m=>m.get(id)||'Missing');
   return [id,...states,states.includes('Missing')?'Coverage gap':new Set(states).size===1?'Agree':'Disagree']
  })
 }
 function task(n,templates,variant=0){
  ok(Number.isInteger(n)&&n>0&&n<=800,'Choose challenge 1–800.');
  const g=counts.findIndex((c,i)=>n<first(i)+c),idx=n-first(g),k=idx+variant*127,level=Math.floor(idx*4/counts[g]),id='PV-'+pad(n,3)+(variant?'-R'+variant:'');
  const r=random((k+1)*16031+g*937),rand=a=>Math.floor(a*r()),mix=a=>shuffled(a,r);
  const q={id,n,g,idx,level,variant,files:{},title:groups[g],start:''};
  const ask=(title,prompt,answer,hint,why)=>Object.assign(q,{title,prompt,answer:String(answer),hint,why});
  if(g===0){
   const t=B.caseAt(templates,k%120+1),old=E.extract(t.clean,t.reference);
   const pick=mix(D.sites).slice(0,1+level),removed=pick.map(x=>x[0]),bad=structuredClone(t.clean);
   bad.shapes=bad.shapes.filter(s=>!removed.includes(s.id));
   const z=E.extract(bad,t.reference);
   q.files={'golden.gds':E.gds(t.clean),'candidate.gds':E.gds(bad),'reference.sp':t.reference,'extracted.sp':z.spice,'changes.csv':csv([['shape','layer','golden','candidate'],...mix(t.clean.shapes.filter(s=>s.layer>=6)).map(s=>[s.id,s.layer,s.box.join(' '),removed.includes(s.id)?'-':s.box.join(' ')])])};
   q.input=q.files['changes.csv'];q.list=true;
   ask('Restore '+t.id+' routing','Compare the two masks. List all missing routing shape IDs, separated by commas.',removed.sort().join(', '),'A dash in the last column means a shape disappeared. Follow the contact → M1 → via → M2 path.',pick.map(x=>x.join(' = ')).join('\n')+'\nRestore the recorded rectangles and rerun extraction. Candidate '+z.status+' · control '+old.status+'.')
  }else if(g===1){
   const rows=range(4+level*2).map(i=>['G'+(i+k*11),r()<.5?'N':'P',rand(4)?1:0,rand(4)?1:0,rand(3)?1:0,rand(5)?0:1]);
   const classify=([,imp,poly,src,drn,well])=>poly&&src&&drn?(imp==='P'&&well?'PMOS':imp==='N'&&!well?'NMOS':'REVIEW'):'REJECT';
   const label=['NMOS','PMOS','REVIEW','REJECT'][k%4];
   const names=rows.filter(x=>classify(x)===label).map(x=>x[0]);
   q.input=csv([['id','implant','poly_crosses_active','source','drain','nwell'],...rows]);q.list=true;
   ask('Recognize '+label+' sites','List the IDs classified '+label+' or enter NONE. Missing crossing or either island means REJECT. N outside nwell is NMOS, P inside is PMOS. Other complete sites need REVIEW.',names.join(', ')||'NONE','Test the three geometry flags first. Only classify complete channels by well and implant.',rows.map(x=>x[0]+' → '+classify(x)).join('\n'))
  }else if(g===2){
   const w=60+rand(180)*5,l=40+rand(25)*2,m=1+rand(4),nf=1+rand(6),tol=rand(8),delta=[-10,0,12,4,7][k%5];
   const total=w*m*nf+delta,L=l+(k%3===0?2:0);
   q.input='* Teaching convention: W per finger, all values in nm\nM_REF D G S B NMOS W='+w+' L='+l+' NF='+nf+' M='+m+'\nM_EXT D G S B NMOS W='+total+' L='+L+' NF=1 M=1\n* Absolute total W tolerance '+tol+', L tolerance 0';
   const a=[Math.abs(delta)>tol?'W':'',L!==l?'L':''].filter(Boolean);
   q.list=true;ask('Compare effective dimensions','Which properties exceed tolerance? Enter W, L, both separated by a comma, or NONE.',''+(a.join(', ')||'NONE'),'For this deck, sum parallel widths as W × NF × M. Equality at tolerance passes.','Reference W = '+w*m*nf+' nm. Absolute width error = '+Math.abs(delta)+' nm. Length error = '+Math.abs(l-L)+' nm.')
  }else if(g===3){
   const leaves=1+rand(5),banks=2+rand(5),cells=2+rand(8),top=1+rand(4),exclude=k%2;
   q.input='LEAF contains '+leaves+' MOS devices\nROW contains '+cells+' LEAF instances and 1 local MOS\nTOP contains '+banks+' ROW instances, '+top+' local MOS and one SPARE of type ROW\nSPARE is '+(exclude?'a black box':'expanded');
   const visible=(banks+1-exclude)*(cells*leaves+1)+top;
   ask('Audit the flattened device count','Count the visible MOS devices before reduction. Exclude black-box internals.',visible,'Expand ROW first. Count SPARE only if its internals are visible.',(banks+1-exclude)+' × ('+cells+' × '+leaves+' + 1) + '+top+' = '+visible+'. A matching total alone cannot prove connectivity.')
  }else if(g===4||g===5){
   const kind=B.kinds[k%4],unit=kind==='area'?'nm²':'nm',limit=(kind==='area'?8000:42)+k*3+rand(3),cells=suite(kind,limit,8+level*3,n+variant);
   const spec=kind+' < '+limit+' '+unit;
   q.files={'sample.gds':B.gds(cells),'patterns.json':json(cells.map(({expected,...c})=>c))};q.cells=cells;q.kind=kind;q.limit=limit;
   if(g===4){
    const rows=mix(cells).map((c,i)=>[c.name,c.value,i%(4-level)===0?!c.expected:c.expected]);
    q.input=csv([['cell','measurement','tool'],...rows.map(([id,v,y])=>[id,v,y?'FLAG':'PASS'])]);q.list=true;
    const a=rows.filter(([,v,y])=>y!==(v<limit));
    ask('Find incorrect '+kind+' verdicts','List every cell with a wrong tool verdict for '+spec+'. Separate IDs with commas.',a.map(x=>x[0]).join(', '),'Check both missed violations and false alarms at the threshold.',a.map(([id,v])=>id+' · '+v+' '+unit+' should '+(v<limit?'flag':'pass')).join('\n'))
   }else{
    const solution=B.profile(kind,limit);
    q.input='M1 = 10/0'+(kind==='enclose'?'\nVIA1 = 11/0':'')+'\nTarget '+spec+'\nUse the training syntax // @'+kind+' '+(kind==='enclose'?'VIA1 ':'')+'M1 < number';
    q.start=B.profile(kind,limit+1,'SVRF','<=').replace('MAP 10','MAP 8');
    ask('Repair a '+kind+' rule','Correct the SVRF layer mapping and final training probe. The grader executes your fragment on visible and additional boundary cells.',solution,'Map the drawing layer before binding its name. The probe uses a strict inequality.','The sample contains below-limit, equality and above-limit controls. The // @ line is a browser training directive, not a commercial check.')
   }
  }else if(g===6){
   const rows=range(5+level*3).map(i=>['U'+(100+k*15+i),rand(2)]),inputs=['Calibre','ICV','Pegasus'].map((name,j)=>{
    const text=mix(rows).map(([id,v])=>{const flag=j===rand(4)?1-v:v;return [id,[['CLEAN','ERROR'],['0','1'],['MATCH','MISMATCH']][j][flag]].join([',',' ','|'][j])}).join('\n');
    q.files[name+'.txt']=text;return text
   });
   const results=correlate(...inputs);q.input=Object.entries(q.files).map(([name,v])=>name+'\n'+v).join('\n\n');q.list=true;
   ask('Reconcile three tool exports','List cells with conflicting verdicts or NONE. CLEAN, 0 and MATCH mean pass. These are normalized teaching exports.',results.filter(t=>t[4]==='Disagree').map(x=>x[0]).join(', ')||'NONE','Join on cell name before comparing statuses. Report order varies.',csv(results))
  }else if(g===7){
   const rows=range(5+level*2).map(i=>['U'+(100+k*10+i),rand(3)?'PASS':'FAIL',rand(16)]);
   rows[0][1]='FAIL';rows[1][1]='PASS';rows[1][2]=0;rows.push(rows[0]);
   const j=k%5,limit=3+rand(8),snips=['sum(r[1] == "FAIL" for r in rows)','sum(r[2] > '+limit+' for r in rows)','sum(bool(r[1]) for r in rows)','sum(r[2] for r in rows)','len(rows[1:])'];
   const prompts=['count unique failing cells','count rows at or above '+limit+' ms','count PASS rows','sum runtime for failed rows only','count data rows after the header was already removed'];
   const fixes=['len({r[0] for r in rows if r[1] == "FAIL"})','sum(r[2] >= '+limit+' for r in rows)','sum(r[1] == "PASS" for r in rows)','sum(r[2] for r in rows if r[1] == "FAIL")','len(rows)'];
   const result=[new Set(rows.filter(x=>x[1]==='FAIL').map(x=>x[0])).size,rows.filter(x=>x[2]>=limit).length,rows.filter(x=>x[1]==='PASS').length,rows.reduce((s,x)=>s+(x[1]==='FAIL'?x[2]:0),0),rows.length][j];
   q.input=csv([['cell','state','ms'],...rows]);q.files['runs.csv']=q.input;
   const script='import csv\nwith open("runs.csv") as f:\n    data = csv.reader(f)\n    next(data)\n    rows = [(a,b,int(c)) for a,b,c in data]\nprint(';
   q.files['bug.py']=script+snips[j]+')\n';q.input+='\nFaulty Python expression\n'+snips[j];
   ask('Debug the summary script','The goal is to '+prompts[j]+'. Enter the corrected numeric output.',result,'Rows is a list of (cell, state, integer milliseconds). Count repeated rows unless the goal specifies unique cells.',script+fixes[j]+')\n')
  }else if(g===8){
   const cores=2+rand(14),slots=1+rand(8),ram=12+rand(49),reserve=4,peak=1+rand(7),jobs=20+rand(50),s=20+rand(180),cap=Math.min(cores,slots,Math.floor((ram-reserve)/peak)),waves=Math.ceil(jobs/cap);
   q.input=cores+' cores · '+slots+' tool tokens · '+ram+' GiB RAM\nReserve '+reserve+' GiB · '+peak+' GiB per job\n'+jobs+' jobs × '+s+' s each · one token and core per job';
   ask('Size a regression batch',k%2?'What is the minimum wall time in seconds, assuming identical jobs, no overhead and simultaneous starts?':'What is the largest safe parallel job count under these assumptions?',k%2?waves*s:cap,'Apply all three resource limits. Round RAM capacity down and job waves up.','Capacity = min('+cores+', '+slots+', '+Math.floor((ram-reserve)/peak)+') = '+cap+'. '+waves+' waves × '+s+' s = '+waves*s+' s.')
  }else{
   const m=D.brief(idx+1),rows=range(6+level*2).map(i=>['B'+(i+k*15),...range(4).map(()=>rand(7)!==0?'YES':'NO')]);
   if(k%6===0)for(const row of rows)row.fill('YES',1);
   q.input=csv([['block','coverage_complete','LVS_clean','DRC_clean','replay_matches'],...rows]);q.list=true;
   ask(m.id+' · Release audit','All four checks must pass for every block. List all blocking IDs, or RELEASE if none. Then use the linked full department case to validate a repaired deck.',rows.filter(x=>x.includes('NO')).map(x=>x[0]).join(', ')||'RELEASE','Check every column. A missing replay blocks release even when LVS is clean.',rows.map(x=>x[0]+' → '+(x.includes('NO')?'hold':'clear')).join('\n')+'\nFull case '+m.id+' uses '+m.size+' cells. Check the failing controls after repair.')
  }
  q.files['input.txt']=q.input;q.files['brief.txt']=q.title+'\n'+q.prompt+'\n\nHint\n'+q.hint;
  if(q.start)q.files['starter.svrf']=q.start;
  return q
 }
 function grade(q,answer){
  const raw=String(answer).trim();ok(raw&&raw.length<=8000,'Enter an answer first.');
  if(q.g===5){
   const ops=R.compile(raw,'SVRF'),probe=ops.at(-1);ok(probe.kind===q.kind,'Use the requested probe.');
   const cases=q.cells.concat(suite(q.kind,q.limit,15,q.n+173)),ref=R.compile(q.answer,'SVRF');
   const error=cases.find(c=>{const x=R.execute(ops,c).boxes,y=R.execute(ref,c).boxes;return R.combine(x,y,'NOT').length||R.combine(y,x,'NOT').length});
   return {pass:!error,detail:error?'Recheck '+error.name+' at '+error.value+'. Expected '+(error.expected?'a marker.':'clear geometry.'):'All '+cases.length+' geometries agree.'}
  }
  const norm=s=>s.toUpperCase().split(/[,\s]+/).filter(Boolean).sort().join(',');
  const pass=q.list?norm(raw)===norm(q.answer):raw===q.answer;
  return {pass,detail:pass?'Verified against the fixture.':q.hint}
 }


 function polygon(pts){
  ok(Array.isArray(pts)&&pts.length>=3&&pts.length<=240&&pts.every(p=>p.length===2&&p.every(v=>Number.isInteger(v)&&Math.abs(v)<=1000000)),'Use 3–240 integer coordinate pairs within ±1,000,000 nm.');
  ok(new Set(pts.map(String)).size===pts.length,'Each vertex must be distinct. Closure is automatic.');
  const cross=([x,y],[u,v],[l,b])=>(u-x)*(b-y)-(v-y)*(l-x),p=i=>pts[i%pts.length];
  let area=0;
  for(let i=0;i<pts.length;i++){
   const a=p(i),b=p(i+1);area+=cross([0,0],a,b);
   ok(cross(a,b,p(i+2))!==0,'Remove redundant or reversing collinear points.');
   for(let j=i+2;j<pts.length;j++){
    if(!i&&j===pts.length-1)continue;
    const c=p(j),d=p(j+1);
    const apart=[0,1].some(k=>Math.max(a[k],b[k])<Math.min(c[k],d[k])||Math.max(c[k],d[k])<Math.min(a[k],b[k]));
    ok(apart||cross(a,b,c)*cross(a,b,d)>0||cross(c,d,a)*cross(c,d,b)>0,'Edges cross or touch. Adjust vertices before export.')
   }
  }
  return Math.abs(area)/2
 }
 function compare(a,b){
  const rows=[];
  const read=db=>{
   ok(!db.skipped.size,'Use geometry99.py for references or arrays.');
   const out=new Map();
   for(const [cell,items] of db.cells)for(const item of items){
    if(item.kind===12)continue;
    ok([8,45].includes(item.kind)&&item.pts.length<=2049,'Compare flat boundaries and boxes up to 2048 vertices. Use geometry99.py for other geometry.');
    const pts=item.pts.slice();if(String(pts[0])===String(pts.at(-1)))pts.pop();
    ok(pts.length>=3,'Incomplete boundary.');
    const names=pts.map(String),start=names.indexOf(names.reduce((x,y)=>x<y?x:y)),order=names.slice(start).concat(names.slice(0,start));
    const key=[order.join(';'),[order[0],...order.slice(1).reverse()].join(';')].sort()[0];
    const bucket=JSON.stringify([cell,item.key]);
    if(!out.has(bucket))out.set(bucket,new Map());
    const m=out.get(bucket);if(!m.has(key))m.set(key,[]);m.get(key).push(pts)
   }
   return out
  };
  const x=read(a),y=read(b);
  for(const bucket of new Set([...x.keys(),...y.keys()])){
   const before=x.get(bucket)||new Map(),after=y.get(bucket)||new Map(),removed=[],added=[];
   for(const k of new Set([...before.keys(),...after.keys()])){
    const u=before.get(k)||[],v=after.get(k)||[];removed.push(...u.slice(v.length));added.push(...v.slice(u.length))
   }
   const [cell,layer]=JSON.parse(bucket);
   if(added.length===1&&removed.length===1)rows.push({cell,layer,change:'Modified pair',before:removed[0],after:added[0]});
   else{for(const pts of removed)rows.push({cell,layer,change:'Removed',before:pts});for(const pts of added)rows.push({cell,layer,change:'Added',after:pts})}
  }
  return rows
 }
 function deviceDiff(base,now){
  const key=d=>[d.box[0]+d.box[2],d.box[1]+d.box[3]].join('/');
  const a=new Map(base.map(d=>[key(d),d])),b=new Map(now.map(d=>[key(d),d]));
  return [...new Set([...a.keys(),...b.keys()])].map(k=>{
   const old=a.get(k),d=b.get(k);
   return [old?.name||'—',d?.name||'—',!old?'Unexpected':!d?'Missing':old.type!==d.type?'Wrong model':old.width!==d.width||old.length!==d.length?'Dimensions':JSON.stringify(old.nets)!==JSON.stringify(d.nets)?'Terminals':'Same',d?.card||old.card]
  })
 }
 const examples={
  Python:'import sys\n\ncount = 0\nfor line in sys.stdin:\n    fields = line.split()\n    if fields and fields[-1] == "FAIL":\n        count += 1\nprint(count)\n',
  Bash:'#!/usr/bin/env bash\nset -eu\ncount=0\nwhile read -r cell status; do\n  if [[ "$status" == FAIL ]]; then count=$((count+1)); fi\ndone\nprintf "%s\\n" "$count"\n',
  Tcl:'set count 0\nwhile {[gets stdin line] >= 0} {\n    if {[lindex $line end] eq "FAIL"} {incr count}\n}\nputs $count\n'
 };
 const extensions={Python:'py',Bash:'sh',Tcl:'tcl'};
 function tests(seed=54,count=12){
  const r=random(seed);ok(Number.isInteger(count)&&count>=4&&count<=100,'Use 4–100 tests.');
  return range(count).map(i=>{
   const rows=range(i===0?0:i<3?3:5+Math.floor(r()*50)).map(j=>['U'+j,i===1?'PASS':i===2||r()<.4?'FAIL':'PASS']);
   return {name:'case_'+pad(i+1),input:rows.map(x=>x.join(' ')+'\n').join(''),expected:String(rows.filter(v=>v[1]==='FAIL').length)}
  })
 }
 const guides=[
 ['Open connection','open floating disconnected contact via isolated missing path continuity','Trace a terminal to its port. Check the first absent cut and overlap on each side. Compare the same pin in a known-good cell.',0],
 ['Shorted nets','short shorts bridge merged nets connected strap','Start at the first conductor shared by both port names. Remove the bridge in a copy and rerun both controls.',0],
 ['Recognition','device unrecognized missing transistor mosfet implant diffusion well gate','Compare gate crossings before reduction. Check implant polarity, well containment and diffusion islands.',1],
 ['Device properties','mismatch width length parameter property properties finger nf multiplier tolerance w l','Normalize units and reduction settings. Compare raw W, L, NF and M before enabling tolerances.',2],
 ['Hierarchy','black box blackbox excluded false pass flatten subckt port hierarchy','Compare expanded instance counts with the source. Test the excluded block alone with a known defect.',3],
 ['Boundary condition','drc enclosure space spacing edge width equality area notch','Test limit − 1, limit and limit + 1 on the same grid. Confirm strict versus inclusive comparisons.',4],
 ['Layer mapping','svrf pvl pxl map datatype undefined syntax unknown empty layer derived','Inspect layer and datatype occupancy before any Boolean operation. Follow the first empty output back to its operands.',5],
 ['Tool disagreement','calibre icv pegasus diff different disagreement disagree discrepancy','Align top cells, units, switches and deck versions. Compare the first cell with different intermediate counts.',6],
 ['Automation error','error exception traceback parser failed missing file directory script python tcl bash','Find the first nonzero exit. Test a single fixture in a clean working folder and compare stdout and stderr separately.',7],
 ['Resource pressure','slow memory killed oom runtime parallel tokens licenses licence license','Run one small case, measure peak RSS, then bound concurrency by memory, cores and license tokens.',8],
 ['Release gate','waiver waived release regression coverage stale checksum','Compare coverage with the baseline, expire stale exceptions and replay one known failure before signoff review.',9]
 ];
 const words=s=>new Set(String(s).toLowerCase().match(/[a-z0-9_]+/g)||[]);
 function rank(query,items){
  const q=words(query);return items.map(([title,text,...rest])=>{
   const w=words(title+' '+text);return {title,text,rest,score:[...q].filter(t=>w.has(t)).length}
  }).filter(v=>v.score||!q.size).sort((a,b)=>b.score-a.score)
 }
 function explain(code){
  const defs=[[/^(import |from |source |package |require )/,'Load a module or file. Verify the interpreter search path.'],[/^(def |proc |function )/,'Define reusable logic. Check arguments at the call site.'],[/^(for |foreach |while )/,'Iterate through records. Test empty input and the final row.'],[/^(if |elif |else|case )/,'Choose a branch. Include boundary conditions in the tests.'],[/^(print|puts|echo|printf)/,'Write output. Compare formatting with the expected result.'],[/^(set |incr |\w+\s*(\+?=))/,'Change state. Check the initial value and reset point.'],[/^(#|\/\/)/,'Comment or interpreter directive.']];
  return code.split('\n').map((line,i)=>[i+1,line,defs.find(([re])=>re.test(line.trim()))?.[1]||'Review this statement manually.']).filter(a=>a[1].trim())
 }
 function gaps(events){
  const latest=new Map(events.map(e=>[e.n,e]));
  return groups.map((name,g)=>{
   const a=[...latest.values()].filter(e=>e.n>=first(g)&&e.n<first(g)+counts[g]),pass=a.filter(e=>e.pass&&!e.help).length;
   const next=a.find(e=>!e.pass||e.help)?.n||range(counts[g]).map(i=>first(g)+i).find(n=>!latest.has(n))||first(g);
   return {g,name,pass,total:counts[g],review:a.length-pass,next,accuracy:Math.round(100*pass/Math.max(1,a.length)),attempted:a.length}
  }).sort((a,b)=>b.review-a.review||a.pass/a.total-b.pass/b.total)
 }
 return {groups,counts,first,suite,normalize,correlate,task,grade,polygon,compare,deviceDiff,tests,examples,extensions,guides,rank,explain,gaps,json,csv}
})();

