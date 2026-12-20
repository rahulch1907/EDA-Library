'use strict';
// Compare exact hierarchy contracts independently of the flat device matcher.
function inspect10(text,side){
 const nodes=new Map();
 try{
  const net=PV7.flatten(text,'',(def,inst,local,resolve)=>{
   if(nodes.size>=96)throw Error('Use at most 96 expanded instances including the top.');
   const pins=inst.bindings.map(([name,net],i)=>({name,net,actual:local[i]}));
   const devs=def.rows.filter(r=>r.kind!=='X').map(d=>({
    id:d.id,line:d.n,model:d.model,kind:d.kind,nets:d.nets,resolved:d.nets.map(resolve),props:d.props
   }));
   nodes.set(inst.path,{path:inst.path,cell:def.name,line:inst.line,header:def.line,pins,devs})
  });
  if(net.top==='(flat)')throw Error('Define a single .SUBCKT root with ordered ports.');
  return nodes
 }catch(e){throw Error(side+' · '+e.message)}
}
function hierarchy10(left,right,box=''){
 const l=inspect10(left,'Schematic'),r=inspect10(right,'Extracted');
 const paths=[...new Set([...l.keys(),...r.keys()])].sort((x,y)=>x===y?0:x==='(top)'?-1:y==='(top)'?1:x<y?-1:1);
 const cells=[...new Set(paths.slice(1).flatMap(p=>[l.get(p)?.cell,r.get(p)?.cell]).filter(Boolean))].sort();
 if(box&&!cells.includes(box))throw Error('Choose an instantiated child cell to box.');
 const cuts=box?paths.filter(p=>p!=='(top)'&&(l.get(p)?.cell===box||r.get(p)?.cell===box)):[];
 const skipped=[0,0],counts=[0,0],nodes=[],issues=[];
 for(const path of paths){
  const a=l.get(path),b=r.get(path),cut=cuts.includes(path),inside=cuts.some(c=>path.startsWith(c+'/'));
  for(const [i,d] of [a,b].entries())if(d)(cut||inside?skipped:counts)[i]+=d.devs.length;
  if(inside)continue;
  const item={path,cell:a?.cell||b.cell,other:b?.cell,cut,depth:path==='(top)'?0:path.split('/').length,pins:[],devices:[],diff:[],left:a?.line||a?.header,right:b?.line||b?.header};
  const diff=(field,from,to,ln=item.left,rn=item.right)=>{
   if(from!==to){const row={path,field,from:from??'—',to:to??'—',left:ln,right:rn};item.diff.push(row);issues.push(row)}
  };
  nodes.push(item);
  if(!a||!b){diff('Instance',a?.cell,b?.cell);continue}
  diff('Cell',a.cell,b.cell);
  for(let i=0;i<Math.max(a.pins.length,b.pins.length);i++){
   const x=a.pins[i],y=b.pins[i],formal=x?.name!==y?.name,actual=x?.actual!==y?.actual,inherited=!formal&&!actual&&x?.net!==y?.net;
   item.pins.push({x,y,formal,actual,inherited});
   diff('Pin '+(i+1),x?.name,y?.name,a.header,b.header);
   if(path!=='(top)')diff('Net on '+(x?.name||y.name),x?.actual,y?.actual);
   if(inherited){
    const parent=path.includes('/')?path.slice(0,path.lastIndexOf('/')):'(top)';
    if(!l.get(parent)?.pins.some(p=>p.name===x.actual)&&!r.get(parent)?.pins.some(p=>p.name===y.actual))diff('Scope on '+x.name,x.net,y.net)
   }
  }
  if(cut)continue;
  const A=new Map(a.devs.map(d=>[d.id,d])),B=new Map(b.devs.map(d=>[d.id,d]));
  for(const id of new Set([...A.keys(),...B.keys()])){
   const x=A.get(id),y=B.get(id),first=item.diff.length;
   if(!x||!y)diff(id,x?.kind,y?.kind,x?.line||a.header,y?.line||b.header);
   else{
    const roles=x.kind==='M'?['D','G','S','B']:['1','2'];
    diff(id+' model',x.model,y.model,x.line,y.line);
    x.nets.forEach((net,i)=>{
     diff(id+'.'+roles[i],net,y.nets[i],x.line,y.line);
     if(net===y.nets[i]&&!a.pins.some(p=>p.name===net)&&!b.pins.some(p=>p.name===net))
      diff(id+'.'+roles[i]+' scope',x.resolved[i],y.resolved[i],x.line,y.line)
    });
    for(const k of Object.keys(x.props))diff(id+' '+k,x.props[k],y.props[k],x.line,y.line)
   }
   item.devices.push({id,x,y,changed:item.diff.length>first})
  }
 }
 const flat=box?'Skipped':PV7.compare(left,right).state;
 const state=box?(issues.length?'Boundary review':'Partial'):issues.length?'Review':flat==='Match'?'Match':flat;
 return {state,flat,box,cells,nodes,issues,skipped,counts}
}
