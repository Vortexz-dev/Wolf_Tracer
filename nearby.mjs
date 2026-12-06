import {norm} from './core.mjs';
import {point} from './places.mjs';
export const categories={
 food:{label:'Lokanta / fast food',tags:[['amenity','restaurant'],['amenity','fast_food']], words:['donerci','doner','kebapci','lokanta','restoran','restaurant','kebap','yemek']},
 cafe:{label:'Kafe',tags:[['amenity','cafe']],words:['kafe','cafe','kahveci']},
 park:{label:'Park / bahçe',tags:[['leisure','park'],['leisure','garden']],words:['park','parki','bahce','garden','jardin']},
 museum:{label:'Müze',tags:[['tourism','museum']],words:['muze','muzesi','museum','musee']},
 library:{label:'Kütüphane',tags:[['amenity','library']],words:['kutuphane','kutuphanesi','library','bibliotheque']},
 station:{label:'Tren / metro istasyonu',tags:[['railway','station'],['public_transport','station']],words:['metro','istasyon','istasyonu','gar','station']},
 mall:{label:'AVM',tags:[['shop','mall']],words:['avm','alisveris merkezi','mall']},
};
const text=x=>String(x??'').trim();
const policy=/(?:https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\d[ .()-]*){9,}|(?:^|\s)[\p{L}\d-]+\.(?:com|net|org|edu|gov|io|tr|co)(?:[\s/:]|$))/iu;
const clean=x=>text(x).slice(0,100);
const token=(s,t)=>(' '+norm(s)+' ').includes(' '+t+' ');
const minPattern=/(\d{1,3})\s*(?:dakika(?:lık)?|dk\.?)/iu;
const endLocal=/\s+(?:etrafında|yakınında|yakınlarında|civarında|çevresinde)$/iu;
const knownPrefix=/(?:[’'](?:d[ae]n|[dt][ae]|n?[ae]|[ıiuü]n?|n?[ıiuü]n)?|(?:\s+(?:etrafında|yakınında|yakınlarında|civarında|çevresinde)))$/iu;
const travel=/(?:\s*(?:yürüyerek|yürüyüş|yürüme|yaya|arabayla|araçla|arabada|otobüsle|metro ile|bisikletle))+/giu;
export function parseNearby(raw){
 const line=text(raw).slice(0,360);if(!line||policy.test(line))return null;
 const m=minPattern.exec(line);if(!m)return null;
 const anchor=clean(line.slice(0,m.index).trim().replace(endLocal,'').replace(knownPrefix,'').replace(/[,;:.]+$/,''));
 const tail=line.slice(m.index+m[0].length).replace(travel,' ').replace(/^\s*(?:bir\s+yer\s+)?(?:yakınında|yakınlarında|civarında|çevresinde|mesafesinde|mesafede|ötesinde)\b/iu,' ').split(/[,;] ?/).filter(Boolean).join(' ').trim();
 const guessed=Object.entries(categories).find(([,c])=>c.words.some(w=>token(tail,w)));
 const suffix=tail.replace(/^\s*[,.:]+\s*/,'').replace(/\b(?:var|diye|isimli|ismi|adlı|adında|adını|geçen|bir|yer|yakınında|yakınlarında|civarında|çevresinde|mesafesinde|mesafede|ötesinde)\b/giu,' ').replace(/\s+/g,' ').trim();
 let filtered=' '+suffix+' ';
 for(const phrase of guessed?.[1].words??[])if(phrase.includes(' '))filtered=filtered.replace(/alışveriş merkezi/giu,' ');
 const words=filtered.trim().split(/\s+/).filter(w=>!guessed?.[1].words.includes(norm(w)));
 if(!anchor||!tail||!guessed)return null;
 const mode=/\b(?:arabayla|araçla|otobüsle|bisikletle)\b/iu.test(line)?'other':/(?:yürüyerek|yürüme|yürüyüş|\byaya\b)/iu.test(line)?'walk':'unknown';
 return {anchor,minutes:Number(m[1]),category:guessed[0],hint:clean(words.join(' ')),cuisine:/\b(?:doner|donerci)\b/.test(norm(tail))?'döner':'',mode};
}
export const rangeForWalk=m=>Number.isInteger(m)&&m>=1&&m<=40?m*70:0;
export function validInput(spec){
 return !!(clean(spec.anchor)&&!policy.test(spec.anchor)&&(!clean(spec.hint)||!policy.test(spec.hint))&&Object.hasOwn(categories,spec.category)&&Number.isInteger(spec.radius)&&spec.radius>=150&&spec.radius<=3000);
}
const earth='http://www.wikidata.org/entity/Q2';
const types=new Set(['Q11315','Q1440300','Q1440476','Q570116','Q33506','Q12280','Q12518','Q55488','Q928830','Q1248784','Q179700','Q4989906','Q7075','Q15243209','Q174782','Q153562','Q4663385','Q483110','Q57821','Q194195','Q22698']);
const wd=(q)=>'https://www.wikidata.org/w/api.php?'+new URLSearchParams({...q,format:'json',origin:'*'});
export const anchorSearchUrl=anchor=>wd({action:'wbsearchentities',search:clean(anchor),language:'tr',uselang:'tr',type:'item',limit:'8'});
export const anchorEntityUrl=ids=>wd({action:'wbgetentities',ids:ids.filter(x=>/^Q\d+$/.test(x)).slice(0,8).join('|'),props:'claims|labels|descriptions',languages:'tr|en|fr'});
const statements=(row,p)=>row?.claims?.[p]?.filter(c=>c.rank!=='deprecated').map(c=>c.mainsnak?.datavalue?.value).filter(Boolean)??[];
export function anchorRows(search,entities,query){
 const rows=[];
 for(const r of search.slice(0,8)){
  const entity=entities[r.id],classes=statements(entity,'P31').map(x=>x.id);
  if(!/^Q\d+$/.test(r.id)||classes.includes('Q5')||!classes.some(c=>types.has(c)))continue;
  const coords=statements(entity,'P625').filter(x=>x.globe===earth).map(x=>point(x.latitude,x.longitude,'Wikidata')).filter(Boolean);
  if(coords.length!==1)continue;
  rows.push({id:r.id,label:String(entity.labels?.tr?.value??r.label??entity.labels?.en?.value??r.id).slice(0,120),description:String(r.description??'').slice(0,180),url:'https://www.wikidata.org/wiki/'+r.id,osmWays:statements(entity,'P10689').filter(v=>/^\d+$/.test(v)).slice(0,5),osmRelations:statements(entity,'P402').filter(v=>/^\d+$/.test(v)).slice(0,5),...coords[0]});
 }
 return rows.sort((a,b)=>Number(norm(b.label)===norm(query))-Number(norm(a.label)===norm(query)));
}
const alternatives={food:['restoran','restaurant'],cafe:['kafe','café'],park:['park','jardin'],museum:['müze','museum'],library:['kütüphane','library'],station:['istasyon','station'],mall:['avm','mall']};
export function nearbyPlan(anchor,spec){
 if(!validInput(spec)||!point(anchor.lat,anchor.lon,'')||!/^Q\d+$/.test(anchor.id))throw Error('Geçersiz merkez / yarıçap');
 const dy=spec.radius/110500,scale=Math.cos(anchor.lat*Math.PI/180),dx=spec.radius/(110500*scale);
 if(Math.abs(anchor.lat)>85||anchor.lon-dx< -180||anchor.lon+dx>180)throw Error('Bu bölgeyi bu sağlayıcı tarayamıyor.');
 const bbox=[anchor.lon-dx,anchor.lat-dy,anchor.lon+dx,anchor.lat+dy].map(x=>x.toFixed(6)).join(',');
 const fallback=spec.category==='food'&&spec.cuisine?['döner','doner']:alternatives[spec.category];
 return [...new Set([clean(spec.hint),...fallback].filter(Boolean))].slice(0,2).map(q=>{
  const p=new URLSearchParams({q,bbox,limit:'14',lat:String(anchor.lat),lon:String(anchor.lon),zoom:'15'});
  for(const [k,v] of categories[spec.category].tags)p.append('osm_tag',k+':'+v);
  return {query:q,url:'https://photon.komoot.io/api/?'+p};
 });
}
export function photonRows(response){
 if(!Array.isArray(response.features))throw Error('Harita indeksi tamamlayamadı.');
 return response.features.map(f=>{
  const p=f.properties??{},geometry=f.geometry??{};
  const type=({N:'node',W:'way',R:'relation'})[p.osm_type];
  return {type,id:p.osm_id,center:{lon:geometry.coordinates?.[0],lat:geometry.coordinates?.[1]},lat:geometry.coordinates?.[1],lon:geometry.coordinates?.[0],tags:{name:p.name,access:p.access,[p.osm_key]:p.osm_value}};
 });
}
export function km(a,b){
 const rad=Math.PI/180;
 const x=Math.sin((a.lat-b.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((a.lon-b.lon)*rad/2)**2;
 return 12742*Math.asin(Math.sqrt(Math.max(0,Math.min(1,x))));
}
export function nearbyRows(data,anchor,spec,limited=false){
 if(data.remark||!Array.isArray(data.elements))throw Error('Harita servisi tamamlayamadı.');
 const rows=[],seen=new Set(),words=norm(spec.hint).split(' ').filter(w=>w.length>=2).slice(0,8);
 for(const row of data.elements.slice(0,101)){
  const t=row.tags??{}, label=clean(t.name),c=row.type==='node'?row:row.center,p=point(c?.lat,c?.lon,'');
  if(!p||!label||!['node','way','relation'].includes(row.type)||!Number.isSafeInteger(row.id)||row.id<1||!categories[spec.category].tags.some(([k,v])=>t[k]===v)||['private','no'].includes(t.access))continue;
  const url='https://www.openstreetmap.org/'+row.type+'/'+row.id;
  if(seen.has(url))continue;seen.add(url);
  const meters=Math.round(km(anchor,p)*1000);if(meters>spec.radius)continue;
  const name=[label,t['name:tr'],t['name:en'],t.alt_name].filter(Boolean).join(' ');
  const matches=words.filter(w=>token(name,w));const cuisine=clean(t.cuisine);
  const foodMatch=Boolean(spec.cuisine&&[...norm(cuisine).split(' '),...norm(name).split(' ')].some(x=>['doner','donerci'].includes(x)));
  rows.push({...p,label,url,meters,matches,cuisine,foodMatch,score:matches.length*4+(foodMatch?2:0)});
 }
 return {limited,rows:rows.sort((a,b)=>b.score-a.score||a.meters-b.meters||a.url.localeCompare(b.url)).slice(0,12)};
}
