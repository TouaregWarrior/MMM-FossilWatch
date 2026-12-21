const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),zlib=require('node:zlib');
const {options,normalize,parseResponse,search,urlFor,lookup}=require('../fossils');
const {createFossilStore}=require('../fossils_cache');
const {DAY}=require('../refresh_policy');
const base=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname,'../data/uk-fossils.json.gz'))));
const p={latitude:53.5228,longitude:-1.1285,radius:25,max:5,sort:'nearest'};
const row={oid:'occ:1',cid:'col:2',tna:'Example fossil',lat:'53.52',lng:'-1.12',prc:'L3',eag:259.857,lag:254.14,oei:'Wuchiapingian',cll:'Bivalvia',sfm:'Cadeby'};
const result=()=>({data_license:'Creative Commons CC0',records_found:1,records:[row]});
function dir(t){const d=fs.mkdtempSync(path.join(os.tmpdir(),'fossilwatch-'));t.after(()=>fs.rmSync(d,{recursive:true,force:true}));return d;}
test('PBDB parser requires CC0, identifiers and usable coordinates; retains unknown ages',()=>{
 assert.equal(normalize(row)[2],row.tna);
 for(const patch of [{prc:'PM'},{prc:'L1'},{prc:'LD'},{lat:''},{lng:null},{lat:91},{ggc:'Location unknown'},{oid:'bad'}])assert.equal(normalize({...row,...patch}),null);
 assert.equal(normalize({...row,eag:undefined})[5],null);
 assert.throws(()=>parseResponse({records:[]}),/licence/);
 assert.equal(parseResponse({...result(),records_found:5}).limited,true);
 assert.equal(parseResponse(result()).limited,false);
});
test('radial filter, distinct taxa, bounds and sort',()=>{
 const o=options(p),rows=[normalize(row),normalize({...row,oid:'occ:3',lat:'53.60'}),normalize({...row,oid:'occ:4',tna:'Older fossil',eag:340,lag:320,lat:'53.61'}),normalize({...row,oid:'occ:5',tna:'Outside',lat:'55'})];
 assert.equal(search(rows,o,1).total,2);
 assert.equal(search(rows,o,1).records[0].ref,'occ:1');
 assert.equal(search(rows,{...o,sort:'oldest'},1).records[0].name,'Older fossil');
 assert.equal(search(rows,{...o,sort:'youngest'},1).records[0].name,'Example fossil');
 assert.equal(options({...p,radius:500,max:100}).radius,100);
 const u=urlFor(o);assert.equal(u.hostname,'paleobiodb.org');assert.equal(u.searchParams.get('limit'),'3000');assert.ok(Number(u.searchParams.get('latmin'))<o.lat);
});
test('actual UK snapshot contains documented Doncaster finds offline',t=>{
 assert.equal(base.sourceCount,63672);assert.equal(base.records.length,49451);
 const store=createFossilStore({cacheDir:dir(t),snapshot:base,clock:()=>Date.parse(base.retrieved),fetchLive:async()=>{throw Error('Unexpected fetch');}});
 const data=store.get(p).data;assert.equal(data.total,17);assert.equal(data.records[0].name,'Acanthocladia anceps');assert.equal(data.records[0].formation,'Cadeby');assert.equal(data.records[0].period,'Permian');
 assert.equal(data.records.length,5);
});
test('live response accepted and persistent cache survives restart',async t=>{
 const cacheDir=dir(t),now=Date.parse(base.retrieved)+31*DAY;let calls=0;
 const store=createFossilStore({cacheDir,snapshot:base,clock:()=>now,fetchLive:async()=>{calls++;return parseResponse(result());}});
 assert.equal((await store.refresh(p)).data.records[0].name,row.tna);
 const restarted=createFossilStore({cacheDir,snapshot:base,clock:()=>now+1000});
 assert.equal(restarted.get(p).data.total,1);assert.equal(await restarted.refresh({...p,max:1}),null);assert.equal(calls,1);
});
test('failure preserves records, respects offline and persistent 403 cooldown',async t=>{
 const cacheDir=dir(t),now=Date.parse(base.retrieved)+31*DAY;let calls=0;
 const fetchLive=async()=>{calls++;const e=Error('403');e.status=403;throw e;};
 const store=createFossilStore({cacheDir,snapshot:base,clock:()=>now,fetchLive});
 assert.equal(await store.refresh({...p,fossilAutoUpdate:false}),null);
 const failed=await store.refresh(p);assert.equal(failed.data.total,17);assert.match(failed.error,/403/);
 const restarted=createFossilStore({cacheDir,snapshot:base,clock:()=>now+DAY,fetchLive});
 assert.equal(await restarted.refresh(p),null);assert.equal(calls,1);
});
test('live API request uses geographic bounds and reports HTTP failure',async()=>{
 const orig=global.fetch;
 try{global.fetch=async u=>{assert.equal(u.hostname,'paleobiodb.org');return {ok:true,json:async()=>result()}};assert.equal((await lookup(options(p))).records.length,1);
 global.fetch=async()=>({ok:false,status:403,headers:new Headers({'Retry-After':'120'})});await assert.rejects(lookup(options(p)),e=>e.status===403&&e.retryAfter==='120');
 }finally{global.fetch=orig;}
});
test('classification supports English group names nationwide without guessing specific species',()=>{
 const {profile}=require('../fossil_details');
 assert.equal(profile('Scaphopoda','Mollusca','').commonName,'Tusk shell');
 assert.equal(profile('Cephalopoda','Mollusca','Ammonitida').illustration,'ammonite');
 assert.equal(profile('Cephalopoda','Mollusca','Nautilida').illustration,'nautiloid');
 assert.equal(profile('Reptilia','Chordata','Plesiosauria').illustration,'plesiosaur');
 assert.equal(profile('NO_CLASS_SPECIFIED','NO_PHYLUM_SPECIFIED','').commonName,null);
 assert.equal(profile('Blah','Blah','').illustration,undefined);
 for(const [latitude,longitude] of [[50.725,-2.934],[54.486,-.615],[52.24,-3.38],[55.953,-3.188]]){
  const found=search(base.records,options({latitude,longitude,radius:25,max:5}),Date.parse(base.retrieved));
  assert.ok(found.total>100);assert.ok(found.records.some(r=>r.commonName));
 }
});
test('every assigned representative image exists locally and is WebP',()=>{
 const {profile}=require('../fossil_details');
 const ids=new Set(base.records.map(r=>profile(r[9],r[10],r[14],r[2]).illustration).filter(Boolean));
 assert.equal(ids.size,56);
 for(const id of ids){const bytes=fs.readFileSync(path.join(__dirname,'../art/fossils',id+'.webp'));assert.equal(bytes.toString('ascii',8,12),'WEBP');}
});
test('variety alternates recognised groups while preserving distinct taxa and overall count',()=>{
 const o=options({...p,sort:'variety',max:3});
 const rows=[normalize(row),normalize({...row,oid:'occ:3',tna:'Another bivalve',lat:'53.53'}),normalize({...row,oid:'occ:4',tna:'A gastropod',cll:'Gastropoda',lat:'53.60'})];
 const d=search(rows,o,1);assert.equal(d.total,3);
 assert.equal(d.records.map(r=>r.name).join(','),'Example fossil,A gastropod,Another bivalve');
});
test('antimeridian search uses two bounded longitude windows',()=>{
 const {urlsFor}=require('../fossils');
 const urls=urlsFor(options({latitude:0,longitude:179.9,radius:50}));
 assert.equal(urls.length,2);
 for(const u of urls){const lo=Number(u.searchParams.get('lngmin')),hi=Number(u.searchParams.get('lngmax'));assert.ok(lo>=-180&&hi<=180&&lo<=hi);}
});

