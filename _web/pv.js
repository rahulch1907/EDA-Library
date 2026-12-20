'use strict';
const pack7=seed.pv7,custom7={title:'My circuit',id:'local',opts:{},left:'',right:'',task:'Choose two local netlists and compare them under an explicit policy.'};
const desk7={tab:'LVS comparison',id:'open',drafts:new Map(),focus:0,area:'Findings',drc:{base:pack7.baseline,now:pack7.current,gap:50,filter:'All',rule:'All',cell:'',active:'',zoom:false,training:true},text:pack7.logs.Calibre,tool:'Auto',suite:null};
const pvTabs7=['LVS comparison','DRC markers','Report review','Regression'];
const panel7=pdkPane5;
const current7=()=>pack7.cases.find(x=>x.id===desk7.id)||custom7;
const draft7=()=>desk7.drafts.get(desk7.id)||current7();
function openPV7(){
 if(busy)return;
 mobile(false);closePop();hide10();$('extractView').hidden=true;$('extractNav').classList.remove('selected');$('rulesView').hidden=true;$('rulesNav').classList.remove('selected');
 $('catalogView').hidden=$('runView').hidden=$('pdkView').hidden=$('ppaView').hidden=true;$('pvView').hidden=false;
 document.querySelectorAll('[data-nav],#areas button,#runNav,#pdkNav,#ppaNav').forEach(b=>b.classList.remove('selected'));$('pvNav').classList.add('selected');
 go7(desk7.tab)
}
function go7(tab){desk7.tab=tab;draw7();window.scrollTo(0,0)}
function selectCase7(id){desk7.id=id;desk7.focus=0;desk7.area='Findings';go7('LVS comparison')}
function pvGuide7(){wide('PV studio guide',textBox('Supported formats and assumptions',pack7.guide),action('Save guide',()=>fileSave('PV_GUIDE.md',pack7.guide),'down'))}
function draw7(){
 const s=desk7,el=$('pvView'),crumb=make('div','rTitle'),top=make('div','rHeading'),tabs=make('div','tabbar v7tabs');
 crumb.append(btn('Library','grid','textBtn',()=>navigate('all')),make('span','','/'),make('span','','Physical verification'));
 top.append(bar(make('h1','','PV studio'),status4('computed','Local analysis')),bar(btn('Guide','help','textBtn',pvGuide7),action('Open netlists',()=>editor7(true),'folder',true)));
 for(const name of pvTabs7){const b=btn(name,null,'tabBtn',()=>go7(name));b.setAttribute('aria-pressed',s.tab===name);tabs.append(b)}
 el.replaceChildren(crumb,top,tabs);
 [lvsPanel7,drcPanel7,reportPanel7,regression7][pvTabs7.indexOf(s.tab)](el);
 const foot=make('div','pdFooter');
 foot.append(make('small','','Inputs stay in this tab. Export before closing. Training and triage only.'),bar(btn('Queue 12 exercises','terminal','textBtn',()=>launchSelection(runnable.filter(r=>r.v7))),btn('Save offline CLI','down','textBtn',()=>fileSave('pv_check.cjs',pack7.cli))));
 el.append(foot)
}
function source7(label,initial,accept,status,limit=800000){
 const box=make('div','v7source'),head=make('div','rPanelTop'),code=make('textarea','v6rtl');
 code.value=initial;code.setAttribute('aria-label',label);code.spellcheck=false;code.wrap='off';
 const file=reader6(accept,async([f])=>{
  guard(f.size<=limit*4,'Use a smaller text file.');
  const text=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());
  guard(text.length<=limit&&!text.includes('\0'),'Choose a smaller, plain UTF-8 file.');
  code.value=text;code.dispatchEvent(new Event('input'));status.textContent='Loaded '+f.name+' into '+label+'.'
 },status);
 head.append(make('strong','',label),bar(btn('Load file','folder','textBtn',()=>file.click()),file,smallBtn('Save '+label,'down',()=>fileSave(label.toLowerCase().replaceAll(' ','-')+accept.split(',')[0],code.value))));
 box.append(head,code);return {box,code}
}
function editor7(local=false,lines=null){
 const c=local?custom7:current7(),id=c.id,d=desk7.drafts.get(id)||c,opts=d.opts,feedback=msg6();
 const a=source7('Schematic',d.left,'.sp,.spi,.spice,.cir,.cdl,.txt',feedback),b=source7('Extracted',d.right,'.sp,.spi,.spice,.cir,.cdl,.txt',feedback);
 const pair=make('div','v7pair');pair.append(a.box,b.box);
 const topA=input6('Schematic top',opts.leftTop||'','Auto'),topB=input6('Extracted top',opts.rightTop||'','Auto'),tol=input6('Tolerance · %',opts.tol??0);
 const parallel=checked6('Merge parallel R, C and MOS',opts.parallel),series=checked6('Reduce series R',opts.series),swap=checked6('Allow MOS D/S swap',opts.swap);
 const controls=bar(parallel.box,series.box,swap.box);
 const start=action('Compare netlists',()=>{
  try{
   const v={left:a.code.value,right:b.code.value,opts:{leftTop:topA.el.value.trim(),rightTop:topB.el.value.trim(),tol:valid6(tol.el.value,'Tolerance',0,10),parallel:parallel.el.checked,series:series.el.checked,swap:swap.el.checked}};
   PV7.compare(v.left,v.right,v.opts);desk7.drafts.set(id,v);closePop();selectCase7(id)
  }catch(e){feedback.textContent=e.message}
 },'play',true);
 const restore=btn('Reset inputs','history','textBtn',()=>{if(confirm('Replace these editor inputs with the original example or clear the local inputs?')){a.code.value=c.left;b.code.value=c.right;topA.el.value=topB.el.value='';tol.el.value='0';parallel.el.checked=!!c.opts.parallel;series.el.checked=!!c.opts.series;swap.el.checked=!!c.opts.swap;feedback.textContent='Inputs reset. Compare to apply.'}});
 const note=paragraph('Use explicit .SUBCKT and .ENDS blocks or flat M, R, C and X cards. Names are case-sensitive. Keep a copy before replacing a local comparison. Changes apply when you compare.');
 wide(local?'Open local netlists':'Edit netlists  /  '+c.title,note,pair,group6(topA.wrap,topB.wrap,tol.wrap),controls,feedback,bar(start,restore,action('Cancel',closePop,'x')));
 if(lines){
  for(const [el,pos] of [[a.code,lines[0]],[b.code,lines[1]]])if(pos){
   const rows=el.value.split('\n'),offset=rows.slice(0,pos-1).reduce((z,x)=>z+x.length+1,0);
   el.setSelectionRange(offset,offset+(rows[pos-1]?.length||0));el.scrollTop=Math.max(0,(pos-4)*21);el.focus()
  }
  feedback.textContent='Source lines · schematic '+(lines[0]||'—')+' / extracted '+(lines[1]||'—')
 }
}
function svg7(w,h,label){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.setAttribute('aria-label',label);svg.setAttribute('role','group');
 function paint(tag,opts,txt){
  const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(opts))n.setAttribute(k,v);
  if(txt!==undefined)n.textContent=txt;svg.append(n);return n
 }
 return {svg,paint}
}
const hues7={NWELL:'#9482ff',ACTIVE:'#36df9a',M1:'#58b2fb',M2:'#f8a756',POLY:'#f46189',CONT:'#fff5d9',VIA1:'#ffe955',PIMP:'#eb95ff',NIMP:'#6bd9cc'};
function drawLayout7(paint,view,x,y,scale=1,alpha=1){
 for(const v of invCases[view].boxes){
  const color=hues7[v.layer]||'#9cc2dc',solid=['CONT','VIA1'].includes(v.layer);
  paint('rect',{x:x(v.x1),y:y(v.y2),width:(v.x2-v.x1)*scale,height:(v.y2-v.y1)*scale,fill:color,'fill-opacity':alpha*(solid?.94:v.layer==='NWELL'?.13:.38),stroke:color,'stroke-width':solid?1.5:1.15,'stroke-opacity':alpha*.93})
 }
}
function trainingMap7(c,ok){
 const view=ok?'clean':c.view,wrap=make('div','v7map'),{svg,paint}=svg7(546,327,'Illustrative '+invCases[view].top+' layout');
 const x=n=>77+n*.30,y=n=>328-n*.30;
 drawLayout7(paint,view,x,y,.30);
 for(const p of invCases[view].pins)paint('text',{x:x(p.x),y:y(p.y)+3,'text-anchor':'middle',class:'v7label'},p.name);
 if(!ok){
  const [cx,cy]=view==='via'?[705,705]:[710,825],mx=x(cx),my=y(cy);
  paint('circle',{cx:mx,cy:my,r:19,stroke:'#ffbb79',fill:'#ff654b44','stroke-width':2.5});
  paint('path',{d:'M '+(mx+18)+' '+my+' l 27 -25 h 62',stroke:'#ffc38b','stroke-width':1.6,fill:'none'});
  paint('text',{x:mx+44,y:my-33,fill:'#ffd4a4','font-size':13,'font-weight':650},view==='via'?'Missing via':'Gate strap')
 }
 wrap.append(svg);return wrap
}
function netlistView7(d){
 const c=current7(),ref=d.sides[0],trial=d.sides[1],ok=d.state==='Match';
 if(c.view&&(!desk7.drafts.has(c.id)||draft7().left===c.left&&[c.fixed,c.right].includes(draft7().right))){
  const pane=panel7('Layout reference',btn('Open GDS','layers','textBtn',()=>layoutView(ok?'clean':c.view)));
  const key=make('div','v7key');
  for(const layer of ['ACTIVE','POLY','M1','M2','VIA1']){const z=make('span','',layer);z.style.setProperty('--hue',hues7[layer]);key.append(z)}
  pane.append(trainingMap7(c,ok),key,make('small','','Illustrative inverter · A = IN, Y = OUT, VP = VDD, VN = VSS. The geometry is a teaching reference.'));return pane
 }
 const panel=panel7('Device mapping');
 const rows=d.match?d.match.pairs.map(m=>[ref.list[m.left].name,trial.list[m.right].name,ref.list[m.left].kind,m.order[0]===0?'Direct':'Reversed']):ref.list.map(l=>[l.name,trial.list.find(r=>r.name===l.name)?.name||'—',l.kind,'By name']);
 panel.append(make('small','',d.match?'Connectivity-preserving correspondence. Equivalent devices can have more than one valid pairing.':'No verified mapping. Name matches are only leads.'),table5(['Reference','Extracted','Kind','Order'],rows));
 if(d.match)panel.append(reveal('Net correspondence',table5(['Reference','Extracted'],d.match.nets)));
 return panel
}
function lvsPanel7(page){
 const s=desk7,c=current7(),v=draft7(),d=PV7.compare(v.left,v.right,v.opts),ok=d.state==='Match',local=c===custom7;
 const bar7=make('div','v7action'),pick=selectList('Comparison exercise',[...pack7.cases,...(desk7.drafts.has('local')?[custom7]:[])].map((x,i)=>[x.id,(x.id==='local'?'':String(i+1).padStart(2,'0')+'  ·  ')+x.title]),selectCase7,c.id);
 bar7.append(bar(pick,status4(ok?'match':d.state==='Mismatch'?'error':'pending',d.state)),bar(btn('Export JSON','down','textBtn',()=>fileSave('lvs-'+c.id+'.json',JSON.stringify(d,null,2))),action('Edit netlists',()=>editor7(false),'code')));
 const hint=make('div','v7hint');hint.append(make('strong','',local?'Local comparison':s.drafts.has(c.id)?'Edited example':'Exercise'),make('span','',local?'Selected device subset only. Verify the input scope and comparison settings.':c.task));
 page.append(bar7,hint);
 if(d.sides.some(x=>!x.pins.length))page.append(make('div','v7hint','No explicit pins on at least one top. Only globals and node 0 are anchored there. Use .SUBCKT ports to check external connections.'));
 const table=make('div','v7dual'),issues=panel7('Comparison results');
 const inner=make('div','tabbar v7mini');
 for(const tab of ['Findings','Hierarchy','Reductions']){
  const b=btn(tab,null,'tabBtn',()=>{s.area=tab;draw7()});b.setAttribute('aria-pressed',s.area===tab);inner.append(b)
 }
 const counts=make('div','v7stats');
 for(const [num,label] of [[d.sides[0].list.length,'Schematic'],[d.sides[1].list.length,'Extracted'],[d.findings.length,'Findings']])counts.append(stack4(num,label));
 issues.append(counts,inner);
 const body=make('div','v7evidence');
 if(s.area==='Findings'){
  if(ok)body.append(make('div','v7pass','Pin order, device topology and supported properties agree under the selected settings.'));
  for(const [i,f] of d.findings.entries()){
   const box=make('details','v7finding'),head=make('summary','',f.type),sub=make('div','v7body');
   box.open=i===s.focus;
   sub.append(paragraph(f.detail));
   const lineInfo=[f.left,f.right].map(rows=>rows[0]?.line);
   if(lineInfo.some(Boolean)){
    const snippets=make('div','v7snippet');
    for(const [j,t] of [v.left,v.right].entries())if(lineInfo[j])snippets.append(make('code','',(j?'EXT':'SCH')+' '+lineInfo[j]+'  '+t.split(/\r?\n/)[lineInfo[j]-1]));
    sub.append(snippets,btn('Inspect source','code','textBtn',()=>editor7(false,lineInfo)))
   }
   if(f.nets.length)sub.append(table5(['Schematic','Extracted','Witness'],f.nets));
   box.append(head,sub);body.append(box)
  }
 }else{
  for(const [i,side] of d.sides.entries()){
   body.append(make('strong','',(i?'Extracted':'Schematic')+' · '+side.top));
   if(s.area==='Hierarchy'){
    body.append(table5(['Path','Cell','Bindings'],side.instances.slice(0,100).map(x=>[x.path,x.cell,x.bindings.map(([a,b])=>a+' → '+b).join(' · ')])));
    if(side.instances.length>100)body.append(make('small','','First 100 calls shown. Export JSON for all calls.'));
    body.append(reveal('Expanded devices · '+side.devices.length,table5(['Device','Terminals','Line'],side.devices.map(x=>[x.name,x.nets.join(' '),x.sources[0].line]))))
   }else if(side.steps.length)body.append(table5(['Reduction','Devices','Value'],side.steps.map(x=>[x.mode,x.name,Object.entries(x.props).map(([k,v])=>k+'='+v).join(' ')])));
   else body.append(paragraph('No reduction applied on this side.'))
  }
 }
 issues.append(body);
 const opt=d.options;
 issues.append(make('small','','Tolerance '+opt.tol+'% · '+[opt.series?'Series R':'',opt.parallel?'Parallel merge':'',opt.swap?'MOS D/S swap':''].filter(Boolean).join(' · ').concat(!opt.parallel&&!opt.swap&&!opt.series?'Ordered MOS pins · No reductions':'')));
 table.append(netlistView7(d),issues);page.append(table);
 const tools=bar();
 if(!local){
  const restore=()=>{desk7.drafts.delete(c.id);selectCase7(c.id)};
  const loadFix=()=>{desk7.drafts.set(c.id,{left:c.left,right:c.fixed,opts:c.opts});selectCase7(c.id)};
  tools.append(action('Load corrected pair',loadFix,'check'),action('Reset exercise',restore,'history'),btn('Next exercise','flow','textBtn',()=>selectCase7(pack7.cases[(pack7.cases.indexOf(c)+1)%pack7.cases.length].id)));
  page.append(reveal('Diagnosis and repair',paragraph(c.solution),tools))
 }else page.append(btn('Forget local netlists','x','textBtn',()=>{if(confirm('Clear the local comparison from memory?')){s.drafts.delete('local');selectCase7('open')}}));
 const pair=make('div','v7pair');
 for(const [i,source] of [v.left,v.right].entries())pair.append(textBox((i?'Extracted':'Schematic')+' · '+d.sides[i].top,source));
 page.append(reveal('Compared netlists',pair))
}


