import test from 'node:test';
import assert from 'node:assert/strict';
import {placeJobs,point,publicPlaces} from '../places.mjs';
import {planScans,requestScan,runQueue} from '../providers.mjs';

test('place search keeps both broad and contextual runs; POI seed is not geocoded as a sentence',()=>{
 const data={name:'Cambridge',region:'Massachusetts',country:'US',sign:'Public Library',style:'red brick'};
 const {base,queries}=placeJobs(data,'deep');
 assert.equal(base,'Cambridge');
 assert.deepEqual(queries,['Cambridge Massachusetts US','Cambridge','Cambridge Public Library Massachusetts US','Cambridge red brick Massachusetts US']);
 const jobs=planScans('place','deep',[],'',data);
 assert.equal(jobs.filter(x=>x.id==='geo').length,2);
 const scoped=new URL(jobs.filter(x=>x.id==='geo')[1].url);
 assert.equal(scoped.searchParams.get('name'),'Cambridge, Massachusetts');
 assert.equal(scoped.searchParams.get('countryCode'),'US');
 assert.equal(new URL(jobs.find(x=>x.id==='geo').url).searchParams.get('name'),'Cambridge');
 assert.equal(jobs.filter(j=>j.id==='tr').length,4);
 assert.equal(planScans('person','deep',[],'',data).length,0);
 assert.equal(planScans('place','deep',[]).length,0);
});

test('real same-name place samples stay distinct, rank by fields and keep conflicting countries',async()=>{
 const job=planScans('place','deep',[],'',{name:'Cambridge'}).find(x=>x.id==='geo');
 const data=[
  {id:2653941,name:'Cambridge',latitude:52.2,longitude:0.11667,feature_code:'PPLA2',country_code:'GB',country:'Birleşik Krallık',admin1:'İngiltere'},
  {id:4931972,name:'Cambridge',latitude:42.3751,longitude:-71.10561,feature_code:'PPL',country_code:'US',country:'Amerika Birleşik Devletleri',admin1:'Massachusetts'},
  {id:5913695,name:'Cambridge',latitude:43.3601,longitude:-80.31269,feature_code:'PPL',country_code:'CA',country:'Kanada',admin1:'Ontario'},
  {id:99,name:'Cambridge',latitude:40,longitude:30,feature_code:'S.BLDG',country_code:'US'}
 ];
 const rows=await requestScan(job,new AbortController().signal,async()=>Response.json({results:data}));
 const query={name:'Cambridge',region:'Massachusetts',country:'US',sign:'Library'};
 const candidates=publicPlaces(rows,query);
 assert.equal(candidates.length,3);
 assert.equal(candidates[0].key,'geo:4931972');
 assert.equal(candidates[0].coordinates[0].kind,'Yerleşim merkezi');
 assert.ok(candidates[1].evidence.some(r=>r.field==='country'&&r.state==='conflict'));
 assert.ok(candidates.every(r=>!r.evidence.some(x=>x.field==='sign')));
 assert.deepEqual(candidates,publicPlaces(rows.toReversed(),query));
});

test('Wikibase identity groups translations, not names, and labels disagreements without a verdict',async()=>{
 const plans=planScans('place','deep',[],'',{name:'Lighthouse'});
 const mock=(pageid,id,lon,more={})=>({pageid,title:'Lighthouse',terms:{description:['White tower near the public quay']},coordinates:[{lat:40,lon,globe:'earth',primary:'',type:pageid===9?'landmark':'city'}],pageprops:{wikibase_item:id,...more}});
 const connector=async(id,pages)=>requestScan(plans.find(x=>x.id===id),new AbortController().signal,async()=>Response.json({query:{pages}}));
 const [a,b]=await Promise.all([connector('tr',[mock(1,'Q111',1),mock(2,'Q222',1.3),mock(3,'Q333',1,{disambiguation:''}),mock(4,'Q444',200),mock(9,'Q999',1)]),connector('en',[mock(6,'Q111',1.1)])]);
 const places=publicPlaces([...a,...b],{name:'Lighthouse',sign:'public quay',style:'glass'});
 assert.equal(places.length,2);
 const group=places.find(p=>p.key==='wd:Q111');
 assert.equal(group.coordinates.length,2);
 assert.equal(group.divergent,true);
 assert.ok(group.evidence.some(e=>e.field==='sign'&&e.state==='mention'));
 assert.ok(!group.evidence.some(e=>e.field==='style'));
 assert.equal(point(-91,3,'X'),null);
});

test('rate of arrival does not control the returned query order',async()=>{
 const jobs=[{id:'one'},{id:'two'}];
 const {results}=await runQueue(jobs,async j=>{
  if(j.id==='one')await new Promise(r=>setTimeout(r,20));
  return [j.id];
 },new AbortController().signal);
 assert.deepEqual(results,['one','two']);
});
