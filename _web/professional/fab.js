'use strict';
// Rill 180. Geometry is integer nm. Only this declared family of test structures is supported.
const Rill16=(()=>{
 const layers={NW:1,OD:2,NP:3,PP:4,PO:5,HV:6,CA:8,M1:10,V1:11,M2:12};
 const defaults={kind:'NMOS',fingers:4,width:1200,length:180,land:80,gap:740,rev:'A',fault:'None'};
 const faults=['None','Open first contact','Bridge source to drain','Split gate','Wrong implant','Missing well','Partial HV marker','Length bias','Via open'];
 const roles=['NMOS','PMOS','NHV','PHV'];
 const guard=(b,msg)=>{if(!b)throw Error(msg)};
 const deckA={gate:180,active:600,implant:140,well:300,extension:180,contact:160,enclosure:60,metal:200,spacing:220,via:200,upper:80,hv:320};
 const limits=rev=>({...deckA,...(rev==='B'?{enclosure:90,spacing:250}:{})});
 function validate(c){
  guard(roles.includes(c.kind)&&faults.includes(c.fault)&&['A','B'].includes(c.rev),'Choose a device, revision and requested defect.');
  for(const [k,lo,hi] of [['fingers',1,12],['width',480,4000],['length',120,540],['land',0,160],['gap',520,1400]])guard(Number.isInteger(c[k])&&c[k]>=lo&&c[k]<=hi,k+' must be a whole number from '+lo+' to '+hi+'.')
 }
 function generate(c){
  validate(c);
  const f=c.fingers,w=c.width,L=c.length+(c.fault===faults[7]?20:0),gap=c.gap,pitch=gap+L,end=f*pitch+gap;
  const a=[],add=(layer,x,y,u,v)=>a.push({layer,x,y,u,v}),pm=c.kind[0]==='P';
  const implant=pm!==(c.fault===faults[4])?'PP':'NP';
  if(pm&&c.fault!==faults[5])add('NW',-380,-380,end+380,w+380);
  add(implant,-160,-160,end+160,w+160);
  if(c.fault===faults[6])add('HV',-180,-180,gap+Math.floor(L/2),w+180);
  else if(c.kind.endsWith('HV'))add('HV',-180,-180,end+180,w+180);
  add('OD',0,0,end,w);
  for(let i=0;i<f;i++)add('PO',gap+i*pitch,-200,gap+i*pitch+L,w+(c.fault===faults[3]&&i===0?300:860));
  add('PO',gap-120,w+620,end-gap+120,w+860);
  const y=Math.floor(w/2),half=80+c.land;
  for(let i=0;i<=f;i++){
   const x=Math.floor(gap/2)+pitch*i;
   if(i!==0||c.fault!==faults[1])add('CA',x-80,y-80,x+80,y+80);
   add('M1',x-half,i%2?y-half:-660,x+half,i%2?w+660:y+half)
  }
  add('M1',-220,-800,end+220,-400);add('M1',-220,w+400,end+220,w+800);
  if(c.fault===faults[2])add('M1',-200,-700,0,w+700);
  if(c.fault!==faults[8])add('V1',-100,w+500,100,w+700);
  add('M2',-220,w+400,220,w+1200);
  return a
 }
 const width=r=>r.u-r.x,height=r=>r.v-r.y;
 const touch=(a,b)=>a.x<=b.u&&b.x<=a.u&&a.y<=b.v&&b.y<=a.v;
 const hit=(a,b)=>a.x<b.u&&b.x<a.u&&a.y<b.v&&b.y<a.v;
 const contains=(a,b,d=0)=>a.x<=b.x-d&&a.u>=b.u+d&&a.y<=b.y-d&&a.v>=b.v+d;
 const dist=(a,b)=>Math.hypot(Math.max(0,a.x-b.u,b.x-a.u),Math.max(0,a.y-b.v,b.y-a.v));
 function stream(a){
  const groups={};for(const r of a)(groups[layers[r.layer]+'/0']??=[]).push([r.x,r.y,r.u,r.v]);
  return BenchX.gds([{name:'RILL',layers:groups}])
 }
 function read(buffer){
  const d=PV150.gds(buffer);
  guard(Math.abs(d.dbu-1)<.00001&&d.cells.size===1&&!d.ignored,'Use one flat 1 nm cell with rectangular boundaries only.');
  const cell=[...d.cells.values()][0];guard(!cell.refs.length&&cell.shapes.length<=200,'Use at most 200 Rill rectangles.');
  return cell.shapes.map(e=>{
   const layer=Object.keys(layers).find(l=>layers[l]===e.layer),xs=e.pts.map(p=>p[0]),ys=e.pts.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys),u=Math.max(...xs),v=Math.max(...ys);
   guard(layer&&!e.datatype&&[x,y,u,v].every(n=>Math.abs(n)<1000000)&&e.pts.length===5&&new Set(e.pts.map(v=>v.join(','))).size===4&&xs[0]===xs[4]&&ys[0]===ys[4]&&x<u&&y<v&&e.pts.every(([a,b],i)=>[x,u].includes(a)&&[y,v].includes(b)&&(!i||(a===xs[i-1])!==(b===ys[i-1]))),'Use only closed Rill layer rectangles on datatype 0.');
   return {layer,x,y,u,v}
  })
 }
 function evaluate(a,c){
  validate(c);
  const rule=limits(c.rev),all=l=>a.filter(r=>r.layer===l),markers=[],issues=[];
  const check=(condition,id,r,message)=>{if(!condition)markers.push({id,rect:r,message})};
  const od=all('OD')[0];guard(all('OD').length===1&&od.x===0&&od.y===0,'Rill extraction needs a single OD starting at (0,0).');
  const gates=all('PO').filter(r=>hit(od,r)).sort((a,b)=>a.x-b.x);
  guard(gates.length>0&&gates.length<=24&&gates.every((r,i)=>r.y<=0&&r.v>=od.v&&r.u<od.u&&r.x>(i?gates[i-1].u:0)),'Use distinct vertical gate strips crossing the entire active row.');
  const sd=Array.from({length:gates.length+1},(_,i)=>({layer:'SD',x:i?gates[i-1].u:0,y:0,u:i<gates.length?gates[i].x:od.u,v:od.v}));
  const net=new Map(),find=n=>{while(net.has(n))n=net.get(n);return n};
  function join(a,b){const x=find(a),y=find(b);if(x!==y)net.set(x,y)}
  for(const layer of ['M1','M2','PO'])for(const r of all(layer))for(const s of all(layer))if(r!==s&&touch(r,s))join(r,s);
  for(const r of all('CA').concat(all('V1'))){
   const ca=r.layer==='CA',cut=ca?rule.contact:rule.via;
   check(width(r)===cut&&height(r)===cut,r.layer+'_SIZE',r,'Expected a '+cut+' nm square.');
   for(const landings of ca?[sd,all('M1')]:[all('M1'),all('M2')]){
    const layer=landings[0]?.layer||'missing',margin=ca?(layer==='SD'?80:rule.enclosure):rule.upper;
    check(landings.some(t=>contains(t,r,margin)),r.layer+'_'+layer,r,'Enclose by '+margin+' nm on '+layer+'.');
    for(const s of landings)if(hit(r,s))join(r,s)
   }
  }
  const pp=all('PP').some(s=>contains(s,od)),np=all('NP').some(s=>contains(s,od)),well=all('NW').some(s=>contains(s,od));
  const valid=pp!==np&&well===pp;
  check(valid,'BODY',od,'Require one implant and NW for P devices only.');
  check(all(pp?'PP':'NP').some(s=>contains(s,od,rule.implant)),'IMP_ENC',od,'Implant needs '+rule.implant+' nm.');
  if(pp)check(all('NW').some(s=>contains(s,od,rule.well)),'WELL_ENC',od,'NW needs '+rule.well+' nm.');
  check(height(od)>=rule.active,'OD_W',od,'Active width below '+rule.active+' nm.');
  const wires=all('M1');
  wires.forEach((r,i)=>{
   check(Math.min(width(r),height(r))>=rule.metal,'M1_W',r,'Primitive width below '+rule.metal+' nm.');
   for(const t of wires.slice(0,i))if(find(r)!==find(t))check(dist(r,t)>=rule.spacing,'M1_S',r,'Separate disconnected routes by '+rule.spacing+' nm.')
  });
  const pins=new Map();
  for(const [n,l,x,y] of [['S','M1',0,-600],['G','PO',gates[0].x,od.v+740],['D','M2',0,od.v+1050]]){
   const metal=all(l).find(t=>x>=t.x&&x<=t.u&&y>=t.y&&y<=t.v);
   if(!metal){issues.push('Missing port '+n);continue}
   const k=find(metal);if(pins.has(k))issues.push('Short between '+pins.get(k)+' and '+n);else pins.set(k,n)
  }
  let count=0;
  function name(r){const k=find(r);if(!pins.has(k))pins.set(k,'N'+(++count));return pins.get(k)}
  const devices=gates.map((r,i)=>{
   const channel={...r,y:0,v:od.v},hv=all('HV').some(t=>hit(channel,t));
   check(width(r)>=(hv?rule.hv:rule.gate),'GATE_L',channel,'Minimum length is '+(hv?rule.hv:rule.gate)+' nm.');
   check(-r.y>=rule.extension&&r.v-od.v>=rule.extension,'PO_EXT',r,'Extend gate '+rule.extension+' nm past both ends.');
   if(hv)check(all('HV').some(t=>contains(t,channel,120)),'HV_ENC',channel,'HV marker needs 120 nm enclosure.');
   const d=name(sd[i+1]),s=name(sd[i]),g=name(r),kind=valid?(pp?'P':'N')+(hv?'HV':'MOS'):'UNKNOWN',W=height(od),L=width(r);
   if([s,d].sort().join('')!=='DS')issues.push('M'+(i+1)+' diffusion nets '+s+' / '+d+' expected S and D.');
   if(g!=='G')issues.push('M'+(i+1)+' gate resolves to '+g+'.');
   if(kind!==c.kind||W!==c.width||L!==c.length)issues.push('M'+(i+1)+' type or dimensions disagree with the reference.');
   return {kind,d,g,s,W,L}
  });
  if(devices.length!==c.fingers)issues.push('Finger count differs.');
  return {devices,markers,issues,sd,gateArea:devices.reduce((sum,t)=>sum+t.W*t.L/1e6,0),pass:!issues.length&&!markers.length}
 }
 function spice(c,r){
  const rows=r?r.devices:Array.from({length:c.fingers},()=>({d:'D',s:'S',g:'G',kind:c.kind,W:c.width,L:c.length}));
  return ['.SUBCKT RILL D G S B',...rows.map((m,i)=>'M'+(i+1)+' '+m.d+' '+m.g+' '+m.s+' B '+m.kind+' W='+m.W+'n L='+m.L+'n'),'.ENDS RILL',''].join('\n')
 }
 return {defaults,limits,faults,layers,roles,generate,stream,read,evaluate,spice}
})();
