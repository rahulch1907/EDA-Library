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
