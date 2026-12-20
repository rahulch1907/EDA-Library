'use strict';
// Meridian is a fictional design group. All numbers are assignment contracts.
const Meridian=(()=>{
const desk=[],seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)),sum=a=>a.reduce((s,v)=>s+v,0),rnd=x=>Math.round(x*10000)/10000;
const bag=a=>{const m=new Map();for(const x of a)m.set(x,(m.get(x)||0)+1);return m};
const max=a=>Math.max(...a),min=a=>Math.min(...a),unique=a=>[...new Set(a)];
function register(title,team,hours,brief,change,review,metrics,make,solve){
 const tasks=metrics.trim().split('\n').map(row=>{const [key,ask,why,deliverable]=row.split('|');return {key,ask,why,deliverable}});
 if(tasks.length!==5||tasks.some(v=>!v.deliverable))throw Error('Invalid project '+title);
 desk.push({id:desk.length+1,title,team,hours,brief,change,review,tasks,make,solve})
}
function job(id,seed=1,revision=0){
 if(!Number.isSafeInteger(seed)||seed<1||seed>9999999||![0,1].includes(revision)||!Number.isInteger(id)||id<1||id>desk.length)throw Error('Use a project 1–20, seed 1–9999999 and revision 0 or 1.');
 let x=seed+id*113070;
 const roll=(a,b)=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return a+Math.floor(((b-a)+1)*x/4294967296)};
 const d=desk[id-1],input=d.make(roll,revision);
 return {id,seed,revision,title:d.title,brief:d.brief,amendment:revision?d.change:'',fields:Object.fromEntries(d.tasks.map(v=>[v.key,v.ask])),input}
}
function solution(q){
 const d=desk[q.id-1],a=d.solve(q.input);
 if(a.length!==5||!a.every(Number.isFinite))throw Error('Invalid reference calculation.');
 return Object.fromEntries(d.tasks.map((v,i)=>[v.key,rnd(a[i])]))
}
function grade(q,reply){
 const expected=solution(q),bad=[];
 if(!reply||typeof reply!=='object'||Array.isArray(reply))return {bad:Object.keys(expected),extra:['Invalid object'],pass:false};
 for(const k of Object.keys(expected))if(!Number.isFinite(reply[k])||Math.abs(reply[k]-expected[k])>0.00010000001)bad.push(k);
 const extra=Object.keys(reply).filter(k=>!Object.hasOwn(expected,k));
 return {bad,extra,pass:!bad.length&&!extra.length}
}
register('Trace a 4,500-error LVS release','LVS enablement',4,
'A candidate revision produced thousands of errors. The instance table maps path to leaf master. Each event is [path, device ID, signature]. Group by (master, signature), retaining repeat occurrences. The dominant group is the largest by event count. Break ties by ascending master then signature. Block release for a group at or above the supplied fraction of all events. Return the requested quantities.',
'An independent audit lowers the dominance threshold. Reuse the same evidence and re-evaluate the decision.',
'Explain how to distinguish one replicated leaf defect from unrelated local shorts. Specify a control sibling, the narrowest rollback and a rerun list.',
'paths|How many distinct failing instance paths are in the dump?|Use a set of event paths. The master list also contains idle instances.|Trace one repeated master into its different top-level locations.\ngroups|How many master and signature pairs survive grouping?|Resolve each path through the instance table before grouping.|Export an ordered two-column root-cause inventory.\npeak|How many events belong to the largest group?|Each event contributes one, even when two events share a path.|Quote a failing device and its peer in another instance.\nresidual|How many events remain if that one group is corrected?|Subtract the dominant count from the original row count.|Explain which residual group to investigate next.\nhold|How many groups meet the hold threshold?|Compare group size against fraction × row count before rounding.|Write a release disposition with the minimum evidence to clear it.',
(r,v)=>{const instances=Object.fromEntries(seq(520,i=>['TOP/B'+(i%13)+'/I'+i,'M'+(i%41)])),paths=Object.keys(instances),hot=r(0,40),bias=r(22,39);return {fraction:v?.19:.32,instances,events:seq(4500,i=>[paths[r(1,100)<=bias?hot+41*r(0,10):r(0,499)],'Q'+i,r(1,10)<9?'BODY':['OPEN','CLASS','WIDTH'][r(0,2)]])}},
d=>{const groups=[...bag(d.events.map(([p,_,s])=>d.instances[p]+'/'+s)).values()];return [unique(d.events.map(a=>a[0])).length,groups.length,max(groups),d.events.length-max(groups),groups.filter(x=>x>=d.fraction*d.events.length).length]});
register('Reconcile Calibre and Pegasus markers','Rule qualification',3,
'Two simulated engines use different reporting origins. Rows are [rule, x, y] in nm. Add offset to each Pegasus coordinate. Snap each resulting coordinate to the nearest 10 nm, with exact halves toward positive infinity. Deduplicate within each engine. An identity is the exact snapped rule and coordinate triple. Both engines use the same rule names.',
'The top-level translation changed. The integration lead supplies a replacement offset. Recompute all correspondences.',
'Explain how grid snapping could hide a real marker. Propose a raw-coordinate spot check before approving the mapping.',
'common|How many unique snapped markers appear in both engines?|Intersect the two identity sets after shifting the second set.|Export a side-by-side correspondence table.\ncalOnly|How many identities are exclusive to Calibre?|Subtract the intersection from unique Calibre IDs.|Find one Calibre-only location and make a crop plan.\npegOnly|How many are exclusive to Pegasus?|Subtract the intersection from the aligned Pegasus set.|Link an unmatched Pegasus row to the offset used.\ncollapsed|How many input rows collapsed across the two separate deduplication steps in total?|Sum the raw row counts and subtract both unique set sizes.|Flag potential rounding collisions for review.\nclasses|How many distinct rule names occur in the symmetric difference?|Take the union of names from both unique-only lists.|Rank rule classes by severity and describe the missing severity data.',
(r,v)=>{const dx=r(4,25)*10,dy=r(4,25)*10,a=seq(150,i=>['R'+i%8,i*30,r(0,60)*10]);const b=a.filter(()=>r(0,9)).map(([k,x,y])=>[r(0,16)?k:'RX',x-dx+r(-6,6),y-dy+r(-4,4)]);return {offset:[dx+v*10,dy],calibre:a.concat(a.slice(0,r(1,9))),pegasus:b.concat(b.slice(0,4))}},
d=>{const s=(a,x=0,y=0)=>unique(a.map(([k,i,j])=>[k,Math.round((i+x)/10),Math.round((j+y)/10)].join(','))),a=s(d.calibre),b=s(d.pegasus,...d.offset),l=a.filter(x=>!b.includes(x)),u=b.filter(x=>!a.includes(x));return [a.length-l.length,l.length,u.length,d.calibre.length+d.pegasus.length-a.length-b.length,unique(l.concat(u).map(x=>x.split(',')[0])).length]});
register('Optimize a 12-hour ICV regression','CAD operations',4,
'An overnight job occupied 12 hours. Each row [durationMinutes, tokens] is an indivisible shard. Detect impossible jobs first and remove them. Schedule FIFO, admitting the head immediately when both a free slot and enough floating license tokens exist. Release all simultaneous completions before admitting new work. Measure from minute zero. Do not backfill.',
'Licenses are reassigned to another team during this release. The reduced token pool applies for the full run.',
'Propose a faster ordering, test it on the same shards and prove that the expected control set is unchanged. Disclose rejected work.',
'minutes|At what minute does the last accepted shard finish?|Advance to the next completion whenever the head is blocked.|Tabulate the first five dispatch decisions.\npeak|What is the largest concurrent token count?|Sum checked-out tokens after each batch of launches.|Plot token occupancy and mark the longest saturation interval.\nrejected|How many shards cannot run at all?|A single request exceeding the total cannot be admitted.|Create a quarantine list with resource reasons.\nidle|How many slot-minutes are idle over the run?|Multiply slots by makespan and subtract accepted durations.|Separate unavoidable tail time from head blocking.\nmargin|How many minutes remain against 720, signed?|Subtract makespan from the 12-hour reference.|Explain why positive margin alone cannot approve the plan.',
(r,v)=>({slots:6,tokens:v?7:12,shards:seq(48,()=>[r(18,72),r(1,9)])}),
d=>{let q=d.shards.filter(a=>a[1]<=d.tokens),n=q.length,busy=sum(q.map(x=>x[0])),t=0,u=[],peak=0;while(q.length||u.length){u=u.filter(x=>x[0]>t);let cost=sum(u.map(x=>x[1]));while(q.length&&u.length<d.slots&&cost+q[0][1]<=d.tokens){let [m,c]=q.shift();cost+=c;u.push([m+t,c])}peak=Math.max(peak,cost);if(u.length)t=min(u.map(x=>x[0]))}return [t,peak,d.shards.length-n,t*d.slots-busy,720-t]});
register('Implement a projection spacing check','SVRF review',3,
'Independent M1 candidate pairs are [gapNm, parallelRunNm, sameNetBit, insideExemptionBit]. Exclude same-net pairs and exempt pairs before selecting the limit. Long runs use the long gap minimum whenever projection is at least the breakpoint. Equality passes. For each eligible pair report one result. Use your own code to compute the fields, then draft a reviewed rule.',
'An enclosure ECO moves the long-run breakpoint and tightens the short limit. Keep the original controls.',
'Attach the rule logic and one counterexample each for an accidental inclusive error and a missing exemption. Map the intent to a second language.',
'eligible|How many pairs remain after exclusions?|Reject the union of both exclusions once.|Prove the overlapping exclusions are counted once.\nlongBad|How many long-run violations occur?|Test gap against the high limit only after classifying the projection.|Draw a projection exactly at the breakpoint.\nshortBad|How many short-run violations occur?|Restrict to below-breakpoint pairs before checking their minimum.|Add a rotated pair and describe required invariance.\nequal|How many eligible gaps equal their applicable limit?|These legal controls catch a strict-to-inclusive mutation.|Write a three-probe equality test.\nshortfall|What is the total positive gap shortfall in nm?|Sum max(0, limit − gap) across eligible pairs.|Explain why adding the shortfalls is not a routing solution.',
(r,v)=>({split:v?440:600,short:v?170:150,long:220,pairs:seq(90,()=>[r(12,24)*10,r(7,18)*40,+(r(1,6)===1),+(r(1,9)===1)])}),
d=>{let a=d.pairs.filter(t=>!t[2]&&!t[3]).map(([g,p])=>[p>=d.split,(p>=d.split?d.long:d.short)-g]);return [a.length,a.filter(([l,e])=>l&&e>0).length,a.filter(([l,e])=>!l&&e>0).length,a.filter(t=>!t[1]).length,sum(a.map(t=>Math.max(0,t[1])))]});
register('Qualify an analog PCell sweep','PDK integration',5,
'Rows are [fingers, fingerWidthNm, lengthNm, contactLandNm, bodyDomain, observedDomain]. A cell must have width and length on the specified grid, enough landing, and identical domains. Count these checks independently. Total channel area is fingers × fingerWidth × length for each accepted cell. A finger count is always positive.',
'The mask team changed the coordinate grid and contact rule together. Recompute acceptance and the aggregate geometry.',
'Submit a generation matrix, two rejection logs, the stream-to-schematic pin contract and a rollback for callback failures.',
'grid|How many rows violate the grid?|Check both dimensions modulo the grid, counting the union once.|Add an off-grid length to a legal width sweep.\nland|How many have insufficient contact landing?|Test the physical margin before any rounding.|Mark the critical edge on an example contact.\nbody|How many rows have an unexpected body domain?|Compare the two domain labels literally.|Give a deep-well counterexample to a global bulk alias.\naccepted|How many pass every check?|Take the intersection of the three pass sets.|Generate one accepted parameter tuple and retain its master ID.\narea|What is the accepted channel area in µm²?|Only accepted rows contribute. Divide nm² by one million.|Confirm area conservation under a legal finger split.',
(r,v)=>({grid:v?10:5,land:v?90:75,rows:seq(100,()=>[r(1,12),r(100,380)*5,r(36,85)*5,r(13,24)*5,'B'+r(0,1),'B'+r(0,1)])}),
d=>{let a=d.rows.map(([f,w,l,c,b,o])=>[+(!!(w%d.grid||l%d.grid)),+(c<d.land),+(b!==o),w*f*l]),good=a.filter(t=>!t[0]&&!t[1]&&!t[2]);return [...[0,1,2].map(i=>sum(a.map(x=>x[i]))),good.length,sum(good.map(t=>t[3]))/1e6]});
register('Explain a post-layout bandwidth loss','Analog signoff',4,
'Use the agreed single-pole screen on each [Rohm, CgFf, CcFf] net. Pre-layout C is Cg alone. Post-layout effective C is Cg plus factor × Cc. Bandwidth in GHz = 1,000,000 / (2π R C). A net fails strictly below the floor. Report the worst net as a zero-based row index, choosing the earliest on ties. Keep internal precision.',
'Aggressors now switch in the opposite direction. Rerun with the revised effective coupling factor.',
'Compare the worst net to a transient waveform, specify the next extraction run, and list two reasons the single-pole estimate could fail.',
'before|How many nets are below the floor before extraction?|Compute bandwidth from ground capacitance first.|Show your frequency unit conversion.\nafter|How many fail after extraction?|Increasing effective capacitance lowers the pole frequency.|Identify the closest passing net.\nnewLoss|How many additional nets crossed into failure?|Count pre-clean and post-dirty pairs only.|List the new failures by stable row index.\nindex|Which row has the smallest post-layout bandwidth?|The largest R times effective C produces the smallest bandwidth.|Draft the critical net probe map.\nworst|What is that minimum bandwidth in GHz to four decimals?|Apply the pole equation to the full-precision product and round last.|Contrast the screen with a multi-pole extraction.',
(r,v)=>({factor:v?2:1,floor:12,nets:seq(38,()=>[r(210,780),r(5,27),r(1,19)])}),
d=>{let f=k=>d.nets.map(([r,g,c])=>1e6/(2*Math.PI*r*(g+k*c))),a=f(0),b=f(d.factor),fail=v=>v<d.floor;return [a.filter(fail).length,b.filter(fail).length,b.filter((v,i)=>fail(v)&&!fail(a[i])).length,b.indexOf(min(b)),min(b)]});

