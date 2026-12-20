'use strict';
const Department40=(()=>{
 const ok=(yes,message)=>{if(!yes)throw Error(message)},clone=v=>structuredClone(v),pad=(n,d=2)=>String(n).padStart(d,'0');
 function random(seed){let s=seed>>>0;return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)}
 function shuffled(items,r){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 const range=n=>Array.from({length:n},(_,i)=>i);
 const sites=[
 ['vGA','Gate input via'],['cGA','Gate contact'],['vLower','Lower output via'],['vUpper','Upper output via'],
 ['vTP','Well tie via'],['cTN','Substrate contact'],['cTP','Well contact'],['vTN','Substrate via'],
 ['mGA','Input landing metal'],['spine','Output trunk']
 ];
 function inject(clean,seed,amount){
  const r=random(seed),all=[...sites,['link','Bridge two M2 tracks'],['aN','N diffusion height'],['gA','Gate A length']];
  const layout=clone(clean),keys=shuffled(all,r).slice(0,amount);
  for(const [id] of keys){
   const find=layout.shapes.find(x=>x.id===id);
   if(id==='link')layout.shapes.push({id,layer:12,box:[270,830,338,1025]});
   else if(id==='aN')find.box[3]-=35;
   else if(id==='gA')find.box[2]+=20;
   else layout.shapes=layout.shapes.filter(x=>x.id!==id)
  }
  return {layout,keys}
 }
 function differences(a,b){
  const diff=(items,current,key,kind)=>{
   const old=new Map(items.map(x=>[x[key],x])),now=new Map(current.map(x=>[x[key],x]));
   return [...new Set([...old.keys(),...now.keys()])].filter(id=>JSON.stringify(old.get(id))!==JSON.stringify(now.get(id))).map(id=>({id,kind,old:old.get(id),now:now.get(id),key}))
  };
  return [...diff(a.shapes,b.shapes,'id','shapes'),...diff(a.labels,b.labels,'name','labels')]
 }
 function revert(layout,changes){
  const a=clone(layout);
  for(const c of changes){
   a[c.kind]=a[c.kind].filter(x=>x[c.key]!==c.id);
   if(c.old)a[c.kind].push(clone(c.old))
  }
  return a
 }
 function analyze(golden,layout,reference){
  const delta=differences(golden,layout);
  ok(delta.length<=60,'Use a related baseline with at most 60 changed shapes or labels.');
  function assess(changes){
   try{const z=Extract9.extract(revert(layout,changes),reference);return {status:z.status,n:z.issues.length,first:z.issues[0]?.message||z.status}}
   catch(e){return {status:'Error',n:null,first:e.message}}
  }
  const now=assess([]),scores=delta.map(d=>({...d,after:assess([d])}));
  let minimum=[];
  if(now.status!=='Match'&&assess(delta).status==='Match'){
   minimum=[...delta];
   for(const d of delta){const rest=minimum.filter(x=>x!==d);if(assess(rest).status==='Match')minimum=rest}
  }
  return {now,scores,minimum}
 }
 const missionNames=sites.map(([,label])=>label);
 function brief(n){
  ok(Number.isInteger(n)&&n>=1&&n<=50,'Choose assignment 1–50.');
  const level=1+Math.floor((n-1)/10),size=500+50*(level-1),fail=n===1?73:40+level*32+(n*13)%37;
  const rng=random(n*837121),keys=shuffled(range(10).filter(x=>x!==(n-1)%10),rng);
  keys.unshift((n-1)%10);
  const choices=keys.slice(0,Math.min(10,level+4)).map((idx,i)=>{
   const [id,label]=sites[idx],layer=id[0]==='m'||id==='spine'?10:id[0]==='c'?6:11;
   return {id,label,layer,alias:31+(n%5)*12+i}
  });
  const faults=choices.slice(0,level);
  const mix=shuffled(choices,rng);
  function changed(k){
   const j=faults.indexOf(k);
   if(level===1||level===2&&j===0||level===3&&(j+n)%3===0)return 'IGNORE';
   const other=[6,10,11].filter(v=>v!==k.layer);
   return Extract9.layers[other[(n+j)%2]]
  }
  const deck=wrong=>mix.map(k=>'MAP '+k.alias+' '+(wrong&&faults.includes(k)?changed(k):Extract9.layers[k.layer])).join('\n');
  const ord=shuffled(range(size),rng),mapping=[];
  ord.forEach((i,pos)=>{
   const pick=pos<fail?[faults[pos%level]]:[mix.filter(k=>!faults.includes(k))[pos%(mix.length-level)]];
   if(pos<fail&&level>1&&pos%4===3)pick.push(faults[(pos+1)%level]);
   mapping[i]=pick
  });
  return {n,level,size,fail,mapping,choices:mix,faults,id:'PV'+pad(n),name:missionNames[(n-1)%10]+' · '+['Single omission','Paired faults','Shared symptoms','Four-way isolation','Release audit'][level-1],hours:48-6*(level-1),initial:deck(true),gold:deck(false)}
 }
 function parseDeck(m,raw){
  ok(typeof raw==='string'&&raw.length<6000,'Use a small map file.');
  const map=new Map();
  raw.split(/\r?\n/).forEach((line,i)=>{
   const text=line.split('#')[0].trim();if(!text)return;
   const match=text.match(/^MAP\s+(\d+)\s+(IGNORE|VIA1|CONT|M1)$/);
   ok(match,'Line '+(i+1)+' · Expected MAP number VIA1, CONT, M1 or IGNORE.');
   const alias=+match[1];ok(!map.has(alias)&&m.choices.some(x=>x.alias===alias),'Unknown or duplicate map on line '+(i+1)+'.');
   map.set(alias,{VIA1:11,CONT:6,M1:10,IGNORE:0}[match[2]])
  });ok(map.size===m.choices.length,'Include every listed map exactly once.');return map
 }
 function cell(templates,m,i){
  const t=BenchX.caseAt(templates,1+(i*37+m.n*23)%120),id=m.id+'_C'+pad(i+1,3),clean=t.clean;
  clean.name=id;
  const dx=(i%11)*3,dy=Math.floor(i/11)*2;
  for(const a of clean.shapes)a.box=a.box.map((v,k)=>v+(k%2?dy:dx));
  for(const p of clean.labels){p.at[0]+=dx;p.at[1]+=dy}
  const raw=Object.fromEntries(m.mapping[i].map(c=>[c.id,c.alias]));
  return {id,reference:t.reference.replaceAll(t.id,id),clean,raw,base:t.base}
 }
 function evaluate(t,map){
  const shapes=t.clean.shapes.map(s=>t.raw[s.id]?{...s,layer:map.get(t.raw[s.id])}:s).filter(x=>x.layer);
  const layout={...t.clean,shapes};
  try{return {layout,z:Extract9.extract(layout,t.reference)}}catch(e){return {layout,z:{status:'Review',issues:[{kind:'Extraction',message:e.message}],spice:''}}}
 }
 function run(templates,m,src){
  const map=parseDeck(m,src);
  return range(m.size).map(i=>{
   const t=cell(templates,m,i),{z}=evaluate(t,map);
   return {id:t.id,index:i,base:t.base,aliases:Object.values(t.raw),expected:false,observed:z.status!=='Match',issue:z.issues[0]?.kind||z.status,detail:z.issues.map(x=>x.message).join(' | '),count:z.issues.length}
  })
 }
 function releaseFiles(templates,m,rows,deck){
  const files={},map=parseDeck(m,deck);
  for(const row of rows){
   const t=cell(templates,m,row.index),{z}=evaluate(t,map),p='cells/'+t.id+'/';
   files[p+'layout.gds']=Extract9.gds(t.clean,t.raw);
   files[p+'reference.sp']=t.reference;
   files[p+'extracted.sp']=z.spice||'* Extraction failed. See run.log\n';
   files[p+'run.log']=t.id+' '+z.status+'\n'+z.issues.map(x=>x.kind+'  '+x.message).join('\n')+'\n'
  }
  files['candidate.csv']=BenchX.benchCsv(rows);files['release.map']=deck.trimEnd()+'\n';
  files['contract.csv']='stream_layer,role,required\n'+m.choices.map(x=>[x.alias,x.label,Extract9.layers[x.layer]].join(',')).join('\n')+'\n';
  files['run.log']=rows.map(x=>x.id+' '+(x.observed?'ERROR':'PASS')+' '+x.issue+' '+x.detail).join('\n')+'\n';
  return files
 }
 function grade(m,initial,after,answers){
  const ids=new Set(answers.aliases),target=m.faults.map(x=>x.alias),corr=target.filter(k=>ids.has(k)).length;
  const correct=Math.max(0,corr-(ids.size-corr)),map=parseDeck(m,answers.code);
  const failed=after.filter(x=>x.observed),clean=failed.length===0&&m.choices.every(x=>map.get(x.alias)===x.layer);
  const affected=initial.filter(x=>x.observed);
  const tests=new Set(answers.tests.trim().split(/[\s,]+/).map(x=>x.toUpperCase())),selected=initial.filter(x=>tests.has(x.id));
  const witnesses=target.filter(k=>selected.some(x=>x.observed&&x.aliases.includes(k)));
  const control=selected.some(x=>!x.observed),valid=tests.size===selected.length;
  let auto=false;
  try{auto=BenchX.auditScript(answers.csv,initial).pass}catch{}
  const evidence=answers.notes.toUpperCase(),cited=affected.some(x=>evidence.split(/\W+/).includes(x.id)),count=new RegExp('\\b'+affected.length+'\\b').test(evidence);
  const reasons=target.every(x=>new RegExp('\\b'+x+'\\b').test(evidence)),terms=m.faults.every(x=>evidence.includes(Extract9.layers[x.layer]));
  const scores=[Math.floor(20*correct/target.length),clean?25:0,auto?20:0,valid?Math.floor(10*witnesses.length/target.length)+(control?5:0):0,(cited?5:0)+(count?5:0),(reasons?5:0)+(terms?5:0)];
  return {scores,score:scores.reduce((a,b)=>a+b,0),failed:failed.length,clean,auto,control,valid,coverage:witnesses.length}
 }
 return {ok,clone,pad,range,random,shuffled,sites,inject,differences,revert,analyze,brief,parseDeck,cell,evaluate,run,releaseFiles,grade}
})();

