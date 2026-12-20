'use strict';
const Corners16=(()=>{
 const sampleA='*C_UNIT 1 FF\n*R_UNIT 1 OHM\n*D_NET OUT 16\n*CAP\n1 OUT:1 4\n2 OUT:2 8\n3 OUT:2 CLK 4\n*RES\n1 OUT OUT:1 80\n2 OUT:1 OUT:2 120\n*END';
 const sampleB='* DSPF fragment in SI units\nR1 OUT OUT:1 80\nR2 OUT:1 OUT:2 132\nC1 OUT:1 0 4e-15\nC2 OUT:2 0 8e-15\nC3 CLK OUT:2 5e-15';
 function parse(text,format,root,factor){
  if(text.length>50000||!root.trim()||!Number.isFinite(factor)||factor<0||factor>2)throw Error('Use a root, a factor from 0 to 2 and at most 50 KB.');
  const seen=new Set(),cap=[],wire=[],ids=new Set();
  let unit=0,res=0,branch='',decl=null,end=false;
  const check=(yes,why)=>{if(!yes)throw Error(format+' · '+why)};
  function num(s,positive=false){
   check(/^[+]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s)&&Number.isFinite(+s)&&(!positive||+s>0),'Expected a finite scalar. Check units, signs and suffixes.');return +s
  }
  function id(k){check(!ids.has(k),'Duplicate element '+k);ids.add(k)}
  for(const line of text.trim().split(/\n/)){
   if(!line.trim())continue;
   const a=line.trim().split(/\s+/),k=a[0];
   if(format==='DSPF'){
    if(k.startsWith('*'))continue;
    check(a.length===4&&/^[RC].+/i.test(k),'Use R and C cards only.');id(k);
    const v=[a[1],a[2],num(a[3],/^R/i.test(k))];
    if(/^R/i.test(k))wire.push(v);else{v[2]*=1e15;cap.push(v)}continue
   }
   check(!end,'One *D_NET per comparison.');
   if(k==='*C_UNIT'&&!branch){id(k);unit=num(a[1],true)*({FF:1,PF:1000}[a[2]]||0);continue}
   if(k==='*R_UNIT'&&!branch){id(k);res=num(a[1],true)*({OHM:1,KOHM:1000}[a[2]]||0);continue}
   if(k==='*D_NET'){id(k);check(unit&&res&&a[1]===root&&a.length===3,'Declare both units and use the exact root.');decl=num(a[2])*unit;branch='net';continue}
   if(['*CAP','*RES','*END'].includes(k)&&branch){id(k);branch=k;end=k==='*END';continue}
   check(/^\d+$/.test(k),'Unsupported section or nonnumeric record ID.');id(branch+k);
   if(branch==='*CAP'&&[3,4].includes(a.length))cap.push([a[1],a.length===3?'0':a[2],num(a.at(-1))*unit]);
   else if(branch==='*RES'&&a.length===4)wire.push([a[1],a[2],num(a[3],true)*res]);
   else throw Error('Check the SPEF CAP or RES record.')
  }
  check(format==='DSPF'||end,'Missing *END.');
  check(cap.length&&wire.length&&wire.length<=500&&root!=='0','Need capacitors and 1–500 resistors with a nonzero root.');
  const adj=new Map(),put=(a,b,v)=>{if(!adj.has(a))adj.set(a,[]);adj.get(a).push([b,v])};
  for(const [a,b,v] of wire){check(a!==b&&a!=='0'&&b!=='0','Self or ground resistor.');put(a,b,v);put(b,a,v)}
  const queue=[root],parent=new Map(),load=new Map(),delay=new Map([[root,0]]);
  seen.add(root);
  for(const a of queue){
   for(const [b,r] of adj.get(a)||[])if(!seen.has(b)){seen.add(b);queue.push(b);parent.set(b,[a,r])}
   load.set(a,0)
  }
  check(seen.size===adj.size&&seen.size===wire.length+1&&adj.has(root),'Use one connected, loop-free resistor tree.');
  let g=0,c=0;
  for(let [a,b,v] of cap){
   if(!seen.has(a))[a,b]=[b,a];check(seen.has(a)&&!seen.has(b),'Each capacitor must have exactly one endpoint in the tree.');
   if(b==='0')g+=v;else c+=v;
   load.set(a,load.get(a)+(b==='0'?v:factor*v))
  }
  for(const k of queue.slice(1).reverse()){const [p]=parent.get(k);load.set(p,load.get(p)+load.get(k))}
  for(const k of queue.slice(1)){const [p,r]=parent.get(k);delay.set(k,delay.get(p)+r*load.get(k)/1000)}
  const max=Math.max(...delay.values());
  check([g,c,max,load.get(root),decl??0].every(Number.isFinite),'Values outside numeric range.');
  return {ground:g,coupled:c,load:load.get(root),declared:decl,delay:max,nodes:queue.map(k=>({name:k,load:load.get(k),ps:delay.get(k),parent:parent.get(k)?.[0]||'',ohms:parent.get(k)?.[1]||0}))}
 }
 function compare(a,b,root='OUT',factor=1){
  const x=parse(a,'SPEF',root,factor),y=parse(b,'DSPF',root,factor);
  const rows=[...new Set([...x.nodes,...y.nodes].map(z=>z.name))].map(k=>{
   const l=x.nodes.find(z=>z.name===k),r=y.nodes.find(z=>z.name===k);
   return {name:k,before:l,after:r,change:!l?'Added':!r?'Missing':l.parent!==r.parent?'Rewired':l.ohms!==r.ohms?'R changed':Math.abs(l.load-r.load)>1e-6?'Load changed':'Same'}
  });
  return {x,y,rows}
 }
 return {sampleA,sampleB,parse,compare}
})();

const fs=require('fs'); const [a,b,r,f]=process.argv.slice(2); console.log(JSON.stringify(Corners16.compare(a?fs.readFileSync(a,'utf8'):Corners16.sampleA,b?fs.readFileSync(b,'utf8'):Corners16.sampleB,r||'OUT',+(f??1)),null,2));
