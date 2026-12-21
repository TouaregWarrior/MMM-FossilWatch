const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const {profile}=require('../fossil_details');
const source=fs.readFileSync(path.join(__dirname,'../MMM-FossilWatch.js'),'utf8');
const data={updated:Date.now(),total:17,radius:25,records:[
 {name:'Dentalium sorbii',km:8,direction:'SW',older:259.9,younger:254.1,period:'Permian',...profile('Scaphopoda','Mollusca','Dentaliida'),formation:'Cadeby'},
 {name:'Unknown fossil',km:.2,type:'',commonName:null}
]};
function instance(overrides={}){
 let m;const timers=[],calls=[];
 const document={createElement(tag){return {tag,children:[],style:{},textContent:'',appendChild(e){this.children.push(e);}};}};
 vm.runInNewContext(source,{Module:{register(n,d){assert.equal(n,'MMM-FossilWatch');m=d;}},document,setInterval(fn){timers.push(fn);},Date});
 m.config={...m.defaults,...overrides};m.identifier='sample';
 m.sendSocketNotification=(...args)=>calls.push(args);m.updateDom=()=>{};m.file=x=>x;m.start();
 return {m,timers,calls};
}
const nodes=e=>[e,...e.children.flatMap(nodes)];
const texts=m=>nodes(m.getDom()).map(e=>e.textContent);
const node=(m,c)=>nodes(m.getDom()).find(e=>e.className===c);
const contextText=m=>node(m,'fw-location')?.children.map(e=>e.textContent).join('');
const send=(m,d=data)=>m.socketNotificationReceived('FW_RESULT',{id:'sample',data:d});
test('starts independently, renders scientific and English names, age, distance and record counter',()=>{
 const {m,timers,calls}=instance({searchRadiusKm:50,maxRecords:7,autoUpdate:false});
 assert.equal(calls[0][0],'FW_FETCH');assert.equal(calls[0][1].radius,50);assert.equal(calls[0][1].max,7);assert.equal(calls[0][1].fossilAutoUpdate,false);
 assert.ok(texts(m).includes('Loading fossil records…'));send(m);
 for(const t of ['Tusk shell','(Dentalium sorbii)','Permian (254.1–259.9 Ma)','8 km SW','17 recorded fossil types','Cadeby','Doncaster','25 km radius'])assert.ok(texts(m).includes(t),t);
 assert.equal(node(m,'fw-counter').textContent,'1/2');
 assert.equal(node(m,'fw-art').src,'art/fossils/tusk-shell.webp');
 assert.ok(!texts(m).some(t=>t.includes('displayed')));
 assert.match(fs.readFileSync(path.join(__dirname,'../MMM-FossilWatch.css'),'utf8'),/\.fw-counter\{margin-left:auto/);
 timers[0]();assert.equal(node(m,'fw-counter').textContent,'2/2');assert.ok(texts(m).includes('Unknown fossil'));assert.equal(node(m,'fw-art'),undefined);
 timers[0]();assert.equal(node(m,'fw-counter').textContent,'1/2');
 timers[1]();assert.equal(calls.length,2);
});
test('all optional elements respect settings; compact mode hides artwork',()=>{
 const {m}=instance({showIllustrations:false,showFacts:false,showDistance:false,showKnownTaxa:false,showFormation:false,showEnvironment:false,showRadius:false,showLocation:false,showPageCounter:false,showUpdateTime:false});
 send(m);for(const cls of ['fw-art','fw-fact','fw-metrics','fw-row','fw-footer','fw-location','fw-counter'])assert.equal(node(m,cls),undefined,cls);
 assert.ok(texts(m).includes('Fossil Watch'));
 const compact=instance({displayMode:'compact',showDirection:false}).m;send(compact);assert.equal(node(compact,'fw-art'),undefined);assert.ok(texts(compact).includes('8 km'));
});
test('refresh preserves selected record across reorder and failures; other instances ignored',()=>{
 const {m,timers}=instance();send(m);timers[0]();
 send(m,{...data,records:[data.records[1],data.records[0]]});
 assert.ok(texts(m).includes('Unknown fossil'));
 m.socketNotificationReceived('FW_RESULT',{id:'other',data:{records:[]}});assert.ok(texts(m).includes('Unknown fossil'));
 m.socketNotificationReceived('FW_RESULT',{id:'sample',error:'HTTP 403'});assert.ok(texts(m).includes('Unknown fossil'));assert.ok(texts(m).includes('Saved data · HTTP 403'));
 send(m,{...data,records:[]});assert.ok(texts(m).includes('No suitable fossil records within search radius'));assert.equal(node(m,'fw-counter'),undefined);
});

test('specimen details share the image row; search metadata is not repeated',()=>{
 const {m}=instance();send(m);
 const intro=node(m,'fw-intro');
 assert.ok(nodes(intro).some(e=>e.textContent==='Approx. distance'));
 assert.ok(nodes(intro).some(e=>e.textContent==='Formation'));
 assert.equal(node(m,'fw-footer').textContent,'17 recorded fossil types');
 assert.equal(texts(m).filter(t=>t.includes('25 km radius')).length,1);
 assert.equal(node(m,'fw-metrics'),undefined);
});
test('location, radius and taxa switches work independently, including empty searches',()=>{
 for(const [options,context,footer] of [
  [{showLocation:false},'25 km radius','17 recorded fossil types'],
  [{showRadius:false},'Doncaster','17 recorded fossil types'],
  [{showKnownTaxa:false},'Doncaster · 25 km radius',undefined],
  [{showLocation:false,showRadius:false},undefined,'17 recorded fossil types']
 ]){
  const {m}=instance(options);send(m);
  assert.equal(contextText(m),context);
  assert.equal(node(m,'fw-footer')?.textContent,footer);
  send(m,{...data,total:0,records:[]});assert.equal(contextText(m),context);
  assert.equal(node(m,'fw-footer'),undefined);
 }
});

test('footer uses singular and lower bound forms; location and radius are separately styled',()=>{
 const {m}=instance();send(m,{...data,total:1,records:[data.records[0]]});
 assert.equal(node(m,'fw-footer').textContent,'1 recorded fossil type');
 assert.equal(node(m,'fw-place').textContent,'Doncaster');
 assert.equal(node(m,'fw-radius').textContent,'25 km radius');
 send(m,{...data,total:1,limited:true,records:[data.records[0]]});
 assert.equal(node(m,'fw-footer').textContent,'1+ recorded fossil types');
});

test('every shipped illustration is accepted by the frontend and unknown paths never render',()=>{
 const {m}=instance();
 const names=fs.readdirSync(path.join(__dirname,'../art/fossils')).filter(n=>n.endsWith('.webp')).map(n=>n.replace(/\.webp$/,''));
 assert.equal(names.length,56);
 for(const illustration of names){
  send(m,{...data,records:[{...data.records[0],illustration}]});
  assert.equal(node(m,'fw-art')?.src,'art/fossils/'+illustration+'.webp',illustration);
 }
 send(m,{...data,records:[{...data.records[0],illustration:'../private'}]});
 assert.equal(node(m,'fw-art'),undefined);
});

test('new selection options reach the helper and strict empty state retains known total',()=>{
 const {m,calls}=instance({illustratedOnly:true,preferIllustrated:false});
 assert.equal(calls[0][1].illustratedOnly,true);assert.equal(calls[0][1].preferIllustrated,false);
 send(m,{...data,total:4,illustratedTotal:0,records:[]});
 assert.ok(texts(m).includes('No illustrated fossil records within search radius'));
 assert.equal(node(m,'fw-footer').textContent,'4 recorded fossil types');
});
