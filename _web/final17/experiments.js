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