test('expanded groups, conservative plant rules and national coverage target',()=>{
 const {profile}=require('../fossil_details');
 for(const [cls,phylum,order,image] of [
  ['Anthozoa','Cnidaria','Scleractinia','stony-coral'],
  ['Cephalopoda','Mollusca','Goniatitida','goniatite'],
  ['Pterobranchia','Hemichordata','Graptoloidea','graptolite'],
  ['Thelodonti','Chordata','Thelodontiformes','thelodont'],
  ['Reptilia','Chordata','Squamata','squamate'],
  ['Equisetopsida','Tracheophyta','Equisetales','horsetail'],
  ['Ginkgoopsida','Tracheophyta','Ginkgoales','ginkgo'],
  ['NO_CLASS_SPECIFIED','NO_PHYLUM_SPECIFIED','Hyolithida','hyolith']
 ]){
  const p=profile(cls,phylum,order);
  assert.equal(p.illustration,image);assert.ok(p.commonName);assert.ok(p.fact);
 }
 for(const [cls,order] of [['Equisetopsida','NO_ORDER_SPECIFIED'],['Ginkgoopsida','Caytoniales'],['Pinopsida','Cordaitanthales']]){
  assert.equal(profile(cls,'Tracheophyta',order).illustration,undefined);
 }
 const profiles=base.records.map(r=>profile(r[9],r[10],r[14],r[2]));
 assert.equal(profiles.filter(p=>p.illustration).length,44673);
 assert.equal(profiles.filter(p=>p.fact).length,45137);
 assert.ok(profiles.filter(p=>p.illustration).length/base.records.length>.9);
});

