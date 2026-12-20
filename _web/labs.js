/* Four local calculators. Input stays in this tab. No script evaluation. */
const workbench = (() => {
 const hints={
  nets:['Compare the terminals first. A net can be renamed without changing its connectivity.','Try changing the first N7 to Y, then compare again. Are any labels still different?'],
  via:['The smallest signed distance to the surrounding metal determines the result.','Change the left edge of V1 from 10 to 20. Equality should pass.'],
  ir:['Drop is 100 × (nominal − measured) / nominal. Each row can use its own rail limit.','Change U1 to 0.760 V. This is exactly the 5% boundary.'],
  slack:['Retain the worst path for each endpoint per corner and check. Sum only the negative endpoint slacks.','Set the first path to +0.10 ns. The second path to U1/D now controls its slack.']
 };
 function require(ok,msg){if(!ok)throw new Error(msg)}
 function parse(r,text){
  require(text.length<=100000,'Use at most 100,000 characters.');
  const lines=text.replace(/^\uFEFF/,'').trim().split(/\r?\n/);
  const header=r.texts[r.sample].split('\n')[0];
  require(lines[0].trim()===header,'Keep the header '+header);
  require(lines.length>1&&lines.length<=1001,'Use 1 to 1,000 data rows.');
  const len=header.split(',').length;
  return lines.slice(1).map((line,i)=>{
   const values=line.split(',').map(s=>s.trim());
   require(values.every(s=>s.length&&!s.includes('"'))&&values.length===len,'Line '+(i+2)+' needs '+len+' nonempty, unquoted values.');
   return values
  });
 }
 function solve(r,text){
  const rows=parse(r,text),lines=[];
  const number=x=>{require(/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?$/i.test(x)&&Number.isFinite(Number(x)),'Invalid number '+x);return Number(x)};
  const places=(n,d)=>n<0&&n.toFixed(d).startsWith('0')?'-'+n.toFixed(d):n.toFixed(d);
  let warnings=0;
  if(r.lab==='nets'){
   const pins=new Set(),splits=new Map(),merges=new Map();
   function link(map,net,dest){if(!map.has(net))map.set(net,new Set());map.get(net).add(dest)}
   for(const [pin,ref,ext] of rows){
    require(!pins.has(pin),'Duplicate terminal '+pin);
    pins.add(pin);link(splits,ref,ext);link(merges,ext,ref)
   }
   for(const [type,map] of [['SPLIT',splits],['MERGE',merges]])
    for(const key of [...map.keys()].sort())if(map.get(key).size>1){
     warnings++;lines.push(type+' '+key+' -> '+[...map.get(key)].sort().join(', '))
    }
   lines.push(rows.length+' terminals | '+warnings+' findings')
  } else if(r.lab==='via'){
   for(const [id,...values] of rows){
    require(values.every(x=>/^[+-]?\d+$/.test(x)&&Number.isSafeInteger(+x)),'Use integer nanometres for '+id);
    const [ml,mb,mr,mt,vl,vb,vr,vt,k]=values.map(number);
    require(ml<mr&&mb<mt&&vl<vr&&vb<vt&&k>=0,'Invalid box bounds or limit for '+id);
    const gaps=[vl-ml,vb-mb,mr-vr,mt-vt],m=Math.min(...gaps);
    const side=['left','bottom','right','top'][gaps.indexOf(m)];
    if(m<k)warnings++;
    lines.push([id,m<0?'OUTSIDE':m<k?'FAIL':'PASS',side,m+'nm'].join(' '));
   }
  } else if(r.lab==='ir'){
   for(const [id,...values] of rows){
    const [nom,v,k]=values.map(number);
    require(nom>0&&v>=0&&k>=0&&k<=100,'Check voltage and limit for '+id);
    const drop=100*(nom-v)/nom;
    require(Number.isFinite(drop),'Value outside range for '+id);
    const state=v>nom?'HIGH':drop>k+1e-9?'FAIL':'PASS';if(state!=='PASS')warnings++;
    lines.push([id,state,places(drop,2)+'%'].join(' '));
   }
  } else if(r.lab==='slack'){
   const groups=new Map();
   for(const [corner,kind,pin,s] of rows){
    require(['setup','hold'].includes(kind),'Check type should be setup or hold.');
    const k=corner+' '+kind;
    if(!groups.has(k))groups.set(k,new Map());
    const pins=groups.get(k);pins.set(pin,Math.min(pins.get(pin)??Infinity,number(s)));
   }
   for(const name of [...groups.keys()].sort()){
    const all=[...groups.get(name).values()],bad=all.filter(x=>x<0);
    warnings+=bad.length;
    lines.push(name+' worst='+places(Math.min(...all),3)+' TNS='+places(bad.reduce((p,c)=>p+c,0),3)+' failing='+bad.length);
   }
  }else throw Error('Choose a supported calculator.');
  return {text:lines.join('\n'),warnings}
 }
 return {solve,hints}
})();
