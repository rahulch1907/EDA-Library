'use strict';
const inverterPack=findSeed('InverterPairs'),invCases=JSON.parse(inverterPack.texts['cases.json']),inverters=['via','gate','well','label'];
const fixes={via:'Restore VIA1 at (705, 705) nm. Confirm that both drains connect to OUT.',gate:'Remove the strap to the drain and reconnect the pMOS gate landing to IN.',well:'Restore the contact at (945, 895) nm and verify that the pMOS body follows VDD.',label:'Move OUT from the isolated witness pad to the output M2 conductor at (710, 890) nm.'};
function parseLayout(buffer){
 const v=new DataView(buffer),cells=new Map(),decoder=new TextDecoder(),skipped=new Map();
 let p=0,cell=null,item=null,n=0,points=0,ended=false;
 const expect=ok=>guard(ok,'Invalid or incomplete GDSII record near byte '+p+'.');
 expect(v.byteLength>6&&v.getUint8(2)===0);
 while(p+4<=v.byteLength){
  const length=v.getUint16(p),kind=v.getUint8(p+2),start=p+4,end=p+length;
  expect(length>=4&&length%2===0&&end<=v.byteLength);
  const str=()=>decoder.decode(new Uint8Array(buffer,start,length-4)).replace(/\0+$/,'').slice(0,160);
  if(kind===4){ended=true;break}
  if(kind===6){cell=str();expect(cell&&!cells.has(cell));guard(cells.size<3000,'More than 3,000 cells. Open this layout in KLayout.');cells.set(cell,[])}
  if(kind===7)cell=null;
  if([8,9,12,45].includes(kind))item={kind,layer:0,purpose:0,width:0,pts:[],text:''};
  if([10,11,20,21].includes(kind)){item=null;skipped.set(cell,(skipped.get(cell)||0)+1)}
  if(item){
   if(kind===13){expect(length>=6);item.layer=v.getUint16(start)}
   if([14,22,46].includes(kind)){expect(length>=6);item.purpose=v.getUint16(start)}
   if(kind===15){expect(length>=8);item.width=Math.abs(v.getInt32(start))}
   if(kind===25)item.text=str();
   if(kind===16){
    expect((length-4)%8===0);points+=(length-4)/8;guard(points<=600000,'More than 600,000 vertices. Open this file in KLayout.');
    for(let j=start;j<end;j+=8)item.pts.push([v.getInt32(j),v.getInt32(j+4)])
   }
   if(kind===17){
    expect(cell&&item.pts.length>0);item.key=item.layer+'/'+item.purpose;cells.get(cell).push(item);item=null;
    guard(++n<=70000,'More than 70,000 elements. Open this file in KLayout.')
   }
  }
  p=end
 }
 expect(ended&&cells.size);return {cells,skipped}
}
const gdsBytes=Uint8Array.from(atob(seed.gds),x=>x.charCodeAt(0));
const names3={1:'ACTIVE',2:'POLY',3:'NWELL',4:'NIMP',5:'PIMP',6:'CONT',10:'M1',11:'VIA1',12:'M2'};
const palette={1:'#37d694',2:'#fd6276',3:'#aa86fc',4:'#31d2b2',5:'#e996e9',6:'#fffade',10:'#52aaff',11:'#ffda61',12:'#f7a44f'};
function layoutView(which,external=null,cellName=null){
 const training=!external,db=external?.db||parseLayout(gdsBytes.buffer),fixture=training?invCases[which]:null;
 let current=cellName||fixture?.top||[...db.cells].find(x=>x[1].length)?.[0]||db.cells.keys().next().value;
 const records=db.cells.get(current),canvas=make('canvas','gdsCanvas'),layers=make('div','layerSwitches'),disabled=new Set();
 canvas.width=1160;canvas.height=760;canvas.setAttribute('aria-label','Layout of '+current);
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
 for(const a of records)for(const [x,y] of a.pts){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 if(!records.length){x0=y0=0;x1=y1=100}
 const factor=Math.min((W-130)/Math.max(1,x1-x0),(H-90)/Math.max(1,y1-y0));
 let scale=factor,panX=0,panY=0,drag,mark=true;
 const X=x=>W/2+(x-(x0+x1)/2)*scale+panX,Y=y=>H/2-(y-(y0+y1)/2)*scale+panY;
 const colors=new Map(),status=make('small','coordinates');
 for(const a of records)if(!colors.has(a.key))colors.set(a.key,palette[a.layer]||'hsl('+(a.layer*97%360)+' 75% 68%)');
 function paint(){
  ctx.fillStyle='#10182d';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#253452';for(let i=16;i<W;i+=32)for(let j=16;j<H;j+=32)ctx.fillRect(i,j,2,2);
  for(const a of records){
   if(disabled.has(a.key)||a.kind===12)continue;
   const color=colors.get(a.key);ctx.lineWidth=2;ctx.strokeStyle=color;ctx.fillStyle=color;
   ctx.beginPath();a.pts.forEach(([x,y],i)=>i?ctx.lineTo(X(x),Y(y)):ctx.moveTo(X(x),Y(y)));
   if(a.kind!==9){ctx.closePath();ctx.globalAlpha=[6,11].includes(a.layer)?.9:.34;ctx.fill();ctx.globalAlpha=1}else ctx.lineWidth=Math.max(1,a.width*scale);
   ctx.stroke()
  }
  ctx.font='bold 22px monospace';ctx.textBaseline='middle';ctx.textAlign='center';ctx.lineWidth=5;
  for(const a of records)if(a.kind===12&&!disabled.has(a.key)){
   const [[x,y]]=a.pts;ctx.strokeStyle='#10182d';ctx.fillStyle='white';ctx.strokeText(a.text,X(x),Y(y));ctx.fillText(a.text,X(x),Y(y))
  }
  if(mark)for(const m of fixture?.markers||[]){
   const [a,b,c,d]=m.box;ctx.strokeStyle='#ff456e';ctx.lineWidth=5;ctx.setLineDash([13,6]);ctx.strokeRect(X(a)-10,Y(d)-10,(c-a)*scale+20,(d-b)*scale+20);ctx.setLineDash([]);
   ctx.beginPath();ctx.arc((X(a)+X(c))/2,(Y(b)+Y(d))/2,Math.max(40,(c-a)*scale*.6),0,Math.PI*2);ctx.stroke()
  }
 }
 for(const [key,color] of colors){
  const label=make('label'),tick=make('input');tick.type='checkbox';tick.checked=true;tick.style.accentColor=color;
  tick.onchange=()=>{if(tick.checked)disabled.delete(key);else disabled.add(key);paint()};
  label.append(tick,document.createTextNode((training?names3[key.split('/')[0]]+' ':'')+key));layers.append(label)
 }
 function zoom(f){const old=scale;scale=Math.min(60*factor,Math.max(.25*factor,scale*f));panX*=scale/old;panY*=scale/old;paint()}
 canvas.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.2:1/1.2)};
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,panX,panY];canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{
  const box=canvas.getBoundingClientRect(),kx=W/box.width,ky=H/box.height;
  if(drag){panX=drag[2]+(e.clientX-drag[0])*kx;panY=drag[3]+(e.clientY-drag[1])*ky;paint()}
  status.textContent='x '+Math.round(((e.clientX-box.left)*kx-W/2-panX)/scale+(x0+x1)/2)+'   y '+Math.round((H/2+panY-(e.clientY-box.top)*ky)/scale+(y0+y1)/2)+(training?' nm':' DBU')
 };
 canvas.onlostpointercapture=()=>drag=null;
 const local=make('input'),error=make('small','error');local.type='file';local.accept='.gds,.gdsii,.strm';local.hidden=true;
 local.onchange=async()=>{
  try{
   const f=local.files[0];if(!f)return;guard(f.size<=12*1024*1024,'Use a GDS file up to 12 MiB.');
   const parsed=parseLayout(await f.arrayBuffer());layoutView(null,{db:parsed,name:f.name})
  }catch(e){error.textContent=e.message}
 };
 const choose=training?selectList('Inverter cell',Object.entries(invCases).map(([k,v])=>[k,v.name]),k=>layoutView(k),which):selectList('GDS cell',[...db.cells].map(([k,v])=>[k,k+' · '+v.length]),n=>layoutView(null,external,n),current);
 const controls=bar(choose,action('Open GDS',()=>local.click(),'folder'),local);
 if(training)controls.append(action('Save GDS',()=>downloadBlob(new Blob([gdsBytes]),'inverters.gds'),'down'));else controls.append(action('Inverters',()=>layoutView('clean'),'chip'));
 const zooms=bar(action('−',()=>zoom(.75)),action('+',()=>zoom(1.3)),action('Fit',()=>{scale=factor;panX=panY=0;paint()}),status);
 if(fixture?.markers.length){const toggle=action('Hide fault',()=>{mark=!mark;toggle.textContent=mark?'Hide fault':'Show fault';paint()});zooms.append(toggle)}
 const panel=make('div','gdsStage'),left=make('div','gdsLeft'),right=make('div','gdsRight');
 left.append(canvas,zooms,layers);
 right.append(make('div','kicker',current),make('strong','',records.length+' elements · '+colors.size+' layer pairs'));
 if(db.skipped.get(current))right.append(make('div','hint',db.skipped.get(current)+' references or other unsupported elements omitted in this cell.'));
 if(training){
  const src=inverterPack.texts;
  right.append(make('strong',which==='clean'?'success':'error',which==='clean'?'Match':'Mismatch'),paragraph(fixture.evidence));
  if(which!=='clean')right.append(reveal('Show correction',paragraph(fixes[which]),action('View repaired cell',()=>layoutView('clean'),'check')),doneButton('inv-'+which));
  right.append(action('Python comparator',()=>showPackage(findSeed('InverterCheck'),'Files'),'code'));
 }else right.append(paragraph(external.name),paragraph('Choose a cell to inspect direct shapes. Coordinates are database units. Use KLayout for hierarchy, precise path ends and transforms.'));
 panel.append(left,right);
 const children=[controls,error,panel];
 if(training){
  const src=inverterPack.texts,pair=make('div','runPair');
  pair.append(textBox('Reference SPICE',src['reference.spi']),textBox('Extracted SPICE',src[which+'.spi']));
  children.push(pair,reveal('Comparison report and layer map',textBox('Report',src[which+'.report.txt']),textBox('Layer map',src['layer-map.txt'])),bar(action('All debug cases',()=>chooser('debug'),'list'),action('Fixture files',()=>showPackage(inverterPack,'Files'),'folder')))
 }
 children.push(make('small','','Drag to pan and scroll to zoom. Flat cell preview only · boundaries, boxes, approximate paths and text · no reference expansion · up to 12 MiB. The training examples use precomputed extraction reports. Local files stay in this tab.'));
 wide('GDS viewer',...children);paint()
}
