'use strict';
const ppa6={
 data:report6(seed.ppa6.sample),platform:'nangate45',tab:'Dashboard',selected:'nangate45_22',ref:null,
 axis:'power',budget:{area:0,power:0,freq:0,goal:'speed'},filter:'All',plan:structuredClone(seed.ppa6.plan),
 timing:seed.ppa6.paths,unit:'ns',pathType:'max',pathGroup:'All',draft:null
};
const names6={nangate45:'Nangate45',asap7:'ASAP7',sky130hd:'SKY130 HD',gf180:'GF180', 'ihp-sg13g2':'IHP SG13G2'};
const name6=name=>Object.hasOwn(names6,name)?names6[name]:name;
const fmt6=(v,d=3)=>v==null?'—':v!==0&&Math.abs(v)<10**-d?v.toExponential(2):Number(v.toFixed(d)).toLocaleString('en-US',{maximumFractionDigits:d});
const sign6=n=>n==null?'—':(n>0?'+':'')+fmt6(n,4);
const peek6=(r,k)=>k==='freq'?1000/r.period:r[k];
const panel6=pdkPane5;
const allTech6=()=>[...new Set(ppa6.data.runs.map(r=>r.platform))];
const platforms6=id=>ppa6.data.runs.filter(r=>r.platform===id);
const heading6=(title,sub)=>stack4(title,sub);
function input6(label,value='',placeholder=''){
 const wrap=make('label','v6field'),el=make('input','find3');
 el.value=value;el.placeholder=placeholder;el.autocomplete='off';wrap.append(make('span','',label),el);return {wrap,el}
}
function checked6(label,value=false){
 const box=make('label','v6check'),el=make('input');el.type='checkbox';el.checked=value;box.append(el,document.createTextNode(label));return {box,el}
}
function select6(label,pairs,initial,fn=()=>{}){
 const wrap=make('label','v6field'),el=selectList(label,pairs,fn,initial);wrap.append(make('span','',label),el);return {wrap,el}
}
function group6(...children){const el=make('div','v6form');el.append(...children);return el}
function msg6(){const m=make('div','v6msg');m.setAttribute('role','status');return m}
function reader6(accept,fn,feedback,multiple=false){
 const el=make('input');el.type='file';el.accept=accept;el.hidden=true;el.multiple=multiple;
 el.onchange=async()=>{const files=[...el.files];el.value='';if(!files.length)return;
  try{await fn(files)}catch(e){feedback.textContent=e.message}
 };return el
}
function jump6(tab){ppa6.tab=tab;draw6();window.scrollTo(0,0)}
function openPPA6(){
 hide10();$('extractView').hidden=true;$('extractNav').classList.remove('selected');$('rulesView').hidden=true;$('rulesNav').classList.remove('selected');$('pvView').hidden=true;$('pvNav').classList.remove('selected');
 if(busy)return;
 mobile(false);closePop();
 $('catalogView').hidden=$('runView').hidden=$('pdkView').hidden=true;$('ppaView').hidden=false;
 document.querySelectorAll('[data-nav],#areas button,#runNav,#pdkNav').forEach(b=>b.classList.remove('selected'));
 $('ppaNav').classList.add('selected');jump6(ppa6.tab)
}
function choose6(platform,id=null){
 const s=ppa6;s.platform=platform;s.selected=id;s.ref=null;s.filter='All';jump6('Dashboard')
}
function showData6(data){
 const d=report6(data);
 if(ppa6.data.source!=='training'&&!confirm('Replace the active results? Export the current JSON first if you want to keep it.'))return;
 ppa6.data=d;ppa6.budget={area:0,power:0,freq:0,goal:'speed'};closePop();choose6(d.runs[0].platform)
}
function export6(){
 const d=ppa6.data;
 wide('Export study',paragraph(d.project.name+' · '+d.runs.length+' variants across '+allTech6().length+' platforms. Exports include all variants, including failures. Save your files before closing this tab.'),
 bar(action('Results JSON',()=>fileSave(d.project.name+'-'+d.source+'-results.json',JSON.stringify(d,null,2)),'down',true),
 action('Metrics CSV',()=>fileSave(d.project.name+'-'+d.source+'.csv',csv6(d.runs)),'sheet')),
 block('What is saved','The normalized results JSON can be reopened in PPA studio. Use the sweep planner to export your RTL and project settings separately. Use the original ORFS directory to retain full logs and provenance.'))
}
function draw6(){
 const s=ppa6,d=s.data,page=$('ppaView'),top=make('div','rHeading'),crumb=make('div','rTitle');
 crumb.append(btn('Library','grid','textBtn',()=>navigate('all')),make('span','','/'),make('span','','Physical design'));
 top.append(bar(make('h1','','PPA studio'),status4('computed',d.source==='training'?'Synthetic data':d.source==='manual'?'Imported metrics':'Sweep report')),
 bar(action('Import results',import6,'up'),action('Export study',export6,'down')));
 const tabs=make('div','tabbar v6tabs');
 for(const name of ['Dashboard','Sweep planner','Timing paths','Platforms','Quick start']){
  const node=btn(name,null,'tabBtn',()=>jump6(name));node.setAttribute('aria-pressed',s.tab===name);tabs.append(node)
 }
 page.replaceChildren(crumb,top,tabs);
 if(s.tab==='Dashboard')dashboard6(page);
 if(s.tab==='Sweep planner')planner6(page);
 if(s.tab==='Timing paths')timing6(page);
 if(s.tab==='Platforms')benchmark6(page);
 if(s.tab==='Quick start')help6(page);
 const foot=make('div','pdFooter');
 foot.append(make('small','','Files stay in this tab. Export your work before reloading.'),bar(btn('12 PPA exercises','lab','textBtn',()=>launchSelection(runnable.filter(r=>r.v6))),btn('Practice data','history','textBtn',()=>showData6(seed.ppa6.sample))));
 page.append(foot)
}
function dashboard6(page){
 const s=ppa6,p=s.data.project,rows=platforms6(s.platform),m=screen6(rows,s.budget);
 const chosen=rows.find(r=>s.selected===r.id)||m.best||rows[0];s.selected=chosen.id;
 const head=make('div','v6banner'),top=make('div','v6head'),chooser=make('div','v6choose');
 const project=make('div');project.append(make('small','',p.context),make('h2','',p.name+'  /  '+name6(s.platform)));
 for(const id of allTech6()){
  const b=btn(name6(id),null,'',()=>choose6(id));b.setAttribute('aria-pressed',id===s.platform);chooser.append(b)
 }
 const numbers=make('div','v6numbers');
 const lowest=(key)=>m.feasible.length?Math.min(...m.feasible.map(x=>x[key])):null;
 for(const [value,label,unit] of [[m.feasible.length+' / '+rows.length,'Within limits',''],[m.best?fmt6(1000/lowest('period'),1):'—','Fastest passing target','MHz'],[fmt6(lowest('power'),4),'Lowest power','mW'],[fmt6(lowest('area'),1),'Smallest cell area','µm²']]){
  const cell=make('div'),line=make('div');line.append(make('strong','',value),make('span','',value==='—'?'':unit));cell.append(make('small','',label),line);numbers.append(cell)
 }
 top.append(project,chooser);head.append(top,numbers);
 const tools=make('div','v6tools');
 const budget=[['freq','MHz min'],['area','µm² max'],['power','mW max']].filter(([key])=>s.budget[key]).map(([key,label])=>s.budget[key]+' '+label).join(' · ');
 const pick=selectList('Optimization objective',[['speed','Highest target clock'],['power','Lowest power'],['area','Smallest area']],v=>{s.budget.goal=v;s.selected=null;draw6()},s.budget.goal);
 tools.append(bar(make('span','','Optimize for'),pick,btn(budget||'Set limits','filter','textBtn',limits6)),btn('Plan a sweep','plus','btn primary',()=>jump6('Sweep planner')));
 page.append(head,tools);
 const grid=make('div','v6grid'),chart=panel6('Sweep results'),details=panel6('Selected run');
 chart.firstChild.append(selectList('Chart metric',['setup','hold','power','area','tns','drc'].map(k=>[k,labels6[k]]),v=>{s.axis=v;draw6()},s.axis));
 chart.append(plot6(rows,chosen),make('small','','Select a point or a variant below. Summary values can come from different runs. Clock values show requested targets.'));
 const baseline=rows.find(r=>r.id===s.ref);
 const choose=selectList('Inspect run',rows.map(r=>[r.id,r.id+' · '+fmt6(r.period,4)+' ns / '+r.util+'%']),v=>{s.selected=v;draw6()},chosen.id);
 const entry=make('div','v6rowname');
 const allowed=m.feasible.includes(chosen),ok=pass6(chosen);
 entry.append(choose,status4(allowed?'match':ok?'pending':'error',allowed?'Pass':ok?'Over limit':'Review'));
 details.append(entry);
 const values=make('div','v6values');
 for(const [k,label] of [['freq','Target · MHz'],['power','Power · mW'],['setup','Setup · ns'],['hold','Hold · ns'],['area','Cell area · µm²'],['drc','Route errors']]){
  const value=peek6(chosen,k),cell=make('div');
  const negative=['setup','hold'].includes(k)&&value<0||k==='drc'&&value>0;
  cell.append(make('small','',label),make('strong',negative?'v6bad':'',fmt6(value,k==='freq'||k==='area'?2:4)));
  if(baseline&&baseline!==chosen){const other=peek6(baseline,k);cell.append(make('small','v6delta','Δ '+(value==null||other==null?'—':sign6(value-other))))}
  values.append(cell)
 }
 const bullets=reasons6(chosen);
 const advice=make('div','v6note');
 if(!ok)advice.append(make('strong','',bullets.join(' · ')),make('span','',chosen.note||(chosen.hold<0?'Inspect minimum-delay paths and skew. A longer clock period alone usually leaves hold unchanged.':chosen.setup<0?'Trace the failing max path. Compare with a longer period at the same utilization.':chosen.drc>0?'Review route markers and local density.':'Supply the missing final metrics.')));
 else advice.append(make('strong','',chosen===m.best?'Best for this objective':m.frontier.includes(chosen)?'On the Pareto frontier':allowed?'Another run dominates this point':'Outside your limits'),make('span','','Setup TNS '+fmt6(chosen.tns,4)+' ns · '+(baseline?'Reference '+baseline.id:'Target utilization '+chosen.util+'%')));
 details.append(values,advice,bar(btn(baseline?'Clear reference':'Pin reference','history','textBtn',()=>{s.ref=baseline?null:chosen.id;draw6()}),btn('Details','list','textBtn',()=>detail6(chosen))));
 grid.append(chart,details);page.append(grid);
 const list=panel6('Run matrix');
 const select=selectList('Show variants',[['All','All runs'],['Eligible','Within limits'],['Pareto','Pareto frontier'],['Review','Needs review']],v=>{s.filter=v;draw6()},s.filter);
 list.firstChild.append(bar(select,btn('How runs qualify','help','textBtn',limits6)));
 const display=({'All':rows,'Eligible':m.feasible,'Pareto':m.frontier,'Review':rows.filter(r=>!pass6(r))})[s.filter];
 if(display.length){
  const tab=table5(['Variant','Target MHz','Util. %','Setup ns','Hold ns','TNS ns','mW','Area µm²','DRC','Screen'],display.map(r=>[
   btn(r.id,null,'textBtn',()=>{s.selected=r.id;draw6();$('ppaView').querySelector('.v6grid').scrollIntoView({block:'nearest'})}),fmt6(1000/r.period,2),r.util,...fields6.map(k=>make('span',r[k]<0||k==='drc'&&r[k]>0?'v6bad':'',fmt6(r[k],4))),status4(m.feasible.includes(r)?'match':pass6(r)?'pending':'error',r===m.best?'Best':m.frontier.includes(r)?'Pareto':m.feasible.includes(r)?'Pass':pass6(r)?'Over limit':'Review')
  ]));
  tab.classList.add('v6matrix');[...tab.querySelectorAll('tbody tr')].forEach((tr,i)=>{if(display[i]===chosen)tr.classList.add('v6highlight')});list.append(tab)
 }else list.append(paragraph('No matching variants. Change the filter or check your limits.'));
 page.append(list)
}
function limits6(){
 const b=ppa6.budget,inputs=['freq','power','area'].map((k,i)=>input6(['Minimum target MHz','Maximum power · mW','Maximum cell area · µm²'][i],b[k]||'','No limit')),note=msg6();
 const apply=action('Apply limits',()=>{
  try{
   const [freq,power,area]=inputs.map(o=>o.el.value.trim()?valid6(o.el.value,'Limit',0.0000001,1e10):0);
   ppa6.budget={freq,power,area,goal:b.goal};ppa6.selected=null;ppa6.filter='All';closePop();draw6()
  }catch(e){note.textContent=e.message}
 },'check',true);
 wide('Optimization limits',group6(...inputs.map(o=>o.wrap)),bar(apply,action('Clear limits',()=>{inputs.forEach(x=>x.el.value='');apply.click()},'x')),note,block('Screening','The run must be complete. Require nonnegative setup and hold slack, zero setup TNS, zero detailed-route markers, positive power and positive cell area. Missing data cannot pass. This checks reported values only. Full signoff requires additional verification.'),block('Pareto frontier','A point stays on the frontier if no eligible run on this platform improves period, area or power without worsening another. Compare only equivalent RTL, constraints, corners, activity and analysis settings. The chosen objective breaks ties using the other two metrics.'))
}
function detail6(r){
 const s=ppa6,q=s.data.project,info=reasons6(r);
 const group=s.data.project.platforms?.find(t=>t.id===r.platform);
 wide('Variant  /  '+r.id,block(name6(r.platform)+' · '+q.name,q.context),table5(['Measure','Value'],['period','freq','util',...fields6].map(k=>[labels6[k],fmt6(peek6(r,k),6)])),block('Evidence',r.state+' · '+(info.length?info.join(' · '):'All screening checks passed.')+' '+r.note),
 paragraph(group?'Source units '+group.time+' and '+group.power+'. Verify them in the original reports.':'Confirm units and run conditions before comparing results.'),
 paragraph(q.rtlSha256?'RTL SHA-256   '+q.rtlSha256:'No RTL fingerprint in this study.'),
 bar(action('Pin as reference',()=>{s.ref=r.id;closePop();draw6()},'history'),action('Timing paths',()=>{closePop();jump6('Timing paths')},'chart')))
}
function plot6(rows,selected){
 const key=ppa6.axis,wrap=make('div','v6plot'),data=rows.filter(r=>r[key]!==null);
 if(!data.length){wrap.append(paragraph('No values for this metric. Open Details to see missing evidence.'));return wrap}
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 function shape(tag,attrs,text){
  const el=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));
  if(text!==undefined)el.textContent=text;svg.append(el);return el
 }
 svg.setAttribute('viewBox','0 0 620 286');svg.setAttribute('role','group');svg.setAttribute('aria-label',labels6[key]+' versus target utilization');
 const color=['#7863ef','#119e92','#e69536','#4774d6','#db6286','#a550c6','#7d8eae'];
 const periods=[...new Set(data.map(r=>r.period))].sort((a,b)=>a-b);
 const ux=[...new Set(data.map(r=>r.util))].sort((a,b)=>a-b);
 const ys=data.map(r=>r[key]);
 let hi=Math.max(...ys),lo=Math.min(...ys);
 if(['setup','hold','tns'].includes(key)){lo=Math.min(lo,0);hi=Math.max(hi,0)}
 const step=(hi-lo||Math.abs(hi)||1)*.1;lo-=step;hi+=step;
 const x=u=>ux.length===1?330:85+(u-ux[0])/(ux.at(-1)-ux[0])*503,y=v=>216-(v-lo)/(hi-lo)*195;
 for(let i=0;i<=4;i++){
  const v=lo+(hi-lo)*i/4;
  shape('line',{x1:70,x2:604,y1:y(v),y2:y(v),stroke:'var(--line)'});
  shape('text',{x:61,y:y(v)+5,'text-anchor':'end'},fmt6(v,Math.abs(v)>10?1:3))
 }
 for(const [i,u] of ux.entries())if(ux.length<=9||i%Math.ceil(ux.length/8)===0){
  shape('text',{x:x(u),y:241,'text-anchor':'middle'},u+'%')
 }
 shape('text',{x:332,y:275,'text-anchor':'middle'},'Target core utilization');
 if(hi>0&&lo<0)shape('line',{x1:70,x2:604,y1:y(0),y2:y(0),stroke:'#d77587','stroke-dasharray':'6 4'});
 const legend=make('div','v6legend');
 for(const [idx,p] of periods.entries()){
  const pts=data.filter(r=>r.period===p).sort((a,b)=>a.util-b.util),col=color[idx%color.length];
  const chip=btn(fmt6(p,5)+' ns',null,'',()=>{ppa6.selected=(pts.find(r=>r.util===selected.util)||pts[0]).id;draw6()});chip.style.setProperty('--dot',col);chip.setAttribute('aria-pressed',selected.period===p);legend.append(chip);
  if(pts.length>1&&new Set(pts.map(r=>r.util)).size===pts.length)shape('polyline',{points:pts.map(r=>x(r.util)+','+y(r[key])).join(' '),stroke:col,fill:'none','stroke-width':selected.period===p?3.6:2.3,'stroke-linejoin':'round',opacity:selected.period===p?1:.76})
 }
 for(const r of [...data].sort((a,b)=>Number(a===selected)-Number(b===selected))){
  const cx=x(r.util),cy=y(r[key]),col=color[periods.indexOf(r.period)%color.length],desc=r.id+' · '+r.period+' ns · '+r.util+'% · '+labels6[key]+' '+fmt6(r[key],6);
  if(r===selected)shape('circle',{cx,cy,r:12,fill:col,opacity:.22});
  const pt=shape('circle',{cx,cy,r:r===selected?7:5,fill:r===selected?col:'var(--card)',stroke:col,'stroke-width':2.7,role:'button',tabindex:0,'aria-label':desc});
  const title=document.createElementNS(ns,'title');title.textContent=desc;pt.append(title);
  pt.onclick=()=>{ppa6.selected=r.id;draw6()};pt.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pt.onclick()}}
 }
 wrap.append(legend,svg);return wrap
}

