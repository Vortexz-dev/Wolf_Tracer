import {test} from 'node:test';
import assert from 'node:assert/strict';
import {photonRows} from '../nearby.mjs';
import {intersectionPlan,narrowCandidates} from '../intersection.mjs';

const a={id:'Q6097672',label:'Forum İstanbul',url:'https://www.wikidata.org/wiki/Q6097672',lat:41.0463888889,lon:28.8975};
const b={id:'Q23707243',label:'Kocatepe',url:'https://www.wikidata.org/wiki/Q23707243',lat:41.0484336489,lon:28.8954833264};

test('uses no target name and queries only typed categories inside the lens bounding box',()=>{
 const r=intersectionPlan(a,b,700,380,'food');
 assert.equal(r.overlap,true);
 assert.deepEqual(r.queries.map(q=>q.filter),['osm.amenity.restaurant','osm.amenity.fast_food']);
 for(const q of r.queries){
  const p=new URL(q.url).searchParams;
  assert.equal(p.has('q'),false);assert.equal(p.get('include'),q.filter);
  const [west,south,east,north]=p.get('bbox').split(',').map(Number);
  assert.ok(west<east&&south<north);
  assert.equal(p.get('limit'),'30');
 }
});
test('rejects same center, unsupported place category and unverified source',()=>{
 assert.throws(()=>intersectionPlan(a,a,700,380,'food'));
 assert.throws(()=>intersectionPlan(a,b,700,380,'residential'));
 assert.throws(()=>intersectionPlan({...a,url:'https://evil.example'},b,700,380,'food'));
 assert.throws(()=>intersectionPlan(a,b,4000,380,'food'));
 const c={...b,lat:b.lat+0.1};
 assert.deepEqual(intersectionPlan(a,c,300,300,'food').queries,[]);
});
test('candidates must pass both circle distances, required public type and disallow duplicates',()=>{
 const node=(id,name,lat,lon,extra={})=>({type:'node',id,lat,lon,tags:{name,amenity:'fast_food',...extra}});
 const right=node(10029625521,'Metro Pilav & Döner',41.0493027,28.8966465);
 const rows=[
  right,right,node(4,'Yakında sadece birinci',41.044,28.899),
  node(5,'Özel',41.048,28.896,{access:'private'}),
  node(6,'Başka tür',41.048,28.896,{amenity:'school'})
 ];
 const r=narrowCandidates(rows,a,b,700,380,'food');
 assert.equal(r.length,1);
 assert.equal(r[0].url,'https://www.openstreetmap.org/node/10029625521');
 assert.equal(r[0].method,'straight_line');assert.ok(r[0].d1!==r[0].d2);
 assert.ok(r[0].d1<=700&&r[0].d2<=380);
});


test('Photon access fields are preserved and garden is not a park candidate',()=>{
 const rows=photonRows({features:[{properties:{osm_type:'N',osm_id:1,name:'Giriş yok',osm_key:'amenity',osm_value:'fast_food',access:'no'},geometry:{coordinates:[28.8966,41.0493]}}]});
 assert.equal(rows[0].tags.access,'no');
 assert.equal(narrowCandidates(rows,a,b,700,380,'food').length,0);
 assert.deepEqual(intersectionPlan(a,b,700,380,'park').queries.map(x=>x.filter),['osm.leisure.park']);
});
