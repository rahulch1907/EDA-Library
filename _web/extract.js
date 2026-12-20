'use strict';
const X9=seed.extract9,parts9=['D','G','S','B'],pinNames9={D:'Drain',G:'Gate',S:'Source',B:'Bulk'};
const desk9={t:X9.tasks[0],custom:null,actions:[],undo:[],tab:'Trace',dev:'MN1',pin:'D',spot:null,hidden:new Set(),focus:null,result:null,layout:null,scale:1,pan:[0,0]};
const isLocal9=()=>desk9.t===desk9.custom;
const completed9=()=>X9.tasks.filter(t=>done.has('extract-'+t.id)).length;
const picked9=()=>desk9.result.devices.find(d=>d.name===desk9.dev)||desk9.result.devices[0];
const hue9={ACTIVE:'#45d8a1',DIFF:'#45d8a1',TAP:'#55e8a4',POLY:'#fb729c',NWELL:'#aa8bff',NIMP:'#70d6fa',PIMP:'#ee99ff',M1:'#50bafa',VIA1:'#ffe273',M2:'#eeaa50',SUB:'#859dcc',CONT:'#f6f5ff'};
function openExtract9(){
 if(busy)return;
 hide10();mobile(false);closePop();
 for(const k of ['catalogView','runView','pdkView','ppaView','pvView','rulesView'])$(k).hidden=true;
 $('extractView').hidden=false;
 document.querySelectorAll('[data-nav],#areas button,#runNav,#pdkNav,#ppaNav,#pvNav,#rulesNav').forEach(b=>b.classList.remove('selected'));
 $('extractNav').classList.add('selected');
 if(!desk9.result)select9(desk9.t);else draw9();
 window.scrollTo(0,0)
}
function select9(t){
 const s=desk9,prior=recall('extract9-'+t.id,[]);
 s.t=t;s.actions=t===s.custom?[]:Array.isArray(prior)?[...new Set(prior.filter(x=>t.choices.some(c=>c.id===x)))]:[];
 s.undo=[];s.tab='Trace';s.focus=null;s.spot=null;s.hidden.clear();s.scale=1;s.pan=[0,0];
 refresh9(true);window.scrollTo(0,0)
}
function refresh9(init=false){
 const s=desk9;
 s.layout=isLocal9()?s.t.layout:Extract9.edit(s.t,s.actions);
 s.result=Extract9.extract(s.layout,s.t.schematic);
 s.spot=null;s.focus=null;
 if(init){
  const lead=s.result.issues[0],d=s.result.devices.find(d=>Object.values(d.pins).some(i=>lead?.ids.includes(i)))||s.result.devices[0];
  s.dev=d.name;s.pin=parts9.find(k=>lead?.ids.includes(d.pins[k]))||'D'
 }
 if(!isLocal9())savePref('extract9-'+s.t.id,s.actions);
 draw9()
}
function tab9(tab){desk9.tab=tab;desk9.spot=null;desk9.focus=null;draw9()}
function terminal9(d,k){desk9.dev=d.name;desk9.pin=k;tab9('Trace')}
function check9(){
 const s=desk9,z=s.result;
 if(z.status!=='Match'){
  popup('Repair needs review',paragraph('The current layout still differs from the schematic.'),...z.issues.slice(0,5).map(i=>block(i.kind,i.message)),bar(action('Trace again',()=>{closePop();tab9('Trace')},'search'),action('Keep editing',closePop,'code',true)));return
 }
 done.add('extract-'+s.t.id);savePref('done3',[...done]);draw9();
 const next=X9.tasks[X9.tasks.indexOf(s.t)+1];
 popup('LVS match · '+z.name,paragraph(s.t.why),block('Verified',z.devices.length+' MOS devices and '+z.nets.length+' terminal nets. All reference connections and supported dimensions match.'),
 bar(action(next?'Next exercise':'All exercises',()=>{closePop();next?select9(next):list9()},'list',true),action('Inspect SPICE',()=>{closePop();tab9('SPICE')},'code')))
}
function list9(){
 const rows=X9.tasks.map((t,i)=>[btn((i+1)+' · '+t.title,null,'textBtn',()=>{closePop();select9(t)}),t.layout.name,t.group,status4(done.has('extract-'+t.id)?'match':'pending',done.has('extract-'+t.id)?'Passed':'Practice')]);
 wide('LVS exercises · '+completed9()+' of 12 passed',paragraph('Edit the physical layout, then verify the result. Completed exercises stay in your history when you reset the layout.'),table5(['Exercise','Cell','Topic','History'],rows),action('My progress',progressPanel,'chart'))
}
function guide9(){
 wide('LVS extraction guide',block('Start with the drain','Select MN1 and Drain in exercise 1. The highlighted diffusion stops on its metal landing. Look at the lower output track and use Repair to restore the missing cut. Verify the repair, then compare the SPICE cards.'),
 block('Geometry model','Vertical gates split active stripes into diffusion islands. Contacts join diffusion or poly to M1. VIA1 joins M1 to M2. Body taps connect the well and substrate. Unlabelled shared diffusion can be a valid series node.'),
 block('Limits','Use the included rectangular training technology or a compatible single-cell example. Real PDK and commercial signoff rules require qualified tools.'),
 reveal('Full guide and input formats',textBox('Guide',X9.guide)),bar(action('Save guide',()=>fileSave('EXTRACTION_GUIDE.md',X9.guide),'down'),action('Exercises',list9,'list')))
}
function send9(){
 const s=desk9;
 if(desk7.drafts.has('local')&&!confirm('Replace the previous local netlist pair in PV studio?'))return;
 desk7.drafts.set('local',{left:s.t.schematic,right:s.result.spice,opts:{swap:true}});
 desk7.id='local';desk7.focus=0;desk7.area='Findings';desk7.tab='LVS comparison';openPV7()
}
function load9(){
 const msg=msg6(),summary=make('small','','Choose a layout first.'),ref=source7('Optional schematic','', '.sp,.spi,.cdl,.txt',msg,250000);
 let layout;
 const choose=reader6('.json,.gds,.gdsii',async([f])=>{
  layout=null;summary.textContent='No layout loaded.';msg.textContent='';
  guard(f.size<=1000000,'Use a single file up to 1 MB.');
  const bytes=new Uint8Array(await f.arrayBuffer());
  const value=/\.gds(ii)?$/i.test(f.name)?Extract9.readGDS(bytes):Extract9.validate(JSON.parse(new TextDecoder('utf8',{fatal:true}).decode(bytes)));
  Extract9.extract(value);
  layout=value;summary.textContent=value.name+' · '+value.shapes.length+' shapes · '+value.labels.length+' pins'
 },msg);
 wide('Extract a local layout',paragraph('Open a compatible one-cell GDS or layout JSON. Use 1 nm units, rectangular active stripes, vertical gates and M2 pin text. A reference is optional. Files are processed in this tab.'),
 bar(action('Choose layout',()=>choose.click(),'folder'),choose,summary),ref.box,msg,
 bar(action('Extract layout',()=>{
  try{
   guard(layout,'Choose a compatible layout.');
   const schematic=ref.code.value.trim();Extract9.extract(layout,schematic);
   desk9.custom={id:'import',title:'Local · '+layout.name,group:'Local',layout,schematic,goal:'Trace your extracted devices. Local imports stay in this tab. Export the results before closing.'};
   closePop();select9(desk9.custom)
  }catch(e){msg.textContent=e.message}
 },'play',true),action('Input guide',guide9,'help')))
}
function files9(){
 const s=desk9,base=s.layout.name+'-'+s.t.id;
 const button=(name,body)=>action(name,()=>fileSave(base+'-'+name,body),'down');
 const choices=bar(button('extracted.sp',s.result.spice),button('layout.json',JSON.stringify(s.layout,null,2)),action('layout.gds',()=>downloadBlob(new Blob([Extract9.gds(s.layout)]),base+'-layout.gds'),'down'),button('findings.json',JSON.stringify(s.result,null,2)));
 if(s.t.schematic)choices.append(button('reference.sp',s.t.schematic));
 wide('Extraction files',paragraph('All exports reflect the current geometry. Findings include nets, terminal IDs, adjacency lists and the comparison.'),choices,
 block('Read another example','Open a single flat training layout to extract its devices. Only the twelve included exercises have guided repairs.'),
 bar(action('Open local layout',load9,'folder'),action('Save extractor',()=>fileSave('extract.cjs',X9.cli),'terminal')),
 textBox('Optional command · Node.js 18+', 'node extract.cjs '+base+'-layout.gds'+(s.t.schematic?' '+base+'-reference.sp':'')),
 action('Guide',guide9,'help'))
}
function viewGDS9(){
 const s=desk9,b=Extract9.gds(s.layout);
 layoutView(null,{name:s.layout.name+'.gds',db:parseLayout(b.buffer)},s.layout.name)
}
function chooseNode9(n){
 const z=desk9.result,d=z.devices.find(d=>Object.values(d.nets).includes(n.net));
 if(!d){toast(n.type+' · '+n.net+' has no device terminal.');return}
 terminal9(d,parts9.find(k=>d.nets[k]===n.net))
}
function renderBoard9(){
 const s=desk9,z=s.result,d=picked9(),net=d.nets[s.pin],focus=s.focus,svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 const pane=make('div','xBoard9'),header=make('div','xRow9'),legend=make('div','xLegend9'),frame=make('div','xFrame9');
 const zoom=(name,label,f)=>{let b=btn(label,null,'xZoom9',()=>{s.scale=f?Math.min(5,Math.max(1,s.scale*f)):1;if(s.scale===1)s.pan=[0,0];draw9()});b.setAttribute('aria-label',name);b.title=name;return b};
 header.append(make('h2','','Layout'),bar(zoom('Zoom out','−',1/1.4),zoom('Fit layout','Fit',0),zoom('Zoom in','+',1.4),btn('GDS viewer','layers','textBtn',viewGDS9)));
 svg.setAttribute('aria-label','Layout of '+z.name+'. Select a device or conductor to trace it.');
 const boxes=s.layout.shapes.map(r=>r.box),x=Math.min(...boxes.map(a=>a[0])),y=Math.min(...boxes.map(a=>a[1])),u=Math.max(...boxes.map(a=>a[2])),v=Math.max(...boxes.map(a=>a[3]));
 const h=Math.max((u-x)/1.22,v-y)*1.1,w=h*1.39,mid=[(x+u)/2,-(y+v)/2],font=h/27;
 function view(){
  for(let i=0;i<2;i++){let lim=(i?h:w)*.5*(1-1/s.scale);s.pan[i]=Math.max(-lim,Math.min(lim,s.pan[i]))}
  svg.setAttribute('viewBox',[mid[0]+s.pan[0]-w/2/s.scale,mid[1]+s.pan[1]-h/2/s.scale,w/s.scale,h/s.scale].join(' '))
 }
 view();
 let drag=null,moved=false;
 svg.onpointerdown=e=>{moved=false;if(s.scale>1)drag=[e.clientX,e.clientY,...s.pan]};
 svg.onpointermove=e=>{
  if(!drag)return;
  const dx=e.clientX-drag[0],dy=e.clientY-drag[1];
  if(!moved&&Math.hypot(dx,dy)<4)return;
  moved=true;svg.setPointerCapture(e.pointerId);
  const k=Math.max(w/svg.clientWidth,h/svg.clientHeight)/s.scale;
  s.pan=[drag[2]-dx*k,drag[3]-dy*k];view()
 };
 svg.onpointerup=svg.onpointercancel=()=>{drag=null};
 if(s.scale>1)svg.classList.add('xPan9');
 const element=(tag,attrs,title,fn)=>{
  let el=document.createElementNS(svg.namespaceURI,tag);
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
  if(title){
   const hint=document.createElementNS(svg.namespaceURI,'title');hint.textContent=title;el.append(hint);el.setAttribute('aria-label',title)
  }
  if(fn){el.onclick=()=>{if(!moved)fn()};el.style.cursor='pointer'}else el.style.pointerEvents='none';
  svg.append(el);return el
 };
 const rect=([l,b,r,t],attrs={},title,fn)=>element('rect',{x:l,y:-t,width:r-l,height:t-b,'vector-effect':'non-scaling-stroke',...attrs},title,fn);
 const label=(text,at,color,fn,anchor='middle')=>{const el=element('text',{x:at[0],y:-at[1],'text-anchor':anchor,'dominant-baseline':'middle','font-size':font,fill:color,stroke:'#101d38','stroke-width':font*.24,'paint-order':'stroke'},null,fn);el.textContent=text};
 for(const layer of [3,4,5,1,2,10,12,6,11]){
  if(s.hidden.has(layer))continue;
  const type=Extract9.layers[layer],color=hue9[type];
  const targets=[4,5].includes(layer)?s.layout.shapes.filter(a=>a.layer===layer):z.nodes.filter(n=>layer===1?['DIFF','TAP'].includes(n.type):n.type===type);
  for(const n of targets){
   const lit=n.net===net,cut=layer===6||layer===11;
   const selected=focus?.includes(n.id);
   rect(n.box,{fill:selected?'#fff':lit?'#66ffdd':color,'fill-opacity':selected?0.8:lit?(layer===3?.35:.76):cut?.9:layer===3?.11:[4,5].includes(layer)?.04:.25,stroke:selected?'white':lit?'#78ffe3':color,'stroke-opacity':selected||lit?1:.65,'stroke-width':selected?2:lit?1.55:.85,'stroke-dasharray':[4,5].includes(layer)?'4 3':'none'},n.type+' · '+(n.net||type)+' · '+n.box.join(', ')+' nm',n.net?()=>chooseNode9(n):null)
  }
 }
 if(!s.hidden.has(12))for(const p of z.labels)label(p.name,[z.nodes[p.id].box[0]-font*.45,p.at[1]],'#ffdc9d',()=>chooseNode9(z.nodes[p.id]),'end');
 if(!s.hidden.has(1)&&!s.hidden.has(2))for(const dev of z.devices){
  const [a,b,c,e]=dev.box,fn=()=>terminal9(dev,s.pin);
  rect(dev.box,{stroke:dev===d?'#fbea84':'#e6e6ff','stroke-width':dev===d?1.6:.9,fill:dev===d?'#ffd56555':'#fff1'},dev.name+' · '+dev.type+' · '+dev.width+' × '+dev.length+' nm',fn);
  label(dev.name,[(a+c)/2,(b+e)/2],dev===d?'#fff1a6':'white',fn)
 }
 const marker=s.spot||z.nodes[d.pins[s.pin]].box;
 if(marker){
  const [a,b,c,e]=marker;
  element('circle',{cx:(a+c)/2,cy:-(b+e)/2,r:font*.82,fill:'none',stroke:s.spot?'#fff78b':'#cbfff6','stroke-width':1.7,'vector-effect':'non-scaling-stroke'})
 }
 frame.append(svg,make('span','xName9',z.name),make('span','xScale9',Math.round(s.scale*100)+'%'),make('span','xTrace9',d.name+'.'+s.pin+' · '+net));
 for(const [name,ids] of [['Active',[1]],['Poly',[2]],['M1',[10]],['M2',[12]],['Contact',[6]],['Via',[11]],['Well',[3]],['Implants',[4,5]]]){
  let i=ids[0],b=btn(name,null,'',()=>{for(const id of ids)s.hidden.has(id)?s.hidden.delete(id):s.hidden.add(id);draw9()});
  b.style.setProperty('--swatch',hue9[Extract9.layers[ids.at(-1)]]);b.setAttribute('aria-pressed',!s.hidden.has(i));legend.append(b)
 }
 pane.append(header,frame,legend);return pane
}

