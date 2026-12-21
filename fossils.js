// Paleobiology Database occurrence records; data licensed CC0.
const {distance,direction,periods}=require('./geo');
const endpoint='https://paleobiodb.org/data1.2/occs/list.json';
const SHOW='coords,loc,strat,env,class';
const LIMIT=3000;
const str=v=>typeof v==='string'?v.trim():''; 
function options(p){
 const lat=Number(p.latitude),lon=Number(p.longitude);
 if(p.latitude==null||p.longitude==null||!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)throw Error('Invalid fossil coordinates');
 return {lat,lon,radius:Math.min(100,Math.max(1,Number(p.radius)||25)),max:Math.min(25,Math.max(1,Math.floor(Number(p.max)||5))),sort:['nearest','oldest','youngest','name','variety'].includes(p.sort)?p.sort:'nearest',illustratedOnly:p.illustratedOnly===true,preferIllustrated:p.preferIllustrated!==false};
}
function normalize(r){
 const lat=Number(r.lat),lon=Number(r.lng),precision=str(r.prc);
 // Do not present political-unit centroids, degree-only or coarse decimal locations as nearby finds.
 if(r.lat==null||r.lng==null||r.lat===''||r.lng===''||!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180||!/^occ:\d+$/.test(r.oid)||!str(r.tna)||!/^col:\d+$/.test(r.cid)||!/^([TLMU_])[MS2-8]$/.test(precision)||/\b(location unknown|nothing given for location)\b/i.test(str(r.ggc)))return null;
 const age=v=>v!=null&&v!==''&&Number.isFinite(Number(v))&&Number(v)>=0?Number(v):null;
 return [r.oid,r.cid,str(r.tna),lat,lon,age(r.eag),age(r.lag),str(r.oei),str(r.lei),str(r.cll),str(r.phl),str(r.sfm),str(r.env),str(r.cny)||str(r.stp),str(r.odl)];
}
function parseResponse(data){
 if(!Array.isArray(data?.records))throw Error('Invalid fossil response');
 if(data.data_license!=='Creative Commons CC0')throw Error('Unexpected fossil data licence');
 const records=data.records.map(normalize).filter(Boolean);
 return {records,limited:Number(data.records_found)>data.records.length||data.records.length>=LIMIT};
}
const {profile}=require('./fossil_details');
function search(rows,o,updated,limited=false){
 const unique=new Map();
 for(const r of rows){
  const [ref,collection,name,lat,lon,older,younger,early,late,cls,phylum,formation,environment,region,order]=r;
  if(!Number.isFinite(lat)||!Number.isFinite(lon)||!name)continue;
  // Cheap latitude rejection keeps the national snapshot inexpensive on a Pi.
  if(Math.abs(lat-o.lat)>o.radius/110)continue;
  const km=distance(o.lat,o.lon,lat,lon);if(km>o.radius)continue;
  const key=name.toLowerCase();
  const period=older!=null&&younger!=null&&older>=younger?periods.find(([,start,end])=>younger>=start&&older<=end)?.[0]:undefined;
  const result={ref,collection,name,period,km,direction:direction(o.lat,o.lon,lat,lon),older,younger,early,late,...profile(cls,phylum,order,name),formation,environment,region};
  const prior=unique.get(key);
  if(!prior||km<prior.km||(km===prior.km&&ref<prior.ref))unique.set(key,result);
 }
 const records=[...unique.values()];
 const ageSort=(a,b,field,sign)=>a[field]==null||b[field]==null?(a[field]==null)-(b[field]==null)||a.km-b.km:sign*(a[field]-b[field])||a.km-b.km;
 records.sort((a,b)=>o.sort==='name'?a.name.localeCompare(b.name)||a.km-b.km:o.sort==='oldest'?ageSort(a,b,'older',-1):o.sort==='youngest'?ageSort(a,b,'younger',1):a.km-b.km||a.name.localeCompare(b.name));
 // Apply the artwork preference before truncating, preserving the requested
 // ordering inside each artwork tier. A variety cycle is independent per tier.
 function select(list,max){
  if(o.sort!=='variety')return list.slice(0,max);
  const groups=new Map();
  for(const record of list){const key=record.commonName||record.type||'Unclassified';if(!groups.has(key))groups.set(key,[]);groups.get(key).push(record);}
  const selected=[];for(let i=0;selected.length<max;i++){let added=false;for(const group of groups.values()){if(group[i]){selected.push(group[i]);added=true;}if(selected.length>=max)break;}if(!added)break;}
  return selected;
 }
 const illustrated=records.filter(r=>r.illustration);
 let selected;
 if(o.illustratedOnly)selected=select(illustrated,o.max);
 else if(o.preferIllustrated!==false){
  selected=select(illustrated,o.max);
  if(selected.length<o.max)selected.push(...select(records.filter(r=>!r.illustration),o.max-selected.length));
 }else selected=select(records,o.max);
 return {records:selected,total:records.length,illustratedTotal:illustrated.length,radius:o.radius,updated,limited};
}
function urlsFor(o){
 const dy=o.radius/110,low=Math.max(-90,o.lat-dy),high=Math.min(90,o.lat+dy);
 const cos=Math.cos(Math.max(Math.abs(low),Math.abs(high))*Math.PI/180);
 const dx=Math.min(180,o.radius/(110*Math.max(.00001,cos)));
 const west=o.lon-dx,east=o.lon+dx;
 const bounds=dx>=180?[[-180,180]]:west<-180?[[west+360,180],[-180,east]]:east>180?[[west,180],[-180,east-360]]:[[west,east]];
 return bounds.map(([min,max])=>{
  const u=new URL(endpoint);
  u.search=new URLSearchParams({latmin:String(low),latmax:String(high),lngmin:String(min),lngmax:String(max),show:SHOW,limit:String(LIMIT),datainfo:'',rowcount:''});
  return u;
 });
}
function urlFor(o){return urlsFor(o)[0];
}
async function lookup(o){
 const rows=new Map();let limited=false;
 for(const url of urlsFor(o)){
 const response=await fetch(url,{signal:AbortSignal.timeout(45000),headers:{Accept:'application/json','User-Agent':'MMM-FossilWatch/1.0.0 (https://github.com/TouaregWarrior/MMM-FossilWatch)'}});
 if(!response.ok){const e=Error('Fossil service HTTP '+response.status);e.status=response.status;e.retryAfter=response.headers?.get('retry-after');throw e;}
 const parsed=parseResponse(await response.json());
 for(const row of parsed.records)rows.set(row[0],row);
 limited ||= parsed.limited;
 }
 return {records:[...rows.values()],limited};
}
module.exports={options,normalize,parseResponse,search,urlFor,urlsFor,lookup,SHOW,LIMIT};
