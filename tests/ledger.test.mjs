import test from 'node:test';
import assert from 'node:assert/strict';
import {consolidate,doiOf,urlKey,evidenceLedger} from '../ledger.mjs';
import {planScans,requestScan} from '../providers.mjs';
import {KONAK_SOURCES} from '../provenance.mjs';
const c=(url,origin,title='Same title')=>({url,origin,title,source:'test'});
test('copies follow known evidence links; camera, upload, crop, opening remain distinct',()=>{
 const e=evidenceLedger(consolidate(KONAK_SOURCES));
 assert.equal(e.lineages.length,2);assert.ok(e.lineages.some(l=>l.members.length===2));
 assert.deepEqual(new Set(e.dates.map(x=>x.value)),new Set(['1901-09-01','2006-03-31','2006-10-03','2009-06-27']));
 assert.equal(e.dates.find(x=>x.value==='2006-03-31').kind,'Kamera tarihi');
 assert.equal(e.dates.find(x=>x.value==='2006-10-03').kind,'Commons yüklemesi');
});
test('same title does not establish identity or lineage; remove tracking only',()=>{
 const e=evidenceLedger(consolidate([c('https://example.com/?id=7'),c('https://example.com/?id=9')]));
 assert.equal(e.lineages.length,2);
 assert.equal(urlKey('https://example.com/?id=7&utm_medium=test#top'),'https://example.com/?id=7');
});
test('merging multiple catalogs preserves receipts and date roles; conflicting lineage is withheld',()=>{
 const a={...c('https://example.com/a','https://example.com/b'),facts:[{kind:'Çekim',value:'2005'}]};
 const b={...c('https://example.com/a?utm_medium=x','https://example.com/c'),source:'catalog2',facts:[{kind:'Yayın',value:'2010'}]};
 const cards=consolidate(consolidate([a,b]));assert.equal(cards.length,1);assert.equal(cards[0].receipts.length,2);
 assert.deepEqual(evidenceLedger(cards).rows.map(r=>r.status),['ambiguous']);assert.equal(evidenceLedger(cards).dates.length,2);
});
test('cycles and leading chains do not count as known lineages',()=>{
 let e=evidenceLedger(consolidate([c('https://example.com/a','https://example.com/b'),c('https://example.com/b','https://example.com/a'),c('https://example.com/c','https://example.com/b')]));
 assert.equal(e.lineages.length,0);assert.ok(e.rows.every(x=>x.status==='cycle'));
});
test('exact DOI only queries Crossref, does not fan out related clues',async()=>{
 const id=doiOf('https://doi.org/10.1038%2Fnature14539?foo=bar');assert.equal(id,'10.1038/nature14539');
 assert.equal(doiOf('https://doi.org.evil.example/10.1038/nature14539'),'');
 const [job,...rest]=planScans('source','deep',['private note'],id);assert.equal(rest.length,0);assert.equal(job.exact,true);
 const signal=new AbortController().signal;
 const fake=new Response(JSON.stringify({message:{DOI:id,title:['Test'],published:{'date-parts':[[2015,6,1]]}}}));
 assert.equal((await requestScan(job,signal,async()=>fake))[0].key,'doi:'+id);
 assert.deepEqual(await requestScan(job,signal,async()=>new Response(null,{status:404})),[]);
 await assert.rejects(requestScan(job,signal,async()=>new Response(null,{status:429})),/429/);
 assert.deepEqual(await requestScan(job,signal,async()=>Response.json({message:{DOI:'10.1234/other'}})),[]);
});
