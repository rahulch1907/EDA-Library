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

'use strict';
const BenchX=(()=>{
 const check=(v,m)=>{if(!v)throw Error(m)};
 const kinds=['width','space','enclose','area'],languages=['SVRF','PVL','PXL'];
 const points={width:100,space:80,enclose:40,area:30000};
 const faces=['V','H'];
 const profile=(kind,limit,lang='SVRF',cmp='<')=>{
  const pair=(n,id,code)=>lang==='SVRF'?'LAYER MAP '+id+' DATATYPE 0 '+code+'\nLAYER '+n+' '+code:lang==='PVL'?'layer_map '+id+' -datatype 0 '+code+';\nlayer_def '+n+' '+code+';':n+' = assign({{'+id+', 0}});';
  return pair('M1',10,101)+'\n'+(kind==='enclose'?pair('VIA1',11,102)+'\n':'')+'// @'+kind+' '+(kind==='enclose'?'VIA1 ':'')+'M1 '+cmp+' '+limit
 };
 function generate(kind,limit,count){
  check(kinds.includes(kind)&&Number.isInteger(limit)&&limit>=(kind==='area'?100:5)&&limit<=(kind==='area'?99999:5000),'Use 5–5000 nm for a distance or 100–99999 nm² for area.');
  check(Number.isInteger(count)&&count>=1&&count<=30,'Choose 1–30 groups.');
  const cells=[],swing=Math.max(2,Math.round(limit*.2));
  for(let j=0;j<count;j++)for(const face of faces)for(const [i,val] of [limit-swing,limit-1,limit,limit+1,limit+swing].entries()){
   const w=70+j*5,h=limit*2+75+j*7;
   let layers={};
   if(kind==='width')layers={'10/0':[[0,0,val,h]]};
   if(kind==='space')layers={'10/0':[[0,0,w,h],[w+val,10,w*2+val,h-10]]};
   if(kind==='enclose'){
    const b=limit+swing+20;
    layers={'10/0':[[0,0,b*2+w,b*2+w]],'11/0':[[val,b,val+w,b+w]]}
   }
   if(kind==='area'){
    let a=Math.floor(Math.sqrt(val));while(val%a)a--;
    layers={'10/0':[[0,0,a,val/a]]}
   }
   for(const k of Object.keys(layers))layers[k]=layers[k].map(([x,y,u,v])=>face==='V'?[x+j*7,y,u+j*7,v]:[y,x+j*7,v,u+j*7]);
   cells.push({name:kind.toUpperCase()+'_'+String(j+1).padStart(2,'0')+'_'+face+(i+1),label:face+' · '+val,value:val,expected:val<limit,layers});
  }
  return cells
 }
 const flagName=(want,seen)=>want===seen?'Correct':want?'Missed':'False alarm';
 function assess(cfg){
  const {kind,limit,count,lang,code}=cfg;
  const cells=generate(kind,limit,count),ops=Rules8.compile(code,lang);
  const rows=cells.map(cell=>{
   const result=Rules8.execute(ops,cell),seen=!!result.boxes.length;
   return {id:cell.name,value:cell.value,expected:cell.expected,observed:seen,classification:flagName(cell.expected,seen)}
  });
  const final=ops.at(-1),native=final.kind===kind&&ops.length===(kind==='enclose'?3:2)&&final.args.every((key,i)=>ops.find(o=>o.out===key)?.pair===(kind==='enclose'&&!i?'11/0':'10/0'));
  const spec={kind,limit,count,lang,code};
  return {spec,cells,rows,native:native?{kind,limit:final.limit,cmp:final.cmp}:null}
 }
 function runImage(result){
  check(result.native,'KLayout export requires the selected probe on the original drawing layers. Restore the template and edit its limit or comparator.');
  return {format:'rahul.qualification.1',spec:result.spec,probe:result.native,cells:result.cells}
 }
 function classifyImport(file,r){
  const m=runImage(r);
  check(file?.format==='rahul.klayout.1'&&file.version&&typeof file.version==='string'&&file.version.length<60&&Array.isArray(file.rows)&&file.rows.length===r.cells.length,'Use the matching KLayout results JSON.');
  for(const k of Object.keys(m.spec))check(file.spec?.[k]===m.spec[k],'The imported rule or pattern settings differ. Reopen the matching qualification first.');
  return r.rows.map((v,i)=>{
   const t=file.rows[i];check(t?.id===v.id&&typeof t.observed==='boolean'&&t.expected===v.expected,'A cell, its verdict or its expected result differs from the selected job.');
   return {...v,observed:t.observed,classification:flagName(v.expected,t.observed)}
  })
 }
 function gds(cells){
  const raw=[],int=n=>[n>>>8&255,n&255],rec=(k,t,a=[])=>{const len=4+a.length+a.length%2;raw.push(...int(len),k,t,...a);if(a.length%2)raw.push(0)};
  const num=(k,...a)=>rec(k,2,a.flatMap(int)),text=(k,s)=>rec(k,6,Array.from(s,c=>c.charCodeAt(0))),xy=p=>rec(16,3,p.flatMap(n=>[n>>>24,n>>>16&255,n>>>8&255,n&255]));
  const d=[2026,12,18,0,0,0,2026,12,18,0,0,0];
  num(0,600);num(1,...d);text(2,'EDGE_SUITE');rec(3,5,[62,65,137,55,75,198,167,240,57,68,184,47,160,155,90,84]);
  for(const c of cells){
   num(5,...d);text(6,c.name);
   for(const [k,rs] of Object.entries(c.layers)){
    const [l,dt]=k.split('/').map(Number);
    for(const [x,y,u,v] of rs){
     rec(8,0);num(13,l);num(14,dt);xy([x,y,u,y,u,v,x,v,x,y]);rec(17,0)
    }
   }
   for(const {pts,layer,dt=0} of c.polygons||[]){rec(8,0);num(13,layer);num(14,dt);xy([...pts,pts[0]].flat());rec(17,0)}
   rec(7,0)
  }
  rec(4,0);return new Uint8Array(raw)
 }
 function dependencies(code,lang){
  const ops=Rules8.compile(code,lang),byName=new Map(ops.map(o=>[o.out,o])),live=new Set(),depth=new Map();
  function visit(k){if(live.has(k))return;live.add(k);for(const n of byName.get(k).args||[])visit(n)}
  visit('OUT');
  return ops.map(o=>{
   const parents=o.args||[],level=parents.length?Math.max(...parents.map(k=>depth.get(k)))+1:0;
   depth.set(o.out,level);
   return {line:o.line,name:o.out,op:o.kind,parents,source:o.pair||'',used:live.has(o.out),depth:level,consumers:ops.filter(v=>v.args?.includes(o.out)).map(x=>x.out)}
  })
 }
 function benchCsv(rows){
  return ['id,expected,observed',...rows.map(r=>[r.id,Number(r.expected),Number(r.observed)].join(','))].join('\n')+'\n'
 }
 function parseCsv(raw){
  check(typeof raw==='string'&&raw.length<1200000,'Choose a CSV below 1.2 MB.');
  const [h,...lines]=raw.trim().replace(/^\uFEFF/,'').split(/\r?\n/);
  check(h==='id,expected,observed'&&lines.length>0&&lines.length<=5000,'Use id,expected,observed and 1–5000 unquoted rows. Use 1 for a finding and 0 for clear.');
  const ids=new Set();
  return lines.map((l,i)=>{
   const match=l.match(/^([A-Za-z0-9_][A-Za-z0-9_.-]{0,62}),([01]),([01])$/);check(match&&!ids.has(match[1]),'Invalid or duplicate row on line '+(i+2)+'.');
   const [,id,e,o]=match;ids.add(id);
   return {id,expected:e==='1',observed:o==='1',classification:flagName(e,o)}
  })
 }
 function delta(a,b){
  const A=new Map(a.map(x=>[x.id,x])),B=new Map(b.map(x=>[x.id,x]));
  return Array.from(new Set([...A.keys(),...B.keys()]),id=>{
   const x=A.get(id),y=B.get(id);
   const state=!x?'Added':!y?'Missing':x.expected!==y.expected?'Spec change':x.observed===y.observed?x.observed===x.expected?'Stable':'Unresolved':y.observed===y.expected?'Fixed':'Regression';
   return {id,base:x?.observed,current:y?.observed,expected:y?.expected??x?.expected,state}
  })
 }
 const causes=['Open','Short','Body tie','Dimension','Multiple faults'];
 const broken=[3,8,12,19,24,28,37,41,48,56,63,70,75,87,94,105,118];
 function caseAt(data,n){
  check(Number.isInteger(n)&&n>=1&&n<=120,'Select a cell from 1 to 120.');
  const family=(n-1)%5,copy=Math.floor((n-1)/5),t=data[family],id='CELL_'+String(n).padStart(3,'0');
  const layout=structuredClone(t.layout);layout.name=id;
  const L=82+2*copy;
  for(const shape of layout.shapes.filter(r=>r.layer===2)){
   const x=(shape.box[0]+shape.box[2])/2;
   shape.box[0]=x-L/2;shape.box[2]=x+L/2
  }
  const reference=t.reference.replaceAll(t.layout.name,id).replaceAll('L=100n','L='+L+'n');
  const ticket=broken.indexOf(n);
  const clean=structuredClone(layout);
  const table=[
   ['vGA'],['bridge'],['cTP'],['width'],['vLower','vTN'],['vLower'],['length'],['cTN'],['bridge','width'],['cGA'],['bridge'],['vTP'],['width'],['length','cTP'],['vUpper'],['vTN'],['bridge','vTN']
  ];
  const faults=table[ticket]||[];
  const options=[
   ['vGA','Restore input via','Open'],['cGA','Restore gate contact','Open'],['vLower','Restore lower output via','Open'],['vUpper','Restore upper output via','Open'],
   ['bridge','Remove left M2 strap','Short'],['vTN','Restore substrate via','Body tie'],['cTN','Restore substrate contact','Body tie'],['cTP','Restore well contact','Body tie'],['vTP','Restore well via','Body tie'],
   ['width','Reset N active height','Dimension'],['length','Reset gate A width','Dimension']
  ];
  for(const f of faults){
   if(f==='bridge')layout.shapes.push({id:'link',layer:12,box:[270,830,338,1025]});
   else if(f==='width')layout.shapes.find(x=>x.id==='aN').box[3]-=50;
   else if(f==='length'){const b=layout.shapes.find(x=>x.id==='gA').box;b[0]-=10;b[2]+=10}
   else layout.shapes=layout.shapes.filter(x=>x.id!==f)
  }
  const choices=options.map(([key,label])=>{
   const target={width:'aN',length:'gA',bridge:'link'}[key]||key;
   const shape=clean.shapes.find(s=>s.id===target),rect=shape?.box||[270,830,338,1025];
   return {id:key,label,target,shape,box:rect}
  });
  const cause=faults.length===1?options.find(x=>x[0]===faults[0])[2]:faults.length?'Multiple faults':'Clean';
  return {n,id,base:t.layout.name,layout,clean,reference,choices,cause,faults}
 }
 function solve(t,actions=[]){
  const layout=Extract9.edit(t,actions);
  const z=Extract9.extract(layout,t.reference);
  return {layout,z}
 }
 function investigate(data){
  return Array.from({length:120},(_,i)=>{
   const t=caseAt(data,i+1),a=Extract9.extract(t.clean,t.reference),b=solve(t).z;
   return {id:t.id,base:t.base,n:t.n,before:a.status,current:b.status,summary:b.issues[0]?.message||'Matched',cause:t.cause}
  })
 }
 function confirmRepair(t,actions,cause){
  const result=solve(t,actions).z;
  return {match:result.status==='Match',minimal:actions.length===t.faults.length&&actions.every(k=>t.faults.includes(k)),diagnosis:cause===t.cause}
 }
 function assignmentRows(bench){
  return bench.map(t=>({id:t.id,expected:false,observed:t.current!=='Match'}))
 }
 const sorted=a=>[...a].sort();
 function auditScript(raw,rows){
  const lines=raw.trim().split(/\r?\n/);check(lines.shift()==='id,classification','Expected id,classification as the first line.');
  const got=sorted(lines),target=sorted(rows.filter(r=>r.expected!==r.observed).map(r=>r.id+','+(r.expected?'MISSING':'EXTRA')));
  return {pass:got.length===target.length&&got.every((v,i)=>v===target[i]),missing:target.filter(x=>!got.includes(x)),extra:got.filter(x=>!target.includes(x)),count:got.length}
 }
 return {generate,profile,kinds,languages,points,assess,runImage,classifyImport,gds,dependencies,benchCsv,parseCsv,delta,broken,causes,caseAt,solve,investigate,confirmRepair,assignmentRows,auditScript}
})();