register('Detect unsafe device reductions','Extraction engineering',3,
'Rows [model, D, G, S, B, Lnm, Wnm] represent single fingers. Merge equal model, diffusion pair, gate, body and length by adding widths. Only models in the symmetric list may exchange D and S. Compare with a flawed reducer that swaps every pair and ignores body. Never use width in a grouping key.',
'A directional model was incorrectly listed as symmetric. The revised model list is authoritative.',
'Supply two minimal netlists revealing false merging and distinguish a missing device from a reduced group.',
'safe|How many groups does the approved policy create?|Canonicalize only approved diffusion pairs before counting distinct keys.|Draft a legal merge example.\nunsafe|How many groups does the flawed policy create?|Sort every diffusion pair and remove bulk from the key.|Make a pair that exposes a body error.\nhidden|How many additional groups are lost under the flawed policy?|Take approved count minus flawed count.|Separate polarity errors from body errors.\nwidest|What is the widest correctly reduced group in nm?|Sum individual widths by approved key then take the maximum.|Report the complete key for that width.\nsingletons|How many safe groups contain one device?|Count keys with exactly one contributing instance.|Trace one singleton back to its original line.',
(r,v)=>({symmetric:v?['CORE']:['CORE','IO'],cards:seq(112,()=>{const [a,b]=r(0,1)?['A','B']:['B','A'];return [['CORE','IO','DMOS'][r(0,2)],a,'G'+r(0,1),b,'B'+r(0,1),[180,320][r(0,1)],100*r(6,18)]})}),
d=>{function collect(bad){const g=new Map();for(const [m,a,x,b,y,l,w] of d.cards){let p=[a,b];if(bad||d.symmetric.includes(m))p.sort();const k=[m,...p,x,bad?'*':y,l].join('/');if(!g.has(k))g.set(k,[]);g.get(k).push(w)}return [...g.values()]}const a=collect(false),b=collect(true);return [a.length,b.length,a.length-b.length,max(a.map(sum)),a.filter(x=>x.length===1).length]});
register('Investigate a silent PDK view mismatch','PDK release',2,
'Every row is [master, GDS revision, LEF revision, CDL revision, library revision, portCount, logicalCount]. Missing views are shown as dash. Require every view present, every present view at the candidate revision, and equal positive counts. Test each category independently and count each row only once per category.',
'The candidate tag moved forward after late fixes. Recompute which stale packages need release approval.',
'Submit a manifest of affected masters, a deterministic copy strategy, and one case where equal pin counts still hide reversed pin order.',
'incomplete|How many masters have absent views?|Check all four physical and logical revision slots for a dash.|Specify an automated preflight failure message.\nstale|How many contain at least one present but stale view?|Compare only present tags to the frozen target.|Trace a stale revision to one generation dependency.\nports|How many have a mismatched or empty interface?|Both positive size and equality are required.|Propose a pin-order cross-check using CDL names.\nclean|How many can ship under all checks?|A clean master has no findings in any category.|Construct a whitelist of clean masters.\nblocked|How many distinct masters require action?|Subtract the accepted count from the total.|Publish a one-page disposition with owners.',
(r,v)=>({target:v?'C':'B',views:seq(132,i=>{let n=r(2,10),tag=r(0,1)?'B':'C';return ['U'+i,...seq(4,()=>r(0,11)?r(0,7)?tag:'A':'-'),n,n+ +(r(1,7)===1)]})}),
d=>{const a=d.views.map(t=>[t.slice(1,5).includes('-'),t.slice(1,5).some(x=>x!=='-'&&x!==d.target),!t[5]||t[5]!==t[6]]),ok=a.filter(x=>!x.some(Boolean)).length;return [...[0,1,2].map(i=>a.filter(x=>x[i]).length),ok,a.length-ok]});
register('Calibrate a coupling table','Extraction modeling',4,
'Fit a single scale through the origin using only training rows [estimateAf, referenceAf]. Choose scale = Σ(x y)/Σ(x²). On disjoint validation data use absolute relative error 100 × |scaled estimate − reference| / reference. Count strict violations of the tolerance. Use full precision for the test.',
'The field-solver team excludes the last four training points. A tighter acceptance limit is supplied in the revised input.',
'Plot residuals by geometry order, compare a two-bin alternative, and explain which validation information must stay out of fitting.',
'scale|What is the fitted scale to four decimals?|Use the training cross product over the training squared norm.|Show why fitting with the validation points would bias this review.\nrawMae|What is mean absolute validation error before fitting, in aF?|Average absolute errors with scale one.|Include one baseline residual in the review.\nfitMae|What is mean absolute validation error after fitting, in aF?|Subtract the reference after applying the full coefficient.|Compare improvement on low-capacitance patterns.\nworstPct|What is the worst absolute relative error in percent?|Normalize each absolute error by its own reference.|Request a rerun of the worst geometry.\nviolations|How many validation rows exceed tolerance?|Count percentages strictly above the target.|Write a release gate and name the limitations of this pattern set.',
(r,v)=>{let k=r(102,133),a=seq(52,()=>{let x=r(30,560);return [x,Math.round(k*x/100)+r(-15,15)]});return {train:a.slice(0,v?26:30),validation:a.slice(30),tol:v?6:9}},
d=>{let k=sum(d.train.map(([x,y])=>x*y))/sum(d.train.map(([x])=>x*x)),a=d.validation,f=k=>sum(a.map(([x,y])=>Math.abs(x*k-y)))/a.length,p=a.map(([x,y])=>100*Math.abs(x*k-y)/y);return [k,f(1),f(k),max(p),p.filter(x=>x>d.tol+1e-10).length]});
register('Screen a pulsed supply for EMIR','Power integrity',3,
'Branches carry periodic rectangular currents. Rows are [peakMa, dutyPercent, wireOhm, viaCount]. All peaks may coincide. Wires have a per-branch series resistance, followed by identical vias in parallel. Shared drop is the sum of all peaks times the trunk resistance. Compare RMS per cut against the current limit and peak path loss against the voltage budget, both strict.',
'The new routing option changes trunk resistance and derates per-cut RMS current.',
'Propose one local and one shared repair. List the missing thermal and waveform evidence for lifetime analysis.',
'peakMa|What is the simultaneous trunk current in mA?|Sum peak rather than mean currents for the stated alignment.|Draw the synchronous pulse assumption.\ntrunkMv|What is the shared drop in mV?|The same source loss affects every endpoint.|Compare a trunk width change against a second supply tap.\nem|How many branches violate per-cut RMS?|Use peak × square root of duty fraction divided by via count.|Calculate the minimum cuts for one failing branch.\nir|How many endpoints exceed the drop budget?|Add trunk loss to peak × (wire + via resistance divided by cuts).|List the most resistive branch and its load.\nboth|How many branches fail both criteria?|Use the intersection of the two violations at the same branch.|Document where a local repair still leaves trunk droop.',
(r,v)=>({trunk:v?.04:.065,limit:v?3:4,via:1.1,budget:29,branches:seq(25,()=>[r(2,20),r(1,10)*10,r(1,13)/10,r(1,6)])}),
d=>{let t=sum(d.branches.map(x=>x[0])),v=t*d.trunk,b=d.branches.map(([p,u,r,n])=>[p*Math.sqrt(u/100)>n*d.limit+1e-9,v+p*(r+d.via/n)>d.budget+1e-9]);return [t,v,b.filter(x=>x[0]).length,b.filter(x=>x[1]).length,b.filter(x=>x[0]&&x[1]).length]});
register('Validate directed ESD escape paths','Reliability verification',4,
'Use a directed graph. Each arc is [from, to, resistanceMilliOhm]. A pad passes if its minimum directed path resistance to VSS is at most budget. Never reverse a device. Count disconnected pads separately. Distances are additive and parallel alternatives are evaluated independently, without current splitting.',
'An ECO changes one isolation switch. Re-evaluate reachability before considering a lower-resistance clamp.',
'Mark an unreachable domain on the directed schematic. List stress polarities and transient behavior missing from this graph screen.',
'reachable|How many pads have any directed discharge path?|Following edges from pad to return is equivalent to reverse reachability from VSS.|Give one valid path including every intermediate node.\nfloating|How many pads lack such a path?|A finite resistance is required before checking limits.|Show why reversing a clamp would hide an open.\nover|How many reachable pads exceed the budget?|Use shortest directed distance and exclude infinity.|Record the failing path with the smallest excess.\nworst|What is the largest finite minimum path in mΩ?|Take the maximum over the finite shortest-path values.|Explain why the highest-resistance edge alone is insufficient.\nclean|How many pads meet both tests?|Subtract over-budget from reachable pads.|Specify verification of the opposite stress polarity.',
(r,v)=>{let pads=seq(32,i=>'P'+i),arcs=pads.map((p,i)=>[p,'R'+i%6,r(10,130)]);arcs.push(['R0','VSS',95],['R1','R0',25],['R1','VSS',r(40,105)],['R2','R3',15],['R3','VSS',45],['R4','R5',12],['R5','R4',13]);if(v)arcs.push(['R4','R1',32]);return {pads,arcs,budget:170}},
d=>{let dist={VSS:0};for(let j=0;j<d.arcs.length;j++){let changed=false;for(const [a,b,w] of d.arcs)if((dist[a]??Infinity)>dist[b]+w){dist[a]=dist[b]+w;changed=true}if(!changed)break}let a=d.pads.map(k=>dist[k]).filter(Number.isFinite),ok=a.filter(x=>x<=d.budget).length;return [a.length,d.pads.length-a.length,a.length-ok,max(a),ok]});
register('Rebuild a timing arc table','Library characterization',5,
'Rows [fraction, delayLeftPs, delayRightPs, measuredPs] query a fixed slew and neighboring loads. Linear prediction = left + fraction × (right − left). Flag decreasing segments independently. Compare absolute prediction error against tolerance. Never discard a measurement solely because the segment is decreasing.',
'The characterization owner tightens the interpolation error budget after a resweep.',
'Submit a Liberty-style index and value example, characterize the worst interior point again, and explain the cost of adding an index.',
'decreasing|How many segments decrease as load grows?|Compare adjacent delay entries at fixed slew.|Recheck stimulus thresholds on one reversal.\nworstPs|What is the largest absolute prediction error in ps?|Interpolate first and take the absolute residual second.|Mark the maximum-error interior coordinate.\nmeanPs|What is the mean absolute error in ps?|Divide the sum of absolute residuals by all rows.|Plot signed residuals to reveal directional bias.\nfailed|How many points exceed tolerance strictly?|Equality is allowed.|Make a point at exactly the error limit.\naccepted|How many rows pass the monotonic and error checks together?|Both criteria must hold on the same row.|Draft a resweep request for the rejected indices.',
(r,v)=>({tol:v?2:4,points:seq(65,()=>{let a=r(15,110),b=a+r(-3,25),f=r(1,9)/10;return [f,a,b,Math.round(a+(b-a)*f)+r(-6,6)]})}),
d=>{let a=d.points.map(([f,x,y,m])=>[x>y,Math.abs(x+f*(y-x)-m)]),e=a.map(t=>t[1]);return [a.filter(t=>t[0]).length,max(e),sum(e)/e.length,e.filter(x=>x>d.tol+1e-9).length,a.filter(([b,x])=>!b&&x<=d.tol+1e-9).length]});
register('Isolate scan hold regressions','Physical design',4,
'Each endpoint stores [old setup, old hold, new setup, new hold, scanBit] in ps. Apply the prescribed ECO only to scan endpoints with negative new hold. Increase hold by delta and decrease setup by delta on those endpoints. Compare final slacks to zero. A path may violate both constraints.',
'ECO cell selection changes the delay. Repeat the same eligibility test on the unmodified candidate.',
'Supply a timing path before and after the ECO and state what must be rechecked across modes and corners.',
'insertions|How many endpoints receive the ECO?|Only scan endpoints already violating new hold get an edit.|List the required path attributes.\nfixed|How many inserted endpoints recover nonnegative hold?|Add the delay and check the resulting sign.|Trace the smallest positive recovery margin.\nsetupCost|How many clean candidate setups turn negative due to the edit?|Use new setup before and after the ECO, ignoring old release setup.|Identify a new regression caused by the fix.\nworstHold|What is the worst final hold in ps across all paths?|Include functional paths that were never edited.|Select an untouched endpoint and explain the policy.\nunsafe|How many endpoints have any final negative slack?|Count the union of setup and hold failures.|Draft a hold or release decision with missing evidence.',
(r,v)=>({delta:v?16:10,endpoints:seq(120,()=>[r(0,34),r(-2,16),r(-5,39),r(-20,12),r(0,1)])}),
d=>{const a=d.endpoints.map(([,,s,h,b])=>{let x=b&&h<0?d.delta:0;return [x,h+x,s-x,s]});return [a.filter(t=>t[0]).length,a.filter(t=>t[0]&&t[1]>=0).length,a.filter(t=>t[3]>=0&&t[2]<0).length,min(a.map(t=>t[1])),a.filter(t=>t[1]<0||t[2]<0).length]});

