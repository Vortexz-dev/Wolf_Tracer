import {validInput,nearbyPlan,categories} from './nearby.mjs';

export const outcomes={found:'Kayıt döndü',empty:'Boş yanıt',failed:'Sorgu denendi, geçerli yanıt yok',skipped:'Gönderilmedi'};
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const outcome=r=>{
 const returned=count(r?.count);
 return {state:r?.ok?(returned?'found':'empty'):r?'failed':'skipped',returned};
};

export function mapReceipt({anchor,spec,foundation,attempts,nearby}){
 if(!validInput(spec)||anchor.url!=='https://www.wikidata.org/wiki/'+anchor.id)throw Error('Geçersiz araştırma kaydı');
 const plan=nearbyPlan(anchor,spec);
 const termsSent=plan.filter((_,i)=>attempts[i]);
 const searches=plan.map((job,i)=>{
  const safe=new URL(job.url);
  const a=attempts[i], result=outcome(a);
  return {source:'Photon / OpenStreetMap',family:'openstreetmap',query:a?job.query:null,
   purpose:job.query===spec.hint.trim()?'ad_ipucu':'kategori_veya_yemek_ipucu',
   area:a?safe.searchParams.get('bbox').split(',').map(Number):null,
   tags:a?safe.searchParams.getAll('osm_tag'):[],...result};
 });
 const hits=(nearby.rows??[]).filter(r=>/^https:\/\/www\.openstreetmap\.org\/(?:node|way|relation)\/\d+$/.test(r.url)).map(r=>({
  title:r.label,url:r.url,sourceFamily:'openstreetmap',meters:r.meters,
  nameEvidence:spec.hint.trim()?(r.matches.length?'word_match':'not_supported'):'not_entered',
  matchedWords:[...r.matches],
  cuisineEvidence:spec.cuisine?(r.foodMatch?'word_match':'not_supported'):'not_entered'
 }));
 return {
  version:1, investigation:'public_place_nearby', generatedUtc:new Date().toISOString(), scope:'map_search_after_anchor_selected',
  anchor:{label:anchor.label,url:anchor.url,coordinates:[anchor.lat,anchor.lon],sourceFamily:'wikidata',selection:'user_selected'},
  radius:{meters:spec.radius,method:'straight_line',notTravelTime:true},
  anchorQueries:[
   {source:'Wikidata',type:'name_lookup',query:foundation?.lookup?spec.anchor.trim().slice(0,100):null,...outcome(foundation?.lookup)},
   {source:'Wikidata',type:'entity_points',ids:foundation?.entities?[...foundation.entities.ids].filter(x=>/^Q\d+$/.test(x)).slice(0,8):[],...outcome(foundation?.entities)}
  ],
  mapQueries:searches, localComparison:{
   nameUsed:Boolean(spec.hint.trim()),usedInMapQuery:termsSent.some(q=>q.query===spec.hint.trim()),
   cuisineUsed:Boolean(spec.cuisine),category:categories[spec.category].label,
   candidateScope:'results within radius after category filtering and deduplication',
   upstreamLimitReached:Boolean(nearby.limited)
  },
  evidence:{candidateSourceFamilies:hits.length?['openstreetmap']:[],queryCountIsNotCorroboration:true,candidates:hits},
  omitted:['raw_text','private_notes','credentials']
 };
}
