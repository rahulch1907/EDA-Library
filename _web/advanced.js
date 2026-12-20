'use strict';
(()=>{
 const E=AdvancedPV,P=AdvancedProjects,V=seed.advanced,root=$('fieldView');
 const {group:g,stack,head,field,upload,hint}=FieldDesk;
 const labels=['Study plan','Casebook','Simulators','Projects'],icons=['grid','sheet','wave','terminal'];
 const tracks=['LVS & extraction','DRC & rule decks','Analog & advanced nodes','PEX & reliability','PDK qualification'];
 const topics=[
  ['Terminal graphs','Symmetry','Device recognition','Reduction','Hierarchy','Fault isolation'],
  ['Edge geometry','Antenna','Voltage spacing','Patterning','SVRF · PVL · PXL','Density & DFM'],
  ['Matching','WPE & STI','Analog blocks','FinFET','Nanosheets','Backside power'],
  ['RC corners','SPEF & coupling','ESD','ERC & latch-up','Electromigration','Supply drop'],
  ['Layer maps','Migration','Deck design','Regression','Automation','Release review']
 ];
 const names=['MOS correspondence','Voltage spacing & masks','Antenna ratios','Matching & perimeter','RC tree delay','ESD discharge path','Supply droop & EM','Release audit'];
 const lookup=[[0,0,0,0,0,0],[1,2,1,1,1,1],[3,3,3,3,3,6],[4,4,5,5,6,6],[7,7,7,7,7,7]];
 const data=V.tracks.flatMap((t,i)=>t.lessons.map((q,j)=>({...q,i,topic:topics[i][Math.floor(j/5)],lab:lookup[i][Math.floor(j/5)],key:'adv-'+q.n})));
 const big=t=>make('strong','',t),meta=t=>make('span','qMeta',t),text=t=>make('p','qCopy',t),pre=t=>make('pre','qCode',t),tag=(t,ok=true)=>make('span','qTag '+(ok?'ok':'attention'),t);
 const box=(...x)=>g('qBox',...x),row=(...x)=>g('qRow',...x),pair=(...x)=>g('qPair',...x),spread=(...x)=>g('aSpread',...x);
 const b=(s,f,k,p=false)=>action(s,()=>{try{f()}catch(e){toast(e.message)}},k,p);
 const pick=(s,x,i,f)=>select6(s,x.map((v,j)=>[String(j),v]),String(i),v=>f(+v)).wrap;
 const json=x=>JSON.stringify(x,null,2),save=(file,x)=>fileSave(file,typeof x==='string'?x:json(x)),round=x=>+x.toFixed(4);
 const m=(...rows)=>g('qMetrics',...rows.map(([s,n])=>g('qMetric',meta(s),big(String(n)))));
 const table=(headers,rows)=>{
  const el=make('table','qTable');[headers,...rows].forEach((r,i)=>{const tr=el.insertRow();for(const x of r){const td=make(i?'td':'th');td.append(x instanceof Node?x:String(x));tr.append(td)}});
  return g('qTableWrap aTable',el)
 };
 const download=()=>downloadBlob(new Blob([Uint8Array.from(atob(V.kit),x=>x.charCodeAt(0))],{type:'application/zip'}),'Advanced_PV_v15.300.zip');
 const mark=k=>{done.add(k);savePref('done3',[...done])},passed=q=>done.has(q.key);
 const pending=list=>list.find(q=>!passed(q))||list[0];
 const notebook=(key,title='Engineering notes')=>{
  const f=field(title,notes.get(key)||'',v=>{if(v)notes.set(key,v);else notes.delete(key);savePref('notes3',[...notes])},4);f.el.maxLength=8000;f.el.placeholder='Assumptions, evidence, fix and retest…';
  return stack(f.wrap,spread(hint('Saved in this browser. Back up through My progress.'),b('Save .md',()=>save(key+'.md',f.el.value),'down')))
 };
 const pref=recall('pv300-state',{}),review=new Set(Array.isArray(pref.review)?pref.review:[]),tries=pref.tries||{};
 let page=0,track=0,filter=0,term='',current=data.find(q=>q.n===pref.last)||data[0],model=0,project=0,set=1,fixture=1;
 const persist=()=>savePref('pv300-state',{last:current.n,review:[...review],tries});
 const configs=E.defaults(),keys=Object.keys(configs);
 function go(i=page){
  if(busy)return;
  mobile(false);closePop();
  for(const k of ['catalogView','academyView','matchingView','hierarchyView','extractView','rulesView','runView','pvView','ppaView','pdkView','projectsView'])$(k).hidden=true;
  document.querySelectorAll('[data-nav],#areas button,.benchNav button').forEach(el=>el.classList.remove('selected'));
  $('advancedNav').classList.add('selected');root.hidden=false;page=i;draw();window.scrollTo(0,0)
 }
 function draw(){
  const menu=labels.map((t,i)=>{const el=btn(t,icons[i],'qNavBtn',()=>go(i));el.setAttribute('aria-pressed',String(page===i));return el});
  const title=g('qTop',g('qTitle',meta('PHYSICAL VERIFICATION'),make('h1','','Advanced PV')),
    row(b('My progress',progressPanel,'chart'),b('Offline kit',download,'down',true)));
  const nav=g('qNav',...menu);nav.setAttribute('aria-label','Advanced PV pages');
  const foot=g('qFoot',hint('Synthetic training data  ·  Local calculations  ·  Vendor tools require separate licenses'),row(b('Guide',()=>wide('Advanced PV guide',pre(V.guide.replace(/\bV1[567](?:\.\d+)?\b\s*/g,'').replace(/\b1[67]\.(\d{3,4})\b/g,'#$1'))),'help'),b('All packages',()=>navigate('all'),'grid')));
  root.replaceChildren(g('q150 a300',title,nav,[home,cases,simulator,projects][page](),foot))
 }
 const start=q=>{current=q;track=q.i+1;filter=0;term='';persist();go(1)};
 const sim=i=>{model=i;go(2)},cap=i=>{project=i;set=1;go(3)};
 const S=(tag,attrs={},txt='')=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);e.textContent=txt;return e};
 function scope(r,c,cover=false){
  const el=S('svg',{viewBox:'0 0 450 188',role:'img','aria-label':'Simulated rail drop in millivolts against time in picoseconds. Peak '+round(r.peak)+' mV.'});
  const end=r.states.at(-1).t,top=Math.max(r.peak,c.maxDrop)*1.23,X=t=>40+388*t/end,Y=d=>146-128*d/top;
  const line=(x,y,u,v,color='#284047',dash='')=>S('line',{x1:x,x2:u,y1:y,y2:v,stroke:color,'stroke-dasharray':dash});
  const label=(x,y,t,fill='#b3cdd1')=>S('text',{x,y,fill,'font-family':'monospace','font-size':12},t);
  for(let j=0;j<=8;j++)el.append(line(X(j*end/8),16,X(j*end/8),146));
  for(let j=0;j<=4;j++)el.append(line(40,146-j*32,428,146-j*32));
  const path=r.states.map(({t,drop})=>X(t)+','+Y(drop)).join(' ');
  el.append(S('polygon',{points:'40,146 '+path+' 428,146',fill:'#36ebc2','fill-opacity':.105}),line(40,Y(c.maxDrop),428,Y(c.maxDrop),'#fdbc74','5 4'),S('polyline',{points:path,fill:'none',stroke:'#63f4cc','stroke-width':2.7,'stroke-linejoin':'round'}));
  const peak=r.states.find(v=>v.drop===r.peak),x=X(peak.t),y=Y(peak.drop);
  el.append(S('circle',{cx:x,cy:y,r:4,fill:'#63f4cc',stroke:'#09282a','stroke-width':2}),label(Math.min(x+8,315),Math.max(13,y-10),round(r.peak)+' mV','#86ffda'),label(4,20,'mV'),label(6,Y(c.maxDrop)+4,String(+c.maxDrop.toPrecision(3)),'#fdc283'),label(35,168,'0'),label(194,168,round(end/2)+''),label(361,168,String(+end.toPrecision(4))+' ps'));
  return g(cover?'aHeroPlot':'aPlot',el)
 }
 function home(){
  const count=data.filter(passed).length,q=!passed(current)?current:pending(data),c=E.defaults().grid;let r;try{r=E.engines.grid(configs.grid);Object.assign(c,configs.grid)}catch{r=E.engines.grid(c)}
  const hero=g('aHero',g('aIntro',make('span','aKicker',count+' / 150 CASES SOLVED'),make('h2','',q.title),make('p','',tracks[q.i]+'   ·   '+q.topic),row(b((count?'Continue':'Start')+' Case '+q.n,()=>start(q),'play',true),b('Review ('+review.size+')',()=>{track=0;filter=3;term='';go(1)},'star'))),
   g('aScope',spread(make('span','aKicker','SUPPLY DROOP'),make('span','aReadout',c.maxDrop+' mV limit')),scope(r,c,true),btn('Explore this waveform','wave','aExplore',()=>sim(6))));
  const list=tracks.map((name,i)=>{
   const group=data.slice(30*i,30*(i+1)),n=group.filter(passed).length,a=btn('',null,'aTrack',()=>start(pending(group))),symbol=make('span','aSymbol');symbol.innerHTML=icon(['nodes','layers','chip','wave','shield'][i]);
   const progress=make('progress');progress.max=30;progress.value=n;progress.setAttribute('aria-label',name+' completion');
   a.append(symbol,g('aDescr',spread(big(name),make('span','aNo','Case '+group[0].n+' – '+group.at(-1).n)),meta(topics[i].join('  ·  '))),g('aScore',big(n+' / 30'),progress));return a
  });
  return stack(hero,box(head('Learning tracks',meta('5 tracks  ·  30 cases each')),...list),pair(box(head('Interactive models',tag('8 labs')),text('Trace terminals, find mask conflicts and measure the impact of layout edits.'),row(...names.map((s,i)=>b(s,()=>sim(i))))),box(head('Independent projects'),text('Write your own automation. Each set has 36 runs per project and includes a Python starter.'),b('Choose a project',()=>cap(0),'terminal',true),b('Open qualification lab',()=>$('qualNav').click(),'shield'))))
 }
 function cases(){
  const results=g('aResults'),detail=g('aDetail'),total=meta(''),list=make('div','aIndex');
  const search=field('Search cases',term,v=>{term=v;refresh()});search.el.placeholder='Number, topic or evidence';
  const tools=g('aFind',search.wrap,pick('Track',['All tracks',...tracks],track,x=>{track=x;refresh()}),pick('Status',['All cases','Unsolved','Solved','Review list'],filter,x=>{filter=x;refresh()}));
  const filtered=()=>data.filter(q=>(!track||q.i===track-1)&&[true,!passed(q),passed(q),review.has(q.n)][filter]&&('v15.'+q.n+' '+q.topic+' '+q.title+' '+q.concept+' '+q.evidence+' '+q.ask).toLowerCase().includes(term.trim().toLowerCase()));
  function refresh(q){
   const group=filtered();total.textContent=group.length+' matching';
   if(!group.length){list.replaceChildren();detail.replaceChildren(box(head('No matching cases'),text('Add cases with the Review button or change your filters.'),b('Show all cases',()=>{filter=track=0;term='';draw()},'list')));return}
   current=q||group.find(v=>v===current)||group[0];persist();
   const i=group.indexOf(current);q=current;
   list.replaceChildren(...group.map(x=>{const el=btn('',null,'aItem',()=>{refresh(x);if(innerWidth<850)detail.scrollIntoView({block:'start'})});el.append(meta('Case '+x.n+(passed(x)?'   ✓':'')+(review.has(x.n)?'   ★':'')),big(x.title));el.setAttribute('aria-current',String(x===q));return el}));
   const active=list.children[i];requestAnimationFrame(()=>{if(active?.isConnected){list.scrollTop=active.offsetTop-55;list.scrollLeft=active.offsetLeft-8}});
   const star=b(review.has(q.n)?'Remove from review':'Review',()=>{review.has(q.n)?review.delete(q.n):review.add(q.n);persist();refresh()},'star');
   const choices=g('aChoices'),feedback=g('aFeedback'),status=tag(passed(q)?'Solved':'Unsolved',passed(q));
   feedback.setAttribute('aria-live','polite');
   const previous=b('Previous',()=>{refresh(group[i-1]);detail.scrollIntoView({block:'start'})}),next=b('Next case',()=>{refresh(group[i+1]);detail.scrollIntoView({block:'start'})},'play',true);
   previous.disabled=i<1;next.disabled=i>=group.length-1;
   q.choices.forEach((s,j)=>{
    const item=btn('',null,'aAnswer',()=>{
     const ok=j===q.answer;
     tries[q.n]=(tries[q.n]||0)+1;
     if(ok){mark(q.key);status.textContent='Solved';status.className='qTag ok';active.firstChild.textContent='Case '+q.n+'   ✓'+(review.has(q.n)?'   ★':'')}
     else{review.add(q.n);star.lastChild.textContent='Remove from review';active.firstChild.textContent='Case '+q.n+(passed(q)?'   ✓':'')+'   ★'}
     persist();[...choices.children].forEach((x,k)=>{x.disabled=true;x.classList.toggle('valid',k===q.answer);x.classList.toggle('wrong',k===j&&!ok)});
     feedback.replaceChildren(g('aExplain',row(tag(ok?'Correct':'Added to review',ok),big('Answer '+String.fromCharCode(q.answer+65)),meta('Attempts · '+tries[q.n])),text(q.why),big('Common mistake'),text(q.trap),row(b('Try again',()=>refresh(),'history'),b('Open simulator',()=>sim(q.lab),'wave'))))
    });
    item.append(make('span','',String.fromCharCode(65+j)),make('span','',s));choices.append(item)
   });
   const refs=q.refs.map(k=>{const v=V.tracks[q.i].sources[k],a=make('a','qLink',v.title);a.href=v.url;a.rel='noopener noreferrer';a.target='_blank';return a});
   const link=make('a','qLink','Case '+q.n);link.href='#pv300/'+q.n;link.title='Direct link to case '+q.n;
   detail.replaceChildren(box(spread(row(link,meta(q.topic),status),star),head(q.title),text(q.concept),pre(q.evidence),big(q.ask),choices,feedback,
    spread(row(previous,next),b('Project '+(q.i+1),()=>cap(q.i),'terminal'))),box(head('Your engineering task'),text(q.deliverable),notebook(q.key),reveal('Technical references',stack(...refs))))
  }
  results.append(spread(big('Cases'),total),list);refresh();return stack(tools,g('aCase',results,detail))
 }


 const fields={
  source:['Source · SPICE',6],layout:['Extracted · SPICE',6],anchors:['Optional anchor pairs · source layout',2],tol:['Width tolerance (%)'],shapes:['ID  net  x  y  width  height  Vmin  Vmax',6],base:['Base gap (nm)'],high:['High gap (nm)'],voltage:['ΔV trigger (V)'],mask:['Mask gap (nm)'],
  gate:['Gate area (µm²)'],steps:['Layer  area (µm²)  PAR limit  CAR limit',5],
  grid:['Array rows · A B X .',3],gx:['Gradient x (ppm)'],gy:['Gradient y (ppm)'],well:['Well (ppm)'],stress:['Edge (ppm)'],width:['Width (nm)'],height:['Fin height (nm)'],thick:['Sheet t (nm)'],count:['Fins or sheets'],
  tree:['Parent  node  Ω  ground fF  coupled fF',6],rScale:['R multiplier'],cScale:['C multiplier'],
  pad:['Launch net'],returnNet:['Return net'],budget:['Budget (Ω)'],links:['From  to  wire/diode/clamp  Ω  on/off',7],
  wave:['Pulse duration (ps)  load (mA)',6],r:['Feed R (Ω)'],cap:['Local C (fF)'],vdd:['Supply (V)'],area:['Cross section (µm²)'],crowd:['Crowding factor'],em:['RMS limit (MA/cm²)'],maxDrop:['Droop limit (mV)'],
  spec:['Map and rules · JSON',12],ledger:['Revision  tool  rule  nm  verdict',9]
 };
 const explain=[
  'Compare up to 24 flat MOS devices with fixed named ports. Use D G S B model W=1u L=180n. Width tolerance is relative to source. Length must match. D/S exchange is limited to NMOS, PMOS, NSYM and PSYM. The search stops at 48 solutions or its visit limit. For the symmetric tree, try an X P anchor.',
  'Enter rectangles in integer nm. Radial uses shortest Euclidean distance. Projection checks facing edges with positive overlap. Touching different nets always fails. Worst ΔV sets the required gap. Mask conflicts use radial distance for every pair, separately from electrical spacing.',
  'A single gate accumulates exposed area along a serial process path. PAR is the stage area divided by gate area. CAR sums PAR to that point. Real decks can use sidewall terms, layer weights, branching and diode credits.',
  'Click a tile to cycle A, B, X (dummy) and empty. Each active site sees gx·x + gy·y + well/(column + 1)² + stress·exposed sides. Count empty left and right neighbors. Pitch is one. Perimeters use ideal rectangular gates and do not predict drive current.',
  'Use IN as the ideal root. Each branch contributes R × downstream C to the path. Coupling folds into ground with factor 0, 1 or 2 before corner scaling. The first moment and the 50% crossing time are different measurements.',
  'Follow enabled wires both ways and enabled diodes and clamps forward only. Find the lowest resistance simple path that includes a clamp. The on/off state is supplied. Triggering and transient heating need separate validation.',
  'The rail starts charged. In each interval, drop approaches I × R with time constant R × C. RMS uses the integrated feed current over the full time window. The current density includes the crowding multiplier. The model omits package inductance and temperature feedback.',
  'Check stream uniqueness, change approvals, layer references and evidence. Each tool must probe one nm below, at and above the new threshold on this revision. Equality passes. All reports are synthetic.'
 ];
 function route(r){
  const xs=r.shapes.map(s=>s.x),ys=r.shapes.map(s=>s.y),left=Math.min(...xs),bottom=Math.min(...ys);
  const w=Math.max(...r.shapes.map(s=>s.x+s.w))-left,h=Math.max(...r.shapes.map(s=>s.y+s.h))-bottom,scale=Math.min(430/w,222/h);
  const el=S('svg',{viewBox:'0 0 480 260',role:'img','aria-label':'Route rectangles and mask conflict graph'});
  const centers=r.shapes.map(({id,x,y,w:width,h:height},i)=>{
   const u=240+(x+width/2-left-w/2)*scale,v=130-(y+height/2-bottom-h/2)*scale,color=r.colors[i]?'#ffc86d':'#58e5cc';
   el.append(S('rect',{x:u-width*scale/2,y:v-height*scale/2,width:width*scale,height:height*scale,fill:color,'fill-opacity':.21,stroke:color,'stroke-width':1.7}));
   return [u,v,id]
  });
  for(const {i,j} of r.conflicts)el.append(S('line',{x1:centers[i][0],y1:centers[i][1],x2:centers[j][0],y2:centers[j][1],stroke:r.colors[i]===r.colors[j]?'#ff716e':'#b1cbd1','stroke-dasharray':'6 4','stroke-width':2}));
  for(const [x,y,id] of centers)el.append(S('text',{x,y:y+5,'text-anchor':'middle',fill:'#fff','font-size':16,stroke:'#062328','stroke-width':5,'paint-order':'stroke'},id));
  return g('aPlot',el)
 }
 function report(k,c,r,update){
  const pass=(ok,txt='')=>tag(txt+(ok?'Pass':'Hold'),ok);
  if(k==='lvs'){
   const results=stack(head(r.verdict,tag(r.maps.length+(r.cut?'+':'')+(r.maps.length===1&&!r.cut?' mapping':' mappings'),!!r.maps.length&&!r.cut)),m(['MOS · S / L',r.sourceDevices+' / '+r.layoutDevices],['Nets · S / L',r.sourceNets+' / '+r.candidateNets],['Search visits',r.visits]),...r.issues.map(text));
   if(r.cut)results.append(text('Search capped. Add a known internal-net pair to narrow the comparison.'));
   if(r.ambiguity.length)results.append(text('Multiple destinations for '+r.ambiguity.join(', ')+'. Add one anchor per line to test a correspondence.'));
   if(r.maps.length){
    const here=stack(),mapping=i=>{const x=r.maps[i];here.replaceChildren(table(['Source net','Layout net'],x.nets),table(['Source','Layout','Orientation'],x.devices))};
    mapping(0);if(r.maps.length>1)results.append(pick('Correspondence',r.maps.map((_,i)=>'Mapping '+(i+1)),0,mapping));results.append(here)
   }else{
    const out=stack();results.append(b('Find one-pin repairs',()=>{const fixes=E.repair(c);out.replaceChildren(fixes.length?table(['Device','Pin','Old','Proposed'],fixes.map(f=>[f.id,f.terminal,f.old,f.replacement])):text('No repair found within the search budget. Inspect device models and dimensions.'))},'bug'),out,hint('Up to eight candidate edits on small networks. Confirm any repair against layout intent.'))
   }return results
  }
  if(k==='pattern'){
   const bytes=()=>BenchX.gds([{name:'ROUTES',layers:{'10/0':r.shapes.map(s=>[s.x,s.y,s.x+s.w,s.y+s.h])}}]);
   return stack(head('Mask assignment',tag(r.feasible?'Two colors suffice':'Odd cycle',r.feasible)),route(r),hint('Dashed lines mark conflicts. A red line joins equal tentative colors.'),
    r.cycle.length?big('Odd cycle   '+r.cycle.map(i=>r.shapes[i].id).join(' → ')):text('Every conflict edge joins distinct colors. Check electrical gaps separately.'),
    m(['Spacing errors',r.violations.length],['Mask conflicts',r.conflicts.length]),table(['Pair','Gap nm','ΔV','Min nm','Electrical'],r.pairs.map(p=>[p.id,p.distance,p.dv,p.required,p.short?'Short':p.violation?'Fail':!p.required?'Same net':c.metric==='Projection'&&!p.facing?'Skipped':'Pass'])),
    row(b('Export GDS',()=>downloadBlob(new Blob([bytes()]),'routes.gds'),'down'),b('Inspect layout',()=>layoutView(null,{name:'routes.gds',db:parseLayout(bytes().buffer)},'ROUTES'),'layers')),hint('The GDS contains rectangles on 10/0. Keep the input JSON for nets and voltages.'))
  }
  if(k==='antenna')return stack(head('Process sequence',pass(r.every(x=>!x.fail))),...r.map(x=>{
   const n=Math.max(x.par/Math.max(x.pmax,1e-10),x.car/Math.max(x.cmax,1e-10)),bar=make('progress','aBar');bar.max=1.5;bar.value=Math.min(n,1.5);bar.setAttribute('aria-label',x.name+' utilization');bar.classList.toggle('bad',x.fail);
   return g('qHit',spread(big(x.name),pass(!x.fail)),bar,text('PAR '+x.par+' / '+x.pmax+'   ·   CAR '+x.car+' / '+x.cmax))
  }),hint('Bars show the larger utilization, capped at 150%. A value exactly at the limit passes.'))
  if(k==='analog'){
   const tiles=g('aTiles');tiles.style.gridTemplateColumns='repeat('+r.grid[0].length+', minmax(28px,1fr))';
   r.grid.forEach((line,j)=>line.forEach((v,i)=>{
    const t=btn(v,null,'aTile',()=>{const a=r.grid.map(x=>x.slice());a[j][i]='ABX.'[('ABX.'.indexOf(v)+1)%4];update('grid',a.map(x=>x.join('')).join('\n'))});t.dataset.v=v;t.setAttribute('aria-label','Row '+(j+1)+' column '+(i+1)+' '+v);tiles.append(t)
   }));
   return stack(head('Finger array',tag(r.rotation?'180° symmetry':'Asymmetric',r.rotation)),tiles,m(['Centroid gap',r.gap],['A − B',r.delta+' ppm']),table(['Group','Count','x','y','Edges'],r.branches.map(a=>[a.letter,a.n,round(a.x),round(a.y),a.edges])),table(['ppm','Linear','Well','Edge','Total'],r.branches.map(a=>[a.letter,...[a.gradient,a.well,a.stress,a.ppm].map(round)])),big('Ideal gated perimeter'),m(['Tri-gate',round(r.fin)+' nm'],['Nanosheets',round(r.sheet)+' nm']),hint('N × (2H + W) for fins. N × 2(W + t) for sheets.'))
  }
  if(k==='rc'){let circuit;try{circuit=E.spice(c)}catch{}return stack(head('Elmore first moment'),m(['Worst leaf',r.worst.name],['Delay',round(r.worst.delay)+' ps'],['Root load',round(r.load)+' fF']),pre(r.worst.path.join(' → ')),table(['Node','Downstream fF','R·C ps','Path ps'],r.nodes.map(t=>[t.name,round(t.total),round(t.ps),round(t.delay)])),circuit?row(b('Save reduced SPICE',()=>save('tree.sp',circuit),'down'),reveal('Inspect netlist',pre(circuit))):text('Use alphanumeric or underscore node names distinct ignoring case to enable SPICE export.'))}
  if(k==='discharge')return stack(head('Protection path',pass(r.pass)),pre(r.path?r.path.nodes.join(' → '):'No enabled simple path through a clamp.'),m(['Resistance',r.path?round(r.path.r)+' Ω':'Open'],['Budget',c.budget+' Ω']),table(['Link','Type','Ω','State'],r.links.map(t=>[t.a+' → '+t.b,t.type,t.r,r.path?.path.includes(t.i)?tag('Used'):t.state])))
  if(k==='grid')return stack(head('Supply response',row(pass(r.irPass,'IR · '),pass(r.emPass,'EM · '))),scope(r,c),m(['Peak drop',round(r.peak)+' mV'],['Minimum',round(r.minV)+' V'],['τ',round(r.tau)+' ps'],['DC at mean load',round(r.steady)+' mV'],['RMS feed',round(r.rms)+' mA'],['Density',round(r.density)+' MA/cm²']),table(['End ps','Load mA','Drop mV','Feed mA'],r.states.filter((_,i)=>i%25===0&&i).map(t=>[round(t.t),t.load,round(t.drop),round(t.current)])),hint('The dashed line is the droop limit. The feed recharges the capacitor as the load falls.'))
  return stack(head('Revision '+r.revision,pass(r.pass)),m(['Probes',r.coverage+' / '+r.total],['Findings',r.defects.length]),r.defects.length?table(['Stage','Key','Finding'],r.defects.map(t=>[t.stage,t.key,t.reason])):text('All planned boundary probes and change approvals are present.'),reveal('Probe ledger',table(['Tool','Rule','nm','Expected','Actual'],r.ledger.map(t=>[t.tool,t.rule,t.value,t.expected,t.actual]))))
 }
 function simulator(){
  const k=keys[model],c=configs[k],out=stack(),form=stack(),numbers=g('qFields'),editors={},message=msg6();
  function run(){
   try{
    const v=JSON.parse(JSON.stringify(c)),r=E.engines[k](v);
    const result=report(k,v,r,(field,value)=>{c[field]=value;editors[field].value=value;run()});
    out.replaceChildren(result,row(b('Input JSON',()=>save(k+'-input.json',v),'down'),b('Report JSON',()=>save(k+'-report.json',{input:v,result:r}),'down')))
   }catch(e){out.replaceChildren(head('Check your inputs'),text(e.message))}
  }
  const dirty=()=>out.replaceChildren(head('Inputs changed'),text('Run the model to update the results.'));
  if(model===0)form.append(pick('Load an example',E.cases.map(x=>x[0]),fixture,i=>{fixture=i;configs.lvs=E.fixture(i);draw()}));
  for(const [key,value] of Object.entries(c)){
   const change=x=>{c[key]=x;dirty()};
   if(key==='swap'){numbers.append(pick('Symmetric D/S',['Fixed','Allow swap'],Number(value),x=>change(!!x)));continue}
   if(key==='factor'){numbers.append(pick('Coupling',['0 · Same','1 · Quiet','2 · Opposite'],value,change));continue}
   if(key==='metric'){const v=['Radial','Projection'];numbers.append(pick('Metric',v,v.indexOf(value),x=>change(v[x])));continue}
   const [name,n]=fields[key],num=typeof E.defaults()[k][key]==='number',f=field(name,value,x=>change(num?(x.trim()?+x:null):x),n,num?'number':'text');editors[key]=f.el;
   if(num)f.el.step='any';else f.el.maxLength=63999;
   (n?form:numbers).append(f.wrap)
  }
  const load=raw=>{
   const d=JSON.parse(raw),example=E.defaults()[k];
   if(k==='release'&&d?.spec&&typeof d.spec==='object')d.spec=json(d.spec);
   if(!d||Object.keys(d).length!==Object.keys(example).length||Object.keys(example).some(x=>typeof d[x]!==typeof example[x]))throw Error('Choose the Input JSON for this model.');
   E.engines[k](d);configs[k]=Object.fromEntries(Object.keys(example).map(x=>[x,d[x]]));draw()
  };
  form.append(numbers,row(b('Run model',run,'play',true),b('Reset',()=>{configs[k]=model===0?E.fixture(fixture):E.defaults()[k];draw()},'history'),upload('Load input','.json',load,message,300000)),message);
  run();return stack(g('qControls',pick('Interactive model',names,model,sim),row(b('Related cases',()=>start(data.find(q=>q.lab===model)),'sheet'),b('Casebook',()=>go(1),'list'))),text(explain[model]),g('aSim',box(head('Inputs'),form),box(out)))
 }
 function projects(){
  const activeSet=set,activeProject=project,q=P.project(project,set),d=q.data,msg=msg6(),result=stack(),key='cap300-'+project;
  const pack=()=>downloadBlob(zipX({'input.json':json(d),'solve.py':V.starter,'README.md':V.guide}),'PV-project-'+(project+1)+'-set-'+set+'.zip');
  const reply=field('Paste output JSON','',()=>result.replaceChildren(),5);reply.el.placeholder='{"RUN_01": {...}, "RUN_02": {...}, …}';
  function grade(raw){
   if(activeSet!==set||activeProject!==project)return;msg.textContent='';result.replaceChildren();const score=P.grade(q,JSON.parse(raw)),ok=!score.failures.length;
   if(ok)mark(key);
   result.append(head('Set '+set,tag(score.passed+' / '+score.total+' passed',ok)),ok?text('Every record agrees with this model. Review the separate engineering deliverable before closing the project.'):table(['Run','Fields to revisit'],score.failures.map(x=>[x.id,x.fields.join(', ')])),b('Save results',()=>save('project-'+(project+1)+'-set-'+set+'-results.json',{project:project+1,set,...score}),'down'))
  }
  const id=field('Set · 1–999',set,()=>{},0,'number');id.el.min=1;id.el.max=999;
  return stack(g('qControls',pick('Automation project',P.titles,project,cap),row(id.wrap,b('Load set',()=>{const n=+id.el.value;if(!Number.isInteger(n)||n<1||n>999)throw Error('Use a set from 1 to 999.');set=n;draw()},'history'))),
   pair(box(row(tag('Set '+set),meta('36 runs'),meta(done.has(key)?'A set passed':'Independent assignment')),head(d.title),text(d.task),big('Fields per run'),pre(json(d.format)),text('Write a script that returns one JSON object keyed by RUN_01 through RUN_36. Numeric tolerance is 0.0001 absolute. Use the same set when grading.'),row(b('Get assignment',pack,'down',true),b('Input JSON',()=>save('input.json',d),'sheet')),reveal('Inspect RUN_01',pre(json(d.cases[0]))),reveal('Run locally',pre('python3 solve.py\nnode ../pv.cjs grade '+(project+1)+' '+set+' output.json'),text('Implement solve() first. The offline kit includes pv.cjs for local grading.'))),
    stack(box(head('Check your results'),reply.wrap,row(b('Grade JSON',()=>{try{grade(reply.el.value)}catch(e){msg.textContent=e.message}},'play',true),upload('Grade file','.json',grade,msg)),msg,result),box(head('Engineering review'),text(d.deliverable),hint('Assess the evidence, assumptions, negative controls and repeatability separately from the automatic score.'),notebook(key+'-'+set,'Review notes')))))
 }
 $('advancedNav').onclick=()=>go();
 const routeHash=()=>{
  if(location.hash==='#pv300')go(0);
  const match=location.hash.match(/^#pv300\/(\d{3})$/);
  if(match){const q=data.find(x=>x.n===+match[1]);if(q)start(q)}
 };
 window.addEventListener('pv300merge',e=>{
  const state=e.detail;
  if(Array.isArray(state?.review))for(const v of state.review)if(Number.isInteger(v)&&v>=151&&v<=300)review.add(v);
  for(const q of data){const n=state?.tries?.[q.n];if(Number.isSafeInteger(n)&&n>0)tries[q.n]=Math.max(tries[q.n]||0,n)}
  persist();if(!root.hidden&&$('advancedNav').classList.contains('selected'))draw()
 });
 window.addEventListener('atlasCase',e=>start(data.find(q=>q.n===e.detail)));
 routeHash();
 window.addEventListener('hashchange',routeHash)
})();

