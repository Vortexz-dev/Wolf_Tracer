import {norm,safeUrl} from './core.mjs';
const tidy=v=>String(v??'').trim();
const has=(text,term)=>Boolean(norm(term))&&(' '+norm(text)+' ').includes(' '+norm(term)+' ');
export const isoCountry=v=>{const code=tidy(v).toUpperCase();return /^[A-Z]{2}$/.test(code)&&new Intl.DisplayNames('en',{type:'region',fallback:'none'}).of(code)?code:'';};
const clueOrder=['sign','style','terrain','event','transport','surface','layout','language'];

// Keep the unqualified baseline: a regional hint can be wrong.
export function placeJobs(data,depth){
 const name=tidy(data.name),area=[data.region,data.country].map(tidy).filter(Boolean);
 const base=name||tidy(data.sign)||area[0]||clueOrder.map(k=>tidy(data[k])).find(Boolean);
 if(!base)return {base:'',queries:[]};
 const clues=clueOrder.map(k=>tidy(data[k])).filter(x=>x&&norm(x)!==norm(base));
 const join=(...values)=>[...new Set(values.filter(Boolean))].join(' ').slice(0,145);
 return {base:join(base),queries:[...new Set([join(base,...area),join(base),
  ...(depth==='deep'?clues.slice(0,4).map(v=>join(base,v,...area)):[])])]};
}

export function point(lat,lon,kind){
 return Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180?{lat,lon,kind}:null;
}
const mentionFields=['name','sign','style','terrain','event','transport','surface','layout','language','region','country'];
const countryNames=(row)=>{
 const code=row.geo?.countryCode;
 if(!/^[A-Z]{2}$/.test(code??''))return [];
 return [code,row.geo.country,...['tr','en'].map(l=>new Intl.DisplayNames(l,{type:'region',fallback:'none'}).of(code))].filter(Boolean);
};
function signs(row,data){
 const result=[];
 const text=[row.title,row.note].filter(Boolean).join(' ');
 for(const field of mentionFields){
  const value=tidy(data[field]);if(!norm(value))continue;
  const regions=row.geo?.admin??[];
  const countries=countryNames(row);
  let record=null;
  if(field==='name'&&norm(row.title)===norm(value))record={state:'match',kind:'Tam başlık',detail:row.title};
  else if(field==='region'&&regions.some(x=>norm(x)===norm(value)))record={state:'match',kind:'İdari alan',detail:regions.find(x=>norm(x)===norm(value))};
  else if(field==='country'&&countries.some(x=>norm(x)===norm(value)))record={state:'match',kind:'Ülke alanı',detail:row.geo.country||row.geo.countryCode};
  else if(field==='country'&&countries.length&&isoCountry(value)&&isoCountry(value)!==row.geo.countryCode)record={state:'conflict',kind:'Farklı ülke kodu',detail:row.geo.countryCode};
  else if(has(text,value))record={state:'mention',kind:'Metin izi',detail:value};
  if(record)result.push({...record,field,url:row.url});
 }
 return result;
}
export function publicPlaces(records,data){
 const groups=new Map();
 for(const row of records){
  const key=row.geo?.identity;
  if(!safeUrl(row.url)||!key||!row.geo.point)continue;
  if(!groups.has(key))groups.set(key,{key,title:row.title,rows:new Map()});
  const g=groups.get(key);
  if(!g.rows.has(row.url))g.rows.set(row.url,row);
 }
 return [...groups.values()].map(g=>{
  const rows=[...g.rows.values()].sort((a,b)=>Number(norm(b.title)===norm(data.name))-Number(norm(a.title)===norm(data.name))||a.url.localeCompare(b.url));
  const evidence=rows.flatMap(r=>signs(r,data));
  const fieldsFor=state=>new Set(evidence.filter(x=>x.state===state).map(x=>x.field));
  const matches=fieldsFor('match'),conflicts=fieldsFor('conflict'),mentions=fieldsFor('mention');
  for(const key of matches)mentions.delete(key);
  const coordinates=rows.map(r=>({url:r.url,source:r.source,title:r.title,...r.geo.point,
   location:[...new Set([...(r.geo.admin??[]),r.geo.country].filter(Boolean))].join(' · ')}));
  const divergent=coordinates.some((a,i)=>coordinates.slice(i+1).some(b=>{
   const rad=Math.PI/180;
   const h=Math.sin((a.lat-b.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((a.lon-b.lon)*rad/2)**2;
   return 12742*Math.asin(Math.sqrt(Math.min(1,Math.max(0,h))))>2;
  }));
  return {key:g.key,title:rows[0].title,evidence,coordinates,divergent,rank:(matches.has('name')?5:0)+(matches.has('region')?4:0)+(matches.has('country')?4:0)-conflicts.size*8+Math.min(2,mentions.size)};
 }).sort((a,b)=>b.rank-a.rank||a.title.localeCompare(b.title,'tr')||a.key.localeCompare(b.key));
}
