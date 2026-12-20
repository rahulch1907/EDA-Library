'use strict';
// Raw, local interface audit shared by the page and the offline regression CLI.
function pdkKind(path){
 if(/\.(?:tlef|lef)$/i.test(path))return 'LEF';
 if(/\.lib$/i.test(path))return 'Liberty';
 if(/\.(spice|spi|sp|cdl)$/i.test(path))return 'SPICE';
 if(/\.(gds|gdsii|strm)$/i.test(path))return 'GDS';
 if(/(?:^|\/)[^/]*(?:layer|stream|map)[^/]*\.csv$/i.test(path)||/\.map$/i.test(path))return 'Map';
 return ''
}
const checks5=[
 ['files','Files and syntax','Use one release at a time and inspect unsupported records.'],
 ['tech','Technology LEF','Use positive database units, grid and simple routing rules. Compare each release with its approved technology.'],
 ['map','Layer map format','Check for missing or duplicate pairs. Release regression compares the mapping with your baseline.'],
 ['lef','Physical abstracts','Check macro size, site alignment, pin directions and referenced routing layers.'],
 ['lib','Liberty coverage','Compare each timing file with the selected physical cell family and rail declarations.'],
 ['spice','SPICE interfaces','Compare terminal sets to LEF and positional order to the released SPICE header.'],
 ['stream','GDS structures','Confirm each cell has a structure and every direct shape uses a declared stream purpose.'],
 ['labels','Pin locations','For direct, untransformed cells, check label origins against LEF port rectangles on the same layer.'],
 ['change','Release regression','Keep the selected cell family, corner filenames, pin interface and timing arc coverage stable.']
];
function pdkScan(files,base,reference=false){
 const macros=new Map(),sites=new Map(),layers=new Map(),lib=new Map(),spice=new Map(),map=new Map(),pairs=new Map(),streams=new Map();
 const issues=[],groups=Object.fromEntries(checks5.map(([id])=>[id,{errors:0,review:0,skip:0}]));
 let total=0,dbu=null,grid=null;
 function report(group,code,file,detail,level='error',tip=''){
  groups[group][level==="error"?"errors":level]++;total++;
  if(issues.length<400)issues.push({group,code,file,detail,level,tip:tip||checks5.find(x=>x[0]===group)[2]})
 }
 const skip=(group,detail)=>report(group,'NO_DATA','',detail,'skip');
 const review=(group,code,file,detail)=>report(group,code,file,detail,'review');
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const sig=m=>[...m.keys()].sort();
 const short=a=>a.length?a.slice(0,14).join(' ')+(a.length>14?' …':''):'(none)';
 const eq=(a,b)=>Math.abs(a-b)<1e-8;
 const multiple=(n,v)=>v>0&&eq(n/v,Math.round(n/v));
 const val=(s,re)=>s.match(re)?.[1]||'';
 const unquote=s=>String(s||'').trim().replace(/^"|"$/g,'');
 const put=(m,k,v,f)=>{if(m.has(k))report('files','DUPLICATE',f,'Duplicate definition of '+k);else m.set(k,v)};
 function lef(s,f){
  s=s.replace(/#[^\n]*/g,'');
  const unit=+val(s,/\bDATABASE\s+MICRONS\s+([\d.]+)\s*;/i);
  if(unit){if(dbu&&dbu!==unit)report('tech','DBU_CONFLICT',f,'Two different database scales were declared.');dbu=unit}
  const step=+val(s,/\bMANUFACTURINGGRID\s+([\d.]+)\s*;/i);
  if(step){if(grid&&!eq(grid,step))report('tech','GRID_CONFLICT',f,'Conflicting manufacturing grids.');grid=step}
  const lines=s.split(/\r?\n/).map(x=>x.trim());
  let count=0;
  for(let i=0;i<lines.length;i++){
   const begin=lines[i].match(/^(MACRO|SITE|LAYER)\s+(\S+)\s*$/i);
   if(!begin)continue;
   const kind=begin[1].toUpperCase(),name=begin[2],start=i+1;
   while(++i<lines.length&&lines[i].replace(/\s+/g,' ')!=='END '+name){}
   if(i===lines.length)throw Error('Missing END '+name+' after line '+start);
   const body=lines.slice(start,i).join('\n');count++;
   if(kind==='LAYER'){
    const type=val(body,/\bTYPE\s+(\w+)/i).toUpperCase();
    if(!type)report('tech','MISSING_TYPE',f,name+' has no TYPE.');
    put(layers,name,{f,type,direction:val(body,/\bDIRECTION\s+(\w+)/i).toUpperCase(),width:+val(body,/\bWIDTH\s+([\d.]+)\s*;/i),pitch:+val(body,/\bPITCH\s+([\d.]+)\s*;/i),spacing:+val(body,/\bSPACING\s+([\d.]+)\s*;/i)},f);
    continue
   }
   const size=body.match(/\bSIZE\s+([\d.]+)\s+BY\s+([\d.]+)\s*;/i),w=+size?.[1],h=+size?.[2];
   if(!(w>0&&h>0))report('lef','SIZE',f,name+' needs positive SIZE values.');
   if(kind==='SITE'){put(sites,name,{w,h,f},f);continue}
   const pins=new Map(),pLines=body.split('\n');
   for(let k=0;k<pLines.length;k++){
    const head=pLines[k].match(/^PIN\s+(\S+)\s*$/i);if(!head)continue;
    const key=head[1],a=k+1;
    while(++k<pLines.length&&pLines[k].replace(/\s+/g,' ')!=='END '+key){}
    if(k===pLines.length)throw Error('Missing END '+key+' in '+name);
    const src=pLines.slice(a,k).join('\n'),direction=val(src,/\bDIRECTION\s+(\w+)/i).toUpperCase(),use=val(src,/\bUSE\s+(\w+)/i).toUpperCase()||'SIGNAL',rects=[];
    let layer='';
    for(const entry of src.matchAll(/\bLAYER\s+([^\s;]+)[^;]*;|\bRECT\s+([^;]+);/gi)){
     if(entry[1]){layer=entry[1];continue}
     const coords=entry[2].trim().split(/\s+/).map(Number);
     if(coords.length===4&&coords.every(Number.isFinite))rects.push([layer,...coords])
    }
    if(!direction)review('lef','PIN_DIRECTION',f,name+'.'+key+' has no explicit DIRECTION.');
    if(!rects.length)review('labels','NO_RECT',f,name+'.'+key+' has no supported rectangular port.');
    put(pins,key,{direction,use,rects},f)
   }
   if(!pins.size)review('lef','NO_PINS',f,name+' has no parsed pins. Exclude physical-only cells if appropriate.');
   const origin=body.match(/\bORIGIN\s+([^\s;]+)\s+([^\s;]+)/);
   if(origin&&(+origin[1]!==0||+origin[2]!==0))review('labels','ORIGIN',f,name+' has a nonzero origin. Verify coordinate transforms manually.');
   put(macros,name,{w,h,site:val(body,/\bSITE\s+([^\s;]+)/),pins,f},f)
  }
  if(!count)throw Error('No multiline LAYER, SITE or MACRO blocks recognized.')
 }
 function liberty(s,f){
  const cells=new Map(),stack=[];
  let cell=null,pin=null;
  const clean=s.replace(/\/\*[\s\S]*?\*\//g,' ').replace(/\/\/[^\n]*/g,' ');
  const re=/\b(\w+)\s*\((\s*"(?:\\.|[^"\\])*"\s*|[^(){};"]*)\)\s*\{|(direction|pg_type|related_pin)\s*:\s*("[^"]*"|[^\s;{}]+)\s*;|"(?:\\.|[^"\\])*"|[{}]/gi;
  for(const match of clean.matchAll(re)){
   if(match[0]==='}'){
    if(!stack.length)throw Error('Unexpected closing brace.');
    const kind=stack.pop();if(kind==='cell')cell=null;if(kind==='pin'||kind==='pg_pin')pin=null;continue
   }
   if(match[0]==='{'){stack.push('other');continue}
   if(match[1]){
    const kind=match[1].toLowerCase(),name=unquote(match[2]);stack.push(kind);
    if(kind==='cell'){cell={pins:new Map(),arcs:new Set()};put(cells,name,cell,f)}
    if(cell&&['bundle','bus'].includes(kind))review('lib','BUS_GROUP',f,'Expand bus and bundle groups before checking bit-level interfaces.');
    if(cell&&(kind==='pin'||kind==='pg_pin')){pin={name,direction:'',role:'',rail:kind==='pg_pin'};put(cell.pins,name,pin,f)}
   }else if(match[3]&&pin&&cell){
    const field=match[3].toLowerCase(),value=unquote(match[4]);
    if(field==='direction')pin.direction=value.toUpperCase();
    if(field==='pg_type')pin.role=/ground/i.test(value)?'GROUND':/power/i.test(value)?'POWER':'';
    if(field==='related_pin')for(const source of value.split(/\s+/))cell.arcs.add(source+' → '+pin.name)
   }
  }
  if(stack.length||!cells.size)throw Error('Unclosed Liberty group or no cell() definitions.');
  put(lib,f,cells,f)
 }
 function spiceRead(text,f){
  let name='',count=0;
  for(const line of text.replace(/\r?\n\s*\+/g,' ').split(/\r?\n/)){
   const fields=line.trim().replace(/\s+[$;].*$/,'').split(/\s+/);
   if(/^\.subckt$/i.test(fields[0])){
    if(name||!fields[1])throw Error('Unexpected .SUBCKT header.');
    name=fields[1];const pins=[];
    for(const field of fields.slice(2)){if(field.includes('=')||/^params?:/i.test(field))break;pins.push(field)}
    if(new Set(pins).size!==pins.length)report('spice','PIN_REPEAT',f,name+' contains duplicate terminal names.');
    put(spice,name,{pins,f},f);count++
   }else if(/^\.ends$/i.test(fields[0])){
    if(!name||fields[1]&&fields[1]!==name)throw Error('Unexpected .ENDS name.');
    name=''
   }else if(/^\.(include|inc|lib)$/i.test(fields[0]))review('spice','INCLUDE',f,'External includes are not followed. Load the cell definitions explicitly.')
  }
  if(name||!count)throw Error('Unclosed or missing .SUBCKT definition.')
 }
 function csv(text,f){
  const rows=text.replace(/^\uFEFF/,'').split(/\r?\n/).map(x=>x.trim()).filter(x=>x&&!x.startsWith('#'));
  if(rows.shift()?.toLowerCase()!=='name,purpose,layer,datatype'||!rows.length)throw Error('Expected name,purpose,layer,datatype and at least one unquoted row.');
  for(const row of rows){
   const parts=row.split(',').map(x=>x.trim()),[name,role,l,d]=parts,kind=role?.toLowerCase();
   if(!name||parts.length!==4||!['drawing','pin','text'].includes(kind)||![l,d].every(n=>/^\d+$/.test(n)&&Number(n)<=65535))throw Error('Check the four fields and purpose in '+row.slice(0,100));
   const k=name+'/'+kind,pair=Number(l)+'/'+Number(d);
   put(map,k,{pair,name,kind,f},f);
   const tuple=(kind==='drawing'?'shape:':'text:')+pair;
   if(pairs.has(tuple))report('map','MAP_ALIAS',f,tuple+' assigned to '+pairs.get(tuple)+' and '+name);
   else pairs.set(tuple,name)
  }
 }
 function stream(file){
  const bytes=Uint8Array.from(atob(file.b64),c=>c.charCodeAt(0)),v=new DataView(bytes.buffer);
  const db=parseLayout(bytes.buffer);let unit=0;
  for(let pos=0;pos+4<=v.byteLength;){
   const n=v.getUint16(pos);if(n<4||pos+n>v.byteLength)break;
   if(v.getUint8(pos+2)===3&&n===20){
    const exponent=(v.getUint8(pos+12)&127)-64;let m=0;
    for(let i=13;i<20;i++)m=m*256+v.getUint8(pos+i);
    unit=m*16**exponent/2**56*1e6;break
   }pos+=n
  }
  if(!(unit>0))review('labels','NO_UNITS',file.path,'Missing GDS units. Label positions were not compared.');
  for(const [name,records] of db.cells){
   if(db.skipped.get(name))review('stream','HIERARCHY',file.path,name+' contains references or unsupported elements. Only direct shapes are checked.');
   put(streams,name,{records,unit,f:file.path},file.path)
  }
 }
 const seen=new Set();
 for(const file of files){
  const f=file.path;
  if(seen.has(f)){report('files','DUPLICATE_PATH',f,'File path selected twice.');continue}
  seen.add(f);
  try{
   const type=pdkKind(f);
   if(type==='GDS')stream(file);
   else if(type==='LEF')lef(file.text,f);
   else if(type==='SPICE')spiceRead(file.text,f);
   else if(type==='Map')csv(file.text,f);
   else if(type==='Liberty')liberty(file.text,f);
   else review('files','UNSUPPORTED',f,'Unsupported file type.')
  }catch(e){report('files','PARSE',f,e.message)}
 }
 if(!files.length)skip('files','Choose the release files to inspect.');
 if(!layers.size||!dbu||!grid)skip('tech','Supply technology LEF with layers, database units and a grid.');
 if(grid&&dbu&&!multiple(grid*dbu,1))report('tech','GRID_UNITS','','Manufacturing grid is fractional in database units.');
 if(!macros.size)skip('lef','A macro LEF is required for cell comparisons.');
 if(!map.size)skip('map','Supply an explicit drawing and pin map CSV.');
 if(!lib.size||!macros.size)skip('lib','Supply Liberty and corresponding macro LEF.');
 if(!spice.size||!macros.size)skip('spice','Supply subcircuit definitions and macro LEF.');
 if(!streams.size||!macros.size||!map.size){skip('stream','Select GDS, LEF and the layer map.');skip('labels','Pin checks need GDS, macro LEF and a pin map.')}
 if(!base&&!reference)skip('change','Select a baseline to detect release changes.');
 else if(base?.total)review('change','BASE_REVIEW','','The reference has '+base.total+' findings or incomplete checks. Resolve them before trusting the comparison.');
 const props=layer=>[layer.type,layer.direction,layer.width,layer.pitch,layer.spacing];
 for(const [n,l] of layers){
  if(l.type!=='ROUTING')continue;
  if(!l.width||!l.pitch||!l.spacing||!l.direction)review('tech','COMPLEX_RULE',l.f,n+' needs a supported scalar WIDTH, PITCH, SPACING and DIRECTION.');
  else if(l.pitch+1e-9<l.width+l.spacing)report('tech','PITCH_BUDGET',l.f,n+' pitch '+l.pitch+' µm is below width + spacing '+Number((l.width+l.spacing).toFixed(8))+' µm.');
  if(map.size&&!map.has(n+'/drawing'))report('map','MAP_MISSING',l.f,n+' has no drawing entry.')
 }
 if(base){
  if(base.dbu!==dbu||base.grid!==grid)report('change','UNIT_DRIFT','','Database units or manufacturing grid changed.');
  for(const [n,l] of base.layers){
   const x=layers.get(n);
   if(!x||!same(props(x),props(l)))report('change','TECH_DRIFT',x?.f||l.f,n+' [type, direction, width, pitch, spacing] '+props(l).join(' / ')+' → '+(x?props(x).join(' / '):'missing'))
  }
  for(const [k,item] of base.map)if(map.get(k)?.pair!==item.pair)report('change','MAP_DRIFT',map.get(k)?.f||item.f,k+' '+item.pair+' → '+(map.get(k)?.pair||'missing'),'error','Compare the before and after pairs in Layer map. Verify the intended purpose against the source layout before changing the export.');
  for(const [n,m] of base.macros)if(!macros.has(n))report('change','CELL_LOSS',m.f,n+' is absent from the candidate LEF.');
  for(const [f,prev] of base.lib){
   const cells=lib.get(f);
   if(!cells){report('change','CORNER_LOSS',f,'Reference timing view is missing or renamed.');continue}
   for(const [n,c] of prev){
    const now=cells.get(n);if(!now)continue;
    for(const arc of c.arcs)if(!now.arcs.has(arc))report('change','ARC_LOSS',f,n+' lost timing relation '+arc)
   }
  }
 }
 for(const [n,m] of macros){
  const site=sites.get(m.site);
  if(!site)review('lef','SITE_MISSING',m.f,n+' has no matching SITE definition.');
  else if(!multiple(m.w,site.w)||!multiple(m.h,site.h))report('lef','SITE_GRID',m.f,n+' size '+m.w+' × '+m.h+' does not fit site '+site.w+' × '+site.h+' µm.');
  for(const [k,p] of m.pins)for(const [l,x1,y1,x2,y2] of p.rects){
   if(!layers.has(l))report('lef','UNKNOWN_LAYER',m.f,n+'.'+k+' uses undefined layer '+l);
   if(x1>=x2||y1>=y2)report('lef','PORT_RECT',m.f,n+'.'+k+' has a degenerate rectangle.');
   if(grid&&[x1,y1,x2,y2].some(v=>!multiple(v,grid)))report('lef','OFF_GRID',m.f,n+'.'+k+' has a coordinate off the manufacturing grid.')
  }
  const old=base?.macros.get(n),keys=sig(m.pins);
  if(old){
   if(!eq(old.w,m.w)||!eq(old.h,m.h))report('change','SIZE_DRIFT',m.f,n+' '+old.w+' × '+old.h+' → '+m.w+' × '+m.h+' µm.');
   if(!same(keys,sig(old.pins)))report('change','PIN_DRIFT',m.f,n+' macro pin names changed.');
   for(const [k,p] of m.pins){
    const o=old.pins.get(k);
    if(o&&(p.direction!==o.direction||p.use!==o.use))report('change','PORT_DRIFT',m.f,n+'.'+k+' '+o.direction+' '+o.use+' → '+p.direction+' '+p.use)
   }
  }
  for(const [f,cells] of lib){
   const c=cells.get(n);if(!c){report('lib','LIB_CELL',f,n+' has no timing cell.');continue}
   if(!same(keys,sig(c.pins)))report('lib','LIB_PINS',f,n+' LEF ['+short(keys)+'] vs Liberty ['+short(sig(c.pins))+']');
   for(const [k,p] of m.pins){
    const t=c.pins.get(k);if(!t)continue;
    if(t.rail||['POWER','GROUND'].includes(p.use)){
     if(t.role!==p.use)report('lib','RAIL_ROLE',f,n+'.'+k+' LEF '+p.use+' vs Liberty '+(t.role||'no pg_type'))
    }else if(p.direction!==t.direction)report('lib','DIRECTION',f,n+'.'+k+' LEF '+p.direction+' vs Liberty '+(t.direction||'missing'))
   }
  }
  const sub=spice.get(n),prior=base?.spice.get(n);
  if(spice.size&&!sub)report('spice','SPICE_CELL',m.f,n+' has no .SUBCKT.');
  if(sub){
   if(!same(keys,[...sub.pins].sort()))report('spice','SPICE_PINS',sub.f,n+' LEF ['+short(keys)+'] vs SPICE ['+short(sub.pins)+']');
   if(prior&&!same(prior.pins,sub.pins))report('change','SPICE_ORDER',sub.f,n+' ['+short(prior.pins)+'] → ['+short(sub.pins)+']')
  }
  const g=streams.get(n);
  if(!g){if(streams.size)report('stream','GDS_CELL',m.f,n+' has no matching GDS structure.');continue}
  const texts=new Map(),unknown=new Set();
  for(const a of g.records){
   const tuple=(a.kind===12?'text:':'shape:')+a.key;
   if(!pairs.has(tuple))unknown.add(tuple);
   if(a.kind===12){if(!texts.has(a.text))texts.set(a.text,[]);texts.get(a.text).push(a)}
  }
  if(map.size&&unknown.size)report('stream','GDS_MAP',g.f,n+' uses unmapped '+short([...unknown]));
  if(g.unit)for(const [k,p] of m.pins){
   if(!texts.has(k)){report('labels','LABEL_MISSING',g.f,n+'.'+k+' has no direct matching text label.');continue}
   if(!map.size||!p.rects.length)continue;
   if(!texts.get(k).some(a=>{
    const [[x,y]]=a.pts;
    return p.rects.some(([l,x1,y1,x2,y2])=>l===pairs.get('text:'+a.key)&&x*g.unit>=x1-1e-9&&x*g.unit<=x2+1e-9&&y*g.unit>=y1-1e-9&&y*g.unit<=y2+1e-9)
   }))report('labels','LABEL_SITE',g.f,n+'.'+k+' has no text on a mapped layer within its LEF port.')
  }
 }
 for(const [n,s] of spice)if(!macros.has(n))review('spice','EXTRA_SPICE',s.f,n+' has no matching abstract.');
 for(const [f,cells] of lib)for(const n of cells.keys())if(!macros.has(n))review('lib','EXTRA_LIB',f,n+' has no matching abstract.');
 const tests=checks5.filter(([id])=>!reference||id!=='change').map(([id,name,help])=>{const c=groups[id];return {id,name,help,...c,status:c.errors?'Fail':c.skip?'Incomplete':c.review?'Review':'Pass'}});
 const state=['Fail','Incomplete','Review','Pass'].find(s=>tests.some(t=>t.status===s));
 return {files,dbu,grid,layers,map,macros,streams,sites,lib,spice,issues,tests,state,total}
}
function pdkReport(scan){
 return {scope:'Selected interface checks only. No signoff, LVS extraction or process validation.',status:scan.state,files:scan.files.map(x=>x.path),cells:scan.macros.size,timingFiles:scan.lib.size,units:scan.dbu,grid:scan.grid,tests:scan.tests,totalFindings:scan.total,findings:scan.issues}
}

