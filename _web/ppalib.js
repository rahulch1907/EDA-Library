'use strict';
// Normalized measurements use ns, mW and square micrometres.
const fields6=['setup','hold','tns','power','area','drc'];
const labels6={setup:'Setup slack (ns)',hold:'Hold slack (ns)',tns:'Setup TNS (ns)',power:'Power (mW)',area:'Cell area (µm²)',drc:'Route errors',period:'Period (ns)',util:'Target utilization (%)',freq:'Target clock (MHz)'};
const id6=/^[A-Za-z_][A-Za-z0-9_]{0,62}$/,safe6=/^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/;
function number6(x){
 if(typeof x==='string'&&/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(x.trim()))x=Number(x);
 return Number.isFinite(x)&&Math.abs(x)<1e12?x:null
}
function valid6(x,name,min,max){
 const n=number6(x);guard(n!==null&&n>=min&&n<=max,name+' must be between '+min+' and '+max+'.');return n
}
function tech6(row){
 guard(row&&typeof row.id==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,39}$/.test(row.id),'Check the platform directory name.');
 guard(['ps','ns'].includes(row.time)&&['W','mW','uW'].includes(row.power),'Check platform time and power units.');
 return {id:row.id,time:row.time,power:row.power}
}
function plan6(raw){
 guard(raw&&typeof raw.name==='string'&&id6.test(raw.name)&&typeof raw.clock==='string'&&id6.test(raw.clock),'Use simple Verilog identifiers for top module and clock.');
 guard(typeof raw.context==='string'&&raw.context.trim().length>0&&raw.context.length<=120,'Enter a short label for revision, corner and activity.');
 guard(typeof raw.rtl==='string'&&new TextEncoder().encode(raw.rtl).length<=524288&&new RegExp('\\bmodule\\s+'+raw.name+'\\b').test(raw.rtl),'Provide a single Verilog file with the named top, up to 512 KiB.');
 guard(new RegExp('\\b'+raw.clock+'\\b').test(raw.rtl),'Clock name is missing from the source.');
 const ints=(value,n,lo,hi)=>{const v=valid6(value,n,lo,hi);guard(Number.isInteger(v),n+' must be a whole number.');return v};
 function values(a,key,lo,hi){
  guard(Array.isArray(a)&&a.length&&a.length<=120,'Choose 1–120 '+key+' values.');
  const v=a.map(x=>key==='utilization'?ints(x,key,lo,hi):valid6(x,key,lo,hi));
  guard(new Set(v).size===v.length,'Remove duplicate '+key+' values.');return v
 }
 const periods=values(raw.periods,'period',.01,10000),utils=values(raw.utils,'utilization',1,95);
 guard(Array.isArray(raw.platforms)&&raw.platforms.length,'Choose at least one platform.');
 const platforms=raw.platforms.map(tech6);
 guard(new Set(platforms.map(t=>t.id)).size===platforms.length,'Remove duplicate platforms.');
 guard(periods.length*utils.length*platforms.length<=120,'Limit the sweep to 120 variants.');
 return {name:raw.name,clock:raw.clock,context:raw.context,rtl:raw.rtl,periods,utils,platforms,io:ints(raw.io,'I/O allowance',0,45),uncertainty:ints(raw.uncertainty,'Uncertainty',0,30),threads:ints(raw.threads,'Threads',1,64)}
}
function script6(plan,template){return template.replace('___PROJECT___',encodeBinary5(new TextEncoder().encode(JSON.stringify(plan6(plan)))))}
function row6(r){
 guard(r&&typeof r.id==='string'&&safe6.test(r.id)&&typeof r.platform==='string'&&safe6.test(r.platform),'Check run ID and platform.');
 guard(['planned','running','complete','failed','incomplete'].includes(r.state),'Missing or invalid run state.');
 const v={id:r.id,platform:r.platform,period:valid6(r.period,'Clock period',.0001,1e6),util:valid6(r.util,'Utilization',1,100),state:r.state,note:String(r.note||'').slice(0,250)};
 for(const key of fields6){
  const n=number6(r[key]);
  v[key]=n===null||(['power','area'].includes(key)&&n<=0)||(key==='drc'&&(n<0||!Number.isInteger(n)))||(key==='tns'&&n>0)?null:n
 }
 if(v.state==='complete'&&fields6.some(k=>v[k]===null))v.state='incomplete';
 return v
}
function report6(d){
 guard(d&&d.schema==='eda.ppa/6'&&['training','openroad','manual'].includes(d.source),'Select a PPA studio results JSON or use the raw metrics option.');
 const p=d.project;
 guard(p&&typeof p.name==='string'&&id6.test(p.name)&&typeof p.context==='string'&&p.context.trim().length>0&&p.context.length<=120,'Missing project name or comparison context.');
 guard(Array.isArray(d.runs)&&d.runs.length&&d.runs.length<=500,'Choose a report with 1 to 500 variants.');
 const runs=d.runs.map(row6);
 guard(new Set(runs.map(r=>r.id)).size===runs.length,'The report contains duplicate run IDs.');
 const project={name:p.name,context:p.context};
 if(typeof p.clock==='string'&&id6.test(p.clock))project.clock=p.clock;
 if(/^[a-f0-9]{64}$/.test(p.rtlSha256))project.rtlSha256=p.rtlSha256;
 if(Array.isArray(p.platforms))project.platforms=p.platforms.map(tech6);
 return {schema:'eda.ppa/6',source:d.source,project,runs}
}
function raw6(objects,meta,fields){
 const numbers={},tech=tech6(meta.tech);
 guard(objects.length&&objects.length<=8,'Choose metrics from one variant.');
 for(const obj of objects){
  guard(obj&&typeof obj==='object'&&!Array.isArray(obj),'Expected flat ORFS JSON objects.');
  for(const k of fields6){
   const field=fields[k];if(!Object.hasOwn(obj,field))continue;
   let n=number6(obj[field]);
   if(n!==null){
    if(['setup','hold','tns'].includes(k)&&tech.time==='ps')n/=1000;
    if(k==='power')n*=({W:1000,mW:1,uW:.001})[tech.power]
   }
   guard(!(k in numbers)||numbers[k]===n,'Conflicting '+k+' metrics. Select only one run.');numbers[k]=n
  }
 }
 guard(Object.keys(numbers).length,'No supported final or detailed-route keys were found.');
 return row6({id:meta.id,platform:tech.id,period:meta.period,util:meta.util,state:'complete',...numbers})
}
function reasons6(r){
 const result=[];
 if(r.state!=='complete')result.push(r.state==='failed'?'Flow failed':r.state==='planned'?'Planned':r.state==='running'?'No final status':'Incomplete evidence');
 const missing=fields6.filter(k=>r[k]===null);
 if(missing.length)result.push('Missing or invalid '+missing.join(', '));
 if(r.setup<0)result.push('Setup violation');
 if(r.hold<0)result.push('Hold violation');
 if(r.tns<0)result.push('Negative setup TNS');
 if(r.drc>0)result.push('Route violations');
 return result
}
const pass6=r=>reasons6(r).length===0;
function screen6(rows,budget){
 const feasible=rows.filter(r=>pass6(r)&&(!budget.power||r.power<=budget.power)&&(!budget.area||r.area<=budget.area)&&(!budget.freq||1000/r.period>=budget.freq));
 const compare=(a,b)=>budget.goal==='power'?a.power-b.power||a.period-b.period||a.area-b.area:budget.goal==='area'?a.area-b.area||a.period-b.period||a.power-b.power:a.period-b.period||a.power-b.power||a.area-b.area;
 feasible.sort(compare);
 const frontier=feasible.filter(r=>!feasible.some(q=>q.platform===r.platform&&q.power<=r.power&&q.area<=r.area&&q.period<=r.period&&(q.period<r.period||q.area<r.area||q.power<r.power)));
 return {feasible,frontier,best:feasible[0]||null}
}
function paths6(text,unit){
 guard(text.length<=2000000&&['ns','ps'].includes(unit),'Choose text up to 2 MB and specify a time unit.');
 const paths=[];let ignored=0;
 for(const body of text.split(/^[ \t]*Startpoint:[ \t]*/im).slice(1)){
  const start=body.match(/^(\S+)/)?.[1],end=body.match(/^\s*Endpoint:\s*(\S+)/im)?.[1];
  const group=body.match(/^\s*Path Group:\s*(\S+)/im)?.[1]||'Unspecified';
  const type=body.match(/^\s*Path Type:\s*(max|min)\b/im)?.[1]?.toLowerCase();
  const value=number6(body.match(/^\s*([+\-.\de]+)\s+slack\b/im)?.[1]);
  if(!start||!end||!type||value===null){ignored++;continue}
  paths.push({start,end,group,type,slack:value/(unit==='ps'?1000:1)})
 }
 guard(paths.length,'No complete max or min paths found. Use a full text report with numeric slack lines.');
 guard(paths.length<=5000,'Select at most 5,000 paths.');
 return {paths:paths.sort((a,b)=>a.slack-b.slack),ignored}
}
function summary6(paths){
 const counts=new Map();
 for(const p of paths)counts.set(p.end,Math.min(counts.get(p.end)??Infinity,p.slack));
 const negative=[...counts.values()].filter(n=>n<0);
 return {worst:paths.length?Math.min(...counts.values()):null,tns:negative.reduce((a,b)=>a+b,0),failing:negative.length,n:counts.size}
}
function csv6(rows){
 const keys=['id','platform','period','util',...fields6,'state'];
 return [['run_id','platform','period_ns','target_util_pct','setup_ns','hold_ns','setup_tns_ns','power_mw','cell_area_um2','route_errors','flow_state','screen'].join(','),...rows.map(r=>keys.map(k=>r[k]??'').concat(pass6(r)?'pass':'review').join(','))].join('\r\n')
}