register('Align a face-down chiplet','Package integration',4,
'Rows [localX, localY, packageX, packageY, net, padNet] are in µm. The assembly transform is x = originX + dieWidth − localX and y = originY + localY. Use Manhattan residual against package coordinates. A bump must be within tolerance and keep the exact net name.',
'A revised substrate drawing shifts the X origin. Do not correct names by proximity.',
'Submit a fiducial-based alignment check, a suspect net list and an example where a geometric mirror swaps two logical lanes.',
'offsetX|What is the sum of signed transformed X minus package X in µm?|Sum signed residuals to detect systematic translation.|Plot residual sign against bump index.\nfar|How many locations are strictly outside tolerance?|Use the sum of absolute X and Y residuals.|Describe how circular tolerances would differ.\nwrongNet|How many net names disagree?|Compare text independently of geometry.|Check bus order at the die boundary.\npeak|What is the largest Manhattan displacement in µm?|Take the greatest combined absolute residual.|Annotate a fiducial near the worst bump.\nmatched|How many bumps qualify on both tests?|Require geometric and logical agreement together.|Write a bring-up checklist for the matched lanes.',
(r,v)=>({originX:300+v*2,originY:100,width:2000,tol:3,bumps:seq(80,i=>{let x=i%10*140,y=Math.floor(i/10)*130;return [x,y,2300-x+r(-2,2),100+y+r(-3,3),'B'+i,'B'+(i+ +(r(0,8)===0))]})}),
d=>{let a=d.bumps.map(([x,y,u,v,n,k])=>{let dx=d.originX+d.width-x-u;return [dx,Math.abs(dx)+Math.abs(d.originY+y-v),n!==k]});return [sum(a.map(t=>t[0])),a.filter(t=>t[1]>d.tol).length,a.filter(t=>t[2]).length,max(a.map(t=>t[1])),a.filter(t=>!t[2]&&t[1]<=d.tol).length]});
register('Audit a thermal stack','3D integration',3,
'Each row holds [logicPowerW, memoryPowerW]. For each simultaneous sample compute sharedRise = (logic + memory) × common. Add ambient and each die’s local power × its own thermal coefficient. All coefficients are K/W. Use independent steady-state snapshots. Exceeding the thermal limit is a failure.',
'An interface material change raises common resistance. Use the revised assembly value.',
'State which transient data and material tolerances are missing. Select one sample to validate using a detailed thermal model.',
'maxLogic|What is the peak logic temperature in °C?|Add local and common rises to ambient for each sample.|Show the two contributions at the peak.\nmaxMemory|What is the peak memory temperature in °C?|Memory shares total-package heat but has its own local rise.|Compare the hottest memory and logic sample IDs.\npaired|How many samples violate both die limits?|Intersect the two over-limit sets at equal indices.|Identify a common cooling remedy.\nany|How many samples violate at least one die limit?|Count a double violation once here.|Build a joint violation histogram.\nheadroom|What is the signed worst headroom in °C?|Subtract the largest temperature on either die from the limit.|Quantify the required reduction in common rise.',
(r,v)=>({common:v?2.7:2.1,ambient:36,logic:1.2,memory:2,limit:92,power:seq(54,()=>[r(4,15),r(2,9)])}),
d=>{let a=d.power.map(([x,y])=>{let t=d.ambient+d.common*(x+y);return [t+d.logic*x,t+d.memory*y]});return [max(a.map(p=>p[0])),max(a.map(p=>p[1])),a.filter(p=>min(p)>d.limit+1e-9).length,a.filter(p=>max(p)>d.limit+1e-9).length,d.limit-max(a.flat())]});
register('Catch leakage in a failure predictor','EDA data science',3,
'Rows [designFamily, failureBit, modelScorePct] include both previously seen and unseen designs. Remove validation rows whose family occurred in training. Predict failure for scores at or above threshold. Report counts and positive-class F1 on retained rows, using zero if the denominator is zero.',
'A missed failure prompted a threshold reduction. Use the same held-out families and compare the new confusion matrix.',
'Describe a leak-proof partition and a policy that always reruns mandatory signoff tests even when the model predicts success.',
'removed|How many validation rows leak a training family?|Use membership of the family, irrespective of score.|Produce a design-family split manifest.\ntp|How many retained failures are correctly flagged?|Intersect actual failures with scores meeting the threshold.|Review one high-confidence hit.\nfp|How many retained passing rows are flagged?|False alarms carry review cost even if recall improves.|Estimate extra review minutes for false positives.\nfn|How many failures are missed on retained rows?|Count failures strictly below threshold.|Write an escalation policy for false negatives.\nf1|What is the retained positive F1 on a 0 to 1 scale?|Use 2TP / (2TP + FP + FN).|Choose a threshold using only separate calibration data.',
(r,v)=>({training:['D0','D1','D2'],threshold:v?45:70,validation:seq(140,()=>{let a=r(0,100);return ['D'+r(0,9),+(a+r(-38,38)>=71),a]})}),
d=>{let a=d.validation.filter(x=>!d.training.includes(x[0])),b=(x,y)=>a.filter(t=>t[1]===x&&(t[2]>=d.threshold)===y).length,tp=b(1,true),fp=b(0,true),fn=b(1,false);return [d.validation.length-a.length,tp,fp,fn,2*tp/(2*tp+fp+fn||1)]});
register('Plan a risk-ranked nightly run','Regression automation',3,
'Each check is [mandatoryBit, estimatedMinutes, failureProbabilityPct, actualFaultBit]. Run every mandatory job first, even if it takes the budget negative. Sort optional checks by descending probability per minute, breaking ties by original row index. Scan once and accept a job whenever it fits the remaining serial budget. Fault labels are available only for evaluation.',
'A maintenance window shortens the budget. Mandatory coverage remains non-negotiable.',
'Compare with shortest-job-first at the same budget. Explain how to schedule deferred work before a real release.',
'mandatory|How many mandatory checks exist?|Read the bit independently of any model score.|Describe why a low-risk control may be mandatory.\nselected|How many checks enter the schedule?|Skip an oversized optional job and keep scanning.|Provide the ordered execution list.\nspent|How many minutes are allocated?|Add durations for selected rows only.|Contrast predicted and actual time with a sensitivity example.\ncaught|How many distinct fault-positive rows are selected?|Use hidden labels only after freezing the plan.|Record coverage by priority decile.\nescapes|How many fault-positive rows are deferred?|Subtract captured positives from all positives.|Specify a fail-safe full-run policy.',
(r,v)=>({budget:v?230:420,checks:seq(65,i=>[+(i%13===0),r(2,38),r(5,99),+(r(0,5)===0)])}),
d=>{const a=d.checks.filter(t=>t[0]),b=d.checks.filter(t=>!t[0]).sort((x,y)=>y[2]*x[1]-x[2]*y[1]),n=a.length;let cost=sum(a.map(t=>t[1]));for(const x of b)if(x[1]+cost<=d.budget){cost+=x[1];a.push(x)}let c=sum(a.map(x=>x[3]));return [n,a.length,cost,c,sum(d.checks.map(x=>x[3]))-c]});
register('Validate an incremental run cache','CAD platform',4,
'A dependency DAG lists each node as [parents, minutes, digestChangedBit]. Parents are earlier zero-based node indices. Recompute any changed node and all its descendants. Also recompute forced roots and their descendants. Retained cached nodes cost zero. Assume unlimited workers for the critical path.',
'The PDK identifier was missing from two cache keys. Invalidate the specified extra roots even when file signatures agree.',
'Recommend a complete cache key and a clean-room cold-build comparison. State the release impact of a stale technology option.',
'direct|How many nodes require explicit invalidation?|Union changed digests and forced roots, counting an overlap once.|List digest inputs that belong in the key.\nrerun|How many nodes require recomputation after propagation?|Scan topologically and propagate a dirty flag through parents.|Draw the invalidated region for a changed root.\nreused|How many cached nodes remain reusable?|Subtract all reruns from the graph size.|Compare with a full no-cache build.\nwork|How many serial compute minutes remain?|Sum costs only on invalidated nodes.|Estimate avoided compute time.\ncritical|How many minutes does the unlimited-worker critical path require?|For a dirty node add its cost to the largest parent finish time.|Recover a longest rerun chain.',
(r,v)=>({forced:v?[0,2]:[],graph:seq(60,i=>[i<5?[]:unique([r(0,i-1),r(0,i-1)]),r(1,20),+(r(0,11)===0)])}),
d=>{let t=[],direct=0,work=0;d.graph.forEach(([a,c,x],i)=>{let f=x||d.forced.includes(i),b=max([0,...a.map(k=>t[k])]);if(f)direct++;if(f||b)work+=c;t.push(f||b?c+b:0)});const n=t.filter(Boolean).length;return [direct,n,t.length-n,work,max(t)]});
register('Compress a million-shape review','Physical verification operations',4,
'Master rows are [rectangleCount, markerCount, instanceCount]. A flat checker stores 48 bytes per expanded rectangle. A hierarchical checker stores 48 bytes per master rectangle and 64 bytes per instance. Add 96 bytes per stored marker in both modes. Flat markers replicate by instance. Hierarchical markers are stored once per master. Use binary MiB, rounding up only for the memory fields.',
'A boundary exception now forces selected masters flat. Replace their entire hierarchical cost by flat cost. The flat reference stays unchanged.',
'Build a representative abutment case and profile a real hierarchy before recommending memory and scheduler limits.',
'shapes|How many rectangles would full expansion generate?|Multiply per-master rectangle counts by multiplicity.|Identify the master with maximum expansion cost.\nmarkers|How many flat markers would be reported?|Expand each local marker count across every instance.|Group duplicates by rule and master location.\nflatMiB|How many whole MiB must be reserved for the flat run?|Sum bytes over all masters then round up in units of 1048576.|Add a documented headroom factor.\nplannedMiB|How many whole MiB are needed under the selected plan?|Replace the storage model only on forced indices before rounding.|Create a node allocation manifest.\nratio|What is the flat-to-planned memory ratio using unrounded bytes?|Divide exact byte totals, independent of reservation rounding.|Discuss non-memory costs of flattening.',
(r,v)=>({flatIndices:v?[1,4,11]:[],masters:seq(50,()=>[r(800,3000),r(1,34),r(25,180)])}),
d=>{let a=0,b=0,x=0,y=0;d.masters.forEach(([s,m,n],i)=>{x+=s*n;y+=m*n;let size=48*s+96*m;a+=n*size;b+=d.flatIndices.includes(i)?n*size:size+64*n});return [x,y,Math.ceil(a/1048576),Math.ceil(b/1048576),a/b]});
register('Chair the tapeout release review','Release board',6,
'The manifest maps control ID to expected outcome. Rows are [id, build, attempt, result]. Remove wrong builds and unknown IDs. For each control take the largest attempt number. Multiple rows there invalidate that ID even when identical. TIMEOUT and ERROR are infrastructure failures. A DIRTY result may be correct. Count each blocked control once. Decide release only with complete correct evidence.',
'The board revokes a cached result. Treat the listed control IDs as missing until a new run, regardless of earlier evidence.',
'Deliver a signed-off recommendation or explicit hold. Attach the failed-only rerun plan, negative controls, unresolved assumptions, owner and rollback reference.',
'absent|How many planned controls lack usable rows before attempt selection?|Include revoked IDs even when data is present.|Identify the required reruns and their owners.\nduplicate|How many IDs have multiple terminal records?|Group retained rows by ID and highest attempt before counting.|Show one case where last-write-wins would be unsafe.\ninfra|How many IDs have one terminal infrastructure failure?|Classify errors only for a unique highest attempt.|Specify the evidence needed to close a failed worker.\nwrong|How many unique completed outcomes conflict with expectations?|A deliberate dirty control must produce DIRTY.|List escaped negative controls separately from new false alarms.\nrelease|What is the release bit, with 1 for approve and 0 for hold?|Every required control must have a unique correct terminal result.|Publish the final release memorandum and evidence index.',
(r,v)=>{let manifest={},events=[],gold=r(0,4)===0;for(let i=0;i<50;i++){let id='C'+i,s=r(0,1)?'CLEAN':'DIRTY';manifest[id]=s;events.push([id,'A',8,'CLEAN']);if(!gold&&!r(0,11))continue;events.push([id,'B',1,'ERROR'],[id,'B',2,gold||r(0,6)?s:['ERROR','TIMEOUT',s==='CLEAN'?'DIRTY':'CLEAN'][r(0,2)]]);if(!gold&&!r(0,14))events.push([id,'B',2,s])}return {manifest,events,build:'B',revoked:v?['C5','C11']:[]}},
d=>{let c=[0,0,0,0];for(const [id,s] of Object.entries(d.manifest)){const a=d.events.filter(t=>t[0]===id&&t[1]===d.build);if(!a.length||d.revoked.includes(id)){c[0]++;continue}const last=max(a.map(t=>t[2])),b=a.filter(t=>t[2]===last);if(b.length>1)c[1]++;else if(['ERROR','TIMEOUT'].includes(b[0][3]))c[2]++;else if(b[0][3]!==s)c[3]++}return [...c,+(!sum(c))]});
return {desk,job,solution,grade}
})();