test('verified names refine incomplete classifications without fuzzy false matches',()=>{
 const {profile}=require('../fossil_details');
 const examples=[
  ['Thalattosuchia','Reptilia','Chordata','NO_ORDER_SPECIFIED','thalattosuchian'],
  ['Tubulites permianus','','','','tubular-fossil'],
  ['Punctaconchus midfordensis','Tentaculita','Lophotrochozoa','Microconchida','microconchid'],
  ['Chondrites','','','','chondrites']
 ];
 for(const [name,cls,phylum,order,art] of examples){
  assert.equal(profile(cls,phylum,order,name).illustration,art);
  assert.ok(profile(cls,phylum,order,name).fact);
 }
 assert.match(profile('','','','Tubulites permianus').commonName,/possibly/);
 assert.equal(profile('','','','Othergenus permianus').illustration,undefined);
 assert.equal(profile('','','','Tubulites othername').illustration,undefined);
 assert.equal(profile('Bivalvia','Mollusca','','Thalattosuchia').illustration,'bivalve');
});
test('illustrated preference before limit, strict filter and full count',()=>{
 const rows=[
  normalize({...row,tna:'Unknown close fossil',cll:'',phl:''}),
  normalize({...row,oid:'occ:3',tna:'Known more distant fossil',lat:'53.55'}),
  normalize({...row,oid:'occ:4',tna:'Unknown distant fossil',lat:'53.58',cll:'',phl:''})
 ];
 for(const sort of ['nearest','name','oldest','youngest','variety']){
  const prefs=options({...p,sort,max:1,preferIllustrated:true});
  const preferred=search(rows,prefs,1);
  assert.equal(preferred.total,3);assert.equal(preferred.illustratedTotal,1);
  assert.equal(preferred.records[0].name,'Known more distant fossil');
  const strict=search(rows,{...prefs,max:3,illustratedOnly:true,preferIllustrated:false},1);
  assert.equal(strict.total,3);assert.equal(strict.records.length,1);
  const fallback=search(rows,{...prefs,max:3},1);
  assert.equal(fallback.records.length,3);
  assert.equal(fallback.records[0].illustration,'bivalve');
 }
 const unfiltered=search(rows,options({...p,max:1,preferIllustrated:false}),1);
 assert.equal(unfiltered.records[0].name,'Unknown close fossil');
 assert.equal(search([rows[0]],options({...p,illustratedOnly:true}),1).records.length,0);
});
test('large-radius Doncaster public-centre request supplies 25 illustrated records',()=>{
 const d=search(base.records,options({...p,radius:100,max:25,sort:'variety'}),1);
 assert.equal(d.records.length,25);assert.ok(d.records.every(r=>r.illustration));
 assert.ok(d.total>d.records.length);
});
