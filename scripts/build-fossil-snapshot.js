// Run with a downloaded PBDB response (see README) to regenerate the bundled snapshot.
const fs=require('node:fs'),zlib=require('node:zlib'),path=require('node:path');
const {normalize}=require('../fossils');
const raw=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
if(raw.data_license!=='Creative Commons CC0'||!Array.isArray(raw.records)||raw.records.length!==raw.records_found||raw.parameters?.cc!=='UK')throw Error('Expected a complete UK CC0 PBDB response');
const records=raw.records.map(normalize).filter(Boolean);
const retrieved=new Date(raw.access_time.replace(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun) /,'').replace(' GMT','Z').replace(' ','T')).toISOString();
const snapshot={schema:1,source:'The Paleobiology Database',license:'CC0',retrieved,query:raw.data_url.replace(/^http:/,'https:'),sourceCount:raw.records.length,records};
fs.writeFileSync(path.join(__dirname,'..','data','uk-fossils.json.gz'),zlib.gzipSync(JSON.stringify(snapshot),{level:9}));
console.log('Retained',records.length,'of',raw.records.length,'occurrences');
