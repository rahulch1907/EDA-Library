'use strict';
// Small static circuits. Data only, no evaluation of input expressions.
function pv7(){
 const need=(x,m)=>{if(!x)throw Error(m)};
 const limits={devices:180,calls:1200,markers:2500};
 const neat=x=>Number(x.toPrecision(12)),token=/^[A-Za-z0-9_.:+!@%<>\[\]\/#-]{1,100}$/;
 const esc=s=>s.replaceAll('%','%25').replaceAll('/','%2F');
 const roles={M:['D','G','S','B'],R:['1','2'],C:['1','2']};
 function val(s,line){
  const a=s.match(/^\+?((?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(meg|[tgkmunpf])?$/i);
  const v=a?Number(a[1])*({t:1e12,g:1e9,meg:1e6,k:1e3,m:1e-3,u:1e-6,n:1e-9,p:1e-12,f:1e-15}[a[2]?.toLowerCase()]||1):NaN;
  need(v>=1e-30&&v<=1e24,'Line '+line+' · Expected a positive literal with an optional engineering suffix, got '+s.slice(0,60));return neat(v)
 }
 function flatten(text,chosen='',inspect=null){
  need(typeof text==='string'&&text.length<=800000,'Limit each netlist to 800,000 characters.');
  const defs=new Map(),globals=new Set(['0']),flat={name:'(flat)',pins:[],rows:[],names:new Set()},used=new Set(),lines=[];
  let cell=null,finished=false;
  for(const [i,raw] of text.split(/\r?\n/).entries()){
   const s=raw.trim().replace(/(?:^|\s+)\$.*$|;.*$/,'').trim();
   if(!s||s[0]==='*')continue;
   need(s.length<5000,'Line '+(i+1)+' · Line too long.');
   if(s[0]==='+'){need(lines.length,'Orphan continuation.');lines.at(-1).s+=' '+s.slice(1);continue}
   lines.push({s,n:i+1})
  }
  for(const {s,n} of lines){
   const at='Line '+n+' · ',a=s.replace(/\s*=\s*/g,'=').split(/\s+/),id=a.shift(),op=id.toUpperCase();
   need(!finished,at+'Unexpected content after .END.');
   if(op==='.END'){need(!cell&&!a.length,at+'Check .ENDS and use .END on its own line.');finished=true;continue}
   if(op==='.GLOBAL'){need(a.length&&a.every(k=>token.test(k)),at+'Invalid global net list.');a.forEach(k=>globals.add(k));continue}
   if(op==='.SUBCKT'){
    const name=a.shift();need(!cell&&name&&token.test(name)&&!defs.has(name),at+'Invalid, nested or duplicate subcircuit.');
    need(a.length<=96&&new Set(a).size===a.length&&a.every(k=>token.test(k)),at+'Use unique scalar pins without parameters.');
    cell={line:n,name,pins:a,rows:[],names:new Set()};defs.set(name,cell);continue
   }
   if(op==='.ENDS'){need(cell&&(a.length===0||a.length===1&&a[0]===cell.name),at+'Mismatched .ENDS.');cell=null;continue}
   const parent=cell||flat,kind=op[0];
   need(token.test(id)&&['M','R','C','X'].includes(kind),at+'Unsupported statement '+id.slice(0,40)+'. Use explicit M, R, C or X cards.');
   need(!parent.names.has(id),at+'Duplicate instance '+id);parent.names.add(id);
   const row={id,n,kind,props:{},model:''};
   if(kind==='X'){
    if(a.length>1&&a.at(-2)==='/')a.splice(a.length-2,1);
    row.model=a.pop();need(row.model&&token.test(row.model),at+'Expected an X cell name without overrides.');row.nets=a;used.add(row.model)
   }else if(kind==='M'){
    need(a.length>=7,at+'Expected D G S B model W=… L=…');row.nets=a.splice(0,4);row.model=a.shift();
    need(token.test(row.model),at+'Invalid model name.');
    for(const field of a){
     const parts=field.split('='),key=parts[0].toUpperCase();
     need(parts.length===2&&['W','L','M','NF'].includes(key)&&!Object.hasOwn(row.props,key),at+'Unsupported or duplicate parameter '+field.slice(0,50));
     row.props[key]=val(parts[1],n)
    }
    need(row.props.W&&row.props.L,at+'Specify both W and L.');
    row.props.M??=1;row.props.NF??=1;
    for(const k of ['M','NF'])need(Number.isSafeInteger(row.props[k])&&row.props[k]<=1e6,at+'Use positive, whole M and NF values.')
   }else{
    need(a.length===3,at+'Expected two terminals and a literal value.');row.nets=a.slice(0,2);row.props[kind]=val(a[2],n)
   }
   need(row.nets.every(k=>token.test(k)),at+'Invalid net or unsupported parameter syntax.');
   parent.rows.push(row)
  }
  need(!cell,'Missing .ENDS.');
  const roots=[...defs.keys()].filter(k=>!used.has(k)),top=chosen.trim();
  let root=flat;
  if(top&&top!==flat.name){need(defs.has(top),'Unknown top cell '+top);root=defs.get(top)}
  else if(!flat.rows.length){need(roots.length===1,'Specify one top cell. Found '+roots.length+' possible roots.');root=defs.get(roots[0])}
  need(!(flat.rows.length&&root!==flat),'Top-level devices exist. Leave the top filter empty to compare the full flat deck.');
  const devices=[],instances=[],anchors=new Set(root.pins.map(esc));let count=0;
  function expand(def,path,pins,stack,src,local=def.pins){
   need(!stack.includes(def.name)&&stack.length<24,'Recursive or excessively deep call at '+path);
   need(++count<=limits.calls,'Too many subcircuit calls.');
   for(const [p,v] of pins)need(!globals.has(p)||v===esc(p),'Global '+p+' cannot be rebound in '+def.name+'.');
   need(def.rows.length,'Empty cell '+def.name+' requires explicit comparable devices.');
   const next=stack.concat(def.name),resolve=k=>{
    if(pins.has(k))return pins.get(k);
    if(globals.has(k)){anchors.add(esc(k));return esc(k)}
    return path+esc(k)
   };
   instances.push({path:path.slice(0,-1)||'(top)',cell:def.name,line:src,bindings:[...pins]});
   if(inspect)inspect(def,instances.at(-1),local,resolve);
   for(const d of def.rows){
    const nets=d.nets.map(resolve),name=path+esc(d.id);
    if(d.kind==='X'){
     const ref=defs.get(d.model);
     need(ref,'Line '+d.n+' · Undefined subcircuit '+d.model);
     need(nets.length===ref.pins.length,'Line '+d.n+' · '+name+' has '+nets.length+' nodes for '+ref.pins.length+' pins.');
     expand(ref,name+'/',new Map(ref.pins.map((p,i)=>[p,nets[i]])),next,d.n,d.nets)
    }else{
     need(devices.length<limits.devices,'Choose a smaller cell. The limit is '+limits.devices+' expanded devices.');
     devices.push({name,kind:d.kind,model:d.model,props:{...d.props},nets,sources:[{name,line:d.n}]})
    }
   }
  }
  expand(root,'',new Map(root.pins.map(k=>[k,esc(k)])),[],null);
  need(devices.length,'No comparable devices. Check the top or supply a smaller complete cell.');
  return {top:root.name,pins:root.pins.map(esc),anchors:[...anchors].sort(),instances,devices}
 }
 function reduce(circuit,opts){
  const list=structuredClone(circuit.devices),steps=[],anchors=new Set(circuit.anchors);
  const canon=d=>d.kind==='M'?(opts.swap?[...[d.nets[0],d.nets[2]].sort(),d.nets[1],d.nets[3]]:d.nets):d.nets.slice().sort();
  function record(mode,a,b,nets,props){
   const name=a.name+' + '+b.name;
   steps.push({mode,name,props,nets});
   list.splice(list.indexOf(b),1);
   list[list.indexOf(a)]={...a,name,props,nets,sources:[...a.sources,...b.sources]}
  }
  // Explicit teaching profile used only by the device-matching workbench.
  if(opts.fold)for(const d of list)if(d.kind==='M'&&d.props.NF!==1){
   const before=d.props,per=opts.unit==='finger';
   const props={...before,W:neat(before.W*(per?before.NF:1)),NF:1};
   steps.push({mode:per?'Per-finger W × NF':'Total W retained',name:d.name,props,nets:d.nets});d.props=props
  }
  if(opts.parallel)for(const d of list)if(d.kind==='M'&&d.props.M!==1){
   const props={...d.props,W:neat(d.props.W*d.props.M),M:1};
   steps.push({mode:'Multiplicity',name:d.name,props,nets:d.nets});d.props=props
  }
  for(let round=0;round<circuit.devices.length;round++){
   let changed=false;
   if(opts.parallel){
    const groups=new Map();
    for(const a of list){
     const k=JSON.stringify([a.kind,a.model,canon(a),a.props.L,a.props.NF]),b=groups.get(k);
     if(!b){groups.set(k,a);continue}
     const what=a.kind==='M'?'W':a.kind,u=a.props[what],v=b.props[what];
     const p={...b.props,[what]:neat(what==='R'?1/(1/u+1/v):u+v)};
     const reversed=a.kind==='M'&&opts.swap&&b.nets[0]!==a.nets[0];
     if(reversed&&opts.traceOrientation)steps.push({mode:'D/S reversal before merge',name:a.name,props:{...a.props},nets:[...b.nets]});
     record('Parallel '+a.kind,b,a,b.nets,p);changed=true;break
    }
   }
   if(changed)continue;
   if(opts.series){
    const at=new Map();
    for(const d of list)for(const n of d.nets){if(!at.has(n))at.set(n,[]);at.get(n).push(d)}
    for(const [n,ds] of at){
     if(anchors.has(n)||ds.length!==2||ds[0]===ds[1]||ds.some(d=>d.kind!=='R'))continue;
     const nets=ds.map(d=>d.nets.find(k=>k!==n));if(nets[0]===nets[1])continue;
     record('Series R via '+n,...ds,nets,{R:neat(ds[0].props.R+ds[1].props.R)});changed=true;break
    }
   }
   if(!changed)break
  }
  return {list,steps}
 }
 function compare(left,right,options={}){
  const opt={parallel:false,series:false,swap:false,tol:0,...options};
  need(Number.isFinite(opt.tol)&&opt.tol>=0&&opt.tol<=10,'Choose a tolerance between 0 and 10%.');
  const sides=[left,right].map((s,i)=>{
   try{const net=flatten(s,i?opt.rightTop||'':opt.leftTop||'');return {...net,...reduce(net,opt)}}
   catch(e){throw Error((i?'Extracted':'Schematic')+' · '+e.message)}
  });
  const [a,b]=sides,A=a.list,B=b.list,findings=[];
  const push=(type,detail,l=null,r=null,nets=[])=>findings.push({type,detail,left:l?.sources||[],right:r?.sources||[],nets});
  const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  if(!same(a.pins,b.pins))push('Ports','Ordered top pins ['+a.pins.join(' ')+'] → ['+b.pins.join(' ')+']');
  if(!same(a.anchors,b.anchors))push('Anchors','Named port or global set changed.');
  const differences=(x,y)=>{
   const dif=[];
   if(x.model!==y.model)dif.push(['Model',x.model,y.model]);
   for(const [k,u] of Object.entries(x.props)){
    const v=y.props[k],t=['M','NF'].includes(k)?0:opt.tol/100;
    if(Math.abs(u-v)>Math.abs(u)*(t+1e-12))dif.push([k,u,v])
   }
   return dif
  };
  function degrees(devices){
   const d=new Map();for(const z of devices)for(const n of z.nets)d.set(n,(d.get(n)||0)+1);return d
  }
  const degreeA=degrees(A),degreeB=degrees(B),anchors=new Set(a.anchors),rightAnchors=new Set(b.anchors);
  let exhausted=false,attempts=0;
  const orders=x=>x.kind!=='M'?[[0,1],[1,0]]:opt.swap?[[0,1,2,3],[2,1,0,3]]:[[0,1,2,3]];
  function pair(strict){
   if(A.length!==B.length||degreeA.size!==degreeB.size||!same(a.anchors,b.anchors))return null;
   const options=A.map(x=>{
    const choices=[];
    for(let i=0;i<B.length;i++){
     const y=B[i];if(x.kind!==y.kind||strict&&differences(x,y).length)continue;
     for(const order of orders(x)){
      if(!x.nets.every((n,j)=>{const m=y.nets[order[j]];return degreeA.get(n)===degreeB.get(m)&&((anchors.has(n)||rightAnchors.has(m))?n===m:true)}))continue;
      choices.push({i,order,rank:(x.name===y.name?0:5)+differences(x,y).length})
     }
    }
    return choices.sort((x,y)=>x.rank-y.rank)
   });
   const sorted=A.map((_,i)=>i).sort((i,j)=>options[i].length-options[j].length);
   const pairs=[],used=new Set(),map=new Map(),rev=new Map();
   function dfs(k){
    if(k===sorted.length)return true;
    const j=sorted[k],x=A[j];
    for(const {i,order} of options[j]){
     if(++attempts>180000){exhausted=true;return false}
     if(used.has(i))continue;
     const y=B[i],extra=[];let valid=true;
     for(let ix=0;ix<order.length;ix++){
      const n=x.nets[ix],m=y.nets[order[ix]];
      if(map.has(n)||rev.has(m)){if(map.get(n)!==m){valid=false;break}}
      else{map.set(n,m);rev.set(m,n);extra.push([n,m])}
     }
     if(valid){
      pairs.push({left:j,right:i,order});used.add(i);
      if(dfs(k+1))return true;
      pairs.pop();used.delete(i)
     }
     for(const [n,m] of extra){map.delete(n);rev.delete(m)}
     if(exhausted)return false
    }
    return false
   }
   return dfs(0)?{pairs,nets:[...map]}:null
  }
  let match=pair(true);
  if(!match&&!exhausted)match=pair(false);
  function props(x,y){
   for(const [k,u,v] of differences(x,y))push(k==='Model'?'Model':'Property',x.name+' → '+y.name+' · '+k+' '+u+' → '+v,x,y)
  }
  if(match){
   for(const m of match.pairs)props(A[m.left],B[m.right])
  }else if(exhausted)push('Inconclusive','Search budget reached. Select a smaller subcircuit or reduce obvious parallel banks.');
  else{
   const terminals=[],byName=new Map(B.map(d=>[d.name,d]));
   for(const p of a.anchors)if(rightAnchors.has(p))terminals.push({p:'PORT '+p,n:p,m:p});
   for(const x of A){
    const y=byName.get(x.name);
    if(!y||y.kind!==x.kind){push('Unpaired reference',x.name+' has no same-path counterpart.',x);continue}
    byName.delete(y.name);props(x,y);
    const order=orders(x).sort((s,t)=>t.filter((q,i)=>x.nets[i]===y.nets[q]).length-s.filter((q,i)=>x.nets[i]===y.nets[q]).length)[0];
    x.nets.forEach((n,i)=>terminals.push({n,m:y.nets[order[i]],p:x.name+'.'+roles[x.kind][i],x,y}))
   }
   for(const y of byName.values())push('Unpaired layout',y.name+' has no same-path counterpart.',null,y);
   for(const [from,to,label] of [['m','n','Possible short'],['n','m','Possible open']]){
    const bins=new Map();
    for(const t of terminals){const k=t[from];if(!bins.has(k))bins.set(k,new Map());const v=bins.get(k);if(!v.has(t[to])||t.x)v.set(t[to],t)}
    for(const [net,branches] of bins)if(branches.size>1){
     const ts=[...branches.values()],w=ts.find(t=>t.x&&t.n!==t.m)||ts.find(t=>t.x);
     const evidence=ts.map(t=>t[to]+' ('+t.p+')').join(' · ');
     push(label,(from==='n'?'Schematic ':'Extracted ')+net+(from==='n'?' splits into ':' joins ')+evidence,w?.x,w?.y,ts.map(t=>[t.n,t.m,t.p]))
    }
   }
   push('Topology','No one-to-one mapping preserves the device connections. Witnesses use matching instance paths. Confirm them in the extraction viewer.')
  }
  const state=exhausted?'Inconclusive':findings.length?'Mismatch':'Match';
  return {state,options:opt,sides,match,findings,attempts}
 }


 const header='cell,rule,layer,x1_nm,y1_nm,x2_nm,y2_nm';
 function markers(text){
  need(typeof text==='string'&&text.length<=2000000,'Choose a marker file up to 2 million characters.');
  const lines=text.replace(/^\uFEFF/,'').trimEnd().split(/\r?\n/),rows=[],warnings=[];
  const add=(cell,rule,layer,coords,line,shape='box')=>{
   need([cell,rule,layer].every(s=>token.test(s)&&!/^[-+@]/.test(s)),'Line '+line+' · Use plain cell, rule and layer names.');
   need(coords.every(x=>Number.isFinite(x)&&Math.abs(x)<=1e10),'Line '+line+' · Invalid coordinates.');
   need(rows.length<limits.markers,'Limit the input to 2,500 markers.');
   const [x1,y1,x2,y2]=coords;
   need(x1<=x2&&y1<=y2,'Line '+line+' · Reversed bounds.');
   rows.push({cell,rule,layer,x1,y1,x2,y2,line,shape})
  };
  const first=lines.findIndex(x=>x.trim());
  need(first>=0,"Empty marker file. Include a CSV header or ASCII RDB header.");
  if(lines[first].trim().toLowerCase()===header){
   for(let i=first+1;i<lines.length;i++){
    const s=lines[i].trim();if(!s||s.startsWith('#'))continue;
    const parts=s.split(',').map(t=>t.trim());
    need(parts.length===7&&parts.slice(3).every(t=>/^-?(?:\d+\.?\d*|\.\d+)$/.test(t)),'Line '+(i+1)+' · Expected seven unquoted CSV fields with coordinates in nm.');
    add(...parts.slice(0,3),parts.slice(3).map(Number),i+1)
   }
   return {format:'CSV · nm',rows,warnings}
  }
  let i=first;
  const get=()=>{need(i<lines.length,'Unexpected end of ASCII results at line '+(i+1));return lines[i++].trim()};
  const intro=get().match(/^(\S+)\s+(\d+)$/);
  need(intro&&Number(intro[2])>0,'Expected '+header+' or a simple ASCII RDB header.');
  const [,top,unit]=intro,scale=1000/Number(unit);
  need(Number.isFinite(scale)&&scale>0,'Invalid database precision.');
  while(i<lines.length){
   const rule=get();if(!rule)continue;
   const h=get().match(/^(\d+)\s+(\d+)\s+(\d+)(?:\s+.*)?$/);
   need(h&&Number(h[1])<=limits.markers&&Number(h[3])<=lines.length-i,'Line '+i+' · Unsupported rule header or count.');
   if(+h[1]!==+h[2])warnings.push(rule+' · Stored '+h[1]+' of '+h[2]+' original results. Counts may be incomplete.');
   i+=Number(h[3]);
   for(let n=0;n<+h[1];n++){
    const l=i+1,entry=get().match(/^([pe])\s+\d+\s+(\d+)$/i);
    need(entry&&+entry[2]>=1&&+entry[2]<=10000,'Line '+l+' · Unsupported result. Select simple polygons or edge clusters.');
    const edge=entry[1].toLowerCase()==='e';
    need(edge||+entry[2]>=3,'Polygon needs three or more vertices.');
    const xs=[],ys=[];
    for(let j=0;j<+entry[2];j++){
     const parts=get().split(/\s+/);
     need(parts.length===(edge?4:2)&&parts.every(x=>/^-?\d+$/.test(x)),'Line '+i+' · Invalid coordinate record.');
     for(let k=0;k<parts.length;k+=2){xs.push(neat(Number(parts[k])*scale));ys.push(neat(Number(parts[k+1])*scale))}
    }
    add(top,rule,'unspecified',[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],l,edge?'edges':'polygon')
   }
  }
  return {format:'ASCII RDB · '+unit+' DBU/µm',rows,warnings}
 }
 function cluster(rows,gap){
  need(Number.isFinite(gap)&&gap>=0&&gap<=100000,'Use a cluster radius between 0 and 100,000 nm.');
  const root=rows.map((x,i)=>i);
  function id(i){while(root[i]!==i){root[i]=root[root[i]];i=root[i]}return i}
  const sorted=rows.map((_,i)=>i).sort((a,b)=>rows[a].x1-rows[b].x1);
  for(let j=0;j<sorted.length;j++){
   const ix=sorted[j],a=rows[ix];
   for(let k=j+1;k<sorted.length;k++){
    const iy=sorted[k],b=rows[iy];if(b.x1>a.x2+gap)break;
    if(a.cell!==b.cell||a.layer!==b.layer||a.rule!==b.rule)continue;
    const dx=Math.max(0,b.x1-a.x2),dy=Math.max(0,b.y1-a.y2,a.y1-b.y2);
    if(dx*dx+dy*dy<=gap*gap)root[id(iy)]=id(ix)
   }
  }
  const seen=new Map();
  return rows.map((r,i)=>{const target=id(i);if(!seen.has(target))seen.set(target,seen.size+1);return {...r,cluster:seen.get(target)}})
 }
 function drc(baseText,nowText,gap=50){
  const base=markers(baseText),current=markers(nowText);
  const key=r=>JSON.stringify([r.cell,r.rule,r.layer,r.x1,r.y1,r.x2,r.y2]);
  const bins=new Map();
  for(const r of base.rows){const k=key(r);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(r)}
  const live=cluster(current.rows.map(r=>{
   const old=bins.get(key(r))?.pop();
   return {...r,status:old?'Existing':'New',baselineLine:old?.line??null}
  }),gap);
  const fixed=[...bins.values()].flat().map(r=>({...r,status:'Removed',cluster:null}));
  const rows=live.concat(fixed).map((r,i)=>({...r,id:'M'+(i+1)}));
  const warnings=[...base.warnings,...current.warnings];
  if(base.rows.length&&current.rows.length&&!current.rows.some(r=>base.rows.some(x=>x.cell===r.cell)))warnings.push('No common cell name. Check the comparison scope before interpreting the changes.');
  if(base.format.split(' ')[0]!==current.format.split(' ')[0])warnings.push('Mixed formats. CSV layer names must match the RDB placeholder "unspecified" to align.');
  return {formats:[base.format,current.format],gap,rows,counts:{current:live.length,new:live.filter(r=>r.status==='New').length,existing:live.filter(r=>r.status==='Existing').length,removed:fixed.length,clusters:new Set(live.map(r=>r.cluster)).size},warnings}
 }
 function report(text,tool='Auto'){
  need(typeof text==='string'&&text.trim()&&text.length<=2000000,'Choose non-empty text up to 2 million characters.');
  need(!text.includes('\0'),'Binary report detected. Export summary text first.');
  const products=[['Calibre',/\bcalibre\b/i],['ICV',/\bicv\b|\bic\s+validator\b/i],['Pegasus',/\bpegasus\b/i]];
  const detected=products.filter(([,re])=>re.test(text)).map(([n])=>n);
  const selected=tool==='Auto'?(detected.length===1?detected[0]:'Generic'):tool;
  const evidence=[],counts={},policies=[
   ['Stopped',/\b(?:not compared|fatal|aborted|incomplete|terminated|not run|failed to)\b/i],
   ['Short',/\bshort(?:s|ed|ing)?\b/i],['Open',/\bopens?\b/i],['Property',/\b(?:property|properties|parameter|parameters|size)\b/i],
   ['Port',/\b(?:port|pin|terminal)s?\b/i],['Device',/\b(?:device|instance|component)s?\b/i],['Net',/\bnets?\b/i],
   ['DRC',/\b(?:drc|markers?|rules?|violations?|rulecheck)\b/i],
   ['Comparison',/\b(?:incorrect|correct|mismatch(?:es)?|mismatched|not equivalent|discrepancies|match(?:ed)?|lvs|pass(?:ed)?|fail(?:ed)?|clean)\b/i],
   ['Message',/\b(?:errors?|warnings?)\b/i]];
  let total=0;
  for(const [i,row] of text.split(/\r?\n/).entries()){
   const s=row.trim();if(!s)continue;
   const item=policies.find(([,re])=>re.test(s));
   if(!item)continue;
   const kind=item[0],num=s.match(/(?:^|\s|[:=])(\d+)\s*(?:errors?|warnings?|violations?|shorts?|opens?|mismatches?|discrepancies|markers?)\s*$/i)||s.match(/\b(?:results?|total|reported|devices?|nets?|ports?|errors?|warnings?|count|violations?|shorts?|opens?|mismatches?|discrepancies|markers?)\s*[:=]\s*(\d+)\s*$/i);
   const count=num?Number(num[1]):null;
   const flag=kind==='Stopped'||count>0||count===null&&/\b(?:incorrect|failed|failure|not equivalent|different|unmatched|mismatch(?:ed|es)?|do not match|shorted|open net|discrepancy)\b/i.test(s);
   counts[kind]=(counts[kind]||0)+1;total++;
   if(evidence.length<1000)evidence.push({line:i+1,text:s.slice(0,600),kind,count,flag})
  }
  return {tool:selected,detected,counts,evidence,total,status:'Manual review',note:'Keyword hits are line references. Counts can overlap and are never a signoff verdict.'}
 }
 const decimal=n=>{
  if(!String(n).includes('e'))return String(n);
  const [base,exp]=String(Math.abs(n)).split('e-');
  return (n<0?'-':'')+'0.'+'0'.repeat(Number(exp)-1)+base.replace('.','')
 };
 const exportMarkers=d=>[header,...d.rows.filter(r=>r.status!=='Removed').map(r=>[r.cell,r.rule,r.layer,...[r.x1,r.y1,r.x2,r.y2].map(decimal)].join(','))].join('\n')+'\n';
 return {compare,flatten,drc,report,markers,exportMarkers,header,limits}
}
const PV7=pv7();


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


'use strict';
// Same deterministic checks in the page and the local command-line tool.
function analyze15(id,source){
 const need=(v,msg)=>{if(!v)throw Error(msg)};
 need(typeof source==='string'&&source.trim().length&&source.length<=65536&&!source.includes('\0'),'Use 1 to 65,536 text characters.');
 const text=source.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim();
 const evidence=[];let summary='',flags=0;
 const add=(issue,location,detail)=>{if(issue)flags++;evidence.push([issue||'OK',String(location),String(detail)])};
 const parts=text.split(/\n[ \t]*---[ \t]*\n/);
 const pair=()=>{need(parts.length===2&&parts.every(x=>x.trim()),'Separate two complete input blocks with --- on a line of its own.');return parts};
 const num=(v,min=0,max=1000000)=>{need(/^-?\d+$/.test(v)&&Number(v)>=min&&Number(v)<=max,'Expected an integer from '+min+' to '+max+'.');return Number(v)};
 const table=(s,header)=>{
  const [h,...rows]=s.trim().split('\n').map(v=>v.trim()).filter(Boolean);
  need(h===header&&rows.length&&rows.length<=300,'Expected header '+header+' and 1–300 unquoted rows.');
  return rows.map((line,i)=>{
   const row=line.split(',').map(x=>x.trim());
   need(row.length===h.split(',').length&&row.every(x=>/^[A-Za-z0-9_./:+@#\[\]!-]{1,90}$/.test(x)),'Invalid fields on row '+(i+2)+'.');
   return row
  })
 };
 const group=(rows,key)=>{
  const bins=new Map();for(const r of rows){const k=key(r);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(r)}return bins
 };
 const index=rows=>{
  const m=new Map();for(const [k,...v] of rows){need(!m.has(k),'Duplicate key '+k);m.set(k,v)}return m
 };
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const status=s=>{need(['PASS','FAIL','SKIP','ERROR'].includes(s),'Expected PASS, FAIL, SKIP or ERROR.');return s};
 if(id==='inventory'){
  const [net,spec]=pair(),db=PV7.flatten(net),expected=index(table(spec,'kind,expected'));
  const items=group(db.devices,d=>d.kind==='M'?d.model:d.kind);
  for(const k of new Set([...expected.keys(),...items.keys()])){
   const list=items.get(k)||[],count=num(expected.get(k)?.[0]??'0');
   add(list.length!==count?'Count':'',k,list.length+' cards, expected '+count+' · '+(list.map(x=>x.name).join(', ')||'absent'))
  }
  summary=db.top+' · '+db.instances.length+' expanded scopes · '+db.devices.length+' leaf cards'
 }else if(id==='syntax'){
  try{
   const db=PV7.flatten(text);
   for(const d of db.devices)add('',d.name,'Line '+d.sources[0].line+' · '+d.kind+' '+d.nets.join(' '));
   summary='Parsed '+db.top+' · '+db.devices.length+' leaf cards'
  }catch(e){add('Parse','Input',e.message);summary='Expansion stopped at the first error'}
 }else if(id==='masters'){
  const defs=new Map(),calls=[];let scope='';let i=0;
  for(const raw of text.split('\n')){
   i++;const s=raw.replace(/;.*$/,'').trim();if(!s||s[0]==='*')continue;
   const [op,...args]=s.split(/\s+/),kind=op.toUpperCase();
   if(kind==='.SUBCKT'){need(!scope&&args.length&&!defs.has(args[0]),'Check the definition on line '+i);scope=args[0];defs.set(scope,args.length-1)}
   else if(kind==='.ENDS'){need(scope&&(!args.length||args[0]===scope),'Wrong .ENDS at line '+i);scope=''}
   else if(kind[0]==='X'){
    need(args.length&&!args.some(x=>x.includes('=')),'Use an X call without parameters.');const master=args.pop();if(args.at(-1)==='/')args.pop();
    calls.push([scope+'/'+op,master,args.length,i])
   }else need(/^[MRC]/.test(kind)||kind==='.END','Use explicit, single-line calls and local definitions.')
  }
  need(!scope&&calls.length,'Close all definitions and include at least one call.');
  for(const [path,m,n,line] of calls)add(!defs.has(m)?'Missing':n!==defs.get(m)?'Arity':'',path+' · L'+line,m+' · '+n+' nodes · '+(defs.has(m)?defs.get(m)+' pins':'definition unavailable'));
  summary=calls.length+' calls · '+defs.size+' local definitions'
 }else if(id==='ports'){
  const [a,b]=pair().map(x=>PV7.flatten(x));
  need(a.pins.length&&b.pins.length,'Provide two .SUBCKT roots with explicit pins.');
  if(a.top!==b.top)add('Top',a.top,b.top);
  for(let i=0;i<Math.max(a.pins.length,b.pins.length);i++)add(a.pins[i]!==b.pins[i]?'Order':'','Slot '+(i+1),(a.pins[i]||'missing')+' → '+(b.pins[i]||'missing'));
  summary='Ordered root interfaces · '+a.top+' and '+b.top
 }else if(id==='properties'){
  const [a,b]=pair().map(v=>new Map(PV7.flatten(v).devices.filter(x=>x.kind==='M').map(d=>[d.name,d])));
  need(a.size&&b.size,'Each side needs at least one MOS card.');
  for(const path of new Set([...a.keys(),...b.keys()])){
   const x=a.get(path),y=b.get(path);
   if(!x||!y){add('Unpaired',path,x?'Missing on candidate':'New on candidate');continue}
   if(!same(x.nets,y.nets))add('Terminals',path,x.nets.join(' ')+' → '+y.nets.join(' '));
   if(x.model!==y.model)add('Model',path,x.model+' → '+y.model);
   for(const k of ['W','L','M','NF']){
    const scale=['W','L'].includes(k)?1e9:1,ref=x.props[k],now=y.props[k],delta=(now-ref)*100/ref;
    const fmt=v=>Number((v*scale).toPrecision(9));
    add(ref!==now?'Delta':'',path+' · '+k,fmt(ref)+' → '+fmt(now)+(scale===1?'':' nm')+' · '+Number(delta.toPrecision(6))+'%')
   }
  }
  summary='Same-path MOS audit · exact W, L, M and NF'
 }else if(id==='reduce'){
  const [a,b]=pair(),strict=PV7.compare(a,b),z=PV7.compare(a,b,{parallel:true,series:true});
  for(const [i,side] of z.sides.entries())for(const step of side.steps)add('',(i?'Candidate':'Reference')+' · '+step.mode,step.name+' · '+JSON.stringify(step.props));
  add(z.state==='Match'?'':'Review','After reduction',z.state+' · '+z.findings.map(f=>f.detail).join(' '));
  summary='Strict '+strict.state+' · reduced '+z.state
 }else if(id==='islands'){
  const data=table(text,'terminal,schematic,extracted');index(data);
  for(const [n,m,label] of [[1,2,'Split'],[2,1,'Merge']]){
   for(const [net,rows] of group(data,x=>x[n])){
    const bins=group(rows,x=>x[m]);
    add(bins.size>1?label:'',label+' test · '+net,[...bins].map(([k,v])=>k+' ('+v.map(t=>t[0]).join(', ')+')').join(' · '))
   }
  }
  summary=data.length+' aligned endpoints · two directions'
 }else if(id==='paths'){
  const z=hierarchy10(...pair());
  for(const v of z.issues)add('Contract',v.path+' · '+v.field,v.from+' → '+v.to+' · lines '+v.left+' / '+v.right);
  if(!z.issues.length)add(z.flat==='Match'?'':'Topology','Expanded circuit',z.flat);
  summary=z.nodes.length+' scopes · flat comparison '+z.flat
 }else if(id==='logs'){
  const z=PV7.report(text);
  for(const v of z.evidence)add(v.flag?'Investigate':'','L'+v.line+' · '+v.kind,v.text);
  const records=text.split('\n').filter(x=>/^RESULT\b/i.test(x.trim()));
  const ok=records.length===1&&/^RESULT PASS$/i.test(records[0].trim())&&text.endsWith(records[0]);
  add(ok?'':'Incomplete','Final verdict',ok?'Explicit training PASS':'Require exactly one final RESULT PASS and reconcile earlier evidence.');
  if(z.total>z.evidence.length)add('Limit','Evidence','Use a smaller section to see all findings.');
  summary=z.tool+' · '+z.total+' evidence lines · review only'
 }else if(id==='batch'){
  const jobs=text.split(/\n===\n/);need(jobs.length<=30,'Use up to 30 jobs.');const ids=new Set();
  for(const job of jobs){
   const [key,...body]=job.trim().split('\n');need(/^JOB [\w.-]+$/.test(key)&&!ids.has(key),'Give every job a unique JOB name.');ids.add(key);
   try{
    const decks=body.join('\n').split(/\n---\n/);need(decks.length===2,'Expected two decks.');
    const z=PV7.compare(...decks);
    add(z.state==='Match'?'':z.state,key,z.findings[0]?.detail||z.state)
   }catch(e){add('Error',key,e.message)}
  }
  summary=jobs.length+' independent circuit comparisons'
 }else if(id==='delta'){
  const [before,after]=pair().map(v=>index(table(v,'cell,status')));
  for(const cell of new Set([...before.keys(),...after.keys()])){
   const a=before.has(cell)?status(before.get(cell)[0]):'Absent',b=after.has(cell)?status(after.get(cell)[0]):'Absent';
   add(b==='Absent'?'Missing':b==='PASS'?'':a==='PASS'?'Regression':'Review',cell,a+' → '+b)
  }
  summary='Baseline '+before.size+' · candidate '+after.size+' jobs'
 }else if(id==='publish'){
  const rows=table(text,'job,status,revision,required,issues');index(rows);
  for(const [job,state,actual,want,n] of rows){
   const errors=[status(state)!=='PASS'&&state,actual!==want&&'stale revision',num(n)>0&&n+' open issues'].filter(Boolean);
   add(errors.length?'Hold':'',job,errors.join(' · ')||'PASS · '+actual)
  }
  summary=(flags?'Hold':'Ready for review')+' · '+rows.length+' declared jobs'
 }else if(id==='coverage'){
  const rows=table(text,'rule,case,expected,observed');index(rows.map(([r,c])=>[r+'|'+c]));
  for(const [rule,tests] of group(rows,r=>r[0])){
   for(const kind of ['PASS','FAIL'])if(!tests.some(r=>r[2]===kind))add('Missing',rule,kind+' control absent');
   for(const [,name,expected,observed] of tests){
    need(['PASS','FAIL'].includes(expected),'Use PASS or FAIL for control expectations.');
    add(status(observed)!==expected?'Unexpected':'',rule+' · '+name,expected+' → '+observed)
   }
  }
  summary=rows.length+' control runs · paired coverage'
 }else if(['duplicates','changes','clusters','hotspots'].includes(id)){
  const [base,now]=id==='changes'?pair():[PV7.header,text],z=PV7.drc(base,now,50);
  need(z.rows.length&&z.rows.length<=600,'Use 1–600 markers across both inputs.');
  const box=r=>[r.x1,r.y1,r.x2,r.y2].join(','),key=r=>[r.cell,r.rule,r.layer].join(' / ');
  if(id==='changes'){
   for(const r of z.rows)add(r.status==='New'?'New':'',key(r),r.status+' · '+box(r));
   for(const warning of z.warnings)add('Scope','Comparison',warning);
   summary=z.counts.new+' new · '+z.counts.existing+' retained · '+z.counts.removed+' removed'
  }else{
   const bins=group(z.rows,r=>id==='duplicates'?key(r)+' '+box(r):id==='clusters'?r.cluster:key(r));
   for(const [label,rows] of [...bins].sort((a,b)=>b[1].length-a[1].length)){
    const n=rows.length,limit=id==='duplicates'?2:3;
    add(n>=limit?(id==='duplicates'?'Duplicate':'Hotspot'):'',id==='clusters'?key(rows[0])+' · #'+label:label,n+' markers · lines '+rows.map(v=>v.line).join(', '))
   }
   summary=z.rows.length+' markers · '+bins.size+' groups'
  }
 }else if(id==='waivers'){
  const [head,body]=pair();
  const valid=s=>{need(/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s,'Use a valid YYYY-MM-DD date.');return s};
  const date=valid(head.trim()),items=table(body,'id,cell,rule,approved_cell,approved_rule,expiry');
  index(items);
  for(const [name,c,r,ac,ar,until] of items){
   const why=[c!==ac&&'cell differs',r!==ar&&'rule differs',valid(until)<date&&'expired'].filter(Boolean);
   add(why.length?'Review':'',name,c+' / '+r+' · '+(why.join(', ')||'in scope through '+until))
  }
  summary='Waiver scope at '+date+' · no results suppressed'
 }else if(['width','spacing','enclosure','area','density'].includes(id)){
  const [params,body]=pair(),limit=num(params.trim(),1,id==='density'?100:1000000);
  const shapes=table(body,'layer,x1,y1,x2,y2');need(shapes.length<=80,'Limit each layout to 80 rectangles.');
  const by=new Map();
  for(const [layer,...coords] of shapes){
   const r=coords.map(x=>num(x,-1000000));need(r[0]<r[2]&&r[1]<r[3],'Each rectangle needs positive dimensions.');
   if(!by.has(layer))by.set(layer,[]);by.get(layer).push(r)
  }
  const requireLayer=k=>{need(by.has(k),'Missing layer '+k);return by.get(k)};
  const a=requireLayer('M1'),size=r=>(r[2]-r[0])*(r[3]-r[1]);
  need([...by.keys()].every(k=>['M1',...({enclosure:['M2','V1'],density:['WINDOW']}[id]||[])].includes(k)),'Unexpected layer for this project.');
  if(id==='density'){
   const covered=Rules8.combine(a,[],'OR');
   for(const w of requireLayer('WINDOW')){
    const filled=Rules8.area(Rules8.combine(covered,[w],'AND')),total=size(w);
    add(filled*100<total*limit?'Underfill':'',w.join(','),filled+' / '+total+' nm² · '+(100*filled/total).toFixed(3)+'%')
   }
  }else if(id==='area'){
   for(const r of a)add(size(r)<limit?'Small':'',r.join(','),size(r)+' nm² · deficit '+Math.max(0,limit-size(r)))
  }else{
   const measure=(kind,x,y,label)=>{
    const ops=[{kind:'MAP',pair:'x',out:'A'},{kind:'MAP',pair:'y',out:'B'},{kind,args:['A','B'],cmp:'<',limit,out:'OUT',line:1}];
    const z=Rules8.execute(ops,{layers:{x,y}});
    for(const m of z.measurements)add(m.flagged?m.label:'',label+' · '+m.box.join(','),m.value==null?'Uncovered':m.value+' nm · margin to limit '+(m.value-limit)+' nm');
    if(!z.measurements.length)add('',label,'No qualifying facing pairs')
   };
   if(id==='enclosure')for(const layer of ['M1','M2'])measure('enclose',requireLayer('V1'),requireLayer(layer),layer);
   else measure(id==='spacing'?'space':'width',a,[],'M1')
  }
  summary=shapes.length+' rectangles · limit '+limit+(id==='density'?'%':id==='area'?' nm²':' nm')
 }else if(id==='boundary'){
  const data=table(text,'rule,limit,measured,observed');
  for(const [key,rows] of group(data,r=>r[0])){
   const lim=num(rows[0][1],1),set=new Set();
   for(const [,l,v,observed] of rows){
    const value=num(v);need(num(l)===lim&&!set.has(value),'Use one limit and distinct measurements per rule.');set.add(value);
    const expected=value<lim?'FAIL':'PASS';add(status(observed)===expected?'':'Boundary',key+' · '+value+' nm','Expected '+expected+' · observed '+observed)
   }
   for(const k of [lim-1,lim,lim+1])if(!set.has(k))add('Missing',key,k+' nm control absent')
  }
  summary='Strict minimum · equality passes'
 }else if(id==='release'){
  const data=table(text,'cell,rule,baseline,retained,new,removed,current,reviewed');
  index(data.map(([c,r])=>[c+'|'+r]));
  for(const [cell,rule,...fields] of data){
   const [base,retained,fresh,removed,current,reviewed]=fields.map(n=>num(n));
   const fail=[base!==retained+removed&&'baseline unbalanced',current!==fresh+retained&&'current unbalanced',reviewed>fresh&&'review count invalid',fresh>reviewed&&(fresh-reviewed)+' new markers unreviewed'].filter(Boolean);
   add(fail.length?'Hold':'',cell+' / '+rule,fail.join(' · ')||current+' current · '+removed+' resolved')
  }
  summary=flags?'Hold the comparison':'Ledger balanced · verify scope separately'
 }else throw Error('Unknown project.');
 return {project:id,summary,flags,evidence}
}
function export15(result,kind){
 const rows=[['Finding','Location','Evidence'],...result.evidence];
 if(kind==='csv')return rows.map(row=>row.map(x=>'"'+String(x).replace(/^\s*[=@+\-]/,m=>"'"+m).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
 if(kind==='html'){
  const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  return '<!doctype html><meta charset="utf-8"><title>Verification review</title><style>body{max-width:1000px;margin:5% auto;padding:20px;font:16px/1.55 system-ui;color:#202236}td,th{padding:12px;text-align:left;border-bottom:1px solid #ddd;overflow-wrap:anywhere}table{width:100%;border-collapse:collapse}th{background:#efefff}small{color:#52516c}</style><small>Rahul’s EDA Library · Training report</small><h1>'+esc(result.project)+'</h1><p>'+esc(result.summary)+' · '+result.flags+' flagged rows</p><table>'+rows.map((row,i)=>'<tr>'+row.map(x=>i?'<td>'+esc(x)+'</td>':'<th>'+esc(x)+'</th>').join('')+'</tr>').join('')+'</table>'
 }
 return JSON.stringify(result,null,2)+'\n'
}

const fs15=require('node:fs');
function cli15([file,format='json',...rest]){
 if(!file||!['html','csv','json'].includes(format)||rest.length)throw Error('Use node project.cjs input.txt [json|csv|html]');
 const run=f=>{if(fs15.statSync(f).size>262144)throw Error('Use a small text file.');return analyze15('duplicates',new TextDecoder('utf-8',{fatal:true}).decode(fs15.readFileSync(f)))};
 if(file==='--test'){
  const expected=[1, 0, 2];
  for(const [i,k] of ['original','repaired','challenge'].entries()){
   const r=run(__dirname+'/'+k+'.txt');
   if(r.flags!==expected[i])throw Error(k+' count changed.');
   require('node:assert/strict').deepEqual(r,JSON.parse(fs15.readFileSync(__dirname+'/'+k+'-result.json','utf8')))
  }
  console.log('duplicates · all three evidence tables matched.');return 0
 }
 const r=run(file);
 process.stdout.write(export15(r,format));return r.flags?1:0
}
try{process.exitCode=cli15(process.argv.slice(2))}catch(e){console.error(e.message);process.exitCode=2}
