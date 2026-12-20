'use strict';
const Dimensions150=(()=>{
 const langs=['SVRF','PVL','PXL'];
 const formats=['svrf','pvl','rs'];
 const checks=rows=>rows.filter(x=>/_(W|S)$/.test(x.id));
 function fragment(r,lang,draft=false){
  const [layer,kind]=r.id.split('_'),dist=draft?'?':(parseInt(r.limit.slice(2))/1000).toFixed(3),width=kind==='W';
  if(lang==='SVRF')return r.id+' {\n  '+(width?'INTERNAL':'EXTERNAL')+' '+layer+' < '+dist+'\n}';
  if(lang==='PVL')return 'rule '+r.id+' {\n  '+(width?'inte':'exte')+' '+layer+' -lt '+dist+';\n}';
  return r.id+' = '+(width?'internal1':'external1')+'('+layer+', < '+dist+');'
 }
 function moduleText(rows,lang){
  const lines=['// Atlas 1.0    *    '+lang+'    *    study fragment','// Uncompiled. Review includes, units, layer bindings and output settings in your release.',
   '// Dimensions in micrometres. Spacing tests use distinct rectangular islands.',
   '// The PXL variant returns intermediate results. Bind to your local output flow.',''];
  for(const [k,id] of Object.entries(Practicum150.material)){
   const sym=100+id;
   lines.push(lang==='SVRF'?'LAYER MAP '+id+' DATATYPE 0 '+sym+'\nLAYER '+k+' '+sym:
    lang==='PVL'?'layer_map '+id+' -datatype 0 '+sym+';\nlayer_def '+k+' '+sym+';':k+' = assign({{'+id+', 0}});')
  }
  for(const r of checks(rows))lines.push('','// '+r.title+'   '+r.limit.replace('≥','>='),fragment(r,lang));
  return lines.join('\n')+'\n'
 }
 function measure(r,lang,s,v){
  if(s.length>3000)throw Error('Use a single check block.');
  const re=lang==='SVRF'?/^(\w+)\s*\{\s*(INTERNAL|EXTERNAL)\s+(\w+)\s*(<=|<)\s*(\d+(?:\.\d+)?)\s*\}$/i:
   lang==='PVL'?/^rule\s+(\w+)\s*\{\s*(inte|exte)\s+(\w+)\s+(-lt|-le)\s+(\d+(?:\.\d+)?)\s*;\s*\}$/:
   /^(\w+)\s*=\s*(internal1|external1)\s*\(\s*(\w+)\s*,\s*(<=|<)\s*(\d+(?:\.\d+)?)\s*\)\s*;$/;
  const m=re.exec(s.replace(/\/\/.*$/gm,'').trim());
  if(!m)throw Error('Check the block, operator, decimal limit and punctuation. Use the pattern shown below.');
  const [name,op]=r.id.split('_'),limit=Number(m[5])*1000,correct=Number(r.limit.split(' ')[1]);
  if(m[1]!==r.id||m[3]!==name||/^int/i.test(m[2])!==(op==='W'))throw Error('Check the rule ID, mapped layer and measurement type.');
  const inclusive=['<=','-le'].includes(m[4]);
  function check(label,value){
   const verdict=inclusive?value<=limit+1e-8:value<limit-1e-8,expect=value<correct;
   return {label,value,expect,verdict,ok:verdict===expect}
  }
  const rows=['clean','boundary','fail'].map(k=>{
   const file=r.id+'_'+k+'.gds',db=PV150.gds(Uint8Array.from(atob(v.gds[file]),ch=>ch.charCodeAt(0)).buffer);
   const [a,b]=db.cells.get(db.roots[0]).shapes.filter(x=>x.layer===Practicum150.material[name]&&x.datatype===0).map(x=>PV150.bounds(x.pts));
   const dist=op==='W'?Math.min(a[2]-a[0],a[3]-a[1]):Math.hypot(...[0,1].map(i=>Math.max(0,b[i]-a[i+2],a[i]-b[i+2])));
   return check(k,Math.round(dist*db.dbu))
  });
  for(const diff of [-5,-2,1,2,5])rows.push(check('Probe',correct+diff));
  return {rows,pass:rows.every(t=>t.ok)&&Math.abs(limit-correct)<1e-7&&!inclusive,limit}
 }
 return {langs,formats,checks,fragment,moduleText,measure}
})();