function stats7(items){
 const el=make('div','v7stats');el.style.setProperty('--n',items.length);
 for(const [v,name] of items)el.append(stack4(String(v),name));return el
}
function applyMarkers7(base,now,training){
 const s=desk7.drc;PV7.drc(base,now,s.gap);
 Object.assign(s,{base,now,training,filter:'All',rule:'',active:'',cell:'',zoom:false,page:0});
 closePop();go7('DRC markers')
}
function loadMarkers7(){
 const s=desk7.drc,msg=msg6(),types='.csv,.rdb,.drc,.txt,.results';
 const a=source7('Baseline',s.base,types,msg,2000000),b=source7('Current',s.now,types,msg,2000000),pair=make('div','v7pair');
 pair.append(a.box,b.box);
 wide('Compare marker files',paragraph('Use normalized CSV in nm or basic ASCII RDB polygons and edges. Match both coordinate frames. For one file, use an empty baseline.'),textBox('CSV header',PV7.header),pair,msg,bar(action('Compare markers',()=>{
  try{applyMarkers7(a.code.value,b.code.value,false)}catch(e){msg.textContent=e.message}
 },'play',true),action('Empty baseline',()=>{a.code.value=b.code.value.trim().match(/^\S+\s+\d+\s*$/m)?.index===0?b.code.value.trim().split('\n')[0]+'\n':PV7.header+'\n'},'sheet'),action('Cancel',closePop,'x')))
}
const colors7={New:'#ff825f',Existing:'#53cafa',Removed:'#77ebb8'};
function markerMap7(s,rows,active,pick){
 const wrap=make('div','v7map'),{svg,paint}=svg7(552,340,'DRC markers · '+s.cell);
 const subset=s.zoom?rows.filter(x=>x===active||active.cluster&&x.cluster===active.cluster):rows;
 const boxes=s.training&&!s.zoom?subset.concat(invCases.via.boxes):subset;
 const x1=Math.min(...boxes.map(x=>x.x1)),y1=Math.min(...boxes.map(x=>x.y1)),x2=Math.max(...boxes.map(x=>x.x2)),y2=Math.max(...boxes.map(x=>x.y2));
 const scale=Math.min(490/Math.max(1,x2-x1),286/Math.max(1,y2-y1));
 const x=n=>276+(n-(x1+x2)/2)*scale,y=n=>170-(n-(y1+y2)/2)*scale;
 if(s.training)drawLayout7(paint,'via',x,y,scale,.58);
 for(const r of [...subset.filter(r=>r!==active),active]){
  const color=colors7[r.status],cx=x((r.x1+r.x2)/2),cy=y((r.y1+r.y2)/2),w=Math.max(8,(r.x2-r.x1)*scale),h=Math.max(8,(r.y2-r.y1)*scale);
  if(active===r)paint('rect',{x:cx-w/2-4,y:cy-h/2-4,width:w+8,height:h+8,fill:'none',rx:4,stroke:'#fff','stroke-width':2,'stroke-dasharray':'5 2'});
  const box=paint('rect',{x:cx-w/2,y:cy-h/2,width:w,height:h,fill:color,'fill-opacity':r===active?.62:.3,rx:1.5,stroke:color,'stroke-width':2,class:'v7mark'});
  const title=document.createElementNS(svg.namespaceURI,'title');title.textContent=r.id+' · '+r.rule+' · '+r.status;box.append(title);
  box.onclick=()=>pick(r);
  if(r===active||subset.length<18)paint('text',{x:cx,y:cy-h/2-6,'text-anchor':'middle',class:'v7label','pointer-events':'none'},r.id)
 }
 wrap.append(svg);return wrap
}
const bbox7=r=>'('+r.x1+', '+r.y1+') → ('+r.x2+', '+r.y2+')';
function drcPanel7(page){
 const s=desk7.drc,d=PV7.drc(s.base,s.now,s.gap),n=d.counts;
 const title=make('div','v7action'),msg=msg6(),radius=input6('Cluster gap · nm',s.gap);
 radius.el.style.width='108px';
 const change=()=>{try{s.gap=valid6(radius.el.value,'Gap',0,100000);draw7()}catch(e){msg.textContent=e.message}};
 radius.el.onkeydown=e=>{if(e.key==='Enter')change()};
 title.append(bar(action('Load markers',loadMarkers7,'folder'),btn('CSV example','sheet','textBtn',()=>applyMarkers7(pack7.baseline,pack7.current,true)),btn('RDB example','layers','textBtn',()=>applyMarkers7('INV_VIA 1000\n',pack7.rdb,true))),bar(btn('Save current CSV','down','textBtn',()=>fileSave('current.csv',PV7.exportMarkers(d))),btn('Export JSON','down','textBtn',()=>fileSave('marker-changes.json',JSON.stringify(d,null,2)))));
 page.append(title,stats7([[n.current,'Current'],[n.new,'New'],[n.existing,'Existing'],[n.removed,'Removed'],[n.clusters,'Clusters']]));
 const cells=[...new Set(d.rows.map(r=>r.cell))],grid=make('div','v7dual');
 if(!cells.includes(s.cell))s.cell=cells[0]||'';
 const rules=[...new Set(d.rows.filter(r=>r.cell===s.cell).map(r=>r.rule))];
 if(!rules.includes(s.rule))s.rule='';
 const setFilter=(k,v)=>{s[k]=v;s.zoom=false;s.active='';s.page=0;if(k==='cell')s.rule='';draw7()};
 const filters=make('div','v7action'),options=bar();
 for(const [label,id,list] of [['Cell','cell',cells.map(x=>[x,x])],['Rule','rule',[['','All rules'],...rules.map(x=>[x,x])]],['Status','filter',['All',...Object.keys(colors7)].map(x=>[x,x==='All'?'All changes':x])]]){
  const item=select6(label,list,s[id],v=>setFilter(id,v));options.append(item.wrap)
 }
 filters.append(options,bar(radius.wrap,action('Recluster',change,'flow')));page.append(filters,msg);
 for(const warning of d.warnings)page.append(make('div','v7hint',warning));
 const visible=d.rows.filter(r=>r.cell===s.cell&&(!s.rule||s.rule===r.rule)&&(s.filter==='All'||s.filter===r.status));
 const active=visible.find(r=>r.id===s.active)||visible[0];
 if(active){
  const size=80;
  const pick=r=>{s.active=r.id;s.page=Math.floor(visible.indexOf(r)/size);draw7()};
  s.active=active.id;
  const panel=panel7('Marker map',btn(s.zoom?'Fit all':'Focus cluster','search','textBtn',()=>{s.zoom=!s.zoom;draw7()}));
  const key=make('div','v7key');for(const [name,color] of Object.entries(colors7)){const el=make('span','',name);el.style.setProperty('--hue',color);key.append(el)}
  panel.append(markerMap7(s,visible,active,pick),key,make('small','',s.training?'Synthetic inverter overlay · dimensions in nm':'Imported bounding boxes · dimensions in nm'));
  const r=active,rel=d.rows.filter(x=>r.cluster&&x.cluster===r.cluster);
  const info=panel7(r.id+'  /  '+r.rule,status4(r.status==='New'?'error':r.status==='Removed'?'match':'computed',r.status));
  info.append(table5(['Marker','Evidence'],[['Cell',r.cell],['Layer',r.layer],['Bounds · nm',bbox7(r)],['Shape',r.shape],['Baseline line',r.status==='Removed'?r.line:r.baselineLine],['Current line',r.status==='Removed'?null:r.line],['Cluster',r.cluster?'#'+r.cluster+' · '+rel.length+' live marker'+(rel.length===1?'':'s'):'Outside current set']]));
  if(rel.length>1){
   const members=bar();
   for(const m of rel.slice(0,20))members.append(btn(m.id,null,'textBtn',()=>{s.filter='All';s.active=m.id;s.page=Math.floor(d.rows.filter(w=>w.cell===s.cell&&(!s.rule||s.rule===w.rule)).indexOf(m)/size);draw7()}));
   info.append(make('small','',rel.length>20?'First 20 cluster members':'Cluster members'),members)
  }
  info.append(make('small','','Groups include same-cell, same-rule and same-layer neighbors up to '+s.gap+' nm apart, including linked chains.'));
  grid.append(panel,info);page.append(grid);
  const start=(s.page||0)*size;
  const prev=btn('Previous',null,'textBtn',()=>pick(visible[start-size])),next=btn('Next',null,'textBtn',()=>pick(visible[start+size]));
  prev.disabled=start===0;next.disabled=start+size>=visible.length;
  const list=panel7('Markers · '+(start+1)+'–'+Math.min(visible.length,start+size)+' of '+visible.length,...(visible.length>size?[prev,next]:[]));
  list.append(table5(['Select','Rule','Layer','Status','Cluster','Bounds · nm'],visible.slice(start,start+size).map(r=>[btn(r.id,r===active?'check':null,'textBtn',()=>{pick(r);page.querySelector('.v7dual').scrollIntoView({block:'center'})}),r.rule,r.layer,r.status,r.cluster,bbox7(r)])));
  page.append(list)
 }else page.append(make('div','v7hint',d.rows.length?'No markers match these filters. Choose All changes or a different rule.':'No marker rows in either input. Check that the exports are complete.'));
 page.append(make('small','v7note',d.formats.join(' → ')+' · Totals include all cells. Changes use exact bounding boxes and duplicate counts. A moved box counts as removed and new.'))
}