function planner6(page){
 const s=ppa6,p=s.draft||s.plan,section=panel6('Sweep planner'),feedback=msg6(),preview=make('div','v6preview');
 const name=input6('Top module',p.name),clock=input6('Clock port',p.clock),context=input6('Study label',p.context);
 const periods=input6('Periods · ns',p.periods.join(', ')),utils=input6('Core utilization · %',p.utils.join(', ')),io=input6('I/O delay · % of period',p.io),uncertainty=input6('Clock uncertainty · %',p.uncertainty),threads=input6('CPU threads',p.threads);
 const rtl=make('textarea','v6rtl');rtl.wrap='off';rtl.value=p.rtl;rtl.spellcheck=false;rtl.setAttribute('aria-label','Verilog source');
 const tools=make('div','v6tech');
 const options=[{id:'nangate45',time:'ns',power:'W'},{id:'asap7',time:'ps',power:'W'},{id:'sky130hd',time:'ns',power:'W'}];
 for(const tech of p.platforms)if(!options.some(t=>t.id===tech.id))options.push(tech);
 const techRows=[];
 function add(t,on,custom=false){
  const row=make('div','v6techrow'),enabled=checked6(custom?'Custom':name6(t.id),on),id=custom?input6('ORFS platform folder',t.id,'e.g. gf180'):null;
  const time=selectList((t.id||'Custom')+' SDC time unit',[['ns','ns'],['ps','ps']],update,t.time),power=selectList((t.id||'Custom')+' report power unit',[['W','W'],['mW','mW'],['uW','µW']],update,t.power);
  row.append(enabled.box);if(id)row.append(id.wrap);row.append(time,power);tools.append(row);techRows.push({enabled:enabled.el,id:id?.el,t,time,power})
 }
 for(const tech of options){
  const old=p.platforms.find(t=>t.id===tech.id);add(old||tech,!!old)
 }
 add({id:'',time:'ns',power:'W'},false,true);
 const split=el=>el.value.trim().split(/[\s,]+/).filter(Boolean);
 function read(){
  return {name:name.el.value.trim(),clock:clock.el.value.trim(),context:context.el.value.trim(),periods:split(periods.el),utils:split(utils.el),io:io.el.value,uncertainty:uncertainty.el.value,threads:threads.el.value,rtl:rtl.value,
   platforms:techRows.filter(x=>x.enabled.checked).map(x=>({id:x.id?x.id.value.trim():x.t.id,time:x.time.value,power:x.power.value}))}
 }
 const count=make('strong'),times=make('small');
 function update(){
  try{
   s.draft=read();const candidate=plan6(s.draft);s.plan=candidate;feedback.textContent='';
   count.textContent=candidate.periods.length*candidate.utils.length*candidate.platforms.length+' planned variants';
   times.textContent=candidate.periods.map(v=>fmt6(1000/v,2)+' MHz').join('  ·  ');
   preview.replaceChildren(heading6('Native clock values','Verify time and power units against your own ORFS setup. The same period is converted for each platform.'),table5(['Platform','SDC periods','Report power'],candidate.platforms.map(t=>[name6(t.id),candidate.periods.map(v=>fmt6(v*(t.time==='ps'?1000:1),6)).join(' / ')+' '+t.time,t.power])));
   return candidate
  }catch(e){count.textContent='Check the plan';times.textContent='';feedback.textContent=e.message;preview.replaceChildren();return null}
 }
 const rtlPick=reader6('.v,.txt',async([f])=>{guard(f.size<=524288,'Choose at most 512 KiB of source.');rtl.value=await f.text();update()},feedback);
 const importPlan=reader6('.json',async([f])=>{
  guard(f.size<=1500000,'Project limit is 1.5 MB.');const obj=JSON.parse(await f.text());guard(obj.schema==='eda.plan/6','Choose an exported PPA project.');replace(plan6(obj.project))
 },feedback);
 function replace(next){
  if(!confirm('Replace this draft plan and RTL? Download the current project first if you want to keep it.'))return;
  s.plan=next;s.draft=null;draw6()
 }
 const upload=btn('Open project','folder','textBtn',()=>importPlan.click());
 const savePlan=action('Save project',()=>{const v=update();if(v)fileSave(v.name+'-project.json',JSON.stringify({schema:'eda.plan/6',project:v},null,2))},'down');
 const save=action('Download sweep.py',()=>{const v=update();if(v)fileSave('sweep.py',script6(v,seed.ppa6.script))},'down',true);
 section.firstChild.append(bar(upload,btn('Reset ALU example','history','textBtn',()=>replace(structuredClone(seed.ppa6.plan))),rtlPick,importPlan));
 const inputs=group6(name.wrap,clock.wrap,context.wrap);
 const sweeps=group6(periods.wrap,utils.wrap,io.wrap,uncertainty.wrap,threads.wrap);
 const source=reveal('Verilog source · one self-contained .v file',paragraph('The example is an independent registered 16-bit ALU. Replace it with your own single-clock top or paste your RTL. Review the SDC before a real run.'),bar(action('Choose RTL',()=>rtlPick.click(),'folder'),action('Save RTL',()=>fileSave((id6.test(name.el.value)?name.el.value:'design')+'.v',rtl.value),'down')),rtl);
 section.append(inputs,source,make('h3','','Platforms and units'),paragraph('Each row specifies the platform, time unit for SDC and timing results, and raw power unit. Confirm these defaults locally.'),tools,make('h3','','Experiment matrix'),paragraph('Separate values with commas. Periods are always entered in ns. Run a single variant first to check constraints and available disk space.'),sweeps,feedback);
 section.addEventListener('input',update);section.addEventListener('change',update);
 const summary=make('div','v6planbar');summary.append(bar(count,times),bar(savePlan,save));
 section.append(summary,preview);page.append(section);update();
 const run=panel6('Run in Ubuntu',btn('Full guide','help','textBtn',guide6));
 run.append(paragraph('From a folder containing your downloaded script, run the commands below. The first command only previews the plan. Preparation and execution each create a separate work folder. The Python script embeds your RTL. Keep it private.'),textBox('WSL · configured ORFS environment','python3 sweep.py\npython3 sweep.py --prepare --limit 1\npython3 sweep.py --run --limit 1 --flow "$HOME/OpenROAD-flow-scripts/flow"'),paragraph('Review the generated config.mk and constraint.sdc before the third command. Remove --limit 1 when ready. Import the resulting results.json here. No flow is launched by the browser.'));
 page.append(run)
}
function import6(){
 const msg=msg6(),choose=reader6('.json',async([file])=>{guard(file.size<=5000000,'Choose a results file up to 5 MB.');showData6(JSON.parse(await file.text()))},msg);
 const name=input6('Design name','alu16'),context=input6('Revision, corner and activity','','e.g. r1 TT vectorless'),platform=input6('Platform folder','nangate45'),ident=input6('Variant ID','v001'),period=input6('Period · ns','1.5'),util=input6('Target utilization · %','50');
 const time=select6('Timing unit',[['ns','ns'],['ps','ps']],'ns'),power=select6('Power unit',[['W','W'],['mW','mW'],['uW','µW']],'W');
 const selector=make('input','v6files');selector.type='file';selector.accept='.json';selector.multiple=true;selector.setAttribute('aria-label','Raw metrics files');
 const add=checked6('Append to this imported study',false);
 const confirmed=checked6('I checked the units and selected files from one completed variant.');
 if(ppa6.data.source==='manual'){
  const d=ppa6.data;name.el.value=d.project.name;context.el.value=d.project.context;ident.el.value='v'+String(d.runs.length+1).padStart(3,'0');add.el.checked=true;
  const last=d.project.platforms?.find(t=>t.id===d.runs.at(-1).platform);
  if(last){platform.el.value=last.id;time.el.value=last.time;power.el.value=last.power}
 }
 const actionRaw=action('Read metrics',async()=>{
  try{
   guard(confirmed.el.checked,'Confirm your units and variant first.');
   const files=[...selector.files];guard(files.length>0&&files.length<=8&&files.every(f=>f.size<=8388608),'Select 1–8 files up to 8 MiB each.');
   const tech=tech6({id:platform.el.value.trim(),time:time.el.value,power:power.el.value});
   const r=raw6(await Promise.all(files.map(async f=>JSON.parse(await f.text()))),{id:ident.el.value.trim(),tech,period:period.el.value,util:util.el.value},seed.ppa6.fields);
   const project={name:name.el.value.trim(),context:context.el.value.trim(),platforms:[tech]};
   if(add.el.checked){
    const d=ppa6.data;
    guard(d.source==='manual'&&d.project.name===project.name&&d.project.context===project.context,'Match the imported design and study label.');
    const prior=d.project.platforms.find(t=>t.id===tech.id);
    guard(!prior||prior.time===tech.time&&prior.power===tech.power,'Use the same units for this platform.');
    project.platforms=prior?d.project.platforms:[...d.project.platforms,tech];
    ppa6.data=report6({...d,project,runs:[...d.runs,r]});closePop();choose6(r.platform,r.id)
   }else showData6({schema:'eda.ppa/6',source:'manual',project,runs:[r]})
  }catch(e){msg.textContent=e.message}
 },'check',true);
 wide('Import results',paragraph('Open results.json written by sweep.py, or a normalized study exported from this page. Your files are processed locally.'),bar(action('Choose results JSON',()=>choose.click(),'folder',true),choose),
 reveal('Import raw ORFS metrics for one run',paragraph('Select 6_report.json and 5_2_route.json together, or a combined flat file. Missing metrics remain incomplete. Use one study per RTL revision, corner and activity scheme.'),group6(name.wrap,context.wrap,ident.wrap,platform.wrap,period.wrap,util.wrap,time.wrap,power.wrap),selector,confirmed.box,...(ppa6.data.source==='manual'?[add.box]:[]),bar(actionRaw),reveal('Supported metric names',...Object.entries(seed.ppa6.fields).map(([k,v])=>paragraph(labels6[k]+'  ·  '+v)))),msg)
}
function timing6(page){
 const s=ppa6,feedback=msg6(),panel=panel6('Timing paths'),results=make('div','v6results');
 const text=make('textarea','v6rtl');text.value=s.timing;text.spellcheck=false;text.setAttribute('aria-label','Timing report text');text.wrap='off';
 const parse=()=>{s.timing=text.value;s.pathGroup='All';render()};
 const unit=selectList('Timing report units',[['ns','Input in ns'],['ps','Input in ps']],v=>{s.unit=v;parse()},s.unit);
 const file=reader6('.rpt,.txt,.log',async([f])=>{guard(f.size<=2000000,'Use a timing report up to 2 MB.');text.value=await f.text();parse()},feedback);
 panel.firstChild.append(bar(unit,action('Load report',()=>file.click(),'folder'),file,action('Restore sample',()=>{s.unit=unit.value='ns';text.value=seed.ppa6.paths;parse()},'history')));
 const source=reveal('Paste or inspect the timing report',text,bar(action('Analyze text',parse,'play',true)));
 const stamp=make('small');
 panel.append(stamp,source,feedback,results);page.append(panel);
 text.oninput=()=>{s.timing=text.value;feedback.textContent='Choose Analyze text to refresh the results.';results.replaceChildren();stamp.textContent='Edited report'};
 function render(){
  results.replaceChildren();feedback.textContent='';
  stamp.textContent=(s.timing===seed.ppa6.paths?'Independent synthetic example':'Local report')+' · Separate from dashboard metrics. Use a single analysis corner. Times are displayed in ns.';
  try{
   const {paths,ignored}=paths6(text.value,s.unit);
   const groups=[...new Set(paths.map(x=>x.group))];if(!groups.includes(s.pathGroup))s.pathGroup='All';
   const visible=paths.filter(p=>p.type===s.pathType&&(s.pathGroup==='All'||s.pathGroup===p.group)),stats=summary6(visible);
   const type=selectList('Path type',[['max','Max · setup'],['min','Min · hold']],v=>{s.pathType=v;render()},s.pathType),group=selectList('Path group',[['All','All path groups'],...groups.map(g=>[g,g])],v=>{s.pathGroup=v;render()},s.pathGroup);
   const cards=make('div','v6summary');
   for(const [val,label] of [[fmt6(stats.worst,6),'Worst slack · ns'],[stats.n?fmt6(stats.tns,6):'—','Listed endpoint TNS · ns'],[stats.failing+' / '+stats.n,'Violating endpoints'],[visible.length,'Paths in view']])cards.append(heading6(val,label));
   results.append(bar(type,group),cards);
   if(ignored)results.append(make('div','hint',ignored+' incomplete or unsupported path blocks skipped.'));
   if(!visible.length)results.append(paragraph('No paths match this selection. Try the other path type or group.'));
   else results.append(table5(['Startpoint','Endpoint','Group','Slack · ns','Result'],visible.slice(0,300).map(p=>[p.start,p.end,p.group,sign6(p.slack),status4(p.slack<0?'error':'match',p.slack<0?'Violated':'Met')])));
   results.append(make('small','','The first 300 matching paths are shown. The total uses the worst negative slack per listed endpoint. A truncated report cannot establish design-wide TNS. Check all constraints and analysis views in STA.'))
  }catch(e){feedback.textContent=e.message}
 }
 render()
}
function benchmark6(page){
 const s=ppa6,box=panel6('Platform comparison',btn('Set limits','filter','textBtn',limits6));
 const common=checked6('Compare only identical period and utilization',true);
 const table=make('div','v6results'),status=make('small');
 const platforms=allTech6();
 const key=r=>r.period+' · '+r.util;
 const pairs=Array.from(new Set(platforms6(platforms[0]).map(key))).filter(k=>platforms.every(id=>platforms6(id).some(x=>key(x)===k)));
 const point=selectList('Common sweep point',pairs.map(k=>[k,k.split(' · ')[0]+' ns / '+k.split(' · ')[1]+'%']),draw,pairs.find(k=>platforms.every(id=>platforms6(id).some(x=>key(x)===k&&pass6(x))))||pairs[0]);
 if(!pairs.length){common.el.checked=false;common.el.disabled=true}
 function draw(){
  const exact=common.el.checked;point.hidden=!exact;
  status.textContent=exact?'Matched targets. Verify that corner, activity and RTL are also equivalent.':(pairs.length?'':'No target pair occurs on every platform. ')+'Independent best runs for the selected objective. Periods may differ. These results cannot rank process technologies.';
  table.replaceChildren(table5(['Platform','Passing','Selected run','Target MHz','Util. %','Setup ns','Power mW','Area µm²'],platforms.map(id=>{
   const rows=platforms6(id).filter(r=>!exact||key(r)===point.value),m=screen6(rows,s.budget),b=m.best;
   return [btn(name6(id),null,'textBtn',()=>choose6(id,b?.id||rows[0]?.id)),m.feasible.length+' / '+rows.length,b?.id||'No match',b?fmt6(1000/b.period,2):'—',b?.util,fmt6(b?.setup),fmt6(b?.power,4),fmt6(b?.area,2)]
  })))
 }
 common.el.onchange=draw;
 const goal=selectList('Optimization objective',[['speed','Highest target clock'],['power','Lowest power'],['area','Smallest area']],v=>{s.budget.goal=v;draw()},s.budget.goal);
 box.append(paragraph(s.data.project.name+' · '+s.data.project.context),bar(common.box,point,goal),status,table);draw();
 const guide=panel6('Design a fair comparison');
 guide.append(paragraph('Keep the RTL, function, target period and I/O assumptions consistent. Review corners, library units, activity, macro availability, constraints and tool revisions. Document technology-specific changes.'),bar(action('Open sweep planner',()=>jump6('Sweep planner'),'flow'),action('Review PDK interfaces',openPDK5,'layers')));page.append(box,guide)
}
function guide6(){wide('PPA project guide',textBox('PPA_Project / README.md',seed.ppa6.guide),action('Download guide',()=>fileSave('PPA_GUIDE.md',seed.ppa6.guide),'down'))}
function help6(page){
 const box=panel6('From RTL to GDS',action('Full guide',guide6,'help'));
 const rows=[
  ['1 · Review RTL','Start with the independent 16-bit example or load a single Verilog top. Check the clock and run functional verification first.'],
  ['2 · Set constraints','Choose platforms, periods and utilization. Review units, I/O budgets and uncertainty in the generated SDC.'],
  ['3 · Run one variant','Download the Python script, run --prepare, then --run --limit 1 in configured Ubuntu. Review make.log and the generated work directory.'],
  ['4 · Inspect the flow','Use work/logs for synthesis, floorplan, placement, CTS and routing. Check work/results for 6_final.gds. Review layout in KLayout.'],
  ['5 · Compare runs','Import results.json. Apply limits, pin a reference and check setup, hold and routing. Load separate text path reports under Timing paths.']
 ];
 for(const [title,body] of rows)box.append(block(title,body));
 box.append(bar(action('Open sweep planner',()=>jump6('Sweep planner'),'flow',true),action('Example RTL',()=>fileSave('alu16.v',seed.ppa6.plan.rtl),'down'),action('Testbench',()=>fileSave('tb_alu16.sv',seed.ppa6.tb),'down')));
 page.append(box);
 const exercises=panel6('Automation exercises',action('Queue all 12',()=>launchSelection(runnable.filter(r=>r.v6)),'terminal'));
 const grid=make('div','v6labs');
 for(const r of runnable.filter(x=>x.v6))grid.append(btn(r.title,'lab','textBtn',()=>openLab(r.lab)));
 exercises.append(grid);page.append(exercises)
}
$('ppaNav').onclick=openPPA6;
$('search').addEventListener('focus',()=>{if(!$('ppaView').hidden)navigate('all')});

