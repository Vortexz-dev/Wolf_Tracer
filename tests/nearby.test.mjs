import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseNearby,rangeForWalk,validInput,anchorRows,anchorEntityUrl,nearbyPlan,nearbyRows,photonRows} from '../nearby.mjs';

test('Turkish prose separates landmark, public business clue and an unknown mode of travel',()=>{
 assert.deepEqual(parseNearby('Forum İstanbul’a 15 dakikalık bir yer yakınında dönerci Ahmet var'),{anchor:'Forum İstanbul',minutes:15,category:'food',hint:'Ahmet',cuisine:'döner',mode:'unknown'});
 const x=parseNearby("Forum İstanbul'un yakınlarında 15 dakika yürüyerek, adında Paşa geçen bir dönerci");
 assert.equal(x.anchor,'Forum İstanbul');assert.equal(x.hint,'Paşa');assert.equal(x.mode,'walk');assert.equal(rangeForWalk(x.minutes),1050);
 assert.equal(parseNearby("Forum İstanbul'dan 15 dakika yürüyerek, dönerci var").anchor,'Forum İstanbul');
 assert.equal(parseNearby('Eyfel Kulesi çevresinde 15 dakika yürüyerek, adında Mars geçen bir park').hint,'Mars');
 assert.equal(parseNearby('Forum İstanbul’a 15 dakika arabayla, dönerci').mode,'other');
 assert.equal(rangeForWalk(60),0);
});
test('sensitive URLs and separated phone numbers do not produce outgoing jobs',()=>{
 for(const hint of ['https://example.com/user','0532 123 45 67','user@mail.test','ornek.com/profile']){
  assert.equal(validInput({anchor:'Forum İstanbul',category:'food',hint,radius:1050}),false);
  assert.equal(parseNearby('Forum İstanbul’a 15 dk, dönerci '+hint),null);
 }
 assert.match(anchorEntityUrl(['Q9','https://example.org']),/ids=Q9&/);
});
const statement=(value,rank='normal')=>({rank,mainsnak:{datavalue:{value}}});
const coord=(lat,lon)=>({latitude:lat,longitude:lon,globe:'http://www.wikidata.org/entity/Q2'});
test('only a single Earth point on an allowed public feature can anchor a search',()=>{
 const rows=anchorRows([{id:'Q1',label:'mall'},{id:'Q2',label:'person'},{id:'Q3',label:'ambiguous'},{id:'Q4',label:'historic'}],{
  Q1:{claims:{P31:[statement({id:'Q11315'})],P625:[statement(coord(41,29))]}},
  Q2:{claims:{P31:[statement({id:'Q5'}),statement({id:'Q11315'})],P625:[statement(coord(41,29))]}},
  Q3:{claims:{P31:[statement({id:'Q11315'})],P625:[statement(coord(41,29)),statement(coord(42,29))]}},
  Q4:{claims:{P31:[statement({id:'Q11315'})],P625:[statement(coord(41,29),'deprecated')]}}
 },'mall');
 assert.deepEqual(rows.map(r=>r.id),['Q1']);
});
test('nearby search sends only scoped terms and distinguishes correct clue from nearby alternatives',()=>{
 const a={id:'Q243',lat:48.858296,lon:2.294479};
 const spec={anchor:'Eyfel Kulesi',hint:'Mars',category:'park',radius:1050};
 const jobs=nearbyPlan(a,spec);
 assert.deepEqual(jobs.map(q=>q.query),['Mars','park']);
 const url=new URL(jobs[0].url);
 assert.equal(url.searchParams.get('q'),'Mars');
 assert.ok(url.searchParams.has('bbox'));assert.deepEqual(url.searchParams.getAll('osm_tag'),['leisure:park','leisure:garden']);
 const feature=(id,label,lon,lat,k='leisure',v='park')=>({properties:{osm_type:'W',osm_id:id,name:label,osm_key:k,osm_value:v},geometry:{coordinates:[lon,lat]}});
 const data=photonRows({features:[
  feature(4208595,'Champ-de-Mars',2.2978204,48.8561447),
  feature(83862956,'Parc de Passy',2.2831824,48.855731),
  feature(17,'Mars Other City',2.2978,49.8561),feature(18,'Mars private address',2.2978,48.8561,'building','residential')]});
 const out=nearbyRows({elements:[...data,...data]},a,spec);
 assert.deepEqual(out.rows.map(r=>r.label),['Champ-de-Mars','Parc de Passy']);
 assert.equal(out.rows[0].meters,342);
 assert.deepEqual(out.rows[0].matches,['mars']);
 assert.deepEqual(out.rows[1].matches,[]);
});
