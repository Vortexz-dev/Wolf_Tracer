import {doiOf} from './ledger.mjs';
import {placeJobs,point,isoCountry} from './places.mjs';
const enc=x=>encodeURIComponent(x);
const snippets=x=>String(x??'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g,' ').trim().slice(0,550);
const date=x=>Array.isArray(x?.['date-parts']?.[0])?x['date-parts'][0].map((v,i)=>i?String(v).padStart(2,'0'):v).join('-'):'';
const metric=(kind,value)=>value?{kind,value:String(value).slice(0,120)}:null;
// Only structured geographic/civic feature types qualify for a coordinate card.
const publicGeoTypes=new Set(['country','state','adm1st','adm2nd','adm3rd','city','isle','mountain','river','waterbody','forest','glacier','pass','airport','railwaystation']);
const media=(name,host,lang)=>({
 name, modes:['place','time','source'],
 placeUrl:q=>'https://'+host+'/w/api.php?'+new URLSearchParams({action:'query',generator:'search',gsrsearch:q,gsrnamespace:'0',gsrlimit:'8',prop:'coordinates|pageprops|pageterms',wbptterms:'description',coprop:'type|country|region',ppprop:'wikibase_item|disambiguation',coprimary:'primary',colimit:'max',format:'json',origin:'*'}),
 placeRows:j=>Object.values(j.query?.pages??{}).sort((a,b)=>(a.index??0)-(b.index??0)).filter(x=>Number.isSafeInteger(x.pageid)&&x.pageprops?.disambiguation===undefined).map(x=>{
  const id=x.pageprops?.wikibase_item, p=x.coordinates?.find(c=>c.primary!==undefined&&c.globe==='earth'&&publicGeoTypes.has(c.type)), coords=point(p?.lat,p?.lon,'Ansiklopedi koordinatı');
  return {title:x.title,url:'https://'+host+'/?curid='+x.pageid,note:x.terms?.description?.[0]??'',key:host+':'+x.pageid,geo:coords?{identity:/^Q\d+$/.test(id??'')?'wd:'+id:host+':'+x.pageid,point:coords,countryCode:p.country}:null};
 }),
 url:q=>'https://'+host+'/w/api.php?'+new URLSearchParams({action:'query',list:'search',srsearch:q,srlimit:'6',srprop:'snippet',format:'json',origin:'*'}),
 rows:j=>(j.query?.search??[]).filter(x=>Number.isSafeInteger(x.pageid)).map(x=>({title:x.title,url:'https://'+host+'/?curid='+x.pageid,note:snippets(x.snippet),key:host+':'+x.pageid,lang}))
});
export const PROVIDERS={
 tr:media('Wikipedia TR','tr.wikipedia.org','tr'),
 en:media('Wikipedia EN','en.wikipedia.org','en'),
 wikidata:{name:'Wikidata',modes:['place','time','source'],url:q=>'https://www.wikidata.org/w/api.php?'+new URLSearchParams({action:'wbsearchentities',search:q,language:'tr',uselang:'tr',type:'item',limit:'6',format:'json',origin:'*'}),
 rows:j=>(j.search??[]).filter(x=>/^Q\d+$/.test(x.id)).map(x=>({title:x.label,url:'https://www.wikidata.org/wiki/'+x.id,note:snippets(x.description),key:'wd:'+x.id}))},
 commons:{name:'Wikimedia Commons',modes:['place','time','source'],url:q=>'https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',generator:'search',gsrsearch:q,gsrnamespace:'6',gsrlimit:'6',prop:'imageinfo|info',inprop:'url',iiprop:'timestamp|extmetadata',format:'json',origin:'*'}),
 rows:j=>Object.values(j.query?.pages??{}).map(x=>{const i=x.imageinfo?.[0]??{},em=i.extmetadata??{};return {title:x.title,url:x.fullurl,note:snippets(em.ImageDescription?.value),key:'commons:'+x.pageid,facts:[metric('Dosya yükleme / sürüm',i.timestamp),metric('Medya tarih alanı',snippets(em.DateTimeOriginal?.value)),metric('Lisans',snippets(em.LicenseShortName?.value))].filter(Boolean)};})},
 crossref:{name:'Crossref',modes:['time','source'],url:q=>'https://api.crossref.org/works?'+new URLSearchParams({query:q,rows:'6',select:'DOI,title,publisher,published,type,container-title'}),
 rows:j=>(j.message?.items??(j.message?.DOI?[j.message]:[])).filter(x=>doiOf(x.DOI)).map(x=>({title:x.title?.[0],url:'https://doi.org/'+doiOf(x.DOI),note:[x.publisher,x['container-title']?.[0],x.type].filter(Boolean).join(' · '),key:'doi:'+doiOf(x.DOI),facts:[metric('DOI',doiOf(x.DOI)),metric('Bibliyografik yayın tarihi',date(x.published)),metric('Çevrimiçi yayın tarihi',date(x['published-online'])),metric('Basılı yayın tarihi',date(x['published-print']))].filter(Boolean)}))},
 books:{name:'Open Library',modes:['source','time'],url:q=>'https://openlibrary.org/search.json?'+new URLSearchParams({q,limit:'6',fields:'title,key,first_publish_year,publisher'}),
 rows:j=>(j.docs??[]).filter(x=>/^\/works\/OL\d+W$/.test(x.key??'')).map(x=>({title:x.title,url:'https://openlibrary.org'+x.key,note:(x.publisher??[]).slice(0,3).join(' · '),key:'ol:'+x.key,facts:[metric('Katalogdaki ilk yayın yılı',x.first_publish_year)].filter(Boolean)}))},
 archive:{name:'Internet Archive',modes:['time','source'],url:q=>'https://archive.org/advancedsearch.php?'+new URLSearchParams([['q','title:("' + q.replace(/["\\]/g,'') + '")'],['fl[]','identifier'],['fl[]','title'],['fl[]','date'],['fl[]','mediatype'],['rows','6'],['output','json']]),
 rows:j=>(j.response?.docs??[]).filter(x=>/^[a-zA-Z0-9._-]+$/.test(x.identifier??'')).map(x=>({title:x.title,url:'https://archive.org/details/'+x.identifier,note:x.mediatype??'',key:'ia:'+x.identifier,facts:[metric('Arşiv katalog tarihi',x.date)].filter(Boolean)}))},
 openverse:{name:'Openverse',modes:['place','source'],url:q=>'https://api.openverse.org/v1/images/?'+new URLSearchParams({q,page_size:'6'}),
 rows:j=>(j.results??[]).map(x=>({title:x.title,url:x.foreign_landing_url,note:['Açık lisanslı görsel',x.provider].filter(Boolean).join(' · '),key:'ov:'+x.id,facts:[metric('Lisans',x.license)].filter(Boolean)}))},
 geo:{name:'Open-Meteo / GeoNames',modes:['place'],url:(q,country)=>'https://geocoding-api.open-meteo.com/v1/search?'+new URLSearchParams({name:q,count:'6',language:'tr',format:'json',...(country?{countryCode:country}:{})}),
 rows:j=>(j.results??[]).filter(x=>Number.isSafeInteger(x.id)&&/^[PATH]/.test(x.feature_code??'')&&point(x.latitude,x.longitude,'')).map(x=>{
  const p=point(x.latitude,x.longitude,x.feature_code.startsWith('P')?'Yerleşim merkezi':'Coğrafi kayıt noktası');
  const admin=[...new Set([x.admin4,x.admin3,x.admin2,x.admin1].filter(Boolean))];
  return {title:x.name,url:'https://www.geonames.org/'+x.id,note:[...admin,x.country].filter(Boolean).join(' · '),key:'geo:'+x.id,geo:{identity:'geo:'+x.id,point:p,admin,country:x.country,countryCode:x.country_code},facts:[metric(p.kind,p.lat.toFixed(4)+', '+p.lon.toFixed(4))]};
 })}
};
export function selectedProviders(mode,depth){
 const entries=Object.entries(PROVIDERS).filter(([,p])=>p.modes.includes(mode));
 return depth==='deep'?entries:entries.filter(([k])=>!['en','books'].includes(k));
}
export function planScans(mode,depth,queries,doi='',place={}){
 const key=mode==='source'?doiOf(doi):'';
 if(key)return [{id:'crossref',name:'Crossref · tam DOI',q:key,url:'https://api.crossref.org/works/'+enc(key),exact:true}];
 if(mode==='place'){
  const {base,queries:variants}=placeJobs(Object.keys(place).length?place:{name:queries[0]},depth);
  if(!base)return [];
  return selectedProviders(mode,depth).flatMap(([id,p])=>{
   if(id==='geo'){
    const baseJob={id,name:p.name,q:base,url:p.url(base)};
    const country=isoCountry(place.country), region=place.name&&place.region?.trim();
    if(!country&&!region)return [baseJob];
    const scoped=region?(base+', '+region).slice(0,170):base;
    return [baseJob,{id,name:p.name,q:scoped+(country?' · '+country:''),url:p.url(scoped,country)}];
   }
   const list=p.placeUrl?variants.slice(0,depth==='deep'?4:2):id==='wikidata'?[base]:variants.slice(0,depth==='deep'?2:1);
   return list.map(q=>({id,name:p.name,q,url:(p.placeUrl??p.url)(q),place:Boolean(p.placeUrl)}));
  });
 }
 return selectedProviders(mode,depth).flatMap(([id,p])=>queries.slice(0,depth==='deep'&&!['geo','openverse','archive'].includes(id)?2:1).map(q=>({id,name:p.name,q,url:p.url(q)})));
}
export async function requestScan(job,parent,fetcher=fetch){
 const signal=AbortSignal.any([parent,AbortSignal.timeout(9500)]);
 const r=await fetcher(job.url,{signal,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});
 if(job.exact&&r.status===404)return [];
 if(!r.ok)throw Error('HTTP '+r.status);
 const j=await r.json();
 if(j.error||j.errors)throw Error('Sağlayıcı sorguyu reddetti');
 return (job.place?PROVIDERS[job.id].placeRows:PROVIDERS[job.id].rows)(j).filter(x=>!job.exact||x.key==='doi:'+job.q).slice(0,job.place?8:6).map(x=>({...x,title:String(x.title??'Başlıksız').slice(0,220),note:snippets(x.note),source:job.name,provider:job.id,evidence:{}}));
}
export async function runQueue(jobs,fetchOne,signal,change,limit=3){
 let next=0,finished=0;const results=[], fail=[];
 await Promise.all(Array.from({length:Math.min(jobs.length,limit)},async()=>{
  while(!signal.aborted){
   const i=next++,job=jobs[i];if(!job)return;
   change?.({job,state:'running',finished,total:jobs.length});
   try{const rows=await fetchOne(job,signal);if(!signal.aborted){results[i]=rows;change?.({job,state:rows.length?'complete':'empty',count:rows.length,finished:++finished,total:jobs.length});}}
   catch(e){if(!signal.aborted){fail.push(job.id);change?.({job,state:'failed',error:e.message,finished:++finished,total:jobs.length});}}
  }
 }));
 return {results:results.flat(),fail,finished,aborted:signal.aborted};
}