// Node.js 18+ standalone teaching harness. Loaded after company.js.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),proc=require('node:child_process'),crypto=require('node:crypto');
const {job,solution,desk,grade}=Meridian;
const [action='help',index,file='',arg='1',rev='0']=process.argv.slice(2),id=Number(index),seed=Number(arg),revision=Number(rev);
const say=x=>console.log(JSON.stringify(x,null,2));
const help='node office.cjs list | export ID new.json [seed] [revision] | grade ID results.json [seed] [revision] | reference ID - [seed] [revision] | evaluate ID solution.py [runs] | selftest';
function evaluate(id,file,count){
 if(!Number.isInteger(count)||count<1||count>100)throw Error('Set runs from 1 to 100.');
 const script=path.resolve(file),hash=crypto.createHash('sha256').update(fs.readFileSync(script)).digest('hex');
 const cmd=({'.py':['python3','-I','-B'],'.js':[process.execPath],'.cjs':[process.execPath],'.tcl':['tclsh'],'.sh':['bash','--noprofile','--norc']})[path.extname(script)];
 if(!cmd)throw Error('Use your own .py .cjs .js .tcl or .sh solution.');
 const runs=[];
 for(let j=0;j<count;j++){
  const seed=crypto.randomInt(2,10000000),revision=j%2,input=job(id,seed,revision),wd=fs.mkdtempSync(path.join(os.tmpdir(),'Meridian-')),t=Date.now();
  let verdict;
  try{
   const p=proc.spawnSync(cmd[0],[...cmd.slice(1),script],{input:JSON.stringify(input),cwd:wd,encoding:'utf8',maxBuffer:1048576,timeout:10000,killSignal:'SIGKILL'});
   if(p.error||p.status!==0)throw Error(p.error?.message||'Exit '+p.status+' '+p.stderr.slice(-260));
   verdict=grade(input,JSON.parse(p.stdout))
  }catch(e){verdict={pass:false,error:e.message.slice(0,500)}}finally{fs.rmSync(wd,{recursive:true,force:true})}
  runs.push({seed,revision,ms:Date.now()-t,...verdict})
 }
 return {schema:'meridian/1',id,script:hash,passed:runs.filter(v=>v.pass).length,runs}
}
try{
 if(action==='list')say(desk.map(({id,title,team,hours})=>({id,title,team,hours})));
 else if(action==='selftest'){
  let checks=0;
  for(let k=1;k<=20;k++)for(let i=1;i<=25;i++)for(const v of [0,1]){
   const q=job(k,i,v),a=solution(q);
   if(!grade(q,a).pass||grade(q,{...a,unknown:0}).pass||grade(q,{}).pass)throw Error('Invalid scoring contract '+k);
   for(const key in a){const r=grade(q,{...a,[key]:a[key]+1});if(r.pass||r.bad[0]!==key)throw Error('Mutation missed');checks++}
  }say({projects:desk.length,inputs:1000,changedFieldsRejected:checks})
 }else if(action==='help')console.log(help);
 else if(action==='evaluate'){
  job(id);const r=evaluate(id,file,process.argv[5]?Number(arg):12);say(r);if(r.passed!==r.runs.length)process.exitCode=1
 }else{
  const q=job(id,seed,revision);
  if(action==='export')fs.writeFileSync(file,JSON.stringify(q,null,2)+'\n',{flag:'wx'});
  else if(action==='reference')say(solution(q));
  else if(action==='grade'){const result=grade(q,JSON.parse(fs.readFileSync(file,'utf8')));say(result);if(!result.pass)process.exitCode=1}
  else throw Error(help)
 }
}catch(e){console.error(e.message);process.exitCode=2}
