'use strict';
const Practicum150=(()=>{
 const material={NW:1,OD:2,NP:3,PP:4,PO:5,HVO:6,RPO:7,CA:8,M1:10,V1:11,M2:12,MIM:13,OP:14};
 const rules=[
 ['Core gate','Keep poly over active. Exclude the oxide marker.',[['G','AND','OD','PO'],['OUT','NOT','G','HVO']]],
 ['High-voltage channel','Return only the channel area inside the thick-oxide marker.',[['G','AND','PO','OD'],['OUT','AND','G','HVO']]],
 ['N-channel diffusion','Take N-implanted active outside poly and the well.',[['A','AND','OD','NP'],['B','NOT','A','PO'],['OUT','NOT','B','NW']]],
 ['P-channel diffusion','Select P-implanted active in the well. Remove the gate.',[['A','AND','OD','PP'],['B','AND','A','NW'],['OUT','NOT','B','PO']]],
 ['Unlanded via area','Return the portion of each via missing coverage on either metal.',[['BOTH','AND','M1','M2'],['OUT','NOT','V1','BOTH']]],
 ['Valid capacitor overlap','Intersect the plate marker and both metals. Subtract any via cut.',[['A','AND','M1','M2'],['B','AND','A','MIM'],['OUT','NOT','B','V1']]],
 ['Contact residue','Subtract all active or poly landing from contact cuts.',[['BASE','OR','OD','PO'],['OUT','NOT','CA','BASE']]],
 ['Resistor body','Retain marked poly outside active and contact areas.',[['R','AND','PO','RPO'],['CUT','OR','OD','CA'],['OUT','NOT','R','CUT']]],
 ['Missing implant','Retain active diffusion with neither implant. Remove any poly crossing.',[['MASK','OR','NP','PP'],['A','NOT','OD','MASK'],['OUT','NOT','A','PO']]],
 ['Exclusive routes','Keep metal covered by exactly one routing layer.',[['A','OR','M1','M2'],['B','AND','M1','M2'],['OUT','NOT','A','B']]],
 ['Pad conflict','Find opening area outside M2, plus any via directly under an opening.',[['A','NOT','OP','M2'],['B','AND','V1','OP'],['OUT','OR','A','B']]],
 ['Compound conflict','Return the union of opposite implant overlap on active and contacts on gates.',[['I','AND','NP','PP'],['G','AND','PO','CA'],['B','OR','I','G'],['OUT','AND','OD','B']]]
 ];
 function program(i,lang,solution=false){
  const ops=rules[i][2],inputs=[...new Set(ops.flatMap(a=>a.slice(2)).filter(k=>Object.hasOwn(material,k)))];
  const px=lang==='PXL',sv=lang==='SVRF';
  const header=inputs.map(k=>{let n=material[k],j=100+n;return px?k+' = assign({{'+n+', 0}});':sv?'LAYER MAP '+n+' DATATYPE 0 '+j+'\nLAYER '+k+' '+j:'layer_map '+n+' -datatype 0 '+j+';\nlayer_def '+k+' '+j+';'}).join('\n');
  return header+'\n\n'+(solution?ops.map(([z,f,x,y])=>sv?z+' = '+f+' '+x+' '+y:px?z+' = '+f.toLowerCase()+'('+x+', '+y+');':(f==='OR'?'cat':f.toLowerCase())+' '+x+' '+y+' '+z+';').join('\n'):'// Define OUT below.\n')
 }
 function suite(i,variant=1){
  const ids=[...new Set(rules[i][2].flatMap(a=>a.slice(2)).filter(k=>Object.hasOwn(material,k)))];
  let s=92351+variant*107+i*33;
  const random=n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s%n};
  return Array.from({length:48},(_,j)=>{
   const layers={};ids.forEach((k,t)=>{
    const x=random(120),y=random(120);
    layers[material[k]+'/0']=j<2**ids.length?(j&(1<<t)?[[10,10,120,100]]:[]):[[x,y,x+80+random(100),y+70+random(100)]]
   });return {name:'TEST_'+String(j+1).padStart(2,'0'),layers}
  })
 }
 function grade(i,lang,code,variant=1){
  const R=Rules8,ops=R.compile(code,lang),gold=R.compile(program(i,'SVRF',true),'SVRF');
  if(ops.some(o=>!['AND','OR','NOT','MAP'].includes(o.kind)))throw Error('Use Boolean layer operations for this exercise.');
  return suite(i,variant).map(c=>{
   const a=R.execute(ops,c).boxes,b=R.execute(gold,c).boxes;
   const minus=R.combine(b,a,'NOT'),plus=R.combine(a,b,'NOT');
   return {id:c.name,missing:R.area(minus),extra:R.area(plus),a,b,minus,plus}
  })
 }
 const briefs=[
 ['Gate context classifier','Classify each channel from its marker overlaps. HV takes precedence when coverage is complete. Partial coverage requires review. For unmarked devices, distinguish N, P and ambiguous implant masks.','HV · N · P · REVIEW'],
 ['Branch reduction audit','Compare four-terminal unit MOS groups. A reversed D/S is legal only for symmetric devices. Require identical model, gate, body, length and total effective width. W is per finger.','MATCH · MISMATCH'],
 ['Hierarchy impact analysis','Compute the number of affected leaf placements from each compressed fanout path. Sum independent paths. Every path ends in a single bad leaf.','An integer occurrence count'],
 ['Threshold migration','A deck replaces a strict minimum with an inclusive comparison. Classify the transition from the old rule to the new rule in nm. Boundary equality matters.','NEW · FIXED · BOTH · CLEAR'],
 ['Release reconciliation','Find the first failed invariant. A missing tool report takes precedence, followed by incomplete execution, conflicting verdicts, then disagreement with golden status.','GAP · INCOMPLETE · CONFLICT · DRIFT · OK'],
 ['Mirror balance','Calculate the squared distance between area-weighted centroids of branches A and B in nm². Round once to the nearest integer, with halves rounded up.','A nonnegative integer'],
 ['Via coverage','A rectangular via needs the stated per-side enclosure on both metals. Return the extra nm required for the worst side, or zero when legal. All boxes use x0,y0,x1,y1.','A nonnegative integer'],
 ['Regression quarantine','Ignore expired waivers. Hold any case with an infrastructure failure or a flaky retry even when its final result is clean. A dirty final result can be waived only for the same deck and rule through the inclusive expiry day.','PASS · HOLD · WAIVED']
 ];
 function project(i,variant=1){
  let seed=1337+7919*variant+113*i;
  const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)},pick=a=>a[rnd(a.length)],list=(n,f)=>Array.from({length:n},(_,j)=>f(j));
  const [title,brief,format]=briefs[i],answers={};
  const records=list(144,j=>{
   const id='Q'+String(j+1).padStart(3,'0');
   let val;
   function task(x,y){val=x;answers[id]=String(y)}
   if(i===0){
    const area=600+rnd(400),hv=pick([0,0,0,rnd(area-1)+1,area]),np=pick([0,area]),pp=pick([0,area]);
    task({area,hv,np,pp},hv===area?'HV':hv||np===pp?'REVIEW':np?'N':'P')
   }
   if(i===1){
    const multi=1+rnd(8),a={model:pick(['SYM','HV']),w:120+rnd(60),l:180,nf:multi,m:2,d:'Q',g:'A',s:'S',b:'VSS'},b={...a,nf:1,m:multi*2};
    const swap=rnd(2);if(swap)[b.d,b.s]=[b.s,b.d];
    const fault=rnd(6);if(!fault)b.b='S';if(fault===1)b.w++;if(fault===2)b.g='T';
    task({source:a,extracted:b},fault<3||swap&&a.model==='HV'?'MISMATCH':'MATCH')
   }
   if(i===2){const paths=list(1+rnd(7),()=>list(2+rnd(5),()=>[1+rnd(6),1+rnd(6)]));task({paths},paths.reduce((a,p)=>a+p.reduce((m,[x,y])=>x*y*m,1),0))}
   if(i===3){const old=100+rnd(95),next=old+rnd(7)-3,x=old+rnd(9)-4;task({old_lt:old,new_lte:next,value:x},x<old?x<=next?'BOTH':'FIXED':x<=next?'NEW':'CLEAR')}
   if(i===4){const reports=list(3,()=>pick([null,'TIMEOUT','CLEAN','CLEAN','DIRTY','DIRTY'])),golden=pick(['CLEAN','DIRTY']);task({reports,golden},reports.includes(null)?'GAP':reports.includes('TIMEOUT')?'INCOMPLETE':new Set(reports).size>1?'CONFLICT':reports[0]===golden?'OK':'DRIFT')}
   if(i===5){const arm=()=>list(4,()=>({x:rnd(20)*100,y:rnd(30)*100,area:pick([10,20,30])})),A=arm(),B=arm(),avg=(l,k)=>l.reduce((a,m)=>a+m.area*m[k],0)/l.reduce((a,m)=>a+m.area,0);task({A,B},Math.round(['x','y'].reduce((s,k)=>s+(avg(A,k)-avg(B,k))**2,0)))}
   if(i===6){const edge=()=>rnd(65)+30,metal=()=>[-edge(),-edge(),200+edge(),200+edge()],m1=metal(),m2=metal(),via=[0,0,200,200],limit=30+rnd(40);task({m1,m2,via,limit},Math.max(0,limit-Math.min(...[m1,m2].flatMap(([x,y,u,v])=>[-x,-y,u-200,v-200]))))}
   if(i===7){const result=pick(['CLEAN','DIRTY','DIRTY']),flaky=!rnd(7),infra=!rnd(9),waiver={rule:pick(['M1_W','M1_W','V1_S']),deck:pick([4,4,5]),until:10+rnd(7)};task({rule:'M1_W',deck:4,day:13,result,flaky,infra,waiver},infra||flaky?'HOLD':result==='CLEAN'?'PASS':waiver.rule==='M1_W'&&waiver.deck===4&&waiver.until>=13?'WAIVED':'HOLD')}
   return {id,...val}
  });
  return {data:{title,brief,format,variant,records},answers}
 }
 function assess(q,submission){
  if(!submission||typeof submission!=='object'||Array.isArray(submission))throw Error('Return a JSON object keyed by record ID.');
  const unknown=Object.keys(submission).filter(k=>!Object.hasOwn(q.answers,k));
  if(unknown.length)throw Error('Unknown result ID '+unknown[0]);
  return Object.entries(q.answers).filter(([k,v])=>!['string','number'].includes(typeof submission[k])||String(submission[k]).trim().toUpperCase()!==v).map(([k])=>k)
 }
 return {rules,program,grade,suite,material,briefs,project,assess}
})();
