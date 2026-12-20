'use strict';
(()=>{
 const V=seed.v17,M=Meridian,E=Experiments17,root=$('fieldView');
 const {group:g,stack,head,field,upload,hint}=FieldDesk;
 const labels=['Learning map','Course','Experiments','Assignment desk','Review'],icons=['grid','sheet','lab','terminal','history'];
 const tracks=['Rule languages','Device extraction','PDK development','PEX & device physics','Reliability & EMIR','CAD infrastructure','Standard cells','Physical design & packaging','Machine learning for EDA','Virtual design company'];
 const desc=['Write and qualify SVRF, TVF, PVL and PXL checks.','Trace tricky LVS failures through wells, terminals and hierarchies.','Build technology views and design SKILL PCells.','Calibrate extraction and quantify layout-dependent variation.','Investigate aging, self-heating, ESD and latch-up.','Schedule distributed jobs and control release regressions.','Design, characterize and qualify a cell library.','Close timing and verify chiplet and 3D interfaces.','Train and validate models for failure prediction and triage.','Own a release ticket from first report through an ECO.'];
 const glyphs=['code','nodes','layers','wave','shield','terminal','gates','chip','chart','flow'],colors=['#b298ff','#4ce2bd','#65baff','#e8a5fb','#ffac7e','#9ae1fb','#f4d277','#8ccaa8','#ff98ae','#b4adff'];
 const data=V.tracks.flatMap((t,i)=>t.modules.flatMap((module,j)=>module.tasks.map((task,k)=>{const n=100*i+j*5+k+1;return {...task,module,i,j,k,n,key:'v17-'+n}})));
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
 const download=()=>downloadBlob(new Blob([Uint8Array.from(atob(V.kit),x=>x.charCodeAt(0))],{type:'application/zip'}),'Signoff_Academy_v17.1000.zip');
 const mark=k=>{done.add(k);savePref('done3',[...done])},passed=q=>done.has(q.key);
 const pending=list=>list.find(q=>!passed(q))||list[0];
 const notebook=(key,title='Engineering notes')=>{
  const f=field(title,notes.get(key)||'',v=>{if(v)notes.set(key,v);else notes.delete(key);savePref('notes3',[...notes])},4);f.el.maxLength=8000;f.el.placeholder='Assumptions, evidence, fix and retest…';
  return stack(f.wrap,spread(hint('Saved in this browser. Back up through My progress.'),b('Save .md',()=>save(key+'.md',f.el.value),'down')))
 };
 const S=(tag,attrs={},txt='')=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);e.textContent=txt;return e};
 const track=i=>data.slice(100*i,100*i+100),solved=a=>a.filter(passed).length;
 const fmt=s=>String(s).trim().replace(/\s+/g,' ').toLowerCase(),numeric=s=>/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s);
 function matches(q,value){
  const s=fmt(value).replace(/^−/,'-');
  return !!s&&q.answer.some(t=>{const a=fmt(t).replace(/^−/,'-');return numeric(a)&&numeric(s)?Math.abs(+a-+s)<=.00010000001:a===s})
 }
 const link=(title,url)=>{const a=make('a','qLink',title);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};

 const initial=recall('academy17',{})||{},arr=x=>Array.isArray(x)?x:[],valid=x=>Number.isInteger(x)&&x>0&&x<=1000;
 const review=new Set(arr(initial.review).filter(valid)),attempts=initial.attempts||{},starts=initial.starts||{},draft={},inputs=E.specs.map((_,i)=>E.defaults(i)),entries={},reports={},chosen={},deadlines={};
 let page=0,cur=data.find(q=>q.n===initial.last)||data[0],project=0,revision=0,experiment=0,holdout=null;
 const persist=()=>savePref('academy17',{last:cur.n,review:[...review],attempts,starts});
 const learn=q=>{cur=q;persist();go(1)};
 const lab=i=>{experiment=i;go(2)},office=(j,v=0)=>{project=j;revision=v;go(3)};
 const guide=()=>wide('Signoff academy guide',pre(V.guide.replace(/\bV1[567](?:\.\d+)?\b\s*/g,'').replace(/\b1[67]\.(\d{3,4})\b/g,'#$1')),b('Save guide',()=>save('README.md',V.guide),'down'));
 const kit=(base64,name)=>downloadBlob(new Blob([Uint8Array.from(atob(base64),x=>x.charCodeAt(0))],{type:'application/zip'}),name+'.zip');
 const saveKit=(name,x)=>downloadBlob(zipX(x),name+'.zip');
 const qualify=i=>window.dispatchEvent(new CustomEvent('openQualification',{detail:i}));
 const studio=i=>window.dispatchEvent(new CustomEvent('studio16',{detail:i}));
 const bundle=()=>downloadUrl('Rahul_EDA_Library_v17.1000.zip','Rahul_EDA_Library_v17.1000.zip');
 function go(i=page){
  if(busy)return;
  if(i===5&&location.hash.startsWith('#v17'))try{history.replaceState(history.state,'','#home')}catch{}
  mobile(false);closePop();
  for(const k of ['catalogView','academyView','matchingView','hierarchyView','extractView','rulesView','runView','pvView','ppaView','pdkView','projectsView'])$(k).hidden=true;
  document.querySelectorAll('[data-nav],#areas button,.benchNav button').forEach(el=>el.classList.remove('selected'));
  $(['finalNav','finalNav','hublabs','hubdesk','hubrevision','hubhome','hubroad','hubcompany','hubportfolio','hubbench','hubplan','hubref'][i]).classList.add('selected');root.hidden=false;page=i;draw();window.scrollTo(0,0)
 }
 function draw(){
  if(page>=5){
   root.replaceChildren(g('q150 pro16 f17 atlasPage', [dashboard,roadmap,company,portfolio,workbench,intelligence,reference][page-5]()));
   return
  }
  const nav=g('qNav',...labels.map((t,i)=>{const el=btn(t,icons[i],'qNavBtn',()=>go(i));el.setAttribute('aria-pressed',String(page===i));return el}));
  nav.setAttribute('aria-label','Signoff academy pages');
  const title=g('qTop',g('qTitle',meta('RAHUL’S EDA LIBRARY'),make('h1','','Signoff academy')),row(b('My progress',progressPanel,'chart'),b('Academy kit',download,'down',true)));
  const foot=g('qFoot',hint('Illustrative training data  ·  Progress stored in this browser'),row(b('Guide',guide,'help'),...(!offline&&!liveEdition?[b('Full library ZIP',bundle,'down')]:[]),b('Earlier labs',()=>studio(0),'grid')));
  root.replaceChildren(g('q150 pro16 f17',title,nav,[home,course,experiments,desk,reviewDesk][page](),foot))
 }
 const die=()=>{
  const svg=S('svg',{viewBox:'0 0 430 285',role:'img','aria-label':'Learning map. Ten chip regions show completed checkpoints by track.'});
  const rect=(x,y,width,height,fill,stroke='none',rx=2)=>svg.append(S('rect',{x,y,width,height,fill,stroke,rx}));
  const path=(d,stroke,opacity,width=1)=>svg.append(S('path',{d,stroke,fill:'none',opacity,'stroke-width':width}));
  const label=(x,y,v,fill='#edf4ff',size=11)=>svg.append(S('text',{x,y,fill,'font-size':size,'font-weight':600,'font-family':'ui-monospace, Consolas, monospace'},v));
  for(let j=0;j<14;j++)for(const side of [0,1]){
   let x=side?384:46,y=49+j*14,s=side?1:-1;
   path('M'+x+' '+y+'h'+s*(7+j%3*5)+'l'+s*10+' '+(j<7?-10:10)+'h'+s*19,'#92ace4',.37);
   rect(x+s*28-1,y+(j<7?-11:9),3,3,'#a2a8ee')
  }
  rect(46,14,338,249,'#0a1425','#64768e',12);
  rect(51,19,328,239,'none','#263a5a',9);
  for(let i=0;i<30;i++)for(const y of [25,245])rect(61+10.3*i,y,5.4,7,'#576b89','#8397ae',1);
  for(let j=0;j<19;j++)for(const x of [57,366])rect(x,39+j*10.8,7,5,'#576b89','#8397ae',1);
  const regions=[[73,39,86,58],[166,39,112,89],[285,39,72,89],[73,104,86,58],[73,169,86,68],[166,135,91,47],[264,135,93,47],[166,189,58,48],[231,189,48,48],[286,189,71,48]];
  const names=['RULES','LVS','PDK','PEX','EMIR','CAD','CELL','3D','ML','ECO'];
  regions.forEach(([x,y,w,h],i)=>{
   const n=solved(track(i)),c=colors[i];rect(x,y,w,h,c+'21',c,4);
   for(let j=0;j<10;j++){const yy=y+24+j*(h-29)/10;for(let k=0;k<10;k++){let xx=x+5+k*(w-10)/10;rect(xx,yy,(w-12)/11,Math.max(1,(h-33)/11),c+(j*10+k<n?'ff':((j*11+k*7)%5===0?'50':'23')),'none',.35)}}
   label(x+6,y+16,names[i],c,10.5);if(w>=65)label(x+w-24,y+16,String(n).padStart(2,'0'),'#e6f1ff',9)
  });
  path('M161 35V132H361M70 165H162M281 35V132M163 185H361','#a2c7ff',.65,1);
  label(49,280,'10 TRACKS  /  100 CHECKS PER REGION','#96adc9',10);label(345,280,Math.floor(solved(data)/10)+'%','#8af6d6',11);
  return svg
 };
 const resume=()=>!passed(cur)?cur:pending([...data.slice(cur.n),...data.slice(0,cur.n)]);
 const titleRange=i=>code(i*100+1)+' – '+code(i*100+100);
 const key17=j=>'eco17-'+(j+1);
 function home(){
  const total=solved(data);
  const hero=g('pHero zHero',g('pIntro',make('span','pOver','MERIDIAN   /   ENGINEERING PRACTICE'),make('h2','',total?'Continue your signoff work.':'Can you clear a 4,500-error LVS run?'),make('p','',total?code(resume().n)+'  ·  '+resume().module.title:'Trace repeated errors to their source, test a fix and defend your release decision. Work through the course or take the assignment directly.'),
    row(b(total?'Continue course':'Start course',()=>learn(resume()),'play',true),b('Open LVS ticket',()=>office(0),'nodes'))),g('zDie',die()));
  const cards=tracks.map((name,i)=>{
   const list=track(i),n=solved(list);
   const el=btn('',null,'pTrack',()=>i===9?office(pending(list).j):learn(pending(list)));
   const ico=make('span','pIco');ico.innerHTML=icon(glyphs[i]);el.style.setProperty('--tone',colors[i]);
   const m=make('progress');m.value=n;m.max=100;
   el.append(spread(ico,meta(titleRange(i))),big(name),text(desc[i]),spread(m,meta(n+' / 100')));return el
  });
  return stack(hero,spread(head('Learning tracks'),row(meta(total+' of 1,000 passed'),b('Search checkpoints',()=>search(),'search'))),
   g('pTracks zTracks',...cards),bookshelf(),
   box(head('More ways to practice'),row(b('Rule editor',()=>qualify(4),'code'),b('Device policies',()=>qualify(2),'gates'),b('GDS foundry',()=>studio(2),'layers'),b('RC bench',()=>studio(3),'wave'),b('WSL & native checks',()=>studio(5),'terminal'),b('All 261 packages',()=>navigate('all'),'grid'))))
 }
 function bookshelf(){
  return box(spread(head('Offline workshops'),b('Setup guide',guide,'sheet')),g('zBooks',...V.books.map((book,i)=>g('zBook',big(['Hierarchical LVS','PDK & SKILL','ESD & EMIR'][i]),text(['Compare a sensor macro across four netlists. Review exceptions and repair the hierarchy.','Check technology views, design a PCell and test a generated device.','Compare power and discharge paths before and after two engineering changes.'][i]),
  row(b('Read',()=>wide(book.name.replace('_',' '),pre(book.guide),b('Get files',()=>kit(book.kit,book.name),'down')),'sheet'),b('Get files',()=>kit(book.kit,book.name),'down'))))))
 }
 function search(filter=0){
  let mode=filter,i=0,limit=40;
  const fieldQ=field('Search concepts, input data or numbers','',()=>{limit=40;render()}),list=stack(),count=meta(''),opts=['All','To do','Review','Passed','Notes'];
  const render=()=>{
   const query=fmt(fieldQ.el.value);
   const items=data.filter(q=>(i===0||i===q.i+1)&&(!mode||mode===1&&!passed(q)||mode===2&&review.has(q.n)||mode===3&&passed(q)||mode===4&&notes.has(q.key))&&fmt([code(q.n),'17.'+code(q.n).slice(1),'16.'+code(q.n).slice(1),tracks[q.i],q.module.title,q.module.evidence,q.module.lesson,q.ask,q.deliverable].join(' ')).includes(query));
   count.textContent=items.length+(items.length===1?' result':' results');
   list.replaceChildren(...items.slice(0,limit).map(q=>{let el=btn('',null,'pHit',()=>learn(q));el.append(meta(code(q.n)+'  ·  '+tracks[q.i]+(passed(q)?'  ✓':'')),big(q.module.title),text(q.ask));return el}));
   if(items.length>limit)list.append(b('Show 40 more',()=>{limit+=40;render()},'plus'))
  };
  render();wide('Course index',g('q150 pro16 f17',fieldQ.wrap,row(pick('Filter',opts,mode,v=>{mode=v;render()}),pick('Track',['All tracks',...tracks],i,v=>{i=v;render()})),count,list));fieldQ.el.focus()
 }
 function course(){
  const q=cur,u=q.module,t=V.tracks[q.i],pool=track(q.i),first=q.n-1-q.k;
  const input=field('Your answer',draft[q.n]||'',v=>draft[q.n]=v),feedback=stack(),banner=meta(''),bookmark=b('',()=>{if(review.has(q.n))review.delete(q.n);else review.add(q.n);persist();update()});
  input.el.placeholder=q.answer.every(a=>numeric(fmt(a)))?'Number in requested units':'Short answer';input.el.maxLength=600;feedback.setAttribute('aria-live','polite');
  const buttons=u.tasks.map((_,k)=>{const el=btn('',null,'pStep',()=>learn(data[first+k]));el.setAttribute('aria-pressed',String(k===q.k));return el});
  function update(){
   banner.textContent=solved(pool)+' / 100 passed';bookmark.textContent=review.has(q.n)?'Remove from review':'Review later';
   buttons.forEach((x,k)=>x.textContent=(k+1)+(passed(data[first+k])?' ✓':''))
  }
  function check(reveal=false){
   if(!reveal&&!input.el.value.trim()){feedback.replaceChildren(text('Enter a response first.'));return}
   const ok=!reveal&&matches(q,input.el.value),n=q.n;
   if(!reveal)attempts[n]=(attempts[n]||0)+1;
   logAnswer(n,ok);if(ok)mark(q.key);else review.add(n);persist();update();
   if(!reveal&&!ok){feedback.replaceChildren(tag('Try again',false),text('Check the units and requested answer format. This checkpoint is in your review queue.'));return}
   feedback.replaceChildren(row(tag(ok?'Correct':'Worked solution',ok),big(q.answer[0])),text(q.why),ok?hint('Passed. Keep flagged items in Review until you can repeat the reasoning.'):hint('Revealing an answer adds it to Review without awarding a pass.'),b(n===1000?'Open review':'Next checkpoint',()=>n===1000?go(4):learn(data[n]),'play',true))
  }
  update();input.el.onkeydown=e=>{if(e.key==='Enter')check()};
  const top=box(g('pPick',pick('Track',tracks,q.i,i=>learn(pending(track(i)))),pick('Module',t.modules.map((a,j)=>(j+1)+' · '+a.title),q.j,j=>learn(pool[j*5])),b('Find',()=>search(),'search')),spread(row(...buttons),row(banner,bookmark)));
  const actions=q.i<9?[b('Experiment',()=>lab(q.i),'lab',true),b('Related ticket',()=>office([3,6,4,8,10,2,11,13,15][q.i]),'terminal')]:[b('Open assignment',()=>office(q.j),'terminal',true),b('Input JSON',()=>save('input.json',M.job(q.j+1)),'down')];
  const left=box(meta(tracks[q.i]+'  /  Module '+(q.j+1)+' of 20'),head(u.title),text(u.lesson),pre(u.evidence),row(...actions,b('Split workspace',()=>go(9)),b('Reading focus',focusView)),
   ...(q.i===0?[row(b('Rule editor',()=>qualify(4),'code'),b('Runset studio',()=>openRules8(),'layers'))]:[]),
   ...(u.refs.length?[hint('Reference material for this training example'),...u.refs.map(k=>link(t.sources[k].title,t.sources[k].url))]:[hint('Use set 1, revision 0. All values are simulated engineering data.')]));
  const right=stack(box(spread(meta('CHECKPOINT  '+code(q.n)),meta(passed(q)?'Completed':(q.k+1)+' of 5')),big(q.ask),input.wrap,hint('Numeric tolerance ±0.0001. Text ignores letter case and repeated spaces.'),row(b('Check answer',()=>check(),'check',true),b('Show solution',()=>check(true),'help')),feedback),
   box(head('Apply it'),text(q.deliverable),notebook(q.key,'Your evidence · self-review')));
  return stack(top,pair(left,right),spread(b(q.n===1?'Learning map':'Previous',()=>q.n===1?go(0):learn(data[q.n-2]),'history'),b(q.n===1000?'Review':'Next',()=>q.n===1000?go(4):learn(data[q.n]),'play')))
 }

 function chart(r,index){
  const width=480,height=208,caption=['Rule outcomes','Group width · nm','Generated mask geometry','Offset histogram · mV','Iteration output · °C','Tokens in use at each event','Worst delay · ps by slew/load','Purple die bumps and green target pads','Training loss by epoch'][index];
  const svg=S('svg',{viewBox:'0 0 480 208',role:'img','aria-label':caption});
  const rect=(x,y,w,h,color)=>svg.append(S('rect',{x,y,width:w,height:h,rx:2,fill:color}));
  const line=(x,y,x2,y2,stroke,o=1)=>svg.append(S('line',{x1:x,y1:y,x2,y2,stroke,opacity:o}));
  const label=(x,y,s,fill='#aac0d9',anchor='middle')=>svg.append(S('text',{x,y,fill,'text-anchor':anchor,'font-family':'monospace','font-size':11},s));
  if(r.layout){
   const a=r.layout,maxX=Math.max(...a.map(t=>t.u)),maxY=Math.max(...a.map(t=>t.v)),scale=Math.min(450/(maxX+520),195/(maxY+900)),cx=240-scale*(maxX-350)/2,cy=104+scale*(maxY-800)/2;
   const paint=(t,c)=>rect(cx+t.x*scale,cy-t.v*scale,(t.u-t.x)*scale,(t.v-t.y)*scale,c);
   for(const t of a)paint(t,({OD:'#53deb996',NP:'#56c6c92a',M1:'#59b6f9ae',PO:'#ef967ebb',CA:'#fff',V1:'#fdbc75',M2:'#a189feaf'})[t.layer]);for(const t of r.markers)paint(t.rect,'#ff597ca6')
  }else if(r.points){
   const xy=(x,y)=>[156+.42*x,184-.42*y];for(const a of r.points){const [x,y]=xy(a[3],a[4]),[u,v]=xy(a[5],a[6]);line(x,y,u,v,'#fc9a75',.54);rect(x-5,y-5,10,10,'#ad9af5');rect(u-3,v-3,6,6,'#5af5bd')}
   label(12,23,'DIE','#b6a5f2','start');label(12,41,'PAD','#63f5c0','start')
  }else{
   const a=r.series,h=Math.max(.01,...a.map(v=>v[1])),w=433/a.length;
   for(let i=0;i<=4;i++)line(22,174-i*36,466,174-i*36,'#436280',.47);
   a.forEach(([name,v],i)=>{const x=27+i*w,y=174-v*144/h,c=colors[index];rect(x,y,w*.79,174-y,c);
    if(a.length<10||i%Math.ceil(a.length/7)===0){label(x+.4*w,y-7,String(+v.toFixed(3)),'#edf6ff');label(x+.4*w,194,name)}
   })
  }
  return stack(meta(caption),g('zPlot',svg))
 }
 function experiments(){
  const i=experiment,s=E.specs[i],p=inputs[i],out=stack(),status=msg6(),last=stack(),rows=stack();
  function run(){
   out.replaceChildren();status.textContent='';
   try{
    const r=E.run(i,p),{files,layout,points,...report}=r;
    const target=i===8?holdout:null,summary=g('qMetrics',...Object.entries(r.stats).map(([s,n])=>g('qMetric',meta(s),big(String(n)))));
    let payload={'parameters.json':json(p),'experiment.json':json(report),'measurements.csv':[r.columns,...r.rows].map(row=>row.join(',')).join('\n')+'\n',...files};
    const act=row(b('Export run',()=>saveKit('Experiment-'+(i+1),payload),'down',true),b('Show method',()=>wide(s.name,text(s.method),pre(json(p))),'help'));
    if(i===8)act.append(b('Inspect holdout',()=>{holdout={...r.holdout};run()},'shield'));
    if(r.success&&!done.has('exp17-'+i))mark('exp17-'+i);
    out.append(box(spread(head('Live results'),tag(r.success?'Goal met':'Adjust parameters',r.success)),summary,chart(r,i),
     ...r.checks.map(([name,v])=>row(tag(v?'Pass':'Check',v),text(name))),act,
     ...(target?[text('Held-out families · Recall '+target.recall+'%   ·   Precision '+target.precision+'%   ·   F1 '+target.f1),hint('If you tune after seeing these results, evaluate the next candidate on fresh held-out designs.')]:[]),
     ...(files?[hint('Export includes '+Object.keys(files).join(', '))]:[])));
    let nd=0;
    function measure(){
     const pageSize=20,prev=b('Previous',()=>{nd-=pageSize;measure()},'history'),next=b('Next',()=>{nd+=pageSize;measure()},'play');
     prev.disabled=!nd;next.disabled=nd+pageSize>=r.rows.length;
     rows.replaceChildren(box(spread(head('Measurements'),meta((nd+1)+'–'+Math.min(nd+pageSize,r.rows.length)+' of '+r.rows.length)),table(r.columns,r.rows.slice(nd,nd+pageSize)),...(r.rows.length>pageSize?[row(prev,next)]:[])))
    }
    measure()
   }catch(e){rows.replaceChildren();status.textContent=e.message}
  }
  const controls=s.fields.map(([k,label,lo,hi,step])=>{
   const el=make('input'),v=big(String(p[k])),wrap=make('label','zRange');
   el.type='range';el.min=lo;el.max=hi;el.step=step;el.value=p[k];el.setAttribute('aria-label',label);
   el.oninput=()=>{holdout=null;p[k]=+el.value;v.textContent=el.value;run()};
   wrap.append(spread(meta(label),v),el);return wrap
  });
  run();
  return stack(box(spread(pick('Experiment',E.specs.map((s,i)=>(1+i)+' · '+s.name),i,j=>{holdout=null;lab(j)}),b('Related course',()=>learn(pending(track(i))),'sheet')),text(s.goal)),
    pair(box(spread(head('Parameters'),b('Reset',()=>{holdout=null;inputs[i]=E.defaults(i);draw()},'history')),...controls,status,text(s.method)),out),rows,
    box(head('Experiment log'),hint('Save a baseline and a changed run. Document what changed and where the model stops applying.'),notebook('experiment17-'+i,'Experiment notes')))
 }
 function desk(){
  const d=M.desk[project],id=d.id,rev=revision,job=M.job(id,1,rev),key='meridian-'+id+'-'+rev,pts=track(9).slice(project*5,project*5+5),rows=stack(),err=msg6(),attempt=stack(),clock=stack();
  const form=field('Your five results · JSON',entries[key]??json(Object.fromEntries(Object.keys(job.fields).map(k=>[k,null]))),s=>{entries[key]=s;rows.replaceChildren()},8);
  function timer(){
   const start=starts[id],end=start+d.hours*3600000;
   if(!Number.isFinite(end)||!start){clock.replaceChildren(row(meta(d.hours+' h suggested time'),b('Start ticket',()=>{starts[id]=Date.now();persist();timer()},'play')));return}
   const when=new Date(end);
   clock.replaceChildren(row(tag(Date.now()>end?'Past target':'In progress',Date.now()<=end),meta('Target '+when.toLocaleString()),b('Restart timer',()=>{starts[id]=Date.now();persist();timer()},'history')),hint('This practice deadline is local. It does not lock the assignment or erase your work.'))
  }
  timer();
  function grade(){
   err.textContent='';rows.replaceChildren();
   try{
    const reply=JSON.parse(form.el.value),verdict=M.grade(job,reply);
    if(verdict.extra.length)throw Error('Return exactly the five fields listed. Check extra keys.');
    const items=d.tasks.map(({key:k},j)=>{let good=!verdict.bad.includes(k);if(good&&!rev)mark(pts[j].key);return [k,tag(good?'Correct':'Check',good),rev?meta('Change order'):b(code(pts[j].n),()=>learn(pts[j]),'sheet')]});
    if(verdict.pass&&rev)mark(key17(project));
    rows.append(tag((5-verdict.bad.length)+' / 5 correct',verdict.pass),table(['Field','Verdict','Baseline'],items));
    if(verdict.pass&&!rev)rows.append(b('Open change order',()=>office(project,1),'play',true));
    if(verdict.pass&&rev)rows.append(text('The revised metric checks pass. Record your engineering decision below.'))
   }catch(e){err.textContent=e.message}
  }
  const load=upload('Load result','.json',s=>{form.el.value=entries[key]=s;grade()},err);
  const loadBatch=upload('Import test report','.json',s=>{
   const r=JSON.parse(s);
   if(r?.schema!=='meridian/1'||r.id!==id||!/^[a-f0-9]{64}$/.test(r.script)||!Array.isArray(r.runs)||!r.runs.length||r.runs.length>100||!r.runs.every(x=>Number.isSafeInteger(x?.seed)&&[0,1].includes(x.revision)&&Number.isFinite(x.ms)&&typeof x.pass==='boolean'))throw Error('Choose a matching Meridian evaluation report.');
   reports[id]=r;show()
  },err);
  function show(){
   const r=reports[id];attempt.replaceChildren();if(!r)return;
   const failed=r.runs.filter(v=>!v.pass),v=failed[0];
   attempt.append(big('Imported test evidence · '+(r.runs.length-failed.length)+' / '+r.runs.length+' passed'),pre('SHA-256  '+r.script+(v?'\nReplay first failure\nnode office.cjs export '+id+' replay.json '+v.seed+' '+v.revision:'')),table(['Seed','Rev','ms','Result'],r.runs.map(x=>[x.seed,x.revision,x.ms,x.pass?'Pass':String(x.error||x.bad||'Check')])))
  }
  show();
  const mapping=Object.entries(job.input).map(([k,v])=>[k,Array.isArray(v)?v.length+' rows':typeof v==='object'?Object.keys(v).length+' entries':String(v)]);
  const memo=field('Release note · assumptions, diagnosis, evidence, decision and rollback',notes.get(key)||'',v=>{if(v)notes.set(key,v);else notes.delete(key);savePref('notes3',[...notes])},6);memo.el.maxLength=8000;
  const rubric=['Input control','Root cause','Repair','Regression','Decision'],scoreKey=key+'-rubric';
  let scores=[...String(notes.get(scoreKey)||'00000')].slice(0,5).map(Number);if(scores.length!==5||!scores.every(n=>Number.isInteger(n)&&n>=0&&n<=2))scores=[0,0,0,0,0];
  const rating=big(''),update=()=>rating.textContent=scores.reduce((a,b)=>a+b,0)+' / 10 · self-review';update();
  const handoff=()=>{
   const files={'assignment.json':json(job),'response.txt':form.el.value,'decision.md':'# '+d.title+'\n\n'+memo.el.value+'\n\n'+rubric.map((t,i)=>'- '+t+'  '+scores[i]+'/2').join('\n'),'summary.json':json({id,revision:rev,selfReview:scores,started:starts[id]||null,exported:new Date().toISOString()})};
   if(reports[id])files['tests.json']=json(reports[id]);saveKit('Meridian-'+id+'-r'+rev,files)
  };
  return stack(box(g('pPick zPick',pick('Ticket',M.desk.map(z=>String(z.id).padStart(2,'0')+'  ·  '+z.title),project,j=>office(j)),pick('Evidence',['Baseline · set 1','Change order · set 1'],rev,v=>office(project,v)),b('All tickets',()=>go(4),'grid')),spread(meta('MERIDIAN   /   '+d.team.toUpperCase()),clock)),
   pair(stack(box(head(d.title),text(job.brief),...(rev?[g('qWarn','Change order  ·  '+d.change)]:[]),table(['Input','Contents'],mapping),
    row(b('Get assignment',()=>saveKit('Meridian-'+id+'-r'+rev,{'input.json':json(job),'solve.py':V.starter,'README.md':V.guide}),'down',true),b('Inspect data',()=>wide(d.title,pre(json(job.input))),'sheet')),
    hint('All datasets are synthetic. The baseline completes five course checkpoints. A change order is scored separately.')),
    box(head('Required outputs'),...d.tasks.map(({key,ask})=>g('zDef',big(key),text(ask))),hint('Supply numbers only. Use four decimal places where needed. Keep full precision until the final step.'))),
   stack(box(head('Grade your result'),form.wrap,row(b('Grade metrics',grade,'check',true),load),err,rows),
   box(head('Unseen test cases'),text('Run your own trusted solution in the extracted academy kit using Node.js 18+ and your chosen interpreter.'),pre('node office.cjs evaluate '+id+' solve.py 12 > tests.json'),hint('Fresh seeds alternate baseline and amended conditions. Local submissions have your computer permissions. Imported evidence is self-reported.'),row(loadBatch,b('Instructions',guide,'help')),attempt))),
   ticketReview(id),box(spread(head('Engineering handoff'),rating),text(d.review),memo.wrap,hint('Award 0 for absent evidence, 1 for partial evidence and 2 for reproducible evidence. This rating is independent of automatic grading.'),
    g('zRubric',...rubric.map((s,i)=>pick(s,['0 · Absent','1 · Partial','2 · Reproducible'],scores[i],v=>{scores[i]=v;notes.set(scoreKey,scores.join(''));savePref('notes3',[...notes]);update()}))),
    row(b('Export handoff',handoff,'down',true),b('Next ticket',()=>office((project+1)%20),'play'))))
 }
 function reviewDesk(){
  const tickets=M.desk.map((d,j)=>{const list=track(9).slice(j*5,j*5+5),n=solved(list);
   return [String(d.id).padStart(2,'0'),b(d.title,()=>office(j),'terminal'),n+' / 5',b(done.has(key17(j))?'Passed':'Open',()=>office(j,1),'history'),notes.has('meridian-'+d.id+'-0')?'Written':'Pending']
  });
  const nAttempt=data.filter(x=>attempts[x.n]>0).length;
  return stack(m(['Passed',solved(data)+' / 1,000'],['Flagged',review.size],['Labs met',E.specs.filter((_,i)=>done.has('exp17-'+i)).length+' / 9'],['Changes passed',M.desk.filter((_,i)=>done.has(key17(i))).length+' / 20']),
  box(head('Practice queue'),text('Wrong answers and revealed solutions enter your review queue. Return to a flagged checkpoint and remove it after you can explain the answer independently.'),hint(nAttempt+' checkpoints attempted directly. Correct ticket fields also earn progress.'),
   row(b('Review queue',()=>search(2),'history',true),b('Read notes',()=>search(4),'sheet'),b('Unfinished',()=>search(1),'grid'),row(b('Export portfolio',exportBook,'down',true),b('Backup & restore',progressPanel,'down')))),
  box(head('Meridian assignments'),text('A full handoff includes correct baseline metrics, updated results, independent tests and a decision note. Automatic scoring covers numeric outputs. The written review is yours.'),table(['ID','Ticket','Baseline','Change','Memo'],tickets)),
  bookshelf(),box(head('Reference index'),row(b('Module index',()=>wide('All 200 modules',pre(V.index)),'sheet'),b('Download course index',()=>save('INDEX.txt',V.index),'down'),b('Learning guide',guide,'help'))))
 }
 window.addEventListener('merge17',e=>{
  const v=e.detail||{};for(const n of arr(v.review))if(valid(n))review.add(n);
  for(const q of data){const n=v.attempts?.[q.n];if(Number.isSafeInteger(n)&&n>0)attempts[q.n]=Math.max(n,attempts[q.n]||0)}
  for(const t of M.desk){const n=v.starts?.[t.id];if(!starts[t.id]&&Number.isSafeInteger(n)&&n>0&&n<=Date.now())starts[t.id]=n}
  persist();if(!root.hidden&&($('finalNav').classList.contains('selected')||sidebar.querySelector('[id^=hub].selected')))draw()
 });
 const jump=id=>()=>$(id).click(),topic=n=>()=>learn(data[n-1]);
 const phases=[
 ['CMOS fundamentals','Contrast the pull-up and pull-down networks in an inverter.','In a CMOS inverter at a steady high input, which device pulls the output low?','NMOS','PMOS','A high gate voltage enables the NMOS path to ground and disables the PMOS pull-up.',jump('academyNav'),'PV Academy'],
 ['Layout, layers & GDS','Inspect layer purposes and trace a connection across adjacent metals.','M1 crosses M2 without a via. Under ordinary via-based connectivity, are they connected?','No','Yes','Metal overlap alone does not bridge the dielectric. Check for the correct via and enclosure.',jump('gds'),'GDS viewer'],
 ['Linux, Python, Bash & Tcl','Run a known example, inspect its exit status and compare the report.','Which Bash expression captures the exit status immediately after a tool exits?','$?','$!','$? holds the last command status. $! identifies the last background process.',jump('runNav'),'Run center'],
 ['DRC & geometry','Compare width, spacing and enclosure at a boundary.','A rule flags gaps below 160 nm. Is exactly 160 nm legal?','Yes','No','A strict less-than test excludes equality.',()=>lab(0),'Spacing experiment'],
 ['Rule languages','Translate rule intent into SVRF, TVF, PVL and PXL.','Which Boolean operation keeps only common geometry?','AND','OR','Intersection retains points common to both layers.',topic(1),'Rule languages'],
 ['LVS fundamentals','Identify shorts and opens before comparing properties.','Two distinct source nets become a single extracted net. What is the likely fault?','Short','Open','A conductive bridge merges connectivity. An open splits a net.',jump('extractNav'),'LVS extraction'],
 ['Device extraction','Inspect bulk connections and device direction before reducing fingers.','Can identical widths justify merging devices on distinct isolated bulks?','No','Yes','The bulk is an electrical terminal. Merging it away can conceal an isolation fault.',topic(101),'Device extraction'],
 ['Matching & hierarchical LVS','Trace repeated errors to a common leaf and validate a sibling instance.','The same mismatch repeats in 80 instances of one cell. Where should you inspect first?','Shared master','Every instance separately','Check the common definition first, then verify parent bindings and instance parameters.',jump('hierarchyNav'),'Hierarchical LVS'],
 ['PDK development & PCells','Compare layer maps, generated geometry and netlist views.','A PCell looks correct but its terminals are permuted on export. What should you check first?','Pin order','Display colors','Compare symbol, model and extracted terminal order across views.',topic(201),'PDK development'],
 ['PEX & device physics','Separate interconnect loading from layout-dependent device effects.','If resistance doubles and capacitance stays fixed, what happens to the RC time constant?','It doubles','It halves','The first-order time constant is R times C.',topic(301),'PEX'],
 ['ESD, EMIR & reliability','Assess current paths and stress across operating conditions.','At constant current, doubling the conductor cross-section does what to average current density?','Halves it','Doubles it','Average current density equals current divided by cross-sectional area.',topic(401),'Reliability'],
 ['Standard cells','Characterize delay across input slew and output load.','What belongs on a typical two-dimensional combinational delay table?','Slew and load','Cell name and die area','Delay samples are indexed by transition and load under a defined operating condition.',topic(601),'Characterization'],
 ['Physical design & PPA','Review setup and hold independently after routing.','A setup fix shortens a data path. Which check can get worse?','Hold','Setup on the same path','Earlier arriving data reduces hold margin when the clocks are unchanged.',topic(701),'Physical design'],
 ['CAD & regression automation','Build reproducible job manifests and reject incomplete runs.','A tool returns success but its required report is missing. Can the run pass?','No','Yes','A valid exit is insufficient without the required evidence.',topic(501),'CAD infrastructure'],
 ['Machine learning for EDA','Evaluate on unseen designs and inspect failure costs.','Which split better tests transfer to new blocks?','By design','Random repeated rows','Related samples can leak design-specific features into validation.',topic(801),'ML for EDA'],
 ['Chiplets & packaging','Check coordinate transforms and connectivity across dies.','Two dies use opposite face orientations. Before matching bumps, what is essential?','A shared coordinate frame','Sorting by local x alone','Apply the specified reflection, rotation and translation before testing correspondence.',topic(741),'Chiplet integration'],
 ['Industry projects & tapeout','Reconcile the release manifest and document a defensible decision.','A required signoff control is absent. What is the release decision?','Hold','Approve','Restore the required evidence and repeat the release check before approving.',()=>office(19),'Release board']
 ];
 const level=i=>i<3?'Foundation':i<6?'Beginner':i<9?'Intermediate':i<12?'Advanced':i<16?'Professional':'Expert';
 const phaseDone=i=>done.has('phase-'+i);
 let phase=Math.max(0,phases.findIndex((p,i)=>!phaseDone(i)));
 function road(i=phase){phase=i;go(6)}
 function roadmap(){
  const [name,objective,question,answer,other,why,launch,tool]=phases[phase];
  const feedback=stack(),p=phase;
  feedback.setAttribute('aria-live','polite');
  const choices=[answer,other].sort((a,b)=>a.localeCompare(b));
  function respond(value){
   if(value!==answer){feedback.replaceChildren(tag('Try again',false),text(why));return}
   mark('phase-'+p);draw();
  }
  const prev=b('Previous',()=>road(p-1),'history');prev.disabled=!p;
  const next=b(p===16?'Assignment desk':'Next',()=>p===16?office(19):road(p+1),'play');
  const list=g('atlasList',...phases.map(([title],j)=>{
   const el=btn('',null,'atlasStep',()=>road(j));
   el.append(meta(phaseDone(j)?'✓':String(j+1).padStart(2,'0')),big(title));
   if(j===p)el.setAttribute('aria-current','step');return el
  }));
  const panel=stack(box(spread(meta('Phase '+(p+1)+' of 17'),tag(level(p))),head(name),text(objective),b('Open '+tool,launch,'play',true)),
   box(head('Knowledge check'),text(question),...(phaseDone(p)?[tag('Passed'),big(answer),text(why)]:[row(...choices.map(c=>b(c,()=>respond(c)))),feedback]),
    hint('A checkmark records the knowledge check. Complete the linked practical work separately.')),spread(prev,next));
  return stack(spread(make('h1','','Learning roadmap'),meta(phases.filter((_,i)=>phaseDone(i)).length+' / 17 checks passed')),g('atlasRoad',list,panel))
 }
 const openJobs=()=>M.desk.filter(d=>starts[d.id]&&!done.has(key17(d.id-1)));
 function dashboard(){
  const next=resume(),total=solved(data),jobs=openJobs(),stage=phases.findIndex((p,i)=>!phaseDone(i));
  const visited=recent.map(k=>rows.find(r=>r.key===k)).filter(Boolean).slice(0,4);
  const day=new Date(),today=data[Math.floor(Date.UTC(day.getFullYear(),day.getMonth(),day.getDate())/86400000)%900];
  const stats=progressGroups().flatMap(([,items])=>items.map(x=>x.key)),keys=[...new Set(stats)],completed=keys.filter(k=>done.has(k)).length;
  const follow=stage>=0&&!total&&!Object.keys(attempts).length&&cur.n===1;
  const hero=g('pHero zHero',g('pIntro',make('span','pOver','CHINTA RAHUL REDDY   /   PERSONAL WORKSPACE'),
   make('h2','',follow?'Start with '+phases[stage][0]:next.module.title),
   make('p','',follow?phases[stage][1]:tracks[next.i]+'  ·  Checkpoint '+code(next.n)+'  ·  '+(next.k+1)+' of 5'),
   row(b(follow?(stage?'Continue roadmap':'Start learning'):'Continue course',()=>follow?road(stage):learn(next),'play',true),b('My progress',progressPanel,'chart'))),g('zDie',die()));
  const quick=[['Runset studio','code','rulesNav'],['LVS extraction','nodes','extractNav'],['GDS viewer','layers','gds'],['Run center','terminal','runNav'],['Practice labs','lab','labs'],['Debug cases','bug','debug']];
  const shortcuts=g('atlasQuick',...quick.map(([t,ic,id],i)=>{const a=btn(t,ic,'atlasTool',jump(id));a.style.setProperty('--tone',colors[i]);return a}));
  const weak=tracks.map((t,i)=>[t,track(i).filter(q=>review.has(q.n))]).filter(x=>x[1].length).sort((a,b)=>b[1].length-a[1].length);
  const first=stage<0?16:stage;
  return stack(spread(make('h1','','Welcome back, Chinta Rahul Reddy'),b('Keyboard shortcuts',shortcutsHelp,'help')),hero,
   m(['Library activities',completed+' / '+keys.length],['Academy checkpoints',total+' / 1,000'],['Active tickets',jobs.length],['For review',review.size]),
   g('plusLaunch',...[[9,'Engineering workspace','Edit files, trace rules and compare netlists'],[10,'Study plan','Review due checks and choose a career path'],[11,'Reference desk','Compare commands and explore file formats']].map(([i,t,h])=>{const z=b('',()=>go(i));z.append(big(t),meta(h));return z})),head('Quick tools'),shortcuts,
   pair(box(spread(head('Learning roadmap'),tag(level(first))),big((first+1)+' · '+phases[first][0]),text(phases[first][1]),b('Explore all 17 phases',()=>road(first),'flow')),
    box(spread(head('Today’s challenge'),meta(code(today.n))),big(tracks[today.i]),text(today.ask),b(passed(today)?'✓ Revisit challenge':'Try challenge',()=>learn(today),'play'))),
   box(spread(head('Active assignments'),b('Assignment desk',()=>go(3),'terminal')), ...(jobs.length?jobs.map(d=>b(d.title,()=>office(d.id-1),'sheet')):[text('No open tickets. Start a simulated engineering assignment when you’re ready.'),b('Explore projects',()=>go(7),'grid')])),
   pair(box(head('Recently viewed'),...(visited.length?visited.map(r=>b(titleOf(r),()=>showPackage(r),'folder')):[text('Packages you open will appear here.'),b('Browse packages',()=>navigate('all'),'folder')])),
    box(head('Review by topic'),...(weak.length?weak.slice(0,4).map(([t,list])=>b(t+' · '+list.length,()=>learn(list[0]),'history')):[text('Missed questions and revealed answers appear here.')]),b('Review queue',()=>go(4),'history'))))
 }
 function company(){
  return stack(make('h1','','Virtual design company'),text('Choose a ticket, start its timer and submit baseline results. Recheck the change order before writing your handoff.'),
   g('atlasCards',...M.desk.map((d,i)=>{const el=btn('',null,'qBox atlasJob',()=>office(i));el.append(meta('P'+(notes.get('defect-'+d.id+'p')??d.id%3)+' · '+(['Triage','Reproduce','Patch in review','Retest','Closed'][Number(notes.get('defect-'+d.id+'s')||0)])+' · '+d.team+' · '+d.hours+' h'),big(d.title),meta((done.has(key17(i))?'✓ Change passed':starts[d.id]?'In progress':'Open ticket')+' · '+solved(track(9).slice(i*5,i*5+5))+' / 5'));return el})))
 }
 function portfolio(){
  const items=M.desk.filter(d=>starts[d.id]||notes.has('meridian-'+d.id+'-0')||solved(track(9).slice((d.id-1)*5,d.id*5)));
  return stack(spread(make('h1','','Evidence portfolio'),row(b('Export portfolio',exportBook,'down',true),b('Backup & restore',progressPanel,'down'))),text('Keep your reports, rerun evidence and decision notes together. Open a ticket to export its handoff.'),
   ...(items.length?items.map(d=>box(head(d.title),text(notes.get('meridian-'+d.id+'-0')||'No baseline memo saved yet.'),row(b('Baseline',()=>office(d.id-1)),b('Change order',()=>office(d.id-1,1))))):[box(head('Your first case study'),text('Start a ticket or grade its baseline to add it here.'),b('Choose an assignment',()=>go(7),'terminal'))]))
 }
 function shortcutsHelp(){
  wide('Keyboard shortcuts',table(['Shortcut','Destination'],[['Ctrl / Cmd + K or /','Search everything'],['Alt + H','Home'],['Alt + L','LVS extraction'],['Alt + R','Run center'],['Alt + G','GDS viewer'],['Alt + P','My progress'],['Escape','Close dialog or menu']]))
 }

 const starter=[
 ['width.rule','WIDTH M1 0.20\nSPACE M1 0.12\nWIDTH M2 0.15'],
 ['reference.sp','M1 OUT IN 0 0 nmos W=1u L=0.18u\nM2 OUT IN VDD VDD pmos W=2u L=0.18u'],
 ['extracted.sp','M1 OUT IN 0 0 nmos W=1u L=0.18u\nM2 OUT IN VDD 0 pmos W=2u L=0.18u'],
 ['review.md','Record the failing instance, root cause, fix and retest.']];
 let files=recall('benchFiles',starter.map(([name,body])=>({name,body,folder:'Inverter'}))),active=Math.min(files.length-1,recall('benchActive',0)),other=1,fontsize=recall('benchFont',15),probe=0;
 const commitFiles=()=>{
  savePref('benchFiles',files);savePref('benchActive',active);
  if(JSON.stringify(recall('benchFiles',null))!==JSON.stringify(files))toast('Local storage full. Download your work before leaving.')
 };
 const snapshot=()=>{const old=recall('benchFiles',null);if(old&&JSON.stringify(old)!==JSON.stringify(files))savePref('benchCopy',old)};
 let editStart=true;
 function debuggerPanel(file){
  const source=field('Practice script',file.name.endsWith('.trace')?file.body:'set width 0.14\nset limit 0.20\nsub margin width limit\nassert_ge margin 0',reset,6),output=stack();
  let vars,pc,stopped;
  function reset(){vars=new Map();pc=0;stopped=false;display('Ready')}
  function display(msg){
   const lines=source.el.value.split('\n');output.replaceChildren(tag(msg,!stopped),pre(lines.map((s,i)=>(i===pc?'→ ':'  ')+(i+1)+'  '+s).join('\n')),table(['Variable','Value'],[...vars]))
  }
  function step(){
   const lines=source.el.value.split('\n');
   if(stopped||pc>=lines.length)return;
   const [op,key,a,c,...rest]=lines[pc].trim().split(/\s+/),val=s=>vars.has(s)?vars.get(s):Number(s);
   try{
    if(op&&!op.startsWith('#')){
     if(rest.length||!key)throw Error('Invalid operands');
     if(op==='assert_ge'){
      if(c!==undefined||!Number.isFinite(val(key))||!Number.isFinite(val(a)))throw Error('Check assertion operands');
      if(val(key)<val(a))throw Error('Assertion failed · '+val(key)+' < '+val(a))
     }else{
      if(!/^[a-z_]\w*$/i.test(key))throw Error('Invalid variable');
      const x=val(a),y=val(c),z=op==='set'&&!c?x:op==='sub'?x-y:op==='add'?x+y:op==='mul'?x*y:op==='div'?x/y:NaN;
      if(!Number.isFinite(z))throw Error('Unknown instruction, missing value or division by zero');
      vars.set(key,+z.toPrecision(14))
     }
    }
    pc++;display(pc===lines.length?'Completed':'Next line '+(pc+1))
   }catch(e){stopped=true;display('Line '+(pc+1)+' · '+e.message)}
  }
  reset();wide('Step debugger',g('q150',stack(text('Practice language · set, add, sub, mul, div and assert_ge. Edit the sample or load a .trace tab. No host code runs.'),source.wrap,row(b('Step',step,'play',true),b('Restart',reset),b('Save script',()=>save('practice.trace',source.el.value))),output)))
 }
 window.addEventListener('mergeWorkspace',e=>{
  const x=e.detail;if(!x)return;
  if(Array.isArray(x.files)){
   const items=x.files.filter(f=>f&&['body','folder','name'].every(k=>typeof f[k]==='string')&&f.body.length<=1000000&&f.name.length<=255&&f.folder.length<=500);
   for(const f of items.slice(0,250))if(!files.some(a=>a.name===f.name&&a.folder===f.folder&&a.body===f.body))files.push({name:f.name,body:f.body,folder:f.folder});
   commitFiles()
  }
  for(const [k,v] of Object.entries(x.log||{}))if(/^\d{1,6}$/.test(k)&&Number.isSafeInteger(v)&&v>0)historyLog[k]=Math.max(historyLog[k]||0,v);
  for(const [k,v] of Object.entries(x.due||{}))if(valid(+k)&&v&&Number.isInteger(v.level)&&v.level>=0&&v.level<=5&&Number.isSafeInteger(v.due)&&!intervals[k])intervals[k]={level:v.level,due:v.due};
  savePref('studyLog',historyLog);savePref('studyDue',intervals)
 });
 function workbench(){
  const file=files[active],names=files.map(f=>f.folder+' / '+f.name),status=meta('Autosaved locally'),result=stack();
  const editor=field('Source',file.body,s=>{if(editStart){snapshot();editStart=false}file.body=s;commitFiles();status.textContent=s.split('\n').length+' lines · '+s.length+' characters'},14);
  editor.el.onblur=()=>editStart=true;editor.el.style.fontSize=fontsize+'px';editor.el.classList.add('plusSource');editor.el.wrap='off';
  const change=i=>{other=files[i].name.endsWith('.sp')&&!file.name.endsWith('.sp')?Math.max(0,files.findIndex((f,k)=>k!==i&&f.name.endsWith('.sp'))):active;active=i;commitFiles();draw()};
  function create(name,body,folder){
   if(!name.trim()||!folder.trim())return toast('Enter a folder and filename.');
   snapshot();files.push({name:name.trim(),body,folder:folder.trim()});change(files.length-1)
  }
  function add(copy){
   const folder=field('Project folder',copy?'Snippets':file.folder,()=>{}),name=field('File name',copy?file.name:'notes.md',()=>{});
   wide(copy?'Save snippet':'New project file',folder.wrap,name.wrap,b('Create',()=>{if(folder.el.value.trim()&&name.el.value.trim()){closePop();create(name.el.value,copy?editor.el.value.substring(editor.el.selectionStart,editor.el.selectionEnd)||file.body:'',folder.el.value)}else toast('Both fields are required.')}))
  }
  if(other===active)other=active===0?1:0;
  const tabs=g('plusTabs',...files.map((f,i)=>{const t=b(f.name,()=>change(i),null,i===active);t.title=names[i];return t}));
  const rects=[['M1',20,30,80,14],['M1',110,30,80,25],['M2',60,22,13,88],['M2',120,67,28,50]];
  function check(){
   const pic=S('svg',{viewBox:'0 0 220 135',class:'plusPic'}),lines=[],fails=[];
   file.body.split('\n').forEach((s,i)=>{
    if(!s.trim()||s.trim().startsWith('#'))return;
    const a=s.trim().toUpperCase().split(/\s+/),[op,l,n]=a;
    if(a.length!==3||!['WIDTH','SPACE'].includes(op)||!['M1','M2'].includes(l)||!(+n>0&&isFinite(+n)))return lines.push('Line '+(i+1)+' · expected WIDTH or SPACE, M1 or M2, positive µm');
    const ids=rects.map((r,k)=>r[0]===l?k:-1).filter(k=>k>=0);
    const [,x,y,w,h]=rects[ids[0]],[,X,Y,W,H]=rects[ids[1]];
    const values=op==='WIDTH'?[Math.min(w,h),Math.min(W,H)]:[Math.hypot(Math.max(0,X-x-w,x-X-W),Math.max(0,Y-y-h,y-Y-H))];
    values.forEach((z,j)=>{const msg='L'+(i+1)+' · '+l+' '+op+' '+round(z/100)+' µm '+(z/100<+n?'<':'≥')+' '+n;
     lines.push(msg);if(z/100<+n)fails.push([msg,op==='WIDTH'?[ids[j]]:ids])})
   });
   if(probe>=fails.length)probe=0;
   rects.forEach(([l,x,y,width,height],i)=>pic.append(S('rect',{x,y,width,height,fill:l==='M1'?'#53b2ff99':'#38ebbf99',stroke:fails[probe]?.[1].includes(i)?'#ff6487':'#9fddec','stroke-width':fails[probe]?.[1].includes(i)?2:0.6})));
   result.replaceChildren(head('Geometry trace'),meta('M1 blue · M2 green · red marks the selected failure'),pic,...fails.map(([s],i)=>b(s,()=>{probe=i;check()},null,i===probe)),pre(lines.join('\n')||'No rules entered'))
  }
  function diff(net){
   const parse=s=>s.split(/\r?\n/).map(l=>l.trim()).filter(l=>l&&!l.startsWith('*'));
   let x=parse(files[other].body),y=parse(file.body);
   if(net){
    if([...x,...y].some(l=>!/^m\S*\s/i.test(l)||l.split(/\s+/).length<6)||!x.length||!y.length)return result.replaceChildren(text('Use flat MOS lines with instance, D, G, S, B, model and optional properties.'));
    const map=a=>new Map(a.map(l=>{const [id,...v]=l.toLowerCase().split(/\s+/);return [id,v]})),A=map(x),B=map(y);
    if(A.size!==x.length||B.size!==y.length)return result.replaceChildren(text('Duplicate instance name.'));
    const changes=[];
    for(const id of new Set([...A.keys(),...B.keys()])){
     const a=A.get(id),c=B.get(id);
     if(!a||!c){changes.push([id,'Instance',a?'Present':'Missing',c?'Present':'Missing']);continue}
     for(let i=0;i<Math.max(a.length,c.length);i++)if(a[i]!==c[i])changes.push([id,['Drain','Gate','Source','Bulk','Model'][i]||'Property '+(i-4),a[i]||'—',c[i]||'—'])
    }
    result.replaceChildren(head('MOS comparison'),text('Matched by instance name and field order. No hierarchy or device reduction.'),changes.length?table(['ID','Field','Reference','Editor'],changes):tag('Identical MOS fields'));return
   }
   x=files[other].body.split('\n');y=file.body.split('\n');
   const changes=Array.from({length:Math.max(x.length,y.length)},(_,i)=>[i+1,x[i]??'—',y[i]??'—']).filter(([i])=>x[i-1]!==y[i-1]);
   result.replaceChildren(head('Line comparison'),meta(changes.length+' changed positions · first 200'),table(['Line','Reference','Editor'],changes.slice(0,200)))
  }
  const terminal=field('Practice terminal','',()=>{}),log=pre('$ help\nls · pwd · cat FILE · grep WORD · wc -l · check · clear');
  function command(){
   const s=terminal.el.value.trim(),[op,...args]=s.split(/\s+/),f=files.find(x=>x.folder===file.folder&&x.name===args.join(' '));
   const cmds=new Map([['ls',()=>files.filter(x=>x.folder===file.folder).map(x=>x.name).join('\n')],['pwd',()=>'/projects/'+file.folder],['cat',()=>f?.body??'File missing'],['grep',()=>file.body.split('\n').filter(x=>x.includes(args.join(' '))).join('\n')],['wc -l',()=>file.body.split('\n').length],['check',()=>{check();return 'See geometry trace'}],['help',()=>[...cmds.keys()].join(' · ')+' · clear']]);
   log.textContent=s==='clear'?'':(log.textContent+'\n$ '+s+'\n'+(cmds.get(s)||cmds.get(op)||(()=> 'Unknown practice command'))()).slice(-5000);terminal.el.value='';log.scrollTop=log.scrollHeight
  }
  terminal.el.onkeydown=e=>{if(e.key==='Enter')command()};
  const err=msg6();
  if(file.name.endsWith('.rule'))check();else if(file.name.endsWith('.sp')&&files[other]?.name.endsWith('.sp'))diff(true);else result.append(head('Lesson companion'),big(cur.module.title),text(cur.module.lesson),pre(cur.module.evidence),b('Open lesson',()=>learn(cur)));
  return stack(spread(make('h1','','Engineering workspace'),row(b('Calculator',calculator),b('Focus',focusView),b('Full screen',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{focusView()}}))),
   tabs,row(pick('Project files',names,active,change),b('New file',()=>add(false)),b('Save snippet',()=>add(true)),b('Download',()=>save(file.name,file.body),'down'),upload('Import text','.sp,.cir,.rule,.txt,.log,.md,.svrf,.pvl,.rs,.tcl,.py,.sh,.csv,.trace',(s,name)=>create(name,s,file.folder),err,250000),b('Recover snapshot',()=>{const copy=recall('benchCopy',[]);if(!copy.length)return toast('No earlier snapshot yet');files.push(...copy.map(f=>({...f,folder:'Recovered / '+f.folder})));change(files.length-copy.length)})),err,
   pair(box(spread(head(file.name),row(...[13,15,18,21].map(n=>b(String(n),()=>{fontsize=n;editor.el.style.fontSize=n+'px';savePref('benchFont',n)})))),editor.wrap,status,
   row(b('Step debugger',()=>debuggerPanel(file)),b('Trace rules',check,'play',true),b('Show lesson',()=>result.replaceChildren(head(cur.module.title),text(cur.module.lesson),pre(cur.module.evidence))),b('Runset studio',jump('rulesNav'))),
   hint('Teaching syntax · WIDTH M1 0.20 or SPACE M2 0.12 in µm. Trace evaluates minimum rectangle dimension and same-layer gap on the fixed sample.'),
   pick('Compare against',names,other,i=>other=i),row(b('Compare MOS',()=>diff(true)),b('Diff lines',()=>diff(false)))),box(result)),
   box(head('Terminal simulator'),hint('Commands read this project only. No operating system or commercial tool is invoked.'),log,terminal.wrap,b('Run command',command)))
 }


 const libraryCards=[
 ['GDSII','Binary layout stream','BOUNDARY → LAYER → DATATYPE → XY → ENDEL','Check database units and layer mapping before tracing missing geometry.'],
 ['LEF','Physical abstract','PIN A\n  PORT\n    LAYER metal1 ;\n    RECT 0 0 0.1 0.2 ;','Verify routing access against obstructions and site pitch.'],
 ['DEF','Placed design','- U1 INV + PLACED ( 100 200 ) N ;','Divide coordinates by database units per micron before comparing to LEF.'],
 ['SPEF','Extracted parasitics','*D_NET OUT 0.024\n*CONN\n*CAP\n1 OUT 0.024','Read *C_UNIT and expand the name map before comparing total capacitance.'],
 ['SPICE','Electrical netlist','M1 out in 0 0 nmos W=1u L=180n','Terminal order is drain, gate, source, bulk. Check well ties first.'],
 ['Liberty','Timing model','timing () { related_pin : "A"; timing_sense : negative_unate; }','Check the corner, input transition, output load and table axes.'],
 ['Linux / Bash','Regression triage','find runs -name "*.log"\ngrep -nE "ERROR|FATAL" runs/*.log\nsort failures.txt | uniq -c','Capture exit status before the next command. Use pipefail to detect a failed pipeline stage.'],
 ['Python','Report counting','from collections import Counter\nfrom pathlib import Path\ncounts = Counter(line.split()[0] for line in Path("errors.log").read_text().splitlines() if line.strip())','Validate each record before aggregating counts.'],
 ['Tcl','Batch file discovery','foreach f [glob -nocomplain *.rpt] {\n  puts [file size $f]\n}','Check for an empty list before declaring a clean run.'],
 ['LVS short','Two schematic nets become one extracted net','VDD + OUT → net_14','Cross-probe a shared conductor, isolate the first bridging via and rerun extraction.'],
 ['LVS open','One reference net becomes several extracted nets','OUT → net_4, net_5','Follow the path from each pin. Check cuts, connectivity rules and hierarchy ports.'],
 ['Missing device','Recognition produces fewer devices than expected','Expected 4 NMOS · extracted 3','Inspect gate crossing active, implant and exclusion masks before checking reduction.'],
 ['Negative slack','Required time precedes arrival for setup','Required 0.8 ns − arrival 0.9 ns = −0.1 ns','Check constraints, corner and clock uncertainty before resizing cells.'],
 ['IR drop','Supply loss across resistance','ΔV = I × R','Check current direction, contact resistance and disconnected straps.'],
 ['Enclosure','Outer material extends beyond an inner shape','Minimum of left, right, top and bottom margins for nested rectangles','Inspect the limiting edge and confirm directional exceptions.']
 ];
 function calculator(){
  const formulas=[
   ['RC delay','Resistance · Ω','Capacitance · fF','0.69 RC · ps',(x,y)=>.00069*x*y],
   ['IR drop','Current · mA','Resistance · Ω','Voltage drop · mV',(x,y)=>x*y],
   ['Sheet resistance','Sheet resistance · Ω/□','Length / width','Resistance · Ω',(x,y)=>x*y],
   ['Setup slack','Required · ns','Arrival · ns','Slack · ns',(x,y)=>x-y],
   ['Logical effort','g × h','Parasitic delay p','Delay · τ',(x,y)=>x+y],
   ['Parallel resistance','R₁ · Ω','R₂ · Ω','Equivalent · Ω',(x,y)=>x*y/(x+y)]];
  const area=stack();
  function show(i){
   const [,a,c,u,fn]=formulas[i],out=head(''),update=()=>{let x=x1.el.valueAsNumber,y=x2.el.valueAsNumber,z=fn(x,y);out.textContent=isFinite(z)&&(i===3||x>=0&&y>=0)?u+'  '+Number(z.toPrecision(8)):'Check the inputs'};
   const x1=field(a,100,update,0,'number'),x2=field(c,10,update,0,'number');area.replaceChildren(x1.wrap,x2.wrap,out);update()
  }
  show(0);wide('Engineering calculator',g('q150',stack(pick('Formula',formulas.map(a=>a[0]),0,show),area)))
 }
 function reference(){
  const list=stack(),q=field('Find a command, format or failure','',filter);
  function filter(){
   const has=x=>fmt(x.join(' ')).includes(fmt(q.el.value)),cmds=Lex150.rows.map((x,i)=>[x.topic,x.svrf,x.pvl,x.pxl,x.meaning,i]).filter(has);
   list.replaceChildren(...libraryCards.filter(has).map(([t,s,e,h])=>{const d=make('details','qBox');d.append(make('summary','',t+'  ·  '+s),pre(e),text(h));return d}),head(cmds.length+' command comparisons'),hint('Entries marked Look up are concept prompts. Confirm syntax against your licensed reference.'),table(['Concept','Calibre · SVRF','Pegasus · PVL','ICV · PXL'],cmds.map(([t,a,c,d,h,i])=>[b(t,()=>send('atlasCommand',i)),a,c,d])))
  }
  filter();return stack(spread(make('h1','','Engineering reference'),row(b('Calculator',calculator),b('Layer operations',jump('rulesNav')),b('GDS viewer',jump('gds')))),q.wrap,list)
 }
 const dayNo=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000);
 const historyLog=recall('studyLog',{}),intervals=recall('studyDue',{});
 function logAnswer(n,ok){
  const day=dayNo(),level=ok?Math.min(5,(intervals[n]?.level||0)+1):0;
  intervals[n]={level,due:day+[0,1,3,7,14,30][level]};
  historyLog[day]=(historyLog[day]||0)+1;savePref('studyLog',historyLog);savePref('studyDue',intervals)
 }
 const careers=['LVS engineer','PDK engineer','CAD automation','Physical design'],routes=[[0,1,2,3,4,9],[0,2,1,6,3,4,9],[5,0,1,7,8,9],[6,7,3,4,5,9]];
 let career=recall('pathChoice',0);
 function intelligence(){
  const day=dayNo(),ids=routes[career],pool=ids.flatMap(track),remaining=pool.length-solved(pool),due=pool.filter(q=>intervals[q.n]?.due<=day||(!intervals[q.n]&&review.has(q.n))).sort((a,b)=>(intervals[a.n]?.due||0)-(intervals[b.n]?.due||0));
  const next=due[0]||pending(pool),list=track(next.i),k=list.indexOf(next),practice=due.length?list[Math.max(0,k-1)]:list[Math.min(99,k+1)];
  const svg=S('svg',{viewBox:'-158 -125 316 250',class:'plusRadar',role:'img','aria-label':'Passed checkpoints by track. Counts listed alongside.'});
  const pt=(i,r)=>[Math.sin(i*Math.PI/5)*r,-Math.cos(i*Math.PI/5)*r];
  function ring(values,fill,stroke){svg.append(S('polygon',{points:values.map((v,i)=>pt(i,v).join(',')).join(' '),fill,stroke}))}
  for(let r=20;r<=100;r+=20)ring(tracks.map(()=>r),'none','#8899bb55');
  ring(tracks.map((_,i)=>solved(track(i))),'#35dec655','#35dec6');
  tracks.forEach((_,i)=>{let [x,y]=pt(i,115);svg.append(S('text',{x,y:y+4,'text-anchor':'middle',fill:'currentColor','font-size':10},['Rules','LVS','PDK','PEX','EMIR','CAD','Cells','PD','ML','ECO'][i]))});
  const heat=g('plusHeat',...Array.from({length:84},(_,i)=>{const n=day-83+i,v=historyLog[n]||0,a=make('span');a.style.opacity=v?Math.min(1,.38+v*.1):.1;a.title=new Date(n*86400000).toISOString().slice(0,10)+' · '+v+' checks';return a}));
  return stack(spread(make('h1','','Study plan'),pick('Career path',careers,career,i=>{career=i;savePref('pathChoice',i);draw()})),
   m(['Remaining',remaining],['At 6 min per check',round(remaining/10)+' h'],['Due now',due.length],['Checks today',historyLog[day]||0]),
   pair(box(head('Today’s practice'),meta(recall('weeklyScore',[])[0]===Math.floor((day+3)/7)?'Weekly score · '+recall('weeklyScore',[])[1]+' / 10':'Weekly assessment available'),text(due.length?'Retry a due check, then revisit a nearby example.':'Start with the next open checkpoint, then try a stretch question.'),b(code(next.n)+' · '+next.module.title,()=>learn(next),'play',true),b((due.length?'Reinforce':'Stretch')+' · '+code(practice.n),()=>learn(practice)),b('Weekly assessment',weekly),hint('Correct responses return after 1, 3, 7, 14 and 30 days. A miss resets the interval.')),box(head('Last 12 weeks'),heat,meta('Oldest to newest · brighter squares indicate more checks. Tracking starts with this update.'),head('Suggested prerequisites'),row(...ids.flatMap((i,j)=>[...(j?[meta('→')]:[]),b(tracks[i],()=>learn(pending(track(i))))])))),
   pair(box(head('Checkpoint coverage'),svg),box(head('Track progress'),...tracks.map((t,i)=>{const p=make('progress','plusProgress');p.max=100;const target=solved(track(i));p.value=target;if(!AppearancePrefs.still()&&!AppearancePrefs.eco()&&target){let start=performance.now();requestAnimationFrame(function grow(t){let u=Math.max(0,Math.min(1,(t-start)/450));p.value=target*(1-(1-u)**3);if(u<1&&p.isConnected)requestAnimationFrame(grow)})}p.setAttribute('aria-label',t);return stack(spread(big(t),meta(p.value+' / 100')),p)}))))
 }
 function weekly(){
  const week=Math.floor((dayNo()+3)/7),set=tracks.map((_,i)=>track(i)[(week*7+i*13)%100]),out=stack(),answers=[];
  const form=set.map(q=>{const f=field(code(q.n)+' · '+q.ask,'',()=>{});answers.push(f.el);return box(head(q.module.title),text(q.module.lesson),pre(q.module.evidence),f.wrap)});
  const submit=b('Grade assessment',()=>{
   if(answers.some(x=>!x.value.trim()))return toast('Answer all ten questions.');
   const missed=set.filter((q,i)=>{let ok=matches(q,answers[i].value);attempts[q.n]=(attempts[q.n]||0)+1;logAnswer(q.n,ok);if(ok)mark(q.key);else review.add(q.n);return !ok});
   persist();submit.disabled=true;savePref('weeklyScore',[week,10-missed.length]);if(page===10)draw();out.replaceChildren(head((10-missed.length)+' / 10 correct'),...missed.map(q=>b('Review '+code(q.n),()=>learn(q))))
  });
  wide('Weekly assessment',g('q150',stack(...form,submit,out)))
 }


 function record(key,value){notes.set(key,value);savePref('notes3',[...notes])}
 function ticketReview(id){
  const key='defect-'+id,states=['Triage','Reproduce','Patch in review','Retest','Closed'],priorities=['P0 · Blocker','P1 · High','P2 · Normal'];
  return box(head('Defect review'),row(pick('Priority',priorities,Number(notes.get(key+'p')??(id%3)),i=>record(key+'p',String(i))),pick('Workflow',states,Number(notes.get(key+'s')||0),i=>record(key+'s',String(i)))),text('Review the patch against a failing case and a clean control. Document the changed lines, regression risks and approval decision.'),notebook(key,'Code review and retest evidence'),b('Open comparison workspace',()=>go(9)))
 }
 function exportBook(){
  const lines=['# Chinta Rahul Reddy','## Signoff academy',...tracks.map((t,i)=>t+' · '+solved(track(i))+'/100'),'## Engineering projects'];
  M.desk.forEach((d,i)=>{const id=d.id,k='meridian-'+id+'-',count=solved(track(9).slice(i*5,i*5+5));if(starts[id]||count||notes.has(k+'0')||notes.has('defect-'+id)||notes.has(k+'1'))lines.push('### '+d.title,'Baseline checkpoints '+count+'/5 · Change order '+(done.has(key17(i))?'passed':'pending'),...['0','1'].map((v,j)=>(j?'Change':'Baseline')+' memo\n'+(notes.get(k+v)||'Pending')),'Review\n'+(notes.get('defect-'+id)||'Pending'))});
  save('Engineering-portfolio.md',lines.join('\n\n'))
 }
 function focusView(){document.documentElement.classList.toggle('plusFocus');leave.hidden=!document.documentElement.classList.contains('plusFocus')}
 const leave=b('Exit focus',focusView);leave.classList.add('plusLeave');leave.hidden=true;document.body.append(leave);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!leave.hidden&&!document.querySelector('dialog[open]'))focusView()});
 const rail=make('div','plusGrip'),shell=document.querySelector('.shell');
 rail.tabIndex=0;rail.setAttribute('role','separator');rail.setAttribute('aria-orientation','vertical');rail.setAttribute('aria-label','Resize sidebar');
 function resizeRail(n){const v=Math.max(228,Math.min(380,n));shell.style.setProperty('--rail-size',v+'px');rail.setAttribute('aria-valuenow',v);savePref('plusWidth',v)}
 if(recall('plusWidth',0))resizeRail(recall('plusWidth',0));
 rail.onpointerdown=e=>rail.setPointerCapture(e.pointerId);rail.onpointermove=e=>{if(rail.hasPointerCapture(e.pointerId))resizeRail(e.clientX)};
 rail.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();resizeRail(rail.getBoundingClientRect().right+(e.key==='ArrowLeft'?-12:12))}};
 $('side').append(rail);
 $('side').addEventListener('pointerover',e=>{const t=e.target.closest('.benchNav button');if(!t||t.contains(e.relatedTarget)||!AppearancePrefs.enabled('liquid')||AppearancePrefs.eco())return;for(const n of [t.previousElementSibling,t.nextElementSibling])if(n?.matches('button'))n.animate([{scale:'1'},{scale:'1.024'},{scale:'1'}],{duration:330})});
 const utilities=b('Tools',()=>wide('Quick tools',row(b('Workspace',()=>go(9)),b('Study plan',()=>go(10)),b('Reference',()=>go(11)),b('Calculator',()=>{closePop();calculator()}),b('Reading focus',()=>{closePop();focusView()}),b('Search',()=>{closePop();findAll()}))),'grid');
 utilities.classList.add('plusUtility');$('globalFind').after(utilities);


 const sections=[
 ['Workspace',['@home','Home','grid',()=>go(5)],['@bench','Engineering workspace','code',()=>go(9)],['@plan','Study plan','chart',()=>go(10)],['@ref','Reference desk','sheet',()=>go(11)],['@continue','Continue learning','play',()=>{const j=phases.findIndex((_,i)=>!phaseDone(i));if(j>=0&&cur.n===1&&!solved(data)&&!Object.keys(attempts).length)road(j);else learn(resume())}],'progress','*stars','*recent'],
 ['Learning academy',['@road','Learning roadmap','flow',()=>road()],'academyNav','finalNav','proNav','advancedNav'],
 ['Physical verification','pvNav','rulesNav','extractNav','matchingNav','hierarchyNav','qualNav'],
 ['PDK & design','pdkNav','ppaNav',['@cells','Standard cells','gates',topic(601)],['@physics','Device physics','wave',topic(351)],['@pd','Physical design','layers',topic(701)]],
 ['Reliability',['@pex','PEX','wave',topic(301)],['@esd','ESD','shield',topic(471)],['@emir','EMIR','chart',topic(441)],['@aging','Reliability & aging','history',topic(401)]],
 ['CAD & automation','projectsNav','fieldNav','workNav','runNav',['@reg','Regression infrastructure','terminal',()=>qualify(6)]],
 ['Industry projects','opNav',['@company','Virtual design company','chip',()=>go(7)],['@desk','Assignment desk','terminal',()=>go(3)],['@independent','Independent projects','sheet',()=>qualify(8)]],
 ['Tools & practice','gds','labs','debug',['@labs','Experiments','lab',()=>go(2)],'tools','flow'],
 ['Resource library','*all','*new','@folders','guide'],
 ['Career preparation','interview',['@revision','Revision','history',()=>go(4)],['@assessment','Assessment','chart',()=>road(Math.max(0,phases.findIndex((_,i)=>!phaseDone(i))))],['@portfolio','Portfolio','folder',()=>go(8)]]
 ];
 const sidebar=$('side').querySelector('.scroll'),groups=[],destinations=[],savedGroups=recall('sidebarGroups',{})||{};
 const folders=$('areas').parentElement;
 const navItems=sections.map(([title,...ids],i)=>{
  const panel=make('details','atlasGroup'),summary=make('summary','',title),inside=make('div','collection benchNav');
  summary.append(make('span','','›'));panel.append(summary,inside);groups.push(panel);
  panel.open=savedGroups[title]??i<2;
  panel.ontoggle=()=>{savedGroups[title]=panel.open;savePref('sidebarGroups',savedGroups)};
  for(const [j,id] of ids.entries()){
   if(id==='@folders'){inside.append(folders);continue}
   let el;
   if(Array.isArray(id)){
    const [key,name,ic,fn]=id;
    el=btn('',null,'',fn);el.id='hub'+key.slice(1);
    const badge=make('i');badge.innerHTML=icon(ic);el.append(badge,document.createTextNode(name));el.style.setProperty('--signal',colors[(i+j)%colors.length]);
   }else el=id[0]==='*'?document.querySelector('[data-nav="'+id.slice(1)+'"]'):$(id);
   inside.append(el);
   const name=Array.from(el.childNodes).filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
   el.dataset.navLabel=name;el.dataset.section=title;
   destinations.push(['Page',name,title,()=>el.click()])
  }
  return panel
 });
 sidebar.replaceChildren(...navItems);
 const trail=make('nav','atlasTrail');trail.setAttribute('aria-label','Breadcrumb');document.querySelector('header').after(trail);
 const topBtn=btn('Top','chevron','btn atlasTop',()=>window.scrollTo({top:0,behavior:AppearancePrefs.still()?'instant':'smooth'}));
 topBtn.hidden=true;document.body.append(topBtn);
 window.addEventListener('scroll',()=>topBtn.hidden=scrollY<550,{passive:true});
 let lastPath='';
 function path(){
  const chosenBtn=sidebar.querySelector('button.selected');
  const parent=chosenBtn?.closest('details');
  const title=chosenBtn?.dataset.navLabel||groupNames[chosenBtn?.dataset.folder]||'Library';
  const section=chosenBtn?.dataset.section||'Resource library';
  const sub=chosenBtn?.id==='finalNav'?(page===1?tracks[cur.i]+' '+code(cur.n):labels[page]):'';
  const name=[section,title,sub].join('/');
  if(lastPath===name)return;
  lastPath=name;trail.hidden=title==='Home';
  groups.forEach(p=>p.classList.toggle('current',p===parent));
  const reveal=()=>{parent.open=true;if(innerWidth<=990)mobile(true);else if(document.documentElement.classList.contains('railHidden'))$('railToggle').click();parent.querySelector('summary').focus()};
  trail.replaceChildren(btn('Home',null,'',jump('hubhome')),meta('›'),btn(section,null,'',reveal),meta('›'),big(title),...(sub?[meta('›'),meta(sub)]:[]))
 }
 new MutationObserver(path).observe(sidebar,{subtree:true,attributeFilter:['class']});
 const send=(name,detail)=>window.dispatchEvent(new CustomEvent(name,{detail}));
 function findAll(){
  if(busy)return;
  const db=[...destinations,['Tool','Engineering calculator','RC delay IR drop setup slack sheet resistance',calculator],['Tool','Step debugger','Practice script and variables',()=>debuggerPanel(files[active])]],filter=make('select'),input=make('input'),count=meta(''),list=g('atlasResults');
  input.type='search';input.placeholder='Try enclosure, Python, LVS or #101';input.setAttribute('aria-label','Search everything');
  filter.setAttribute('aria-label','Search category');count.setAttribute('aria-live','polite');
  libraryCards.forEach(([t,h],i)=>db.push(['Reference',t,h,()=>{go(11);const d=root.querySelectorAll('details')[i];if(d){d.open=true;d.scrollIntoView({block:'center'})}}]));
  phases.forEach(([t,obj],i)=>db.push(['Roadmap',t,obj,()=>road(i)]));
  Lex150.rows.forEach((x,i)=>db.push(['Command',x.topic,[x.family,x.svrf,x.pvl,x.pxl,x.meaning].join(' '),()=>send('atlasCommand',i)]));
  M.desk.forEach(d=>db.push(['Assignment',d.title,d.team+' '+d.brief,()=>office(d.id-1)]));
  projects15.forEach(p=>db.push(['Project',p.title,p.track,()=>openProjects15(p.id)]));
  E.specs.forEach((s,i)=>db.push(['Experiment',s.name,s.goal,()=>lab(i)]));
  rows.forEach(r=>db.push(['Package',titleOf(r),[r.area,r.tool,r.language,r.description,r.path].join(' '),()=>showPackage(r)]));
  data.forEach(q=>db.push(['Course',code(q.n)+' · '+q.module.title,tracks[q.i]+' '+q.ask+' '+q.module.lesson,()=>learn(q)]));
  seed.pro16.tracks.forEach((t,i)=>t.modules.forEach((u,j)=>db.push(['Studio',u.title,u.lesson,()=>send('atlasStudio',i*50+j*5)])));
  seed.advanced.tracks.forEach(t=>t.lessons.forEach(q=>db.push(['Case',q.title,'Advanced PV '+q.n,()=>send('atlasCase',q.n)])));
  for(const x of ['All',...new Set(db.map(r=>r[0]))])filter.add(new Option(x,x));
  const indexed=db.map(([type,title,body,fn])=>({type,title,body,fn,key:fmt([type,title,body].join(' '))}));
  function results(limit=30){
   const q=fmt(input.value),words=q.split(' ');
   const hits=indexed.filter(x=>(filter.value==='All'||x.type===filter.value)&&words.every(w=>x.key.includes(w)));
   if(q)hits.sort((a,b)=>Number(fmt(b.title).includes(q))-Number(fmt(a.title).includes(q)));
   count.textContent=hits.length?hits.length+' results':'No results. Try fewer words or another category.';
   list.replaceChildren(...hits.slice(0,limit).map(x=>{
    const el=btn('',null,'atlasResult',()=>{closePop();if(!$('appearanceView').hidden)$('settingsBack').click();x.fn()});
    el.append(meta(x.type),big(x.title),text(x.body.slice(0,135)));return el
   }));
   if(hits.length>limit)list.append(b('Show more',()=>results(limit+40),'plus'))
  }
  filter.onchange=input.oninput=()=>results();
  input.onkeydown=e=>{if(e.key==='Enter')list.querySelector('button')?.click()};
  results();wide('Search everything',g('q150 atlasFind',row(input,filter),count,list));input.focus()
 }
 $('globalFind').onclick=findAll;
 document.addEventListener('keydown',e=>{
  if(busy||$('popup').open)return;
  const k=e.key.toLowerCase(),typing=e.target.closest('input,textarea,select,[contenteditable]');
  const fn=(e.ctrlKey||e.metaKey)&&k==='k'||!typing&&k==='/'?findAll:!typing&&e.altKey?({h:jump('hubhome'),l:jump('extractNav'),r:jump('runNav'),g:jump('gds'),p:jump('progress')})[k]:null;
  if(fn){e.preventDefault();e.stopImmediatePropagation();fn()}
 },true);
 $('hubbackup').onclick=progressPanel;

 $('brandHome').onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  if(busy)return;
  $('settingsHome').click();
  try{history.replaceState(history.state,'','#home')}catch{location.hash='#home'}
 };
 $('finalNav').onclick=()=>go(0);window.addEventListener('resume17',()=>learn(resume()));
 function route(){
  const h=location.hash,a=h.match(/^#v17\/(\d{1,4})$/),j=h.match(/^#v17\/ticket\/(\d{1,2})$/),l=h.match(/^#v17\/lab\/(\d)$/);
  if(a&&valid(+a[1]))learn(data[+a[1]-1]);
  else if(j&&M.desk[j[1]-1])office(j[1]-1);
  else if(l&&E.specs[l[1]-1])lab(l[1]-1);
  else if(h==='#v17')go(0);else if(!h||h==='#home'||h==='#appearance')go(5)
 }
 route();path();window.addEventListener('hashchange',route)
})();