function tracePanel9(box){
 const s=desk9,z=s.result,d=picked9(),pin=s.pin,i=d.pins[pin],t=Extract9.trace(z,i),net=z.nets.find(n=>n.ids.includes(i));
 const head=make('div','xRow9'),pins=make('div','xPins9');
 head.append(selectList('Extracted device',z.devices.map(q=>[q.name,q.name+' · '+q.type]),name=>terminal9(z.devices.find(q=>q.name===name),pin),d.name),make('small','',d.width+' nm W × '+d.length+' nm L'));
 for(const k of parts9){
  const b=btn('',null,'',()=>terminal9(d,k));b.append(make('small','',pinNames9[k]),make('strong','',d.nets[k]));b.setAttribute('aria-pressed',k===pin);pins.append(b)
 }
 const path=make('div','xSteps9'),top=make('div','xRow9');
 const shared=net.terms.filter(x=>x!==d.name+'.'+pin),internal=!t.ok&&shared.length&&shared.some(a=>/[.][DS]$/.test(a));
 top.append(make('strong','',d.name+'.'+pin+' path'),status4(t.ok?'match':internal?'computed':'error',t.ok?'To '+t.label:internal?'Internal net':'No pin path'));
 for(const [j,id] of t.path.entries()){
  const n=z.nodes[id],b=btn(n.type,null,'',()=>{s.focus=[id];s.spot=n.box;draw9()});
  b.style.setProperty('--swatch',hue9[n.type]);b.title=n.type+' · '+(n.box?n.box.join(', ')+' nm':'shared substrate');
  b.setAttribute('aria-pressed',s.focus?.[0]===id);
  if(j)path.append(make('span','',t.ok?'→':'·'));path.append(b)
 }
 box.append(head,pins,top,path,make('small','',(t.ok?'Shortest path to an M2 pin. ':internal?'This net joins terminals without a port. ':'Shapes on the unlabelled island. ')+'Select a step to locate it.'+(shared.length?' Shared by '+shared.join(', ')+'.':'')));
 const findings=make('div','xFindings9');
 for(const item of z.issues){
  const b=btn('',null,'',()=>{
   const part=z.devices.find(q=>Object.values(q.pins).some(id=>item.ids.includes(id)));
   if(part){s.dev=part.name;s.pin=parts9.find(k=>item.ids.includes(part.pins[k]))}
   s.focus=item.ids;s.spot=z.nodes[item.ids[0]]?.box;draw9()
  });
  b.append(make('b','',item.kind),make('span','',item.message));findings.append(b)
 }
 if(z.issues.length)box.append(findings);
 else box.append(make('div','xGood9',z.status==='Match'?'All supported devices and connections match.':'No local warnings. Add a reference to check equivalence.'));
 const foot=make('div','xRow9');
 if(!isLocal9())foot.append(btn('Hint','help','textBtn',()=>popup('Tracing hint',paragraph(s.t.hint),action('Return to layout',closePop,'layers'))),action('Choose repair',()=>tab9('Repair'),'layers',true));
 else foot.append(action('Inspect SPICE',()=>tab9('SPICE'),'code'),action('Export files',files9,'down'));
 box.append(foot)
}
function repairPanel9(box){
 const s=desk9,t=s.t,z=s.result;
 box.append(make('small','','Select an edit to apply it. Select it again to remove it. Coordinates are in nm.'));
 const edits=make('div','xEdits9');
 for(const c of t.choices){
  const active=s.actions.includes(c.id);
  const b=btn('',null,'',()=>{
   s.undo.push([...s.actions]);s.actions=active?s.actions.filter(k=>k!==c.id):[...s.actions,c.id];refresh9();s.spot=c.box;draw9()
  });
  b.setAttribute('aria-pressed',active);b.append(make('strong','',c.label),make('small','',c.at.join(', ')));edits.append(b)
 }
 box.append(edits);
 const undo=btn('Undo',null,'textBtn',()=>{s.actions=s.undo.pop();refresh9()}),reset=btn('Reset',null,'textBtn',()=>{s.undo.push([...s.actions]);s.actions=[];refresh9()});
 undo.disabled=!s.undo.length;reset.disabled=!s.actions.length;
 box.append(make('small','',z.status==='Match'?'The extracted layout matches. Verify to record your result.':z.issues[0]?.message||z.status),bar(undo,reset,action('Verify repair',check9,'check',true)))
}
function spicePanel9(box){
 const s=desk9,z=s.result,code=make('div','xCode9');
 code.append(make('div','',z.spice.split('\n')[0]));
 for(const d of z.devices)code.append(btn(d.card,null,'',()=>terminal9(d,'D')));
 code.append(make('div','','.ENDS '+z.name));
 box.append(make('strong','','Extracted netlist'),code,make('small','','Select a MOS line to trace its drain. Terminal order is D, G, S, B.'));
 if(s.t.schematic)box.append(reveal('Reference schematic',make('pre','xCode9',s.t.schematic)),make('small','','PV comparison · '+z.comparison.state+' · symmetric D/S matching'));
 const foot=bar(action('Save SPICE',()=>fileSave(z.name+'-extracted.sp',z.spice),'down'));
 if(s.t.schematic)foot.append(action('Compare in PV',send9,'shield',true));box.append(foot)
}
function draw9(){
 const s=desk9,t=s.t,z=s.result,root=$('extractView'),crumb=make('div','rTitle'),heading=make('div','rHeading'),actions=make('div','rsToolbar8');
 crumb.append(btn('Library','grid','textBtn',()=>navigate('all')),make('span','','/'),make('span','','Physical verification'));
 heading.append(bar(make('h1','','LVS extraction'),btn(completed9()+' / 12 passed','list','textBtn xProgress9',list9)),bar(btn('Guide','help','textBtn',guide9),action('Files',files9,'folder'),action('Open layout',load9,'up',true)));
 const items=[...X9.tasks,...(s.custom?[s.custom]:[])],picker=selectList('Extraction exercise',items.map((q,i)=>[q.id,q===s.custom?q.title:(i+1)+' · '+q.title]),v=>select9(items.find(q=>q.id===v)),t.id);
 actions.append(picker,bar(status4(z.status==='Match'?'match':z.status==='Review'?'error':'computed',z.status),make('span','',z.devices.length+' devices'),make('span','',z.nets.length+' nets'),make('span','',z.issues.length+' finding'+(z.issues.length===1?'':'s'))));
 const brief=make('section','rsGoal8');brief.append(make('strong','',t.group),make('span','',t.goal));
 const pair=make('div','xPair9'),panel=make('section','xPanel9'),tabs=isLocal9()?['Trace','SPICE']:['Trace','Repair','SPICE'];
 panel.append(segment8('Extraction view',tabs.map(k=>[k,k]),s.tab,tab9));
 ({Trace:tracePanel9,Repair:repairPanel9,SPICE:spicePanel9})[s.tab](panel);
 pair.append(renderBoard9(),panel);
 const lower=make('section','xLower9'),line=make('div','xRow9');
 line.append(make('h2','','Extracted devices'),make('small','','Select a net to trace the terminal in the layout.'));
 lower.append(line,table5(['Device','Model','Drain','Gate','Source','Bulk','W / L · nm'],z.devices.map(d=>[d.name,d.type,...parts9.map(k=>btn(d.nets[k],null,'textBtn'+(d.name===s.dev&&k===s.pin?' xProgress9':''),()=>{terminal9(d,k);$('extractView').querySelector('.xPair9').scrollIntoView({block:'center'})})),d.width+' / '+d.length])));
 const foot=make('div','pdFooter');
 foot.append(make('small','','Flat training cells · 1 nm grid · No foundry signoff'),bar(btn('Queue 8 Python labs','terminal','textBtn',()=>launchSelection(runnable.filter(r=>r.v9))),btn('Hierarchical LVS','nodes','textBtn',openHierarchy10),btn('Runset studio','code','textBtn',()=>openRules8())));
 root.replaceChildren(crumb,heading,actions,brief,pair,lower,foot)
}
$('extractNav').onclick=()=>openExtract9();
$('search').addEventListener('focus',()=>{if(!$('extractView').hidden)navigate('all')});
