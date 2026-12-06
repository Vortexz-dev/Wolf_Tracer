import {categories,km} from './nearby.mjs';
import {norm} from './core.mjs';
import {point} from './places.mjs';

export const lensLimit=30;
const typesFor=category=>category==='park'?[['leisure','park']]:categories[category]?.tags??[];
const canonical=a=>a&&/^Q\d+$/.test(a.id)&&a.url==='https://www.wikidata.org/wiki/'+a.id&&point(a.lat,a.lon,'');
const radiusOK=r=>Number.isInteger(r)&&r>=150&&r<=3000;

function box(a,r){
 // Conservative query envelope; acceptance uses the two spherical distances below.
 const dy=r/110000, latBound=Math.abs(a.lat)+dy;
 const dx=r/(110000*Math.cos(latBound*Math.PI/180));
 if(latBound>85||a.lon-dx< -180||a.lon+dx>180)throw Error('Bu sağlayıcı bu bölgeyi sorgulayamıyor.');
 return [a.lon-dx,a.lat-dy,a.lon+dx,a.lat+dy];
}
export function intersectionPlan(a,b,ra,rb,category){
 if(!canonical(a)||!canonical(b)||a.id===b.id||!radiusOK(ra)||!radiusOK(rb)||!Object.hasOwn(categories,category))throw Error('İki farklı kamusal merkez, yer türü ve 150–3000 m aralığında yarıçap gir.');
 const separation=km(a,b)*1000;
 if(separation<1)throw Error('İki merkez aynı koordinatı gösteriyor. Başka bir merkez seç.');
 if(separation>ra+rb)return {overlap:false,queries:[],separation};
 const ab=box(a,ra),bb=box(b,rb);
 const bbox=[Math.max(ab[0],bb[0]),Math.max(ab[1],bb[1]),Math.min(ab[2],bb[2]),Math.min(ab[3],bb[3])].map((x,i)=>(i<2?Math.floor(x*1e6):Math.ceil(x*1e6))/1e6);
 if(bbox[0]>=bbox[2]||bbox[1]>=bbox[3])return {overlap:false,queries:[],separation};
 const queries=typesFor(category).map(([key,val])=>{
  const filter=['osm',key,val].join('.');
  const params=new URLSearchParams({include:filter,bbox:bbox.join(','),limit:String(lensLimit)});
  return {filter,url:'https://photon.komoot.io/api/?'+params};
 });
 return {overlap:true,queries,separation,bbox};
}
export function narrowCandidates(rows,a,b,ra,rb,category){
 const matches=new Map(), tags=typesFor(category);
 if(!canonical(a)||!canonical(b)||!radiusOK(ra)||!radiusOK(rb)||a.id===b.id||!tags.length)return [];
 for(const row of rows.slice(0,lensLimit*tags.length)){
  const source=row.tags??{}, name=String(source.name??'').trim().slice(0,100), pos=row.type==='node'?row:row.center;
  const p=point(pos?.lat,pos?.lon,'');
  if(!name||!p||!['node','way','relation'].includes(row.type)||!Number.isSafeInteger(row.id)||row.id<1||['private','no'].includes(source.access)||!tags.some(([k,v])=>source[k]===v))continue;
  const d1=km(a,p)*1000,d2=km(b,p)*1000;
  if(d1>ra||d2>rb)continue;
  const isAnchor=(x,d)=>((row.type==='way'&&x.osmWays?.includes(String(row.id)))||(row.type==='relation'&&x.osmRelations?.includes(String(row.id)))||(d<25&&norm(x.label)===norm(name)));
  if(isAnchor(a,d1)||isAnchor(b,d2))continue;
  const url='https://www.openstreetmap.org/'+row.type+'/'+row.id;
  if(!matches.has(url))matches.set(url,{name,url,d1,d2,unit:'meters',method:'straight_line'});
 }
 return [...matches.values()].sort((x,y)=>(x.d1+x.d2)-(y.d1+y.d2)||x.url.localeCompare(y.url));
}
