const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),zlib=require('node:zlib');
const {options,search,lookup}=require('./fossils');
const {DAY,interval,retryDelay}=require('./refresh_policy');
let snapshot;
function bundled(){return snapshot??=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname,'data','uk-fossils.json.gz'))));}
function createFossilStore({cacheDir=path.join(process.env.XDG_CACHE_HOME||path.join(os.homedir(),'.cache'),'MMM-FossilWatch'),clock=Date.now,fetchLive=lookup,snapshot:provided}={}){
 const dataset=()=>provided||bundled();
 const file=path.join(cacheDir,'fossils-v1.json');
 let state={schema:1,blockedUntil:0,entries:{}};
 let busy=false;
 try{const saved=JSON.parse(fs.readFileSync(file,'utf8'));if(saved.schema===1&&saved.entries&&typeof saved.entries==='object')state=saved;}catch{}
 function save(){try{fs.mkdirSync(cacheDir,{recursive:true,mode:0o700});const tmp=file+'.'+process.pid+'.tmp';fs.writeFileSync(tmp,JSON.stringify(state),{mode:0o600});fs.renameSync(tmp,file);}catch(e){console.warn('[MMM-FossilWatch] Fossil cache could not be saved:',e.code||e.message);}}
 function context(p){const o=options(p),key=JSON.stringify([o.lat,o.lon,o.radius]);return {o,key,entry:state.entries[key]};}
 function get(p){
  const {o,entry}=context(p),base=dataset(),baseTime=Date.parse(base.retrieved);
  const valid=Array.isArray(entry?.records)&&entry.updated>=baseTime;
  // For a complete newer result, use it instead of stale snapshot records. For a capped
  // result keep snapshot coverage and overlay matching occurrence IDs.
  const rows=valid?(entry.limited?[...new Map([...base.records,...entry.records].map(r=>[r[0],r])).values()]:entry.records):base.records;
  return {data:search(rows,o,valid?entry.updated:baseTime,valid&&!!entry.limited),error:entry?.error||undefined};
 }
 async function refresh(p){
  const {o,key,entry}=context(p),base=dataset(),now=clock(),baseTime=Date.parse(base.retrieved);
  if(p.fossilAutoUpdate===false||busy||state.blockedUntil>now||entry?.nextAttempt>now)return null;
  const fresh=now-Math.max(baseTime,Number(entry?.updated)||0)<interval(p.fossilUpdateInterval);
  if(fresh&&(entry?.updated>=baseTime||get(p).data.total>0))return null;
  busy=true;state.blockedUntil=now+DAY;save();
  try{
   const result=await fetchLive(o);
   if(!Array.isArray(result.records))throw Error('Invalid fossil response');
   state.entries[key]={records:result.records,updated:clock(),limited:!!result.limited};
  }catch(e){
   const nextAttempt=clock()+retryDelay(e,clock());state.blockedUntil=Math.max(state.blockedUntil,nextAttempt);
   state.entries[key]={...entry,error:e.message,nextAttempt};
  }finally{busy=false;save();}
  return get(p);
 }
 return {get,refresh};
}
module.exports={createFossilStore};
