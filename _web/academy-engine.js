'use strict';
// Small integer-only expression interpreter. Student text is never executed as JS.
function formula12(source,fields){
 const fail=m=>{throw Error(m)};
 if(typeof source!=='string'||!source.trim())fail('Enter a formula using the field names above.');
 if(source.length>460)fail('Keep the formula under 460 characters.');
 const tokens=source.match(/\/\/|>=|<=|==|!=|[a-zA-Z_]\w*|\d+|[^\s]/g)||[];
 if(tokens.length>168)fail('Use fewer than 169 tokens.');
 let pos=0;
 const accept=t=>tokens[pos]===t&&++pos;
 const expect=t=>{if(!accept(t))fail('Expected '+t+' at token '+(pos+1)+'.')};
 const safe=v=>Number.isSafeInteger(v)?v:fail('Use smaller integers.');
 function primary(){
  if(accept('(')){const f=compare();expect(')');return f}
  if(accept('-')){const f=primary();return x=>safe(-f(x))}
  const name=tokens[pos++];
  if(!name)fail('Finish the expression.');
  if(/^\d+$/.test(name)){const n=safe(Number(name));return ()=>n}
  if(fields.includes(name))return row=>safe(row[name]);
  if(!['min','max','when','abs'].includes(name))fail('Unknown field or operator “'+name+'”. Use the field buttons to insert a name.');
  expect('(');
  const args=[compare()];while(accept(','))args.push(compare());expect(')');
  if(name==='when'){
   if(args.length!==3)fail('Use when(condition, yes, no).');
   return row=>args[0](row)?args[1](row):args[2](row)
  }
  if(name==='abs'&&args.length!==1)fail('Use abs(value).');
  return row=>safe(Math[name](...args.map(f=>f(row))))
 }
 function product(){
  let fn=primary();
  while(['*','//'].includes(tokens[pos])){
   const op=tokens[pos++],a=fn,b=primary();
   fn=row=>{const x=a(row),y=b(row);if(op==='//'&&!y)fail('Division by zero.');return safe(op==='*'?x*y:Math.floor(x/y))}
  }
  return fn
 }
 function sum(){
  let fn=product();
  while(['+','-'].includes(tokens[pos])){
   const op=tokens[pos++],a=fn,b=product();fn=row=>safe(op==='+'?a(row)+b(row):a(row)-b(row))
  }
  return fn
 }
 function compare(){
  const a=sum(),op=tokens[pos];
  if(!['<','>','<=','>=','==','!='].includes(op))return a;
  pos++;const b=sum();
  return row=>{const l=a(row),r=b(row);return Number(({'>':l>r,'<':l<r,'<=':l<=r,'>=':l>=r,'==':l===r,'!=':l!==r})[op])}
 }
 const fn=compare();
 if(pos!==tokens.length)fail(tokens[pos]==='/'?'Use // for integer division.':'Check token '+(pos+1)+' (“'+tokens[pos]+'”).');
 return fn
}
const inputs12=r=>[r.sample,r.other,'challenge.json'].map(key=>JSON.parse(r.texts[key]));
function testFormula12(r,source){
 const list=inputs12(r),calc=formula12(source,r.academy.fields);
 const trials=[...list];
 // Field perturbations test arithmetic, independently of physical feasibility.
 for(const [i,k] of r.academy.fields.entries()){
  const row={...list[i%3]};
  row[k]+=1+i%3;trials.push(row)
 }
 const results=trials.map((row,i)=>{
  const expected=measures[r.name](row),actual=calc(row);
  return {row,expected,actual,pass:actual===expected,label:['Original','Corrected','Challenge'][i]||'Variation '+(i-2)}
 });
 return {pass:results.every(t=>t.pass),results}
}
function reviewSet12(items,chapter){
 return items.map((r,i)=>{
  const pos=(i*5+chapter*3+[0,2,1,2,0,1][(i+chapter)%6])%3;
  const corrected=(i+chapter*2)%5===1||i===(chapter+3)%6;
  const index=corrected?1:pos===1?0:pos;
  const row=inputs12(r)[index];
  return {r,row,metric:measures[r.name](row)}
 })
}
