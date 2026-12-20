'use strict';
(()=>{
 const F=Rill16,C=Corners16,V=seed.pro16,root=$('fieldView');
 const {group:g,stack,head,field,upload,hint}=FieldDesk;
 const labels=['Overview','Course','Foundry','RC bench','Projects','Local tools'],icons=['grid','sheet','layers','wave','code','terminal'];
 const tracks=['Open PDKs & WSL','Rule languages','LVS investigation','Rill 180 foundry','Analog & reliability','CAD automation','Full-chip design','Independent projects'];
 const desc=['Audit real installations and launch controls for SKY130, GF180MCU and SG13G2.','Trace SVRF, TVF, PVL and PXL checks through geometry and result viewers.','Find the first bad hierarchy boundary, model, body tie or terminal mapping.','Generate devices, inspect mask rules and extract transistor connectivity.','Study seven analog blocks, compare parasitics and investigate EMIR and ERC.','Build repeatable Python, Tcl and Bash flows with failure recovery.','Follow an ALU through implementation, then review timing, SRAM and power.','Triage 1,842 LVS records, reconcile reports and defend an ECO decision.'];
 const data=V.tracks.flatMap((t,i)=>t.modules.flatMap((module,j)=>module.tasks.map((task,k)=>{const n=50*i+j*5+k+1;return {...task,module,i,j,k,n,key:'v16-'+n}})));
 const code=n=>'#'+String(n).padStart(3,'0');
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
 const download=()=>downloadBlob(new Blob([Uint8Array.from(atob(V.kit),x=>x.charCodeAt(0))],{type:'application/zip'}),'Professional_v16.400.zip');
 const mark=k=>{done.add(k);savePref('done3',[...done])},passed=q=>done.has(q.key);
 const pending=list=>list.find(q=>!passed(q))||list[0];
 const notebook=(key,title='Engineering notes')=>{
  const f=field(title,notes.get(key)||'',v=>{if(v)notes.set(key,v);else notes.delete(key);savePref('notes3',[...notes])},4);f.el.maxLength=8000;f.el.placeholder='Assumptions, evidence, fix and retest…';
  return stack(f.wrap,spread(hint('Saved in this browser. Back up through My progress.'),b('Save .md',()=>save(key+'.md',f.el.value),'down')))
 };
 const S=(tag,attrs={},txt='')=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);e.textContent=txt;return e};
 const track=i=>data.slice(50*i,50*i+50),solved=a=>a.filter(passed).length;
 const fmt=s=>String(s).trim().replace(/\s+/g,' ').toLowerCase(),numeric=s=>/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s);
 function matches(q,value){
  const s=fmt(value).replace(/^−/,'-');
  return !!s&&q.answer.some(t=>{const a=fmt(t).replace(/^−/,'-');return numeric(a)&&numeric(s)?Math.abs(+a-+s)<=.00010000001:a===s})
 }
 const link=(title,url)=>{const a=make('a','qLink',title);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
 const pref=recall('pro16-state',{}),review=new Set(Array.isArray(pref.review)?pref.review:[]),drafts={},attempts={},localResults={};
 let page=0,current=data.find(q=>q.n===pref.last)||pending(data),project=0,tool=0,config={...F.defaults},edited=null,report=null,visible=null;
 const persist=()=>savePref('pro16-state',{last:current.n,review:[...review]});
 const study=q=>{current=q;persist();go(1)};
 const cap=j=>{project=j;go(4)};
 const qual=i=>window.dispatchEvent(new CustomEvent('openQualification',{detail:i}));
 function go(i=page){
  if(busy)return;
  mobile(false);closePop();
  for(const k of ['catalogView','academyView','matchingView','hierarchyView','extractView','rulesView','runView','pvView','ppaView','pdkView','projectsView'])$(k).hidden=true;
  document.querySelectorAll('[data-nav],#areas button,.benchNav button').forEach(el=>el.classList.remove('selected'));
  $('proNav').classList.add('selected');root.hidden=false;page=i;draw();window.scrollTo(0,0)
 }
 const guide=()=>wide('Engineering studio guide',pre(V.guide.replace(/\bV1[567](?:\.\d+)?\b\s*/g,'').replace(/\b1[67]\.(\d{3,4})\b/g,'#$1'))),manual=()=>wide('Rill 180 process manual',pre(V.manual),b('Save manual',()=>save('PROCESS.md',V.manual),'down'));
 function draw(){
  const nav=g('qNav',...labels.map((t,i)=>{const el=btn(t,icons[i],'qNavBtn',()=>go(i));el.setAttribute('aria-pressed',String(page===i));return el}));
  nav.setAttribute('aria-label','Engineering studio pages');
  const title=g('qTop',g('qTitle',meta('RAHUL’S EDA LIBRARY'),make('h1','','Engineering studio')),row(b('My progress',progressPanel,'chart'),b('Offline kit',download,'down',true)));
  const foot=g('qFoot',hint('Training data  ·  Local progress  ·  Commercial tools require separate licenses'),row(b('Guide',guide,'help'),b('All packages',()=>navigate('all'),'grid')));
  root.replaceChildren(g('q150 pro16',title,nav,[home,course,foundry,corners,projects,native][page](),foot))
 }
 const inks={NW:'#9470ff',PP:'#ef749e',NP:'#5fdcb3',HV:'#f798ef',OD:'#49d296',PO:'#fb9166',M1:'#6db6ff',CA:'#eaffff',M2:'#c098fe',V1:'#fff1ad'};
 function plot(a,markers=[],layers=Object.keys(inks)){
  const x0=Math.min(...a.map(t=>t.x))-240,x1=Math.max(...a.map(t=>t.u))+240,y0=Math.min(...a.map(t=>t.y))-240,y1=Math.max(...a.map(t=>t.v))+240;
  const svg=S('svg',{viewBox:[x0,-y1,x1-x0,y1-y0].join(' '),role:'img','aria-label':'Rill 180 device layout with '+a.length+' rectangles and '+markers.length+' design rule markers.'});
  const rect=(r,style)=>S('rect',{x:r.x,y:-r.v,width:r.u-r.x,height:r.v-r.y,...style});
  for(const layer of layers)for(const r of a.filter(t=>t.layer===layer)){
   const z=rect(r,{fill:inks[layer],'fill-opacity':({NW:.09,PP:.11,NP:.12,OD:.37,PO:.76,M1:.6,HV:.14})[layer]||.9,stroke:inks[layer],'stroke-width':11,rx:6});
   z.append(S('title',{},layer+'  ('+r.x+', '+r.y+') → ('+r.u+', '+r.v+') nm'));svg.append(z);
   if(layer==='CA'||layer==='V1')svg.append(S('path',{d:'M'+r.x+' '+(-r.v)+' L'+r.u+' '+(-r.y)+' M'+r.x+' '+(-r.y)+' L'+r.u+' '+(-r.v),stroke:'#133550','stroke-width':14}))
  }
  for(const m of markers){const z=rect(m.rect,{fill:'#ff1947','fill-opacity':.24,stroke:'#ff5b82','stroke-width':36,'stroke-dasharray':'68 22'});z.append(S('title',{},m.id+' · '+m.message));svg.append(z)}
  return g('pMask',svg)
 }
 function home(){
  const open=passed(current)&&solved(data)<400?pending(data):current;
  const card=(i)=>{
   const list=track(i),count=solved(list),el=btn('',null,'pTrack',()=>i===7?cap(pending(list).j):study(pending(list)));
   el.style.setProperty('--tone',['#5cb5ff','#c394fe','#58dbb9','#faad64','#f785b8','#69d0eb','#82cb79','#ebbd67'][i]);
   const symbol=make('span','pIco');symbol.innerHTML=icon(['terminal','code','nodes','layers','wave','flow','chip','sheet'][i]);
   const meter=make('progress');meter.value=count;meter.max=50;
   el.append(spread(symbol,meta(code(i*50+1)+' – '+code(i*50+50))),big(tracks[i]),text(desc[i]),spread(meter,meta(count+' / 50')));return el
  };
  const total=solved(data);
  return stack(g('pHero',g('pIntro',make('span','pOver','DEVICE LAB   /   RILL 180'),make('h2','','Trace a layout fault from mask to netlist.'),make('p','','Change a transistor, remove a contact and inspect the extracted circuit. Start with a clean four-finger NMOS.'),row(b('Open foundry',()=>go(2),'layers',true),b(total?'Resume course':'Start course',()=>study(open),'play'))),
   g('pHeroView',plot(F.generate(F.defaults)),spread(make('span','','NMOS  ·  4 × 1.20 µm'),make('span','','L 180 nm')))),
   spread(head('Learning tracks'),row(meta(total+' of 400 checks passed'),b('Find a checkpoint',catalogue,'search'))),
   g('pTracks',...tracks.map((_,i)=>card(i))),
   box(spread(head('Continue in the library'),tag('More collections')),row(b('Advanced PV',()=>$('advancedNav').click(),'gates'),b('Rule editor',()=>qual(4),'code'),b('Hierarchy',()=>qual(1),'layers'),b('Runset studio',()=>openRules8(),'terminal'),b('Commercial profiles',()=>qual(7),'shield'))))
 }
 function catalogue(){
  const list=stack(),summary=meta('');let mode=0;const search=field('Search titles, evidence or checkpoint numbers','',()=>render());
  function render(){
   const word=fmt(search.el.value);
   const items=data.filter(q=>(!mode||mode===1&&!passed(q)||mode===2&&review.has(q.n)||mode===3&&passed(q))&&fmt([code(q.n),'17.'+code(q.n).slice(1),'16.'+code(q.n).slice(1),tracks[q.i],q.module.title,q.module.lesson,q.module.evidence,q.ask].join(' ')).includes(word));
   summary.textContent=items.length+(items.length===1?' result':' results')+(items.length>60?' · first 60 shown, refine your search':'');
   list.replaceChildren(...items.slice(0,60).map(q=>{const el=btn('',null,'pHit',()=>study(q));el.append(meta(code(q.n)+'  ·  '+tracks[q.i]+(passed(q)?'  ✓':'')),big(q.module.title),text(q.ask));return el}))
  }
  render();wide('Find a checkpoint',g('q150 pro16',row(search.wrap,pick('View',['All','To do','Review','Passed'],0,v=>{mode=v;render()})),summary,list));search.el.focus()
 }
 function course(){
  const q=current,t=V.tracks[q.i],u=q.module,pts=track(q.i),first=q.n-q.k-1;
  const feedback=stack(),input=field('Your answer',drafts[q.n]||'',s=>{drafts[q.n]=s});
  input.el.placeholder=q.answer.every(x=>numeric(fmt(x)))?'Number only, in the requested units':'Enter the requested name or value';
  input.el.maxLength=500;feedback.setAttribute('aria-live','polite');
  const check=(reveal=false)=>{
   const ok=!reveal&&matches(q,input.el.value);
   if(ok)mark(q.key);
   if(reveal&&!passed(q)){review.add(q.n);persist()}
   if(!reveal&&!ok){
    feedback.replaceChildren(tag('Try again',false),text('Check the evidence, units and requested format. The solution explains the reasoning.'));return
   }
   feedback.replaceChildren(row(tag(ok?'Correct':'Worked answer',ok),big(q.answer[0])),text(q.why),b(q.n===400?'Back to overview':'Next checkpoint',()=>q.n===400?go(0):study(data[q.n]),'play',true));update()
  };
  const passedLabel=meta(''),reviewButton=b('',()=>{if(review.has(q.n))review.delete(q.n);else review.add(q.n);persist();update()},null);
  const buttons=u.tasks.map((x,k)=>{const el=btn('',null,'pStep',()=>study(data[first+k]));el.setAttribute('aria-pressed',String(k===q.k));return el});
  function update(){
   buttons.forEach((el,k)=>{el.textContent=(k+1)+(passed(data[first+k])?' ✓':'')});
   passedLabel.textContent=solved(pts)+' / 50 passed';reviewButton.textContent=review.has(q.n)?'Remove from review':'Review later'
  }
  input.el.onkeydown=e=>{if(e.key==='Enter')check()};update();
  const top=box(g('pPick',pick('Track',tracks,q.i,i=>study(pending(track(i)))),pick('Module',t.modules.map((a,j)=>(j+1)+' · '+a.title),q.j,j=>study(pts[5*j])),b('Find',catalogue,'search')),spread(row(...buttons),row(passedLabel,reviewButton)));
  const studyLinks=[
   [b('Local tools',()=>go(5),'terminal')],[b('Language index',()=>qual(3),'code'),b('Rule editor',()=>qual(4),'code'),b('Atlas deck',()=>qual(5),'layers')],[b('Device policies',()=>qual(2),'gates'),b('Hierarchy',()=>qual(1),'layers')],[b('Open foundry',()=>go(2),'layers'),b('Process manual',manual,'sheet')],[b('RC bench',()=>go(3),'wave'),b('Analog layout',()=>qual(0),'gates')],[b('Automation projects',()=>$('projectsNav').click(),'terminal')],[b('Flow guide',guide,'sheet'),b('Local tools',()=>go(5),'terminal')],[b('Project files & grader',()=>cap(q.j),'terminal',true),b('Input JSON',()=>save('input.json',V.jobs[q.j]),'down')]
  ];
  const left=box(spread(meta(tracks[q.i]),meta('Module '+(q.j+1)+' / 10')),head(u.title),text(u.lesson),pre(u.evidence),row(...studyLinks[q.i]),hint('Original teaching data. Use the linked documentation for real tool and process behavior.'),...u.refs.map(idx=>link(t.sources[idx].title,t.sources[idx].url)));
  const right=stack(box(spread(meta('CHECKPOINT  '+code(q.n)),passed(q)?tag('Passed'):meta((q.k+1)+' of 5')),big(q.ask),input.wrap,hint('Text ignores case and repeated spaces. Numbers allow ±0.0001.'),row(b('Check answer',()=>check(),'check',true),b('Show solution',()=>check(true),'help')),feedback),
   box(head('Engineering notes'),text(q.deliverable),hint('Write your reasoning here for self-review.'),notebook(q.key,'Your investigation')));
  return stack(top,pair(left,right),spread(b('Previous',()=>study(data[(q.n+398)%400]),'history'),b('Next',()=>study(data[q.n%400]),'play')))
 }

 function section(c){
  const svg=S('svg',{viewBox:'0 0 540 204',role:'img','aria-label':'Schematic cross section of one ideal '+c.kind+' channel, showing the gate, two diffusions and contacts.'});
  const block=(x,y,w,h,fill)=>svg.append(S('rect',{x,y,width:w,height:h,fill,rx:2}));
  const word=(x,y,label,color='#081625')=>svg.append(S('text',{x,y,fill:color,'font-size':13,'font-weight':600,'text-anchor':'middle'},label));
  const pm=c.kind[0]==='P',dop=pm?'p+':'n+';
  block(12,108,516,88,'#a0abc0');word(270,185,'p-type substrate');
  if(pm){block(26,108,488,57,'#bbb0f5');word(270,157,'n-well')}
  for(const x of [136,404]){
   block(x-92,108,184,31,pm?inks.PP:inks.NP);word(x,128,dop);
   block(x-17,58,34,50,'#d9f3ff');word(x,87,'CA');block(x-63,29,126,29,inks.M1);word(x,48,'M1')
  }
  block(219,98,102,10,'#f9d793');block(228,65,84,33,inks.PO);word(270,87,'PO');
  word(270,48,c.kind.endsWith('HV')?'HV oxide':'Core oxide','#ecebfe');word(270,128,'Channel');
  return g('pMask pSection',svg)
 }
 function foundry(){
  const out=stack(),msg=msg6(),c=config,ep=stack(),switches=stack();
  const reader=reader6('.gds,.gdsii',async([file])=>{
   if(file.size>600000)throw Error('Use a Rill GDS smaller than 600 KB.');
   const a=F.read(await file.arrayBuffer());F.evaluate(a,c);edited=a;visible=null;run()
  },msg);
  const edit=()=>{edited=null;visible=null;run()};
  const set=(k,v)=>{c[k]=v;edit()};
  function run(){
   out.replaceChildren();switches.replaceChildren();ep.replaceChildren();msg.textContent='';
   try{
    const a=edited||F.generate(c),r=F.evaluate(a,c),name='Rill_'+c.kind+'_rev'+c.rev,canvas=stack();
    const present=Object.keys(inks).filter(layer=>a.some(z=>z.layer===layer));
    visible??=new Set(present);
    const legend=present.map(layer=>{
     const el=btn(layer+'  '+F.layers[layer],null,'pLayer',()=>{if(visible.has(layer))visible.delete(layer);else visible.add(layer);el.setAttribute('aria-pressed',String(visible.has(layer)));show()});
     el.style.setProperty('--color',inks[layer]);el.setAttribute('aria-pressed',String(visible.has(layer)));return el
    });
    function show(){canvas.replaceChildren(plot(a,r.markers,present.filter(k=>visible.has(k))))}show();
    switches.append(row(...legend),hint('Toggle a mask to inspect overlaps. Pink outlines mark DRC failures. All masks remain active in the checks.'));
    ep.append(spread(head(edited?'Imported GDS':'Generated PCell'),tag(r.pass?'DRC & LVS clear':'Investigate',r.pass)),canvas,
     m(['Transistors',r.devices.length],['Gate area',round(r.gateArea)+' µm²'],['DRC',r.markers.length],['LVS',r.issues.length]),switches);
    const refs=F.spice(c),ex=F.spice(c,r);
    out.append(box(head('Verification results'),r.markers.length?table(['Check','Lower left · nm','Rule'],r.markers.map(z=>[z.id,z.rect.x+', '+z.rect.y,z.message])):text('No violations in the enabled geometry checks.'),
     ...(r.issues.length?r.issues.map(v=>g('qWarn',v)):[text('The extracted fingers match the reference under the Rill device policy.')]),
     row(b('Save GDS',()=>downloadBlob(new Blob([F.stream(a)]),name+'.gds'),'down',true),b('Reference SPICE',()=>save(name+'_ref.spice',refs),'down'),b('Extracted SPICE',()=>save(name+'_ext.spice',ex),'down'),b('Report',()=>save(name+'.json',{config:c,imported:!!edited,rectangles:a,...r}),'down'))),
     pair(box(head('Schematic'),pre(refs)),box(head('Extracted'),pre(ex))),
     pair(box(head('Nominal channel section'),section(c),hint('Illustrative ideal section through one gate. The substrate contact is implicit. Defects and rails appear in the top view.')),
     box(head('Revision '+c.rev+' · selected limits'),table(['Rule','Minimum'],Object.entries(F.limits(c.rev)).filter(([x])=>!['contact','via'].includes(x)).map(([x,v])=>[x,v+' nm'])),b('Full process manual',manual,'sheet'))))
   }catch(e){msg.textContent=e.message}
  }
  const opts=(label,items,k)=>pick(label,items,items.indexOf(c[k]),i=>{
   if(k==='kind'&&items[i].endsWith('HV')&&!c.kind.endsWith('HV')&&c.length===180)c.length=320;
   if(k==='fault'&&items[i]==='Missing well'&&c.kind[0]==='N')c.kind=c.kind==='NHV'?'PHV':'PMOS';
   c[k]=items[i];edited=null;visible=null;draw()
  });
  const number=(title,k)=>{const input=field(title,c[k],v=>set(k,v===''?NaN:+v),0,'number');input.el.step=1;return input.wrap};
  const settings=box(spread(head('Rill 180'),b('Reset',()=>{config={...F.defaults};edited=null;visible=null;draw()},'history')),
   g('pFields',opts('Device',F.roles,'kind'),opts('Revision',['A','B'],'rev'),number('Fingers','fingers'),number('Width · nm','width'),number('Length · nm','length'),number('Gap · nm','gap'),number('M1 land · nm','land')),
   opts('Inject defect',F.faults,'fault'),hint('Edits regenerate the PCell and replace an imported layout. To check an edited GDS, set the intended reference first.'),
   row(reader,b('Import GDS',()=>reader.click(),'up'),b('Process manual',manual,'sheet')),msg);
  run();return stack(spread(text('Fictional process  ·  One flat active row  ·  Integer nanometres'),b('Study the process',()=>study(track(3)[0]),'sheet')),pair(box(ep),settings),out)
 }
 const pex={a:C.sampleA,b:C.sampleB,root:'OUT',factor:1};
 function corners(){
  const out=stack(),msg=msg6(),a=field('SPEF · single net',pex.a,v=>pex.a=v,12),d=field('DSPF · flat R and C cards',pex.b,v=>pex.b=v,12);
  function run(){
   out.replaceChildren();msg.textContent='';
   try{
    const r=C.compare(pex.a,pex.b,pex.root.trim(),pex.factor),{x,y}=r;
    const vals=[['Ground · fF','ground'],['Coupled · fF','coupled'],['Effective load · fF','load'],['Worst moment · ps','delay']];
    out.append(box(spread(head('Parasitic correlation'),b('Save results',()=>save('rc-check.json',{...pex,...r}),'down')),
     table(['Quantity','SPEF','DSPF','Δ'],vals.map(([s,k])=>[s,round(x[k]),round(y[k]),round(y[k]-x[k])])),
     Math.abs(x.declared-x.ground-x.coupled)>1e-6?g('qWarn','Declared SPEF total differs from the sum at factor 1. Check coupling conventions.'):hint('The declared total agrees with the SPEF sum at factor 1.'),
     table(['Node','Parent A → B','Ω A → B','ps A → B','Diagnosis'],r.rows.map(t=>{
      const pairVal=k=>[t.before,t.after].map(z=>!z?'—':k==='parent'?z.parent||'root':round(z[k])).join(' → ');return [t.name,pairVal('parent'),pairVal('ohms'),pairVal('ps'),t.change]
     })),text('For each path, add R × downstream capacitance / 1000 in ps. A change in a downstream capacitor also changes the load on every parent. Use the first moment as a delay estimate. Measure the 50% crossing separately.')))
   }catch(e){msg.textContent=e.message}
  }
  const read=(label,ext,k,f)=>upload(label,ext,v=>{f.el.value=pex[k]=v;run()},msg,50000);
  const form=box(spread(head('Compare extracted networks'),b('Reset example',()=>{Object.assign(pex,{a:C.sampleA,b:C.sampleB,root:'OUT',factor:1});draw()},'history')),
   text('Trace the same victim net across two extraction views. The example changes one wire resistance and one coupling capacitor.'),
   g('pFields',a.wrap,d.wrap),row(field('Source node',pex.root,v=>pex.root=v).wrap,pick('Coupling factor',['0 · Suppressed','1 · Quiet','2 · Opposite'],pex.factor,v=>{pex.factor=v;run()})),
   row(b('Compare RC',run,'play',true),read('Load SPEF','.spef,.txt','a',a),read('Load DSPF','.dspf,.sp,.txt','b',d)),msg,
   hint('Use the example grammar. One *D_NET, FF or PF, OHM or KOHM, node 0 for ground and one copy per capacitor. DSPF values are in SI without suffixes. Resolve name maps and remove extra sections first. Supports resistor trees up to 500 edges. Edits remain in this tab.'));
  run();return stack(form,out,box(head('Extractor handoff'),text('Compare Calibre xRC, Quantus or StarRC results only after aligning hierarchy, coupling thresholds, output units and extraction corner. Keep confidential design data inside your approved environment.'),row(b('Handoff guide',guide,'sheet'),b('Study DSPF & SPEF',()=>study(track(4)[35]),'wave'),b('RC tree project',()=>cap(5),'terminal'))))
 }

 function projects(){
  const j=V.jobs[project],id=project+1,pts=track(7).slice(project*5,project*5+5),u=pts[0].module;
  const select=pick('Project',V.jobs.map(v=>v.project+'  ·  '+v.title),project,i=>{report=null;cap(i)});
  const out=stack(),msg=msg6(),preview={},result=field('Result JSON · set 1',attempts[id]??json(Object.fromEntries(j.fields.map(k=>[k,null]))),v=>attempts[id]=v,8);
  for(const [key,v] of Object.entries(j.data))preview[key]=Array.isArray(v)?v.slice(0,3):typeof v==='object'?Object.fromEntries(Object.entries(v).slice(0,2).map(([a,r])=>[a,typeof r==='object'?Object.fromEntries(Object.entries(r).slice(0,3)):r])):typeof v==='string'?v.split('\n').slice(0,3).join('\n'):v;
  function grade(){
   msg.textContent='';out.replaceChildren();
   try{
    const values=JSON.parse(result.el.value);
    if(!values||Array.isArray(values)||typeof values!=='object'||Object.keys(values).some(k=>!j.fields.includes(k)))throw Error('Use a single JSON object with the exact requested fields.');
    let count=0;
    const rows=pts.map((q,k)=>{
     const key=j.fields[k],x=values[key],ok=Number.isFinite(x)&&matches(q,x);
     if(ok){mark(q.key);count++}
     return [key,tag(ok?'Correct':Number.isFinite(x)?'Review':'Missing',ok),b('Open '+code(q.n),()=>study(q),'sheet')]
    });
    out.append(big(count+' / 5 correct on this attempt'),table(['Metric','Result','Reasoning'],rows))
   }catch(e){msg.textContent=e.message}
  }
  const loadResult=upload('Open result','.json',s=>{result.el.value=attempts[id]=s;grade()},msg);
  const evidence=stack(),err=msg6();
  function show(){
   if(!report||report.project!==id)return;
   const failed=report.runs.filter(x=>x.failed.length);
   evidence.replaceChildren(spread(tag((report.runs.length-failed.length)+' / '+report.runs.length+' passed',!failed.length),meta('Imported self-test')),pre('Script SHA-256  '+report.script+(failed.length?'\nReplay  python3 tools/jobs.py export '+id+' --set '+failed[0].seed:'')),...(failed.length?[table(['Seed','Failed checks','ms'],failed.slice(0,20).map(x=>[x.seed,x.failed.join(', '),x.ms]))]:[]))
  }
  const read=upload('Import attempts','.json',s=>{
   const r=JSON.parse(s);
   if(r?.schema!=='rill-job/1'||r.project!==id||!/^[a-f0-9]{64}$/.test(r.script)||!Array.isArray(r.runs)||!r.runs.length||r.runs.length>500||!r.runs.every(x=>Number.isSafeInteger(x?.seed)&&Array.isArray(x.failed)&&x.failed.every(v=>typeof v==='string')&&Number.isFinite(x.ms)))throw Error('Choose the matching attempts.json for this project.');
   report=r;show()
  },err);show();
  return stack(box(select,head(j.title),text(j.brief),row(b('Input JSON',()=>save('input.json',j),'down',true),b('Python starter',()=>save('solve.py',V.starter),'code'),b('Full input',()=>wide('Input · set 1',pre(json(j))),'sheet'))),
   pair(box(head('Input preview'),hint('A few records are shown. Compute the answer using the entire input.'),pre(json(preview)),pre(u.evidence)),
   box(head('Submit metrics'),result.wrap,hint('Replace null with numbers. Use the exact field names. Each verified metric completes its course checkpoint.'),row(b('Grade results',grade,'check',true),loadResult),msg,out)),
   box(head('Run unseen datasets locally'),text('Implement solve.py in the extracted Professional folder. The evaluator runs your own trusted Python file on your machine. New seeds vary the inputs. The reference code is available for self-study.'),
   pre('python3 -I -B solve.py < input.json > output.json\npython3 -I -B tools/jobs.py check '+id+' output.json\npython3 -I -B tools/jobs.py evaluate '+id+' solve.py --runs 20 > attempts.json'),
   row(read,b('Grading guide',guide,'help')),err,evidence),
   box(head('Independent review'),text(j.deliverable),notebook('rill-project-'+id,'Decision and supporting evidence')))
 }
 let inProgress=false;
 function native(){
  const names=['Python · Bash · Tcl control','Installed tools & PDK views','KLayout · gate boundary','Magic · SKY130 DRC','Netgen · resistor LVS','ngspice · RC transient','ngspice · SKY130 TT sweep','Yosys · registered ALU','OpenROAD · LEF link','SKY130 · standard-cell GDS','GF180MCU · standard-cell GDS','IHP SG13G2 · standard-cell GDS'];
  const job=V.controls[tool],msg=msg6(),connected=localPage&&token4,output=stack(),run=b('Run locally',launch,'play',true);
  const details=['Launch Bash and Tcl from Python and check that the five LVS categories sum to the input size.','Inspect common SKY130, GF180MCU and IHP SG13G2 views. Missing entries may use different folder layouts.','Read two generated Rill streams and verify that only the 179 nm cell trips the minimum gate check.','Paint metal1, request a DRC count and inspect the technology and log manually. Needs a trusted sky130A installation.','Compare identical resistor networks, then introduce a third resistor and require a mismatch.','Compare the 50% transient crossing with the one-pole prediction of 693 ps.','Run a drain current sweep using the installed sky130A TT models. Verify the high-bias current magnitude increases.','Synthesize a 16-bit registered ALU, check the top module and count synthesized cells.','Load a small LEF and link a Verilog instance. See the flow folder for the separate RTL-to-GDS project.',...['SKY130A at 68/20','GF180MCU D at 34/0','IHP SG13G2 at 8/0'].map(s=>'Inspect a standard-cell stream for '+s+'. Count first-metal geometry per stored definition and separate other purposes. To select a different file add --gds your_cell.gds to the CLI command.')];
  function show(){
   const r=localResults[job];
   output.replaceChildren(...(r?[spread(head('Run evidence'),tag(r.value.status,r.value.status==='PASS')),hint(r.origin+' · '+r.value.message),pre(json(r.value)),b('Save report',()=>save(job+'.json',r.value),'down')]:[head('Run evidence'),text('No evidence for this control yet. Use the local session or import a saved JSON report.')]));
   run.disabled=!!inProgress
  }
  async function launch(){
   if(inProgress)return;inProgress=true;run.disabled=true;msg.textContent='Running in WSL…';
   try{localResults[job]={origin:'Local session',value:await rpc4('native',{job})};msg.textContent=''}catch(e){msg.textContent=e.message}
   finally{inProgress=false;if(!root.hidden&&page===5&&$('proNav').classList.contains('selected'))drawIfChanged()}
   function drawIfChanged(){if(!output.isConnected)draw();else show()}
  }
  const read=upload('Import local JSON','.json',s=>{
   const v=JSON.parse(s),items=Array.isArray(v)?v:[v];
   if(!items.length||items.length>V.controls.length||!items.every(x=>x?.schema==='rill-local/1'&&V.controls.includes(x.job)&&['INFO','REVIEW','PASS','ERROR','SKIP'].includes(x.status)&&typeof x.message==='string'))throw Error('Expected a report from tools/native.py.');
   for(const x of items)localResults[x.job]={origin:'Imported file',value:x};
   if(!items.some(x=>x.job===job))tool=V.controls.indexOf(items[0].job);draw()
  },msg);
  show();
  return stack(box(spread(head('WSL session'),tag(connected?'Local launcher':'Offline or hosted page',!!connected)),
   text(connected?'Fixed controls run with the tools on your local PATH. Review your PDK scripts and environment before launching.':'Extract the full library and open Start_WSL.cmd. In the local page open Engineering studio → Local tools. You can also run the commands below from the Professional folder and import the JSON.'),
   row(...(!connected&&!offline?[b('Download full library',()=>downloadUrl('Rahul_EDA_Library_v17.1000.zip','Rahul_EDA_Library_v17.1000.zip'),'down',true)]:[]),b('Setup guide',guide,'sheet'),b('Open PDK lessons',()=>study(track(0)[0]),'play'))),
   pair(box(pick('Check',names,tool,i=>{tool=i;draw()}),text(details[tool]),pre('python3 -I -B tools/native.py '+job+' > '+job+'.json'),hint('Set PDK_ROOT to your trusted installed variants directory. Use tools/native.py all for a combined report.'),row(...(connected?[run]:[]),read),msg),box(output)),
   box(head('Commercial verification and extraction'),text('Prepare licensed runs of Calibre, Pegasus and IC Validator in your authorized environment. The earlier qualification profiles and the new language exercises share the same investigation steps. Vendor-specific fragments need validation against your installed release.'),
    row(b('Native profiles',()=>qual(7),'terminal'),b('Language course',()=>study(track(1)[0]),'code'),b('xRC · Quantus · StarRC guide',guide,'sheet'))))
 }
 $('proNav').onclick=()=>go(0);
 window.addEventListener('atlasStudio',e=>study(data[e.detail]));
 window.addEventListener('studio16',e=>go(e.detail));
 window.addEventListener('resume16',()=>study(passed(current)?pending(data):current));
 function route(){
  const q=location.hash.match(/^#v16\/(\d{1,3})$/);
  if(q&&data[+q[1]-1])study(data[+q[1]-1]);
  else if(location.hash==='#v16')go(0)
 }
 route();window.addEventListener('hashchange',route)
})();
