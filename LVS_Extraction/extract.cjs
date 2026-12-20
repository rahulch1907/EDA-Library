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
// Flat training technology. All coordinates are integer nm.
function makeExtractor9(){
 const layers={1:'ACTIVE',2:'POLY',3:'NWELL',4:'NIMP',5:'PIMP',6:'CONT',10:'M1',11:'VIA1',12:'M2'};
 const must=(v,m)=>{if(!v)throw Error(m)};
 const point=(r,x,y)=>x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3];
 const covers=(a,b)=>point(a,b[0],b[1])&&point(a,b[2],b[3]);
 const gap=(a,b,i)=>Math.min(a[i+2],b[i+2])-Math.max(a[i],b[i]);
 const intersect=(a,b)=>gap(a,b,0)>0&&gap(a,b,1)>0;
 const meets=(a,b)=>{const x=gap(a,b,0),y=gap(a,b,1);return x>=0&&y>=0&&x+y>0};
 const goodName=n=>typeof n==='string'&&/^[A-Za-z][A-Za-z0-9_]{0,30}$/.test(n);
 const coords=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(x=>Number.isInteger(x)&&Math.abs(x)<=1000000);
 function validate(l){
  must(l&&goodName(l.name),'Use a cell name starting with a letter, up to 31 alphanumeric characters or underscores.');
  must(Array.isArray(l.shapes)&&l.shapes.length>=1&&l.shapes.length<=350,'Use 1–350 rectangular shapes.');
  must(Array.isArray(l.labels)&&l.labels.length>0&&l.labels.length<=32,'Supply 1–32 unique M2 pin labels.');
  const ids=new Set(),pins=new Set();
  for(const r of l.shapes){
   must(r&&goodName(r.id)&&!ids.has(r.id),'Give each shape a unique alphanumeric ID.');ids.add(r.id);
   must(Number.isInteger(r.layer)&&Object.hasOwn(layers,r.layer),'Unknown layer on '+r.id+'.');
   must(coords(r.box,4)&&r.box[0]<r.box[2]&&r.box[1]<r.box[3],'Invalid rectangle on '+r.id+'. Use increasing coordinates in integer nm.')
  }
  for(const p of l.labels){
   must(p&&goodName(p.name)&&!pins.has(p.name.toUpperCase())&&coords(p.at,2),'Use unique M2 labels and integer pin coordinates.');
   pins.add(p.name.toUpperCase())
  }
  return l
 }
 function edit(task,actions){
  const items=new Map(task.layout.shapes.map(r=>[r.id,r]));
  for(const id of actions){
   const opt=task.choices.find(x=>x.id===id);must(opt,'Unknown edit.');
   if(opt.shape)items.set(opt.target,opt.shape);else items.delete(opt.target)
  }
  return {...task.layout,shapes:[...items.values()]}
 }
 function extract(layout,reference=''){
  validate(layout);
  const by=k=>layout.shapes.filter(r=>r.layer===k);
  const nodes=[],devices=[],issues=[],cuts=[],wellNodes=new Map();
  const add=(type,shape,box=shape?.box)=>{
   const id=nodes.length;
   nodes.push({id,type,shape:shape?.id||null,box:box||null,neighbors:[],net:''});return id
  };
  const join=(i,j)=>{nodes[i].neighbors.push(j);nodes[j].neighbors.push(i)};
  const linkLayer=ids=>{
   for(const [j,x] of ids.entries())for(const y of ids.slice(0,j))if(meets(nodes[x].box,nodes[y].box))join(x,y)
  };
  const issue=(kind,message,ids=[])=>issues.push({kind,message,ids});
  const sub=add('SUB',null),wells=by(3),actives=by(1);
  for(const r of wells)wellNodes.set(r.id,add('NWELL',r));
  linkLayer([...wellNodes.values()]);
  const paths=k=>{const ids=by(k).map(r=>add(layers[k],r));linkLayer(ids);return ids};
  const poly=paths(2),m1=paths(10),m2=paths(12),diff=[];
  for(const [idx,a] of actives.entries()){
   const [x,y,u,v]=a.box;
   must(!actives.slice(0,idx).some(b=>meets(a.box,b.box)),'Use separate ACTIVE rectangles. Merge each continuous stripe first.');
   const inside=wells.filter(r=>intersect(a.box,r.box));
   must(!inside.length||inside.length===1&&covers(inside[0].box,a.box),'One well must fully contain the active stripe at '+a.id+'.');
   const nwell=inside.length===1,bulk=nwell?wellNodes.get(inside[0].id):sub;
   const implants=layout.shapes.filter(r=>[4,5].includes(r.layer)&&intersect(r.box,a.box));
   must(implants.length===1&&covers(implants[0].box,a.box),'Each ACTIVE needs one complete implant. Check '+a.id+'.');
   const ptype=implants[0].layer===5;
   const channels=poly.filter(i=>intersect(nodes[i].box,a.box)).sort((i,j)=>nodes[i].box[0]-nodes[j].box[0]);
   const tap=ptype!==nwell;
   must(!(tap&&channels.length),'This model excludes poly across a body tap at '+a.id+'.');
   const islands=[];let left=x;
   const island=right=>{const i=add(tap?'TAP':'DIFF',a,[left,y,right,v]);diff.push(i);islands.push(i);if(tap)join(i,bulk)};
   for(const i of channels){
    const [l,d,r,t]=nodes[i].box;
    must(l>left&&r<u&&d<=y&&t>=v,'Require distinct vertical gates across the full ACTIVE height at '+a.id+'.');
    island(l);left=r
   }
   island(u);
   for(const [j,i] of channels.entries()){
    const [l,,r]=nodes[i].box;
    devices.push({type:ptype?'PMOS':'NMOS',width:v-y,length:r-l,box:[l,y,r,v],pins:{D:islands[j+1],G:i,S:islands[j],B:bulk}})
   }
  }
  must(devices.length>0&&devices.length<=32,'Expected 1–32 vertical MOS gate intersections.');
  for(const k of [6,11])for(const cut of by(k)){
   const bottom=(k===6?diff.concat(poly):m1).filter(i=>intersect(nodes[i].box,cut.box));
   const top=(k===6?m1:m2).filter(i=>intersect(nodes[i].box,cut.box));
   const id=add(layers[k],cut);
   cuts.push({id,bottom,top});
   if(!bottom.length||!top.length)issue('Landing',layers[k]+' '+cut.id+' lacks a '+(!bottom.length?'lower':'top')+' landing.',[id]);
   else{
    if(k===6&&bottom.length>1)issue('Ambiguous contact','Contact '+cut.id+' overlaps multiple lower shapes.',[id,...bottom]);
    for(const other of [...bottom,...top])join(id,other)
   }
  }
  const comps=[],seen=new Set(),walk=[];
  for(const n of nodes)if(!seen.has(n.id)){
   const ids=[n.id];seen.add(n.id);
   for(const i of ids)for(const j of nodes[i].neighbors)if(!seen.has(j)){ids.push(j);seen.add(j)}
   comps.push({ids,pins:[],terms:[],name:''});
   for(const id of ids)walk[id]=comps.at(-1)
  }
  const labels=[];
  for(const p of layout.labels){
   const hits=m2.filter(i=>point(nodes[i].box,...p.at)),id=hits[0];
   if(id==null){issue('Pin',p.name+' has no M2 shape at its label.');continue}
   if(hits.some(i=>walk[i]!==walk[id]))issue('Pin',p.name+' lands on separate M2 components.',hits);
   labels.push({...p,id});walk[id].pins.push(p.name)
  }
  const taken=new Set(layout.labels.map(p=>p.name.toUpperCase()));let count=0;
  for(const c of comps){
   if(c.pins.length>1)issue('Short',c.pins.join(' and ')+' share one physical conductor.',c.ids);
   if(c.pins.length)c.name=c.pins[0];
   else{
    do{c.name='N_'+(++count)}while(taken.has(c.name));
    taken.add(c.name)
   }
   for(const i of c.ids)nodes[i].net=c.name
  }
  devices.sort((a,b)=>a.type===b.type?a.box[0]-b.box[0]||b.box[1]-a.box[1]:a.type==='PMOS'?-1:1);
  const serial={PMOS:0,NMOS:0};
  for(const d of devices){
   d.name='M'+d.type[0]+(++serial[d.type]);
   const p=d.pins,supply=d.type==='PMOS'?'VDD':'VSS';
   if(walk[p.D].pins.includes(supply)&&!walk[p.S].pins.includes(supply))[p.S,p.D]=[p.D,p.S];
   d.nets={};
   for(const [t,id] of Object.entries(p)){d.nets[t]=walk[id].name;walk[id].terms.push(d.name+'.'+t)}
   if(!walk[p.B].pins.length)issue('Bulk',d.name+'.B has no labelled body tie.',[p.B]);
   d.card=[d.name,d.nets.D,d.nets.G,d.nets.S,d.nets.B,d.type,'W='+d.width+'n','L='+d.length+'n'].join(' ')
  }
  const nets=comps.filter(c=>c.terms.length||c.pins.length);
  for(const c of nets){
   if(c.terms.length===1&&!c.pins.length&&!c.terms[0].endsWith('.B'))issue('Open',c.terms[0]+' is isolated on '+c.name+'.',c.ids);
   else if(!c.pins.length&&c.terms.length&&c.terms.every(t=>t.endsWith('.G')))issue('Open',c.terms.join(' and ')+' have no input path.',c.ids);
   else if(c.pins.length&&!c.terms.length)issue('Pin',c.name+' reaches no MOS terminal.',c.ids)
  }
  const spice=['.SUBCKT '+layout.name+' '+layout.labels.map(p=>p.name).join(' '),...devices.map(d=>d.card),'.ENDS '+layout.name,''].join('\n');
  let comparison=null;
  if(reference.trim()){
   const v=PV7.compare(reference,spice,{swap:true});
   comparison={state:v.state,findings:v.findings,match:v.match};
   for(const f of v.findings){
    if(!['Model','Property','Ports','Anchors','Inconclusive'].includes(f.type))continue;
    const part=devices.find(d=>d.name===f.right[0]?.name);
    issue(f.type,f.detail,part?[part.pins.G]:[])
   }
   if(v.state!=='Match'&&!issues.length){
    for(const f of v.findings.slice(0,6)){
     const part=devices.find(d=>d.name===f.right[0]?.name);
     issue(f.type,f.detail,part?Object.values(part.pins):[])
    }
   }
  }
  const status=issues.length||comparison?.state==='Mismatch'?'Review':comparison?.state||'Extracted';
  return {name:layout.name,status,spice,comparison,labels,nodes,nets,devices,cuts,issues}
 }
 function trace(result,start,goal){
  must(result.nodes[start],'Missing starting terminal.');
  const net=result.nets.find(n=>n.ids.includes(start));
  const ports=result.labels.filter(p=>p.id!==undefined&&(!goal||p.name===goal));
  const targets=Number.isInteger(goal)?[goal]:ports.map(x=>x.id);
  const queue=[start],via=new Map([[start,null]]);
  for(const i of queue){
   if(targets.includes(i)){
    const path=[];for(let k=i;k!==null;k=via.get(k))path.push(k);
    return {ok:true,path:path.reverse(),label:ports.find(p=>p.id===i)?.name||null}
   }
   for(const j of result.nodes[i].neighbors)if(!via.has(j)){via.set(j,i);queue.push(j)}
  }
  return {ok:false,path:net?.ids||[start],label:null}
 }
 const signature=[62,65,137,55,75,198,167,240,57,68,184,47,160,155,90,84];
 function gds(layout,streamLayers={}){
  validate(layout);
  const raw=[],int=n=>[n>>>8&255,n&255],rec=(k,t,a=[])=>{
   const len=4+a.length+a.length%2;raw.push(...int(len),k,t,...a);if(a.length%2)raw.push(0)
  };
  const num=(k,...a)=>rec(k,2,a.flatMap(int)),text=(k,s)=>rec(k,6,Array.from(s,c=>c.charCodeAt(0)));
  const xy=p=>rec(16,3,p.flatMap(n=>[n>>>24,n>>>16&255,n>>>8&255,n&255]));
  const dates=[2026,12,17,0,0,0,2026,12,17,0,0,0];
  num(0,600);num(1,...dates);text(2,'LVS_LAB');rec(3,5,signature);num(5,...dates);text(6,layout.name);
  for(const r of layout.shapes){
   const [x,y,u,v]=r.box;
   rec(8,0);num(13,streamLayers[r.id]??r.layer);num(14,0);xy([x,y,u,y,u,v,x,v,x,y]);rec(17,0)
  }
  for(const p of layout.labels){
   rec(12,0);num(13,12);num(22,1);xy(p.at);text(25,p.name);rec(17,0)
  }
  rec(7,0);rec(4,0);return new Uint8Array(raw)
 }
 function readGDS(bytes){
  must(bytes.byteLength<=1000000,'Choose a GDS file up to 1 MB.');
  const b=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),decoder=new TextDecoder('utf-8',{fatal:true});
  let pos=0;
  function read(kind,type,size){
   must(pos+4<=b.byteLength,'Truncated GDS stream.');
   const n=b.getUint16(pos);
   must(n>=4&&n%2===0&&pos+n<=b.byteLength&&b.getUint8(pos+2)===kind&&b.getUint8(pos+3)===type&&(size===undefined||n===size+4),'Unsupported record at byte '+pos+'. Use the single-cell 1 nm training format.');
   const at=pos+4;pos+=n;return at
  }
  function name(kind){const at=read(kind,6);return decoder.decode(bytes.subarray(at,pos)).replace(/\0$/,'')}
  const val=kind=>b.getUint16(read(kind,2,2));
  const pts=n=>{const at=read(16,3,n*4);return Array.from({length:n},(_,i)=>b.getInt32(at+4*i))};
  read(0,2,2);read(1,2,24);name(2);
  const units=read(3,5,16);
  must(signature.slice(8).every((n,i)=>Math.abs(b.getUint8(units+8+i)-n)<=(i===7?1:0)),'Expected 1 nm database units.');
  read(5,2,24);
  const cell={name:name(6),shapes:[],labels:[]};
  while(pos+4<=b.byteLength&&b.getUint8(pos+2)!==7){
   if(b.getUint8(pos+2)===8){
    read(8,0,0);const layer=val(13);
    must(val(14)===0,'Use drawing datatype 0.');
    const q=pts(10),xs=new Set(),ys=new Set(),corners=new Set();
    for(let i=0;i<8;i+=2){
     xs.add(q[i]);ys.add(q[i+1]);corners.add(q[i]+','+q[i+1]);
     must(q[i]===q[i+2]||q[i+1]===q[i+3],'Only axis-aligned rectangles are supported.')
    }
    must(q[0]===q[8]&&q[1]===q[9]&&xs.size===2&&ys.size===2&&corners.size===4,'Use closed rectangle boundaries.');
    cell.shapes.push({id:'R'+(cell.shapes.length+1),layer,box:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]})
   }else{
    read(12,0,0);must(val(13)===12&&val(22)===1,'Use M2 text on 12/1.');
    cell.labels.push({at:pts(2),name:name(25)})
   }
   read(17,0,0);must(cell.shapes.length<=350&&cell.labels.length<=32,'Layout exceeds the training limits.')
  }
  read(7,0,0);read(4,0,0);must(pos===b.byteLength,'Remove trailing records.');
  return validate(cell)
 }
 return {layers,extract,edit,trace,gds,readGDS,validate}
}
const Extract9=makeExtractor9();