function triageX(templates,lang,mode='ALL',prefix=''){
 if(!['Python','Bash','Tcl'].includes(lang)||!['ALL','EXTRA','MISSING'].includes(mode)||typeof prefix!=='string'||!/^[A-Za-z0-9_.-]{0,63}$/.test(prefix))throw Error('Use letters, digits, dots, hyphens and underscores in your filter.');
 return templates[lang].replaceAll('__MODE__',mode).replaceAll('__PREFIX__',prefix)
}
// Store small offline bundles without loading a compression library.
function zipX(files){
 const enc=new TextEncoder(),list=[],dir=[],short=n=>[n&255,n>>8&255],long=n=>[...short(n),...short(n>>>16)];
 let offset=0,size=0;
 for(const [name,value] of Object.entries(files)){
  const n=enc.encode(name),bytes=typeof value==='string'?enc.encode(value):value;
  let crc=-1;
  for(const b of bytes){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  const meta=[...short(20),0,8,0,0,0,0,146,93,...long(~crc),...long(bytes.length),...long(bytes.length),...short(n.length),0,0];
  const h=Uint8Array.from([80,75,3,4,...meta,...n]),index=Uint8Array.from([80,75,1,2,20,0,...meta,...Array(10).fill(0),...long(offset),...n]);
  list.push(h,bytes);dir.push(index);offset+=h.length+bytes.length;size+=index.length
 }
 return new Blob([...list,...dir,new Uint8Array([80,75,5,6,0,0,0,0,...short(dir.length),...short(dir.length),...long(size),...long(offset),0,0])],{type:'application/zip'})
}
function validateRepoX(records){
 const check=(v,msg)=>{if(!v)throw Error(msg)};
 check(Array.isArray(records)&&records.length<=400&&JSON.stringify(records).length<=1200000,'The repository supports up to 400 revisions and 1.2 million characters. Export a backup before starting another collection.');
 const versions=new Map();
 for(const x of records){
  check(x&&typeof x.name==='string'&&/^[a-zA-Z0-9_][a-zA-Z0-9_.-]{0,63}$/.test(x.name)&&['Python','Bash','Tcl','SVRF','PVL','PXL','SPICE','Text'].includes(x.lang),'Use a supported language and a filename of 1–64 characters.');
  check(['LVS','DRC','Rules','Reports','Other'].includes(x.group)&&typeof x.note==='string'&&x.note.length<=160&&typeof x.code==='string'&&x.code.trim()&&x.code.length<=120000,'Supply source text up to 120,000 characters, a category and a short note.');
  check(Number.isSafeInteger(x.at)&&x.at>0&&x.at<8640000000000000&&x.rev===(versions.get(x.name)||0)+1,'Invalid revision history or timestamp.');
  versions.set(x.name,x.rev)
 }
 return records
}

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


const templates40=[{"layout":{"name":"INV","shapes":[{"id":"rVDD","layer":12,"box":[90,2371,1645,2469]},{"id":"rVSS","layer":12,"box":[90,51,1645,149]},{"id":"rupper","layer":12,"box":[90,1451,1645,1549]},{"id":"rlower","layer":12,"box":[90,801,1645,899]},{"id":"spine","layer":10,"box":[1165,800,1265,1550]},{"id":"vUpper","layer":11,"box":[1185,1470,1245,1530]},{"id":"vLower","layer":11,"box":[1185,820,1245,880]},{"id":"well","layer":3,"box":[205,1610,1650,2340]},{"id":"rA","layer":12,"box":[90,961,1645,1059]},{"id":"gA","layer":2,"box":[650,205,750,2310]},{"id":"cGA","layer":6,"box":[670,980,730,1040]},{"id":"mGA","layer":10,"box":[654,964,746,1056]},{"id":"vGA","layer":11,"box":[670,980,730,1040]},{"id":"aP","layer":1,"box":[300,1740,1100,2220]},{"id":"iP","layer":5,"box":[260,1700,1140,2260]},{"id":"cP0","layer":6,"box":[420,1950,480,2010]},{"id":"mP0","layer":10,"box":[404,1934,496,2466]},{"id":"vP0","layer":11,"box":[420,2390,480,2450]},{"id":"cP1","layer":6,"box":[920,1950,980,2010]},{"id":"mP1","layer":10,"box":[904,1454,996,2026]},{"id":"vP1","layer":11,"box":[920,1470,980,1530]},{"id":"tapP","layer":1,"box":[1389,1884,1561,2076]},{"id":"impTapP","layer":4,"box":[1359,1854,1591,2106]},{"id":"cTP","layer":6,"box":[1445,1950,1505,2010]},{"id":"mTP","layer":10,"box":[1429,1934,1521,2466]},{"id":"vTP","layer":11,"box":[1445,2390,1505,2450]},{"id":"aN","layer":1,"box":[300,300,1100,620]},{"id":"iN","layer":4,"box":[260,260,1140,660]},{"id":"cN0","layer":6,"box":[420,430,480,490]},{"id":"mN0","layer":10,"box":[404,54,496,506]},{"id":"vN0","layer":11,"box":[420,70,480,130]},{"id":"cN1","layer":6,"box":[920,430,980,490]},{"id":"mN1","layer":10,"box":[904,414,996,896]},{"id":"vN1","layer":11,"box":[920,820,980,880]},{"id":"tapN","layer":1,"box":[1389,364,1561,556]},{"id":"impTapN","layer":5,"box":[1359,334,1591,586]},{"id":"cTN","layer":6,"box":[1445,430,1505,490]},{"id":"mTN","layer":10,"box":[1429,54,1521,506]},{"id":"vTN","layer":11,"box":[1445,70,1505,130]}],"labels":[{"name":"A","at":[160,1010]},{"name":"Y","at":[160,1500]},{"name":"VDD","at":[160,2420]},{"name":"VSS","at":[160,100]}]},"reference":".SUBCKT INV A Y VDD VSS\nMP1 Y A VDD VDD PMOS W=480n L=100n\nMN1 Y A VSS VSS NMOS W=320n L=100n\n.ENDS INV\n"},{"layout":{"name":"NAND2","shapes":[{"id":"rVDD","layer":12,"box":[90,2371,2145,2469]},{"id":"rVSS","layer":12,"box":[90,51,2145,149]},{"id":"rupper","layer":12,"box":[90,1451,2145,1549]},{"id":"rlower","layer":12,"box":[90,801,2145,899]},{"id":"spine","layer":10,"box":[1665,800,1765,1550]},{"id":"vUpper","layer":11,"box":[1685,1470,1745,1530]},{"id":"vLower","layer":11,"box":[1685,820,1745,880]},{"id":"well","layer":3,"box":[205,1610,2150,2340]},{"id":"rA","layer":12,"box":[90,961,2145,1059]},{"id":"gA","layer":2,"box":[650,205,750,2310]},{"id":"cGA","layer":6,"box":[670,980,730,1040]},{"id":"mGA","layer":10,"box":[654,964,746,1056]},{"id":"vGA","layer":11,"box":[670,980,730,1040]},{"id":"rB","layer":12,"box":[90,1121,2145,1219]},{"id":"gB","layer":2,"box":[1150,205,1250,2310]},{"id":"cGB","layer":6,"box":[1170,1140,1230,1200]},{"id":"mGB","layer":10,"box":[1154,1124,1246,1216]},{"id":"vGB","layer":11,"box":[1170,1140,1230,1200]},{"id":"aP","layer":1,"box":[300,1740,1600,2220]},{"id":"iP","layer":5,"box":[260,1700,1640,2260]},{"id":"cP0","layer":6,"box":[420,1950,480,2010]},{"id":"mP0","layer":10,"box":[404,1934,496,2466]},{"id":"vP0","layer":11,"box":[420,2390,480,2450]},{"id":"cP1","layer":6,"box":[920,1950,980,2010]},{"id":"mP1","layer":10,"box":[904,1454,996,2026]},{"id":"vP1","layer":11,"box":[920,1470,980,1530]},{"id":"cP2","layer":6,"box":[1420,1950,1480,2010]},{"id":"mP2","layer":10,"box":[1404,1934,1496,2466]},{"id":"vP2","layer":11,"box":[1420,2390,1480,2450]},{"id":"tapP","layer":1,"box":[1889,1884,2061,2076]},{"id":"impTapP","layer":4,"box":[1859,1854,2091,2106]},{"id":"cTP","layer":6,"box":[1945,1950,2005,2010]},{"id":"mTP","layer":10,"box":[1929,1934,2021,2466]},{"id":"vTP","layer":11,"box":[1945,2390,2005,2450]},{"id":"aN","layer":1,"box":[300,300,1600,620]},{"id":"iN","layer":4,"box":[260,260,1640,660]},{"id":"cN0","layer":6,"box":[420,430,480,490]},{"id":"mN0","layer":10,"box":[404,54,496,506]},{"id":"vN0","layer":11,"box":[420,70,480,130]},{"id":"cN2","layer":6,"box":[1420,430,1480,490]},{"id":"mN2","layer":10,"box":[1404,414,1496,896]},{"id":"vN2","layer":11,"box":[1420,820,1480,880]},{"id":"tapN","layer":1,"box":[1889,364,2061,556]},{"id":"impTapN","layer":5,"box":[1859,334,2091,586]},{"id":"cTN","layer":6,"box":[1945,430,2005,490]},{"id":"mTN","layer":10,"box":[1929,54,2021,506]},{"id":"vTN","layer":11,"box":[1945,70,2005,130]}],"labels":[{"name":"A","at":[160,1010]},{"name":"B","at":[160,1170]},{"name":"Y","at":[160,1500]},{"name":"VDD","at":[160,2420]},{"name":"VSS","at":[160,100]}]},"reference":".SUBCKT NAND2 A B Y VDD VSS\nMP1 Y A VDD VDD PMOS W=480n L=100n\nMP2 Y B VDD VDD PMOS W=480n L=100n\nMN1 mid1 A VSS VSS NMOS W=320n L=100n\nMN2 Y B mid1 VSS NMOS W=320n L=100n\n.ENDS NAND2\n"},{"layout":{"name":"NOR2","shapes":[{"id":"rVDD","layer":12,"box":[90,2371,2145,2469]},{"id":"rVSS","layer":12,"box":[90,51,2145,149]},{"id":"rupper","layer":12,"box":[90,1451,2145,1549]},{"id":"rlower","layer":12,"box":[90,801,2145,899]},{"id":"spine","layer":10,"box":[1665,800,1765,1550]},{"id":"vUpper","layer":11,"box":[1685,1470,1745,1530]},{"id":"vLower","layer":11,"box":[1685,820,1745,880]},{"id":"well","layer":3,"box":[205,1610,2150,2340]},{"id":"rA","layer":12,"box":[90,961,2145,1059]},{"id":"gA","layer":2,"box":[650,205,750,2310]},{"id":"cGA","layer":6,"box":[670,980,730,1040]},{"id":"mGA","layer":10,"box":[654,964,746,1056]},{"id":"vGA","layer":11,"box":[670,980,730,1040]},{"id":"rB","layer":12,"box":[90,1121,2145,1219]},{"id":"gB","layer":2,"box":[1150,205,1250,2310]},{"id":"cGB","layer":6,"box":[1170,1140,1230,1200]},{"id":"mGB","layer":10,"box":[1154,1124,1246,1216]},{"id":"vGB","layer":11,"box":[1170,1140,1230,1200]},{"id":"aP","layer":1,"box":[300,1740,1600,2220]},{"id":"iP","layer":5,"box":[260,1700,1640,2260]},{"id":"cP0","layer":6,"box":[420,1950,480,2010]},{"id":"mP0","layer":10,"box":[404,1934,496,2466]},{"id":"vP0","layer":11,"box":[420,2390,480,2450]},{"id":"cP2","layer":6,"box":[1420,1950,1480,2010]},{"id":"mP2","layer":10,"box":[1404,1454,1496,2026]},{"id":"vP2","layer":11,"box":[1420,1470,1480,1530]},{"id":"tapP","layer":1,"box":[1889,1884,2061,2076]},{"id":"impTapP","layer":4,"box":[1859,1854,2091,2106]},{"id":"cTP","layer":6,"box":[1945,1950,2005,2010]},{"id":"mTP","layer":10,"box":[1929,1934,2021,2466]},{"id":"vTP","layer":11,"box":[1945,2390,2005,2450]},{"id":"aN","layer":1,"box":[300,300,1600,620]},{"id":"iN","layer":4,"box":[260,260,1640,660]},{"id":"cN0","layer":6,"box":[420,430,480,490]},{"id":"mN0","layer":10,"box":[404,54,496,506]},{"id":"vN0","layer":11,"box":[420,70,480,130]},{"id":"cN1","layer":6,"box":[920,430,980,490]},{"id":"mN1","layer":10,"box":[904,414,996,896]},{"id":"vN1","layer":11,"box":[920,820,980,880]},{"id":"cN2","layer":6,"box":[1420,430,1480,490]},{"id":"mN2","layer":10,"box":[1404,54,1496,506]},{"id":"vN2","layer":11,"box":[1420,70,1480,130]},{"id":"tapN","layer":1,"box":[1889,364,2061,556]},{"id":"impTapN","layer":5,"box":[1859,334,2091,586]},{"id":"cTN","layer":6,"box":[1945,430,2005,490]},{"id":"mTN","layer":10,"box":[1929,54,2021,506]},{"id":"vTN","layer":11,"box":[1945,70,2005,130]}],"labels":[{"name":"A","at":[160,1010]},{"name":"B","at":[160,1170]},{"name":"Y","at":[160,1500]},{"name":"VDD","at":[160,2420]},{"name":"VSS","at":[160,100]}]},"reference":".SUBCKT NOR2 A B Y VDD VSS\nMP1 mid1 A VDD VDD PMOS W=480n L=100n\nMP2 Y B mid1 VDD PMOS W=480n L=100n\nMN1 Y A VSS VSS NMOS W=320n L=100n\nMN2 Y B VSS VSS NMOS W=320n L=100n\n.ENDS NOR2\n"},{"layout":{"name":"NAND3","shapes":[{"id":"rVDD","layer":12,"box":[90,2371,2645,2469]},{"id":"rVSS","layer":12,"box":[90,51,2645,149]},{"id":"rupper","layer":12,"box":[90,1451,2645,1549]},{"id":"rlower","layer":12,"box":[90,801,2645,899]},{"id":"spine","layer":10,"box":[2165,800,2265,1550]},{"id":"vUpper","layer":11,"box":[2185,1470,2245,1530]},{"id":"vLower","layer":11,"box":[2185,820,2245,880]},{"id":"well","layer":3,"box":[205,1610,2650,2340]},{"id":"rA","layer":12,"box":[90,961,2645,1059]},{"id":"gA","layer":2,"box":[650,205,750,2310]},{"id":"cGA","layer":6,"box":[670,980,730,1040]},{"id":"mGA","layer":10,"box":[654,964,746,1056]},{"id":"vGA","layer":11,"box":[670,980,730,1040]},{"id":"rB","layer":12,"box":[90,1121,2645,1219]},{"id":"gB","layer":2,"box":[1150,205,1250,2310]},{"id":"cGB","layer":6,"box":[1170,1140,1230,1200]},{"id":"mGB","layer":10,"box":[1154,1124,1246,1216]},{"id":"vGB","layer":11,"box":[1170,1140,1230,1200]},{"id":"rC","layer":12,"box":[90,1281,2645,1379]},{"id":"gC","layer":2,"box":[1650,205,1750,2310]},{"id":"cGC","layer":6,"box":[1670,1300,1730,1360]},{"id":"mGC","layer":10,"box":[1654,1284,1746,1376]},{"id":"vGC","layer":11,"box":[1670,1300,1730,1360]},{"id":"aP","layer":1,"box":[300,1740,2100,2220]},{"id":"iP","layer":5,"box":[260,1700,2140,2260]},{"id":"cP0","layer":6,"box":[420,1950,480,2010]},{"id":"mP0","layer":10,"box":[404,1934,496,2466]},{"id":"vP0","layer":11,"box":[420,2390,480,2450]},{"id":"cP1","layer":6,"box":[920,1950,980,2010]},{"id":"mP1","layer":10,"box":[904,1454,996,2026]},{"id":"vP1","layer":11,"box":[920,1470,980,1530]},{"id":"cP2","layer":6,"box":[1420,1950,1480,2010]},{"id":"mP2","layer":10,"box":[1404,1934,1496,2466]},{"id":"vP2","layer":11,"box":[1420,2390,1480,2450]},{"id":"cP3","layer":6,"box":[1920,1950,1980,2010]},{"id":"mP3","layer":10,"box":[1904,1454,1996,2026]},{"id":"vP3","layer":11,"box":[1920,1470,1980,1530]},{"id":"tapP","layer":1,"box":[2389,1884,2561,2076]},{"id":"impTapP","layer":4,"box":[2359,1854,2591,2106]},{"id":"cTP","layer":6,"box":[2445,1950,2505,2010]},{"id":"mTP","layer":10,"box":[2429,1934,2521,2466]},{"id":"vTP","layer":11,"box":[2445,2390,2505,2450]},{"id":"aN","layer":1,"box":[300,300,2100,620]},{"id":"iN","layer":4,"box":[260,260,2140,660]},{"id":"cN0","layer":6,"box":[420,430,480,490]},{"id":"mN0","layer":10,"box":[404,54,496,506]},{"id":"vN0","layer":11,"box":[420,70,480,130]},{"id":"cN3","layer":6,"box":[1920,430,1980,490]},{"id":"mN3","layer":10,"box":[1904,414,1996,896]},{"id":"vN3","layer":11,"box":[1920,820,1980,880]},{"id":"tapN","layer":1,"box":[2389,364,2561,556]},{"id":"impTapN","layer":5,"box":[2359,334,2591,586]},{"id":"cTN","layer":6,"box":[2445,430,2505,490]},{"id":"mTN","layer":10,"box":[2429,54,2521,506]},{"id":"vTN","layer":11,"box":[2445,70,2505,130]}],"labels":[{"name":"A","at":[160,1010]},{"name":"B","at":[160,1170]},{"name":"C","at":[160,1330]},{"name":"Y","at":[160,1500]},{"name":"VDD","at":[160,2420]},{"name":"VSS","at":[160,100]}]},"reference":".SUBCKT NAND3 A B C Y VDD VSS\nMP1 Y A VDD VDD PMOS W=480n L=100n\nMP2 Y B VDD VDD PMOS W=480n L=100n\nMP3 Y C VDD VDD PMOS W=480n L=100n\nMN1 mid1 A VSS VSS NMOS W=320n L=100n\nMN2 mid2 B mid1 VSS NMOS W=320n L=100n\nMN3 Y C mid2 VSS NMOS W=320n L=100n\n.ENDS NAND3\n"},{"layout":{"name":"NOR3","shapes":[{"id":"rVDD","layer":12,"box":[90,2371,2645,2469]},{"id":"rVSS","layer":12,"box":[90,51,2645,149]},{"id":"rupper","layer":12,"box":[90,1451,2645,1549]},{"id":"rlower","layer":12,"box":[90,801,2645,899]},{"id":"spine","layer":10,"box":[2165,800,2265,1550]},{"id":"vUpper","layer":11,"box":[2185,1470,2245,1530]},{"id":"vLower","layer":11,"box":[2185,820,2245,880]},{"id":"well","layer":3,"box":[205,1610,2650,2340]},{"id":"rA","layer":12,"box":[90,961,2645,1059]},{"id":"gA","layer":2,"box":[650,205,750,2310]},{"id":"cGA","layer":6,"box":[670,980,730,1040]},{"id":"mGA","layer":10,"box":[654,964,746,1056]},{"id":"vGA","layer":11,"box":[670,980,730,1040]},{"id":"rB","layer":12,"box":[90,1121,2645,1219]},{"id":"gB","layer":2,"box":[1150,205,1250,2310]},{"id":"cGB","layer":6,"box":[1170,1140,1230,1200]},{"id":"mGB","layer":10,"box":[1154,1124,1246,1216]},{"id":"vGB","layer":11,"box":[1170,1140,1230,1200]},{"id":"rC","layer":12,"box":[90,1281,2645,1379]},{"id":"gC","layer":2,"box":[1650,205,1750,2310]},{"id":"cGC","layer":6,"box":[1670,1300,1730,1360]},{"id":"mGC","layer":10,"box":[1654,1284,1746,1376]},{"id":"vGC","layer":11,"box":[1670,1300,1730,1360]},{"id":"aP","layer":1,"box":[300,1740,2100,2220]},{"id":"iP","layer":5,"box":[260,1700,2140,2260]},{"id":"cP0","layer":6,"box":[420,1950,480,2010]},{"id":"mP0","layer":10,"box":[404,1934,496,2466]},{"id":"vP0","layer":11,"box":[420,2390,480,2450]},{"id":"cP3","layer":6,"box":[1920,1950,1980,2010]},{"id":"mP3","layer":10,"box":[1904,1454,1996,2026]},{"id":"vP3","layer":11,"box":[1920,1470,1980,1530]},{"id":"tapP","layer":1,"box":[2389,1884,2561,2076]},{"id":"impTapP","layer":4,"box":[2359,1854,2591,2106]},{"id":"cTP","layer":6,"box":[2445,1950,2505,2010]},{"id":"mTP","layer":10,"box":[2429,1934,2521,2466]},{"id":"vTP","layer":11,"box":[2445,2390,2505,2450]},{"id":"aN","layer":1,"box":[300,300,2100,620]},{"id":"iN","layer":4,"box":[260,260,2140,660]},{"id":"cN0","layer":6,"box":[420,430,480,490]},{"id":"mN0","layer":10,"box":[404,54,496,506]},{"id":"vN0","layer":11,"box":[420,70,480,130]},{"id":"cN1","layer":6,"box":[920,430,980,490]},{"id":"mN1","layer":10,"box":[904,414,996,896]},{"id":"vN1","layer":11,"box":[920,820,980,880]},{"id":"cN2","layer":6,"box":[1420,430,1480,490]},{"id":"mN2","layer":10,"box":[1404,54,1496,506]},{"id":"vN2","layer":11,"box":[1420,70,1480,130]},{"id":"cN3","layer":6,"box":[1920,430,1980,490]},{"id":"mN3","layer":10,"box":[1904,414,1996,896]},{"id":"vN3","layer":11,"box":[1920,820,1980,880]},{"id":"tapN","layer":1,"box":[2389,364,2561,556]},{"id":"impTapN","layer":5,"box":[2359,334,2591,586]},{"id":"cTN","layer":6,"box":[2445,430,2505,490]},{"id":"mTN","layer":10,"box":[2429,54,2521,506]},{"id":"vTN","layer":11,"box":[2445,70,2505,130]}],"labels":[{"name":"A","at":[160,1010]},{"name":"B","at":[160,1170]},{"name":"C","at":[160,1330]},{"name":"Y","at":[160,1500]},{"name":"VDD","at":[160,2420]},{"name":"VSS","at":[160,100]}]},"reference":".SUBCKT NOR3 A B C Y VDD VSS\nMP1 mid1 A VDD VDD PMOS W=480n L=100n\nMP2 mid2 B mid1 VDD PMOS W=480n L=100n\nMP3 Y C mid2 VDD PMOS W=480n L=100n\nMN1 Y A VSS VSS NMOS W=320n L=100n\nMN2 Y B VSS VSS NMOS W=320n L=100n\nMN3 Y C VSS VSS NMOS W=320n L=100n\n.ENDS NOR3\n"}];
const fs40=require('node:fs'),path40=require('node:path');
function main40(args){
 const number=Number(args[0]),D=Department40,m=D.brief(number);
 const raw=args[1]&&args[1]!=='-'?fs40.readFileSync(args[1],'utf8'):m.initial;
 const rows=D.run(templates40,m,raw),red=rows.filter(x=>x.observed);
 console.log(m.id,rows.length,'cells,',red.length,'failing,',rows.length-red.length,'matched');
 if(args[2]){
  const dest=path40.resolve(args[2]);
  fs40.mkdirSync(dest,{recursive:false});
  for(const [name,data] of Object.entries(D.releaseFiles(templates40,m,rows,raw))){
   const file=path40.join(dest,name);
   fs40.mkdirSync(path40.dirname(file),{recursive:true});fs40.writeFileSync(file,data,{flag:'wx'})
  }
 }
}
try{main40(process.argv.slice(2))}catch(e){console.error(e.message);process.exitCode=2}
