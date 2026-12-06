import {test} from 'node:test';
import assert from 'node:assert/strict';
import {criteria,score,safeUrl,mergeSources,queryPlan,DEMOS,MODES} from '../core.mjs';
import {verifiedQuotes} from '../server.mjs';
test('missing criterion is excluded; missing evidence scores zero',()=>{
 const r=criteria('person',{name:'Ada',handle:'@ada',org:''});
 assert.equal(r.length,2);
 assert.deepEqual(score(r,{name:'match'}),{points:3,plus:3,minus:0,total:8,coverage:38});
});
test('conflict lowers score and does not discard candidate',()=>{
 const r=criteria('place',{name:'Kule',style:'taş'});
 assert.equal(score(r,{name:'match',style:'conflict'}).points,2);
});
test('only safe HTTPS links',()=>{assert.equal(safeUrl('javascript:alert(1)'),'');assert.equal(safeUrl('https://usr@public.example'),'');assert.equal(safeUrl('https://example.org'),'https://example.org/');});
test('deduplicate equal links; allow fictional fixtures without links',()=>{
 assert.equal(mergeSources([{url:'https://example.org/#x'},{url:'https://example.org/?utm_source=x'},{demo:true}]).length,2);
});
test('all modes have fixtures and bounded query plans',()=>{
 for(const k of Object.keys(MODES)){assert.ok(DEMOS[k].rows.length>=2);assert.ok(queryPlan(k,DEMOS[k].input,'deep').length<=4);}
 assert.deepEqual(queryPlan('source',{ref:'https://example.org',notes:'secret'},'deep'),[]);
});
test('AI quotes must match their specified source exactly',()=>{
 const sources=[{id:'S1',title:'Kayıt',note:'Bu bir gerçek örnek cümledir.'}];
 const f={findings:[{id:'S2',quote:'Bu bir gerçek örnek cümledir.'},{id:'S1',quote:'Bir sahte alıntı uydur.'},{id:'S1',quote:'Bu bir gerçek örnek cümledir.'}]};
 assert.deepEqual(verifiedQuotes(f,sources),[{title:'Kayıt',quote:'Bu bir gerçek örnek cümledir.'}]);
});
test('signal matrix preserves shared evidence, disagreement and gaps',async()=>{
 const {compare}=await import('../core.mjs');
 const r=criteria('person',{name:'Ada',handle:'ada1',project:'Relay'});
 const m=compare(r,{name:'match',handle:'match'},{name:'match',handle:'conflict',project:'match'});
 assert.deepEqual(m.common.map(x=>x.id),['name']);
 assert.deepEqual(m.divergent.map(x=>x.id),['handle']);
 assert.deepEqual(m.gaps.map(x=>x.id),['project']);
});
import {planScans,runQueue,requestScan} from '../providers.mjs';
import {evidenceRoots,KONAK_SOURCES,provisional} from '../provenance.mjs';
test('public providers are selected by mode, bounded and never run for Person',()=>{
 const q=['İzmir','Konak','Unused'];assert.equal(planScans('person','deep',q).length,0);
 const j=planScans('place','deep',q);assert.ok(j.some(x=>x.id==='commons'));assert.equal(j.filter(x=>x.id==='geo').length,1);assert.ok(j.length<=12);assert.ok(j.every(x=>x.q!=='Unused'));
});
test('queue caps concurrent requests and reports provider failure apart from empty',async()=>{
 const jobs=Array.from({length:8},(_,id)=>({id}));let live=0,peak=0;const events=[];
 const r=await runQueue(jobs,async j=>{live++;peak=Math.max(peak,live);await new Promise(r=>setTimeout(r,5));live--;if(j.id===2)throw Error('test');return j.id===0?[]:[j.id];},new AbortController().signal,e=>events.push(e));
 assert.equal(peak,3);assert.equal(r.finished,8);assert.deepEqual(r.fail,[2]);assert.ok(events.some(e=>e.state==='empty'));assert.ok(events.some(e=>e.state==='failed'));
});
test('queue returns completed partial results after cancellation',async()=>{
 const a=new AbortController();
 const r=await runQueue([{id:1},{id:2}],async j=>[j.id],a.signal,e=>{if(e.state==='complete')a.abort();},1);
 assert.equal(r.aborted,true);assert.deepEqual(r.results,[1]);assert.equal(r.finished,1);
});
test('Konak crop is one lineage with original and not the institution record',()=>{
 const roots=evidenceRoots(KONAK_SOURCES);
 assert.equal(new Set(roots.values()).size,2);
 assert.equal(roots.get(KONAK_SOURCES[1]),roots.get(KONAK_SOURCES[2]));
 assert.notEqual(roots.get(KONAK_SOURCES[0]),roots.get(KONAK_SOURCES[2]));
});
test('typed media facts preserve capture vs upload metadata; snippets cannot inject markup',async()=>{
 const j=planScans('place','deep',['Kule']).find(x=>x.id==='commons');
 const result=await requestScan(j,new AbortController().signal,async()=>({ok:true,json:async()=>({query:{pages:{'34':{pageid:34,title:'Kule',fullurl:'https://commons.wikimedia.org/wiki/File:Kule.jpg',imageinfo:[{timestamp:'2014-01-02T03:04:05Z',extmetadata:{ImageDescription:{value:'<b>Kule</b>'},DateTimeOriginal:{value:'2003-01-02'}}}]}}}})}));
 assert.equal(result[0].note,'Kule');assert.equal(result[0].facts[0].value,'2014-01-02T03:04:05Z');assert.equal(result[0].facts[1].value,'2003-01-02');
});
test('automatic support requires a whole normalized phrase and never guesses a date',()=>{
 const r=criteria('time',{name:'İzmir Saat Kulesi',date:'2025-01-01',place:'Konak'});
 assert.deepEqual(provisional(r,{title:'Izmir Saat Kulesi fotoğrafı',note:'Konaklı 2025-01-01'}),{name:'match'});
});