const fs9=require('node:fs');
function main9(argv){
 const [path,...args]=argv,output=args.at(-1)?.startsWith('--')?args.pop():'--json',ref=args[0];
 if(!path||path==='--help'||args.length>1||!['--spice','--json'].includes(output)){
  console.error('node extract.cjs drain/start.gds drain/reference.sp [--spice|--json]\nnode extract.cjs drain/repaired.json');
  return path==='--help'?0:2
 }
 const read=p=>{const st=fs9.statSync(p);if(!st.isFile()||st.size>1000000)throw Error('Choose a regular file up to 1 MB.');return fs9.readFileSync(p)};
 const bytes=read(path),decode=b=>new TextDecoder('utf8',{fatal:true}).decode(b);
 const model=/\.gds(ii)?$/i.test(path)?Extract9.readGDS(bytes):JSON.parse(decode(bytes));
 const reference=ref?decode(read(ref)):'';
 if(ref&&!reference.trim())throw Error('Empty reference.');
 const x=Extract9.extract(model,reference);
 console.log(output==='--spice'?x.spice.trimEnd():JSON.stringify(x,null,2));
 return ['Match','Extracted'].includes(x.status)?0:1
}
try{process.exitCode=main9(process.argv.slice(2))}catch(e){console.error(e.message);process.exitCode=2}
