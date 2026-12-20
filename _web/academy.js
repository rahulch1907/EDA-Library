'use strict';
const course12=seed.academy12,lessons12=seed.rows.filter(r=>r.v12);
const chapters12=course12.chapters,location12=recall('course-location',[]),paper12=new Map();
const state12={ch:Number.isInteger(location12?.[0])&&chapters12[location12[0]]?location12[0]:0,index:Number.isInteger(location12?.[1])&&location12[1]>=0&&location12[1]<7?location12[1]:0,tab:'Calculate',lang:'Python'};
const list12=ch=>chapters12[ch].names.map(n=>lessons12.find(r=>r.name===n));
const score12=r=>Number(done.has('academy-num-'+r.name))+Number(done.has('academy-code-'+r.name));
const complete12=ch=>list12(ch).filter(r=>score12(r)===2).length;
const digits12=n=>String(n).padStart(2,'0');
const reviewKey12=i=>'academy-review-'+i;
const line12=(x,cls='')=>make('p','aLine12 '+cls,x);
const cue12=(x,fn,cls='')=>btn(x,null,'aCue12 '+cls,fn);
const fields12=row=>Object.entries(row).map(([k,v])=>k+' = '+v).join('    ');
const tools12={hierarchy:['Hierarchical LVS',()=>openHierarchy10()],pv:['PV studio',()=>openPV7()],rules:['Runset studio',()=>openRules8()],extract:['LVS extraction',()=>openExtract9()],matching:['Device matching',()=>openMatching11()],run:['Run center',()=>openRun4()]};
function archive12(){
 const bytes=Uint8Array.from(atob(course12.archive),ch=>ch.charCodeAt(0));
 downloadBlob(new Blob([bytes],{type:'application/zip'}),'PV_Academy_v12.zip')
}
function guide12(){
 wide('Using PV Academy',block('Start in the browser','Choose a chapter and a lab. Calculate the signed result for two inputs, then write the general formula. A filled checkmark means you have passed both. View the solution or scripts at any time.'),
 block('Review a chapter','Classify six examples and diagnose one incident. Correct all seven decisions to earn the review checkmark. Use the feedback to revisit a lesson, then download the review as Markdown.'),
 block('Keep your progress','My progress exports your completed checks, notes and stars. Unfinished answers stay in this tab. Use a backup to move between the website, disk and WSL editions.'),
 block('Run scripts in Ubuntu','Extract the Academy ZIP, then open the PV_Academy folder in your terminal. The commands below run the supplied checks. The course uses synthetic counts and measurements for training.'),
 textBox('Start with Python, then try all three languages','python3 practice.py --chapter 1 --language python\npython3 practice.py --report results.csv'),
 bar(action('Academy ZIP',archive12,'down',true),action('Guide',()=>fileSave('ACADEMY_GUIDE.md',course12.guide),'sheet'),action('My progress',progressPanel,'chart')))
}
function openAcademy12(name){
 if(busy)return;
 mobile(false);closePop();
 for(const id of ['fieldView','projectsView','catalogView','runView','pdkView','ppaView','pvView','rulesView','extractView','hierarchyView','matchingView'])$(id).hidden=true;
 document.querySelectorAll('[data-nav],#areas button,.benchNav button').forEach(b=>b.classList.remove('selected'));
 $('academyView').hidden=false;$('academyNav').classList.add('selected');
 const r=lessons12.find(row=>row.name===name);
 if(r)Object.assign(state12,{ch:r.academy.chapter,index:r.academy.ordinal,tab:'Calculate'});
 draw12();window.scrollTo(0,0)
}
function move12(ch,index,tab='Calculate'){
 closePop();
 Object.assign(state12,{ch,index,tab});savePref('course-location',[ch,index]);
 draw12();window.scrollTo(0,0)
}
function jump12(){
 const grid=make('div','aChooser12');
 chapters12.forEach((c,i)=>{
  const b=cue12('',()=>move12(i,0)),n=complete12(i);
  b.append(make('small','',digits12(i+1)+'   /   '+(i===9?'PEX + Reliability':c.area)),make('strong','',c.title),line12(c.goal),make('small','',n+' of 6 labs complete'+(done.has(reviewKey12(i))?'  ·  Review passed':'')));
  if(i===state12.ch)b.setAttribute('aria-current','step');
  grid.append(b)
 });
 wide('All 10 chapters',paragraph('36 LVS labs  ·  18 DRC labs  ·  6 PEX and reliability labs'),grid)
}
function left12(ch,index){
 const nav=make('nav','rPanel aList12');nav.setAttribute('aria-label','Chapter lessons');
 const count=make('span','aProgress12');
 const header=make('div','rPanelTop');header.append(make('strong','','Lessons'),count);nav.append(header);
 function mark(b,i){
  if(index===i)b.setAttribute('aria-current','step');
  nav.append(b)
 }
 list12(ch).forEach((r,i)=>{
  const b=cue12('',()=>move12(ch,i));
  b.append(make('span','aNum12',digits12(i+1)),make('span','',r.title),make('span','aTick12'));mark(b,i)
 });
 const b=cue12('',()=>move12(ch,6),'aLast12');
 b.append(make('span','aNum12','★'),make('span','','Chapter review'),make('span','aTick12'));mark(b,6);
 const [title,fn]=tools12[chapters12[ch].tool];
 nav.append(btn(title,'layers','textBtn',fn));
 return nav
}
function refresh12(){
 const i=state12.ch,root=$('academyView'),n=complete12(i),list=list12(i);
 root.querySelector('.aProgress12').textContent=n+' / 6';
 root.querySelectorAll('.aTick12').forEach((tick,j)=>{
  const k=j===6?2*Number(done.has(reviewKey12(i))):score12(list[j]);
  const label=k===2?'Passed':k===1?'One of two passed':'To do';
  tick.title=label;tick.setAttribute('aria-label',label);
  tick.textContent=k===2?'✓':k===1?'◐':'';
  tick.dataset.score=k
 });
 root.querySelector('.aTotal12').textContent=lessons12.filter(r=>score12(r)===2).length+' / 60 labs';
}
function pass12(k){
 done.add(k);savePref('done3',[...done]);refresh12()
}
function fieldTable12(r){
 const [a,,b]=inputs12(r);
 return table5(['Field','Original','Challenge'],r.academy.fields.map(k=>[make('code','',k),a[k],b[k]]))
}
function next12(r){
 const {chapter:i,ordinal:j}=r.academy;
 return action(j===5?'Chapter review':'Next lesson',()=>move12(i,j+1),'play')
}
function calc12(r,data){
 const box=make('form','aStack12'),entry=make('div','aInputs12'),out=make('div','aFeedback12');
 out.setAttribute('role','status');
 const fields=['Original','Challenge'].map((name,i)=>{
  const label=make('label','aLabel12'),x=make('input');
  x.type='text';x.autocomplete='off';x.maxLength=19;x.placeholder='Signed integer';
  x.setAttribute('aria-label',name+' result');x.value=data.values[i];
  x.oninput=()=>{out.replaceChildren();data.values[i]=x.value;fields.forEach(f=>f.removeAttribute('aria-invalid'))};
  label.append(make('span','',name+' ('+r.academy.unit+')'),x);entry.append(label);return x
 });
 const submit=action('Check answers',null,'check',true);submit.type='submit';
 const hint=btn('Hint','help','textBtn',()=>popup('Hint',paragraph(r.why)));hint.type='button';
 box.onsubmit=e=>{
  e.preventDefault();out.replaceChildren();
  const flags=fields.map((f,i)=>{
   const raw=f.value.trim(),valid=/^[+-]?\d+$/.test(raw)&&Number.isSafeInteger(Number(raw));
   const ok=valid&&Number(raw)===r.academy.results[i*2];f.setAttribute('aria-invalid',String(!ok));
   const text=(i?'Challenge':'Original')+(ok?' correct':valid?' needs another look':' needs an integer');
   out.append(status4(ok?'match':'error',text));return ok
  });
  if(flags.every(Boolean)){
   pass12('academy-num-'+r.name);
   const go=action('Try the formula',()=>tab12('Formula'),'code');go.type='button';out.append(go)
  }else out.append(line12(r.why))
 };
 box.append(fieldTable12(r),entry,bar(submit,hint),out);
 return box
}
function formulaEditor12(r,data){
 const box=make('div','aStack12'),x=make('textarea','aFormula12'),out=make('div','aStack12'),tokens=bar();
 x.setAttribute('aria-label','Your formula');x.spellcheck=false;x.maxLength=460;x.rows=3;
 x.placeholder='Use the field names to calculate the result';x.value=data.expr;out.setAttribute('aria-live','polite');
 x.oninput=()=>{data.expr=x.value;out.replaceChildren()};
 for(const k of r.academy.fields)tokens.append(cue12(k,()=>{x.setRangeText(k,x.selectionStart,x.selectionEnd,'end');x.focus();x.oninput()},'aToken12'));
 function check(){
  out.replaceChildren();
  try{
   const z=testFormula12(r,x.value),count=z.results.filter(t=>t.pass).length;
   out.append(bar(status4(z.pass?'match':'error',count+' / '+z.results.length+' checks passed')));
   if(z.pass){pass12('academy-code-'+r.name);out.firstChild.append(next12(r))}
   else{
    const first=z.results.find(t=>!t.pass);
    out.append(line12(first.label+' gave '+first.actual+'. Expected '+first.expected+' '+r.academy.unit+'.'),make('code','aEvidence12',fields12(first.row)))
   }
   out.append(table5(['Example','Your result','Expected'],z.results.map(t=>[t.label,t.actual,t.expected])))
  }catch(e){out.append(line12(e.message,'aWarn12'))}
 }
 x.onkeydown=e=>{if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();check()}};
 box.append(tokens,x,bar(action('Test formula',check,'play',true),btn('Clear',null,'textBtn',()=>{x.value='';x.oninput();x.focus()})),
 reveal('Formula syntax and inputs',line12('Write one expression. Use +, − (type -), *, // for floor division, parentheses, max, min, abs and when. Comparisons return 1 or 0. Each variation adjusts one input to check your arithmetic.'),
 make('code','aEvidence12','max(0, limit - measured)\nwhen(count >= 2, count * width, width)\n(area * percent + 99) // 100'),fieldTable12(r)),out);
 return box
}
function scripts12(r){
 const {lang}=state12,k={Python:'py',Tcl:'tcl',Bash:'sh'}[lang],sample=['sample.json','corrected.json','challenge.json'];
 const commands=inputs12(r).map((row,i)=>(lang==='Python'?'python3 check.py '+sample[i]:(lang==='Tcl'?'tclsh check.tcl ':'bash check.sh ')+r.academy.fields.map(f=>row[f]).join(' '))+'    # '+r.academy.results[i]+' '+r.academy.unit);
 const box=make('div','aStack12');
 box.append(segment8('Language',['Python','Tcl','Bash'].map(t=>[t,t]),lang,t=>{state12.lang=t;tab12('Scripts')}),
 line12('Run from the lesson folder in Ubuntu. '+(lang==='Python'?'Each command reads one JSON file.':'Pass whole numbers in this order. '+r.academy.fields.join(', ')+'.')),
 textBox('Original, corrected and challenge',commands.join('\n')),textBox('check.'+k,r.texts['check.'+k]),
 bar(action('Lesson files',()=>showPackage(r,'Files'),'folder'),action('Queue Python',()=>launchSelection([r]),'terminal')));
 return box
}
function solution12(r){
 const box=make('div','aStack12');
 box.append(line12(r.why),make('code','aEvidence12',r.academy.formula));
 r.academy.worked.forEach((x,i)=>{const part=make('div','aWork12');part.append(make('strong','',['Original','Corrected','Challenge'][i]),make('code','',x));box.append(part)});
 box.append(reveal('Compare all three inputs',table5(['Field','Original','Corrected','Challenge'],r.academy.fields.map(k=>[k,...inputs12(r).map(row=>row[k])]))),line12(r.action),
 bar(action('Edit inputs',()=>caseLab(r,true),'bug'),action('Interview question',()=>interview(r),'help'),next12(r)));return box
}
function tab12(tab){
 const {ch,index}=state12;state12.tab=tab;
 $('academyView').querySelector('.aFocus12').replaceWith(lesson12(list12(ch)[index]))
}
function lesson12(r){
 const panel=make('section','rPanel aFocus12'),tab=state12.tab,head=make('div','rPanelTop');
 if(!paper12.has(r.name))paper12.set(r.name,{values:['',''],expr:''});
 const data=paper12.get(r.name);
 const label=make('small','aTag12',r.area+'  /  LAB '+digits12(r.academy.ordinal+1));
 head.append(label,btn('Notes','sheet','textBtn',()=>showPackage(r,'Notes')));
 panel.append(head,make('h2','',r.title),line12(r.scope),segment8('Lesson mode',['Calculate','Formula','Scripts','Solution'].map(t=>[t,t]),tab,tab12),
 ({Calculate:calc12,Formula:formulaEditor12,Scripts:scripts12,Solution:solution12})[tab](r,data));
 return panel
}
function review12(ch){
 const c=chapters12[ch],ticket=c.incident,key=reviewKey12(ch),set=reviewSet12(list12(ch),ch);
 if(!paper12.has(key))paper12.set(key,{flags:Array(6).fill(false),choice:-1});
 const response=paper12.get(key),panel=make('section','rPanel aFocus12'),out=make('div','aStack12');
 out.setAttribute('aria-live','polite');
 panel.append(make('small','aTag12','CHAPTER REVIEW  /  7 DECISIONS'),make('h2','','Which results need investigation?'),line12('Select every check with a nonzero result, including negative differences. Leave zero results clear. Then diagnose the incident below.'));
 set.forEach(({r,row},i)=>{
  const label=make('label','aReview12'),tick=make('input'),body=make('span','');
  tick.type='checkbox';tick.checked=response.flags[i];tick.onchange=()=>{response.flags[i]=tick.checked;out.replaceChildren()};
  body.append(make('strong','',r.title),line12(r.scope),make('code','',fields12(row)));
  label.append(tick,body);panel.append(label)
 });
 panel.append(make('small','aTag12','INCIDENT '+digits12(ch+1)),make('h2','',ticket.title),make('pre','aEvidence12',ticket.evidence),line12(ticket.ask));
 ticket.options.forEach((text,i)=>{
  const label=make('label','aReview12'),tick=make('input');
  tick.type='radio';tick.name='incident12';tick.checked=response.choice===i;
  tick.onchange=()=>{response.choice=i;out.replaceChildren()};label.append(tick,make('span','',text));panel.append(label)
 });
 function grade(){
  out.replaceChildren();
  if(response.choice<0){out.append(line12('Choose a diagnosis before submitting.','aWarn12'));return}
  const decisions=set.map(({metric},i)=>response.flags[i]===(metric!==0)),solved=response.choice===ticket.correct;
  const good=decisions.filter(Boolean).length+Number(solved);
  if(good===7)pass12(key);
  const report=['# '+c.title,'Score '+good+' / 7',c.story];
  out.append(bar(status4(good===7?'match':'error',good+' / 7 correct')),line12(solved?ticket.reason:'Review your diagnosis. '+ticket.reason),line12(ticket.verify));
  const rows=set.map(({r,row,metric},i)=>{
   const tag=response.flags[i]?'Investigate':'Clear';
   report.push('## '+r.title,fields12(row),'Your decision — '+tag+'. Expected result — '+metric+' '+r.academy.unit+'. '+(decisions[i]?'Correct.':'Review this decision.'),r.why,r.action);
   return [btn(r.title,null,'textBtn',()=>move12(ch,i,'Solution')),metric+' '+r.academy.unit,status4(decisions[i]?'match':'error',decisions[i]?'Correct':'Revisit')]
  });
  report.push('## '+ticket.title,'    '+ticket.evidence.split('\n').join('\n    '),ticket.ask,'Your diagnosis — '+ticket.options[response.choice],'Expected — '+ticket.options[ticket.correct],ticket.reason,ticket.verify,c.wrap);
  out.append(table5(['Open solution','Result','Decision'],rows),line12(c.wrap),bar(action('Save review',()=>fileSave('PV-review-'+digits12(ch+1)+'.md',report.join('\n\n')+'\n'),'down'),ch===9?action('My progress',progressPanel,'chart'):action('Next chapter',()=>move12(ch+1,0),'play')))
 }
 panel.append(bar(action('Grade review',grade,'check',true),btn('Start again',null,'textBtn',()=>{paper12.delete(key);move12(ch,6)})),out);
 return panel
}
function draw12(){
 const {ch,index}=state12,c=chapters12[ch],root=$('academyView'),crumb=make('div','rTitle'),head=make('div','rHeading');
 crumb.append(btn('Library','grid','textBtn',()=>navigate('all')),make('span','','/'),make('span','','Physical verification'));
 head.append(bar(make('h1','','PV Academy'),btn('','chart','textBtn aTotal12',progressPanel)),bar(btn('Guide','help','textBtn',guide12),action('All chapters',jump12,'list'),action('Academy ZIP',archive12,'down',true)));
 const banner=make('section','rsGoal8 aGoal12'),info=make('div','aBrief12'),title=make('div','aStep12');
 const change=i=>{const b=btn(i<ch?'Previous':'Next',null,'textBtn',()=>move12(i,0));b.setAttribute('aria-label',i<ch?'Previous chapter':'Next chapter');return b};
 title.append(make('span','',digits12(ch+1)+' / 10'),make('strong','',c.title));
 info.append(title,line12(c.goal));
 const nav=bar();if(ch>0)nav.append(change(ch-1));nav.append(btn('Case brief','sheet','textBtn',()=>popup(c.title,paragraph(c.story),block('What to keep',c.wrap),action('Chapter files',archive12,'down'))));if(ch<9)nav.append(change(ch+1));
 banner.append(info,nav);
 const body=make('div','aBody12');body.append(left12(ch,index),index===6?review12(ch):lesson12(list12(ch)[index]));
 const foot=make('div','pdFooter');foot.append(make('small','','Synthetic training data · 10 chapters · 60 labs'),bar(btn('Queue 60 Python labs','terminal','textBtn',()=>launchSelection(lessons12)),btn('Device matching','gates','textBtn',openMatching11)));
 root.replaceChildren(crumb,head,banner,body,foot);refresh12()
}
$('academyNav').onclick=()=>openAcademy12();
$('search').addEventListener('focus',()=>{if(!$('academyView').hidden)navigate('all')});

