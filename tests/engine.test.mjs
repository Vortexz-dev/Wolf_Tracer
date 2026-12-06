import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dispatch,groundedResult,topic,exactChannel} from '../engine.mjs';
import worker from '../worker.mjs';
import {planScans} from '../providers.mjs';

test('Gemini calls Google Search for public topics and only displays backed links',async()=>{
 const env={GEMINI_API_KEY:'fake',GEMINI_MODEL:'configured-model'};
 const result=await dispatch('grounded',{mode:'place',query:'İzmir Clock Tower'},env,async(url,opt)=>{
  assert.match(url,/generativelanguage.googleapis.com/);
  assert.ok(!url.includes('fake'));
  assert.equal(opt.headers['x-goog-api-key'],'fake');
  assert.deepEqual(JSON.parse(opt.body).tools,[{google_search:{}}]);
  return {ok:true,json:async()=>({candidates:[{groundingMetadata:{groundingChunks:[{web:{uri:'javascript:alert(1)',title:'No'}},{web:{uri:'https://example.org/',title:'City archive'}}],groundingSupports:[{groundingChunkIndices:[1],segment:{text:'Grounded, not a verbatim quote'}}]}}]})};
 });
 assert.equal(result.body.rows.length,1);
 assert.match(result.body.rows[0].note,/alıntı değil/);
 assert.deepEqual(groundedResult({candidates:[{content:{parts:[{text:'no source supplied'}]}}]}),[]);
});
test('private mode, obvious sensitive inputs and unavailable provider send no request',async()=>{
 const fail=()=>{throw Error('Network must not be called');};
 assert.equal(await dispatch('youtube',{mode:'person',query:'Someone'},{},fail).then(r=>r.status),400);
 assert.equal(await dispatch('grounded',{mode:'source',query:'hidden@example.org'},{},fail).then(r=>r.status),400);
 assert.equal(await dispatch('grounded',{mode:'time',query:'Public festival'},{},fail).then(r=>r.status),503);
 assert.equal(topic({mode:'source',query:'555 123 4567'}),null);
});
test('YouTube search and exact channel are distinct endpoints',async()=>{
 const env={YOUTUBE_API_KEY:'fake'};
 const match=await dispatch('channel',{handle:'@official_culture'},env,async(url,opt)=>{
  const u=new URL(url);assert.equal(u.pathname,'/youtube/v3/channels');assert.equal(u.searchParams.get('forHandle'),'@official_culture');assert.equal(opt.headers['x-goog-api-key'],'fake');
  return {ok:true,json:async()=>({items:[{id:'UC'+'a'.repeat(22),snippet:{title:'Official culture'}}]})};
 });
 assert.equal(match.body.rows.length,1);
 assert.equal(exactChannel('First Last'),null);
 const r=await dispatch('youtube',{mode:'time',query:'Public light festival'},env,async(url)=>({ok:true,json:async()=>({items:[{id:{videoId:'MVj1jkNPqpA'},snippet:{title:'Festival',publishedAt:'2024-02-03T12:00:00Z'}}]})}));
 assert.equal(r.body.rows[0].facts[0].kind,'YouTube yayın zamanı');
});
test('Worker rejects strangers and requires an owner token in addition to Origin',async()=>{
 const env={ALLOWED_ORIGIN:'https://vortexz-dev.github.io',ACCESS_TOKEN:'x'.repeat(34)};
 const req=(origin,auth)=>new Request('https://test.workers.dev/api/status',{method:'POST',headers:{Origin:origin,...(auth?{Authorization:'Bearer '+auth}:{})},body:'{}'});
 assert.equal((await worker.fetch(req('https://other.example',env.ACCESS_TOKEN),env)).status,403);
 assert.equal((await worker.fetch(req(env.ALLOWED_ORIGIN),env)).status,401);
 const r=await worker.fetch(req(env.ALLOWED_ORIGIN,env.ACCESS_TOKEN),env);
 assert.equal(r.status,200);assert.deepEqual(await r.json(),{grounded:false,youtube:false,ai:false});
});
test('Archive and Openverse are separate source providers, never Person',()=>{
 const jobs=planScans('source','deep',['Galata','İstanbul']);
 assert.ok(jobs.some(j=>j.id==='archive'));assert.ok(jobs.some(j=>j.id==='openverse'));
 assert.deepEqual(planScans('person','deep',['Galata']),[]);
});
