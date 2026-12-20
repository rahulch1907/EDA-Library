'use strict';
const switches11=[
 ['fold','Fold fingers','Normalize NF using the stated W convention.'],
 ['parallel','Parallel & M','Expand copies and combine compatible branches.'],
 ['swap','Swap D/S','Allow symmetric MOS terminals to reverse.'],
 ['series','Series R','Collapse private resistor junctions.'],
 ['tol','1% tolerance','Apply a schematic-relative band to W, L, R and C.']
];
function compare11(left,right,policy){
 if(!policy||!['total','finger'].includes(policy.unit)||!Array.isArray(policy.enabled)||policy.enabled.some(x=>!switches11.some(([k])=>x===k)))throw Error('Use a total or finger width convention and a valid enabled list.');
 const on=k=>policy.enabled.includes(k);
 const z=PV7.compare(left,right,{fold:on('fold'),unit:policy.unit,traceOrientation:true,swap:on('swap'),parallel:on('parallel'),series:on('series'),tol:on('tol')?1:0});
 if(z.sides.some(side=>side.top==='(flat)'||!side.pins.length))throw Error('Choose a .SUBCKT root with named pins on both sides.');
 const values=[],swaps=[];
 for(const pair of z.match?.pairs||[]){
  const x=z.sides[0].list[pair.left],y=z.sides[1].list[pair.right];
  if(x.kind==='M'&&pair.order[0]===2)swaps.push(y.name);
  for(const k of Object.keys(x.props)){
   const ref=x.props[k],actual=y.props[k],band=['M','NF'].includes(k)?0:z.options.tol;
   const delta=(actual-ref)*100/ref;
   values.push({left:x.name,right:y.name,k,ref,actual,delta,band,ok:Math.abs(delta)<=band+1e-10})
  }
 }
 return {state:z.state,policy,sides:z.sides,values,swaps,findings:z.findings,matched:z.match?.pairs||[]}
}
function grade11(task,enabled,choice){
 const z=compare11(task.left,task.right,{unit:task.unit,enabled});
 const extra=enabled.filter(v=>!task.policy.includes(v)),missing=task.policy.filter(v=>!enabled.includes(v));
 const expected=task.fixed?'Mismatch':'Match',pass=!extra.length&&!missing.length&&choice===task.answer&&z.state===expected;
 return {pass,extra,missing,expected,correct:choice===task.answer}
}
