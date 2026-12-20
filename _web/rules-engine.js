'use strict';
// Finite rectangle algebra for teaching. Parse only the explicit grammar below.
function createRules8(){
 const check=(yes,why)=>{if(!yes)throw Error(why)};
 const area=boxes=>boxes.reduce((a,[x,y,u,v])=>a+(u-x)*(v-y),0);
 const axis=(boxes,i)=>[...new Set(boxes.flatMap(b=>[b[i],b[i+2]]))].sort((a,b)=>a-b);
 const hit=(a,b)=>[0,1].map(i=>Math.min(a[i+2],b[i+2])-Math.max(a[i],b[i]));
 const cross=(a,b)=>hit(a,b).every(x=>x>0);
 const link=(a,b)=>{const [u,v]=hit(a,b);return u>=0&&v>=0&&(u||v)};
 function combine(a,b,op){
  const boxes=a.concat(b),X=axis(boxes,0),Y=axis(boxes,1),out=[];
  const at=(items,x,y)=>items.some(([l,d,r,u])=>l<=x&&x<r&&d<=y&&y<u);
  let prev=new Map();
  for(let j=0;j<Y.length-1;j++){
   const y=Y[j],next=new Map();let start=null;
   for(let i=0;i<X.length;i++){
    const x=X[i],m=at(a,x,y),n=at(b,x,y);
    const filled=op==='AND'?m&&n:op==='OR'?m||n:m&&!n;
    if(filled&&start===null)start=x;
    if(!filled&&start!==null){
     const k=start+':'+x,r=prev.get(k)||[start,y,x,Y[j+1]];
     if(!prev.has(k))out.push(r);
     r[3]=Y[j+1];next.set(k,r);start=null
    }
   }
   prev=next
  }
  return out
 }
 const clean=a=>combine(a,[],'OR');
 function compile(code,lang){
  check(['SVRF','PVL','PXL'].includes(lang),'Choose SVRF, PVL or PXL.');
  check(typeof code==='string'&&code.trim()&&code.length<=8000,'Write a fragment of 1–8,000 characters.');
  const slots=new Map(),ops=[],defs=new Set();let probe=false;
  for(const [index,raw] of code.replace(/\r\n?/g,'\n').split('\n').entries()){
   const line=index+1,require=(ok,msg)=>check(ok,'Line '+line+' · '+msg);
   const meta=raw.trim().match(/^\/\/\s*@(.*)$/),s=raw.replace(/\/\/.*$/,'').trim();
   if(!meta&&!s)continue;
   require(!probe,'A studio probe must be the last statement.');
   require(raw.length<=360&&ops.length<50,'Limit each statement to 360 characters and the fragment to 50 definitions.');
   const name=k=>k.toUpperCase(),def=k=>{k=name(k);require(/^[A-Z][A-Z0-9_]{0,39}$/.test(k),'Use a short layer identifier.');require(!defs.has(k),'Duplicate layer '+k+'. Use a new output name.');defs.add(k);return k};
   const refs=xs=>xs.map(k=>{k=name(k);require(defs.has(k),'Define '+k+' before using it.');return k});
   const map=(l,d)=>{require(+l<=32767&&+d<=32767,'Layer and datatype must be in 0–32767.');return +l+'/'+ +d};
   const put=(out,pair)=>ops.push({kind:'MAP',pair,out:def(out),line});
   let t;
   if(meta){
    const q=meta[1].trim().split(/\s+/),kind=q.shift().toLowerCase();
    if(['interact','inside','disjoint'].includes(kind)){
     require(q.length===2,'Supply a candidate layer and a coverage layer.');
     ops.push({kind,args:refs(q),out:def('OUT'),line})
    }else if(kind==='trace'){
     require(q.length===4,'Use // @trace M1 VIA1 M2 SEED');
     ops.push({kind,args:refs(q),out:def('OUT'),line})
    }else{
     require(['area','width','space','enclose'].includes(kind),'Unknown studio probe. Use width, area, space, enclose, interact, inside, disjoint or trace.');
     const n=kind==='enclose'?2:1;
     require(q.length===n+2&&['<','<='].includes(q[n])&&/^[0-9]{1,5}$/.test(q[n+1])&&+q[n+1]>0,'Use '+(n===1?'one layer':'cut then cover')+', < or <=, and a positive integer in nm.');
     ops.push({kind,args:refs(q.slice(0,n)),cmp:q[n],limit:+q[n+1],out:def('OUT'),line})
    }
    probe=true;continue
   }
   if(lang==='SVRF')require(!s.endsWith(';'),'Use one SVRF statement per line without a semicolon.');
   else require(s.endsWith(';'),'End this '+lang+' statement with a semicolon.');
   if(lang!=='PXL'){
    const sv=lang==='SVRF';
    t=s.match(sv?/^LAYER\s+MAP\s+(\d+)\s+DATATYPE\s+(\d+)\s+(\d+)$/i:/^layer_map\s+(\d+)\s+-datatype\s+(\d+)\s+(\d+)\s*;$/i);
    if(t){const key=Number(t[3]);require(Number.isSafeInteger(key)&&!slots.has(key),'Use a unique numeric map ID.');slots.set(key,map(t[1],t[2]));continue}
    t=s.match(sv?/^LAYER\s+(\w+)\s+(\d+)$/i:/^layer_def\s+(\w+)\s+(\d+)\s*;$/i);
    if(t){require(slots.has(+t[2]),'Map numeric ID '+t[2]+' before binding a layer.');put(t[1],slots.get(+t[2]));continue}
   }else{
    t=s.match(/^(\w+)\s*=\s*assign\s*\(\s*\{\s*\{\s*(\d+)\s*,\s*(\d+)\s*\}\s*\}\s*\)\s*;$/i);
    if(t){put(t[1],map(t[2],t[3]));continue}
   }
   const m=lang==='PXL'?s.match(/^(\w+)\s*=\s*(and|or|not)\s*\(\s*(\w+)\s*,\s*(\w+)\s*\)\s*;$/i):
      lang==='SVRF'?s.match(/^(\w+)\s*=\s*(AND|OR|NOT)\s+(\w+)\s+(\w+)$/i):s.match(/^(and|cat|not)\s+(\w+)\s+(\w+)\s+(\w+)\s*;$/i);
   require(m,'Unrecognized '+lang+' statement. See Syntax for supported forms. Use one statement per line.');
   const [dest,operator,a,b]=lang==='PVL'?[m[4],m[1],m[2],m[3]]:m.slice(1);
   ops.push({kind:name(operator)==='CAT'?'OR':name(operator),args:refs([a,b]),out:def(dest),line})
  }
  check(defs.has('OUT'),'Assign the final geometry to OUT or end with a studio probe.');
  return ops
 }
 function execute(ops,cell){
  const layers=new Map(),steps=[],measurements=[];
  for(const op of ops){
   const {kind,out,line,limit,cmp}=op;
   const [a,b,c,d]=(op.args||[]).map(k=>layers.get(k));
   const result=[],measure=(box,value,label)=>{
    const flagged=cmp==='<='?value<=limit:value<limit;
    measurements.push({box,value,flagged,label});
    if(flagged)result.push(box)
   };
   if(kind==='MAP')result.push(...cell.layers[op.pair]||[]);
   else if(['AND','OR','NOT'].includes(kind))result.push(...combine(a,b,kind));
   else if(['inside','disjoint','interact'].includes(kind)){
    for(const box of a){
     const overlap=area(combine([box],b,'AND')),flagged=kind==='inside'?overlap===area([box]):kind==='disjoint'?overlap===0:overlap>0;
     if(flagged)result.push(box);
     measurements.push({box,label:'Covered area',value:overlap,unit:'nm²',flagged})
    }
   }else if(kind==='area'){
    for(const box of a){measure(box,area([box]),'Area');measurements.at(-1).unit='nm²'}
   }else if(kind==='width'||kind==='space'||kind==='enclose'){
    for(const arr of kind==='width'?[a]:kind==='space'?[a]:[a,b]){
     check(!arr.some((u,i)=>arr.slice(i+1).some(v=>link(u,v))),'Line '+line+' · This probe requires separate rectangles. Merge or change the input layer.')
    }
    if(kind==='width')for(const box of a)measure(box,Math.min(box[2]-box[0],box[3]-box[1]),'Width');
    if(kind==='space')for(const [i,p] of a.entries())for(const q of a.slice(i+1)){
     const [dx,dy]=hit(p,q);
     if(dx>0&&dy<0||dy>0&&dx<0){
      const gap=[0,1].map(n=>[Math.min(p[n+2],q[n+2]),Math.max(p[n],q[n])].sort((x,y)=>x-y));
      measure([gap[0][0],gap[1][0],gap[0][1],gap[1][1]],-Math.min(dx,dy),'Space')
     }
    }
    if(kind==='enclose')for(const p of a){
     const margin=b.map(q=>Math.min(p[0]-q[0],p[1]-q[1],q[2]-p[2],q[3]-p[3]));
     if(!margin.length){result.push(p);measurements.push({label:'Uncovered',value:null,flagged:true,box:p})}
     else measure(p,Math.max(...margin),'Margin')
    }
   }else if(kind==='trace'){
    const nodes=a.concat(c),active=new Set(),adj=nodes.map(()=>new Set());
    const join=(i,j)=>{adj[i].add(j);adj[j].add(i)};
    for(const [i,p] of nodes.entries()){
     if(i<a.length&&d.some(r=>cross(r,p)))active.add(i);
     for(let j=0;j<i;j++)if((i<a.length)===(j<a.length)&&link(p,nodes[j]))join(i,j)
    }
    for(const v of b){
     const lower=a.map((r,i)=>cross(r,v)?i:-1).filter(i=>i>=0),upper=c.map((r,i)=>cross(r,v)?a.length+i:-1).filter(i=>i>=0);
     for(const i of lower)for(const j of upper)join(i,j)
    }
    for(const i of active)for(const j of adj[i])active.add(j);
    for(const [i,r] of a.entries()){
     if(active.has(i))result.push(r);
     measurements.push({box:r,label:active.has(i)?'Reached':'Isolated',flagged:active.has(i),value:null})
    }
   }
   layers.set(out,result);
   steps.push({...op,boxes:result,area:area(clean(result)),missing:kind==='MAP'&&!Object.hasOwn(cell.layers,op.pair)})
  }
  return {boxes:clean(layers.get('OUT')),steps,measurements}
 }
 function grade(task,lang,source){
  const ast=compile(source,lang),gold=compile(task.programs[lang].answer,lang);
  const tests=task.cells.map(cell=>{
   const run=execute(ast,cell),target=execute(gold,cell).boxes;
   const missing=combine(target,run.boxes,'NOT'),extra=combine(run.boxes,target,'NOT');
   return {cell:cell.name,label:cell.label,...run,target,missing,extra,omitted:area(missing),added:area(extra),ok:!missing.length&&!extra.length}
  });
  return {task:task.id,lang,passed:tests.filter(x=>x.ok).length,total:tests.length,tests}
 }
 return {compile,execute,grade,area,combine}
}
const Rules8=createRules8();

