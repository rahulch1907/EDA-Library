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


// Optional local runner for the same checks used by the page. Node.js 18+.
const fs=require('node:fs'),cases7=[{"id": "open", "title": "Open drain", "left": ".SUBCKT INV A Y VP VN\nMP Y A VP VP PMOS W=2u L=150n\nMN Y A VN VN NMOS W=1u L=150n\n.ENDS INV\n", "right": ".SUBCKT INV A Y VP VN\nMP stub A VP VP PMOS W=2u L=150n\nMN Y A VN VN NMOS W=1u L=150n\n.ENDS INV\n", "task": "The inverter output reaches one drain. Find the disconnected endpoint and inspect the missing via.", "solution": "MP.D and MN.D should both reach Y. Restore the via in the design and re-extract. In the exercise, change stub to Y on MP.", "expected": "Possible open", "fixed": ".SUBCKT INV A Y VP VN\nMP Y A VP VP PMOS W=2u L=150n\nMN Y A VN VN NMOS W=1u L=150n\n.ENDS INV\n", "view": "via", "opts": {}}, {"id": "short", "title": "Shorted gate", "left": ".SUBCKT INV A Y VP VN\nMP Y A VP VP PMOS W=2u L=150n\nMN Y A VN VN NMOS W=1u L=150n\n.ENDS INV\n", "right": ".SUBCKT INV A Y VP VN\nMP Y Y VP VP PMOS W=2u L=150n\nMN Y Y VN VN NMOS W=1u L=150n\n.ENDS INV\n", "task": "The output and input are bridged. Identify which transistor terminals moved onto the same net.", "solution": "Reconnect both gate terminals to A while keeping both drains on Y. Inspect the gate strap in the layout.", "expected": "Possible short", "fixed": ".SUBCKT INV A Y VP VN\nMP Y A VP VP PMOS W=2u L=150n\nMN Y A VN VN NMOS W=1u L=150n\n.ENDS INV\n", "view": "gate", "opts": {}}, {"id": "bulk", "title": "Wrong bulk tie", "left": ".SUBCKT INV A Y VP VN\nMP Y A VP VP PMOS W=2u L=150n\nMN Y A VN VN NMOS W=1u L=150n\n.ENDS INV\n", "right": ".SUBCKT INV A Y VP VN\nMP Y A VP VN PMOS W=2u L=150n\nMN Y A VN VN NMOS W=1u L=150n\n.ENDS INV\n", "task": "The supply nets are both present. Which body terminal is on the wrong rail?", "solution": "Change the fourth terminal of MP from VN to VP. Verify the actual well contact before changing a real netlist.", "expected": "Possible short", "fixed": ".SUBCKT INV A Y VP VN\nMP Y A VP VP PMOS W=2u L=150n\nMN Y A VN VN NMOS W=1u L=150n\n.ENDS INV\n", "view": null, "opts": {}}, {"id": "width", "title": "MOS width drift", "left": ".SUBCKT INV A Y VP VN\nMP Y A VP VP PMOS W=2u L=150n\nMN Y A VN VN NMOS W=1u L=150n\n.ENDS INV\n.SUBCKT BUF IN OUT VDD VSS\nX1 IN mid VDD VSS INV\nX2 mid OUT VDD VSS INV\n.ENDS BUF\n", "right": ".SUBCKT BUF IN OUT VDD VSS\nM31 n8 IN VDD VDD PMOS W=1800n L=0.15u\nM32 n8 IN VSS VSS NMOS W=1u L=150n\nM43 OUT n8 VSS VSS NMOS W=1u L=150n\nM42 OUT n8 VDD VDD PMOS W=2u\n+ L=150n\n.ENDS BUF\n", "task": "A hierarchical schematic was compared against a renamed, flattened extraction. Identify the width discrepancy.", "solution": "M31 maps to X1/MP. At zero tolerance restore its width to 2000n. The 0.15u length is already equivalent to 150n.", "expected": "Property", "fixed": ".SUBCKT BUF IN OUT VDD VSS\nM31 n8 IN VDD VDD PMOS W=2000n L=0.15u\nM32 n8 IN VSS VSS NMOS W=1u L=150n\nM43 OUT n8 VSS VSS NMOS W=1u L=150n\nM42 OUT n8 VDD VDD PMOS W=2u\n+ L=150n\n.ENDS BUF\n", "view": null, "opts": {}}, {"id": "hier", "title": "Renamed hierarchy", "left": ".SUBCKT INV A Y VP VN\nMP Y A VP VP PMOS W=2u L=150n\nMN Y A VN VN NMOS W=1u L=150n\n.ENDS INV\n.SUBCKT BUF IN OUT VDD VSS\nX1 IN mid VDD VSS INV\nX2 mid OUT VDD VSS INV\n.ENDS BUF\n", "right": ".SUBCKT BUF IN OUT VDD VSS\nM31 n8 IN VDD VDD PMOS W=2000n L=0.15u\nM32 n8 IN VSS VSS NMOS W=1u L=150n\nM43 OUT n8 VSS VSS NMOS W=1u L=150n\nM42 OUT n8 VDD VDD PMOS W=2u\n+ L=150n\n.ENDS BUF\n", "task": "Confirm that new device names, an internal net rename and reordered lines preserve connectivity.", "solution": "Expand the hierarchy and trace mid to n8. The only external anchors are the top pins and any used global nets.", "expected": "Match", "fixed": ".SUBCKT BUF IN OUT VDD VSS\nM31 n8 IN VDD VDD PMOS W=2000n L=0.15u\nM32 n8 IN VSS VSS NMOS W=1u L=150n\nM43 OUT n8 VSS VSS NMOS W=1u L=150n\nM42 OUT n8 VDD VDD PMOS W=2u\n+ L=150n\n.ENDS BUF\n", "view": null, "opts": {}}, {"id": "order", "title": "Reversed call pins", "left": ".SUBCKT INV A Y VP VN\nMP Y A VP VP PMOS W=2u L=150n\nMN Y A VN VN NMOS W=1u L=150n\n.ENDS INV\n.SUBCKT BUF IN OUT VDD VSS\nX1 IN mid VDD VSS INV\nX2 mid OUT VDD VSS INV\n.ENDS BUF\n", "right": ".SUBCKT INV A Y VP VN\nMP Y A VP VP PMOS W=2u L=150n\nMN Y A VN VN NMOS W=1u L=150n\n.ENDS INV\n.SUBCKT BUF IN OUT VDD VSS\nX1 IN mid VDD VSS INV\nX2 OUT mid VDD VSS INV\n.ENDS BUF\n", "task": "The second inverter has the correct pin count. Compare its positional bindings.", "solution": "The first two X2 actuals must be mid and OUT in that order. Compare the two call trees.", "expected": "Topology", "fixed": ".SUBCKT INV A Y VP VN\nMP Y A VP VP PMOS W=2u L=150n\nMN Y A VN VN NMOS W=1u L=150n\n.ENDS INV\n.SUBCKT BUF IN OUT VDD VSS\nX1 IN mid VDD VSS INV\nX2 mid OUT VDD VSS INV\n.ENDS BUF\n", "view": null, "opts": {}}, {"id": "parallel", "title": "Parallel MOS bank", "left": ".SUBCKT INV A Y VP VN\nMP Y A VP VP PMOS W=2u L=150n\nMN Y A VN VN NMOS W=1u L=150n\n.ENDS INV\n", "right": ".SUBCKT INV A Y VP VN\nMP1 Y A VP VP PMOS W=1u L=150n\nMP2 Y A VP VP PMOS W=1u L=150n\nMN Y A VN VN NMOS W=1u L=150n\n.ENDS INV\n", "task": "Can two 1 \u00b5m devices replace one 2 \u00b5m device under the exercise policy? Inspect the reduction trace.", "solution": "Equal model, terminals, L and NF allow W to add in this simplified policy. Disable parallel reduction to see the unmatched bank.", "expected": "Match", "fixed": ".SUBCKT INV A Y VP VN\nMP1 Y A VP VP PMOS W=1u L=150n\nMP2 Y A VP VP PMOS W=1u L=150n\nMN Y A VN VN NMOS W=1u L=150n\n.ENDS INV\n", "view": null, "opts": {"parallel": true}}, {"id": "series", "title": "Series and parallel RC", "left": ".SUBCKT FILTER A B\nR1 A t 300\nR2 t B 700\nC1 A B 1p\nC2 B A 2p\n.ENDS FILTER\n", "right": ".SUBCKT FILTER A B\nR9 A B 1k\nCA A B 3p\n.ENDS FILTER\n", "task": "Verify the series resistors and parallel capacitors. Add a capacitor from t to B and recheck.", "solution": "The middle node t has exactly two resistor terminals. A third connection blocks the series reduction.", "expected": "Match", "fixed": ".SUBCKT FILTER A B\nR9 A B 1k\nCA A B 3p\n.ENDS FILTER\n", "view": null, "opts": {"parallel": true, "series": true}}, {"id": "swap", "title": "Drain and source", "left": ".SUBCKT INV A Y VP VN\nMP Y A VP VP PMOS W=2u L=150n\nMN Y A VN VN NMOS W=1u L=150n\n.ENDS INV\n", "right": ".SUBCKT INV A Y VP VN\nMP Y A VP VP PMOS W=2u L=150n\nMN VN A Y VN NMOS W=1u L=150n\n.ENDS INV\n", "task": "The four MOS terminals are ordered. Look at the NMOS orientation.", "solution": "Restore the ordered terminals. You can also try the D/S permutation option as a separate experiment if a symmetric model permits it.", "expected": "Topology", "fixed": ".SUBCKT INV A Y VP VN\nMP Y A VP VP PMOS W=2u L=150n\nMN Y A VN VN NMOS W=1u L=150n\n.ENDS INV\n", "view": null, "opts": {}}, {"id": "model", "title": "Model selection", "left": ".SUBCKT INV A Y VP VN\nMP Y A VP VP PMOS W=2u L=150n\nMN Y A VN VN NMOS W=1u L=150n\n.ENDS INV\n", "right": ".SUBCKT INV A Y VP VN\nMP Y A VP VP PMOS W=2u L=150n\nMN Y A VN VN NMOS_LVT W=1u L=150n\n.ENDS INV\n", "task": "Dimensions agree, but the extraction selects a different model. Check the NMOS type.", "solution": "The intended NMOS is not the NMOS_LVT variant. Verify the device recognition layer and selected model.", "expected": "Model", "fixed": ".SUBCKT INV A Y VP VN\nMP Y A VP VP PMOS W=2u L=150n\nMN Y A VN VN NMOS W=1u L=150n\n.ENDS INV\n", "view": null, "opts": {}}];
function batch7(cases){
 return cases.map(c=>{
  const a=PV7.compare(c.left,c.right,c.opts),b=PV7.compare(c.left,c.fixed,c.opts);
  return {name:c.id,result:a.state,issues:a.findings.map(x=>x.type),corrected:b.state,ok:b.state==='Match'&&(c.expected==='Match'?a.state==='Match':a.state==='Mismatch'&&a.findings.some(f=>f.type===c.expected))}
 })
}
function main7(args){
 const read=name=>{
  if(!name||!fs.statSync(name).isFile()||fs.statSync(name).size>2000000)throw Error('Choose a file up to 2 MB.');
  return new TextDecoder('utf-8',{fatal:true}).decode(fs.readFileSync(name))
 };
 const print=o=>console.log(JSON.stringify(o,null,2));
 const [cmd,left,right,...params]=args;
 if(cmd==='--self-test'){const r=batch7(cases7);print(r);return r.every(x=>x.ok)?0:1}
 if(cmd==='compare'){
  const opts={};
  for(const s of params){
   if(['--parallel','--series','--swap'].includes(s))opts[s.slice(2)]=true;
   else if(s.startsWith('--tol=')&&s.length>6)opts.tol=Number(s.slice(6));
   else if(s.startsWith('--left-top='))opts.leftTop=s.slice(11);
   else if(s.startsWith('--right-top='))opts.rightTop=s.slice(12);
   else throw Error('Unknown option '+s)
  }
  const d=PV7.compare(read(left),read(right),opts);print(d);return d.state==='Match'?0:1
 }
 if(cmd==='drc'&&params.length<=1){
  const d=PV7.drc(read(left),read(right),Number(params[0]??50));print(d);return d.counts.current||d.warnings.length?1:0
 }
 if(cmd==='report'&&!params.length){
  if(right&&!['Calibre','ICV','Pegasus','Auto'].includes(right))throw Error('Unknown tool label.');
  print(PV7.report(read(left),right));return 0
 }
 console.error('node pv_check.cjs --self-test\nnode pv_check.cjs compare left.sp right.sp [--parallel] [--series] [--swap] [--tol=1] [--left-top=TOP] [--right-top=TOP]\nnode pv_check.cjs drc baseline.csv current.csv [gap_nm]\nnode pv_check.cjs report summary.txt [Calibre|ICV|Pegasus]');
 return cmd==='--help'?0:2
}
try{process.exitCode=main7(process.argv.slice(2))}catch(e){console.error(e.message);process.exitCode=2}