function reportPanel7(page){
 const s=desk7,grid=make('div','v7dual v7logs'),msg=msg6(),source=source7('Summary text',s.text,'.txt,.rep,.rpt,.log,.lvs,.drc,.sum,.report',msg,2000000);
 const tool=select6('Tool label',['Auto','Calibre','ICV','Pegasus'].map(x=>[x,x]),s.tool);
 const panel=panel7('Report input'),out=panel7('Evidence');
 const samples=bar(make('small','','Synthetic examples'));
 for(const [key,text] of Object.entries(pack7.logs))samples.append(btn(key,null,'textBtn',()=>{source.code.value=text;tool.el.value='Auto';evaluate()}));
 const save=btn('Export JSON','down','textBtn',()=>fileSave('report-evidence.json',JSON.stringify(PV7.report(s.text,s.tool),null,2)));
 function evaluate(){
  try{
   const report=PV7.report(source.code.value,tool.el.value);
   s.text=source.code.value;s.tool=tool.el.value;msg.textContent='';out.replaceChildren();
   const title=make('div','rPanelTop');title.append(make('h2','',report.tool+' · '+report.total+' matching lines'),status4('pending',report.status));
   out.append(title,paragraph(report.note));
   if(report.detected.length!==1||report.tool!==report.detected[0])out.append(make('small','','Tool names in text · '+(report.detected.join(', ')||'none')+'. Label is for grouping only.'));
   const list=make('div','v7evidence v7lines'),filter=selectList('Evidence category',[['All','All lines'],...Object.entries(report.counts).map(([k,n])=>[k,k+' · '+n])],render,'All');
   function render(){
    list.replaceChildren();
    const parts=s.text.split(/\r?\n/);
    for(const r of report.evidence.filter(x=>filter.value==='All'||x.kind===filter.value)){
     const jump=btn('Line '+r.line,null,'textBtn',()=>{
      const idx=parts.slice(0,r.line-1).reduce((z,v)=>z+v.length+1,0);
      source.code.focus();source.code.setSelectionRange(idx,idx+parts[r.line-1].length);source.code.scrollTop=Math.max(0,(r.line-4)*21.45)
     });
     const row=make('div','v7hit');row.append(bar(jump,status4(r.flag?'error':'pending',r.kind),...(r.count!=null?[make('small','','Count '+r.count)]:[])),make('code','',r.text));list.append(row)
    }
    if(!list.childElementCount)list.append(paragraph('No matching lines in the displayed range. Inspect the source manually.'))
   }
   out.append(bar(filter,save),list);render();
   if(report.total>1000)out.append(make('small','','First 1,000 hits shown and exported. The category totals cover all hits.'));
   out.append(make('small','','Red tags highlight failure phrases or positive counts. Every line still needs interpretation.'))
  }catch(e){msg.textContent=e.message;out.replaceChildren(paragraph('Check the input and analyze again.'))}
 }
 const dirty=()=>{out.replaceChildren(paragraph('Input changed. Analyze again to refresh the evidence.'));s.text=source.code.value;s.tool=tool.el.value};
 source.code.oninput=dirty;tool.el.onchange=dirty;
 panel.append(samples,source.box,bar(tool.wrap,action('Analyze report',evaluate,'search',true)),msg,make('small','','Paste or load plain UTF-8 text. Supported keywords are shared across tools. Click a line number to select the original text.'));
 grid.append(panel,out);page.append(make('div','v7hint','Text triage for LVS and DRC summaries. Native databases and complete vendor grammars are outside this reader’s scope.'),grid);evaluate()
}
function regression7(page){
 const s=desk7,run=()=>{s.suite=pack7.cases.map(c=>{
   try{
    const a=PV7.compare(c.left,c.right,c.opts),b=PV7.compare(c.left,c.fixed,c.opts);
    const ok=(c.expected==='Match'?a.state==='Match':a.state==='Mismatch'&&a.findings.some(x=>x.type===c.expected))&&b.state==='Match';
    return {id:c.id,title:c.title,expected:c.expected,observed:a.state,issues:a.findings.map(x=>x.type),repaired:b.state,ok}
   }catch(e){return {id:c.id,title:c.title,expected:c.expected,observed:e.message,issues:[],ok:false}}
  });s.stamp=new Date().toISOString()
 };
 if(!s.suite)run();
 const pane=panel7('LVS regression',btn('Export JSON','down','textBtn',()=>fileSave('pv-regression.json',JSON.stringify({time:s.stamp,cases:s.suite},null,2))),action('Run all 10',()=>{run();draw7()},'play',true));
 const count=f=>s.suite.filter(f).length;
 const table=table5(['Exercise','Expected','Observed','Corrected','Check'],s.suite.map(x=>[btn(x.title,null,'textBtn',()=>{if(s.drafts.has(x.id)&&!confirm('Reset the edited exercise to open this original result?'))return;s.drafts.delete(x.id);selectCase7(x.id)}),x.expected,x.issues.length?x.issues.join(' · '):x.observed,x.repaired,status4(x.ok?'match':'error',x.ok?'Pass':'Review')]));
 pane.append(make('small','','Built-in circuits and corrected copies · '+new Date(s.stamp).toLocaleString()+'. A check passes when the expected result appears and the corrected pair matches. Local edits are excluded.'),stats7([[count(x=>x.ok)+' / 10','Passed'],[count(x=>x.observed==='Mismatch'),'Faults detected'],[count(x=>x.repaired==='Match'),'Corrected matches']]),table);
 const cli=panel7('Run locally',action('Save runner',()=>fileSave('pv_check.cjs',pack7.cli),'down'));
 cli.append(paragraph('The download works with Node.js 18 or later. From PV_Practice in the full archive, try these commands. A detected mismatch returns exit code 1.'),textBox('Optional CLI','node pv_check.cjs --self-test\nnode pv_check.cjs compare cases/open/left.sp cases/open/right.sp\nnode pv_check.cjs compare cases/open/left.sp cases/open/fixed.sp\nnode pv_check.cjs drc markers/baseline.csv markers/current.csv 50\nnode pv_check.cjs report reports/Calibre.txt'));
 page.append(pane,cli)
}
$('pvNav').onclick=openPV7;
$('search').addEventListener('focus',()=>{if(!$('pvView').hidden)navigate('all')});

