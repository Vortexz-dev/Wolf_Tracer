import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mapReceipt} from '../receipt.mjs';

const anchor={id:'Q6097672',label:'Forum İstanbul',url:'https://www.wikidata.org/wiki/Q6097672',lat:41.0463888889,lon:28.8975,description:'excluded source description'};
const spec={anchor:'Forum İstanbul',category:'food',radius:1050,hint:'Ahmet',cuisine:'döner'};
const foundation={lookup:{ok:true,count:1},entities:{ok:true,count:1,ids:['Q6097672','https://hidden.example']}};
const candidate={url:'https://www.openstreetmap.org/node/7067090585',label:'Günaydın Köfte & Döner',meters:48,foodMatch:true,matches:[]};
function make(part={}){return mapReceipt({anchor,spec,foundation,attempts:[{ok:true,count:0},{ok:true,count:4}],nearby:{rows:[candidate],limited:false},...part});}
test('Forum research trace preserves a genuine empty name query and separately the fallback',()=>{
 const r=make();
 assert.deepEqual(r.mapQueries.map(q=>[q.query,q.state,q.returned]),[['Ahmet','empty',0],['döner','found',4]]);
 assert.equal(r.anchorQueries[0].query,'Forum İstanbul');
 assert.deepEqual(r.anchorQueries[1].ids,['Q6097672']);
 assert.deepEqual(r.radius,{meters:1050,method:'straight_line',notTravelTime:true});
 assert.equal(r.evidence.candidates[0].nameEvidence,'not_supported');
 assert.equal(r.evidence.candidates[0].cuisineEvidence,'word_match');
 assert.equal(r.evidence.candidates[0].url,candidate.url);
 assert.deepEqual(r.evidence.candidateSourceFamilies,['openstreetmap']);
 assert.equal(r.evidence.queryCountIsNotCorroboration,true);
});
test('throttle failure and skipped fallback differ; skipped values are not reported as sent',()=>{
 const r=make({attempts:[{ok:false}],nearby:{rows:[],limited:false}});
 assert.equal(r.mapQueries[0].state,'failed');
 assert.equal(r.mapQueries[1].state,'skipped');
 assert.equal(r.mapQueries[1].query,null);
 assert.equal(r.mapQueries[1].area,null);
 assert.equal(r.mapQueries[1].tags.length,0);
});
test('export does not serialize arbitrary hidden inputs and rejects source spoofing',()=>{
 const secret='s3crEt=DO_NOT_EXPORT';
 const r=make({spec:{...spec,raw:secret,password:secret,note:secret},nearby:{rows:[{...candidate,note:secret},{...candidate,url:'https://www.openstreetmap.org.attacker.example/node/9'}],limited:true}});
 assert.ok(!JSON.stringify(r).includes(secret));
 assert.ok(!JSON.stringify(r).includes(anchor.description));
 assert.equal(r.evidence.candidates.length,1);
 assert.equal(r.localComparison.upstreamLimitReached,true);
 assert.throws(()=>make({anchor:{...anchor,url:'https://evil.example/Q6097672'}}));
});
