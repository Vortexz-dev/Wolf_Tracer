import {safeUrl} from './core.mjs';
export function doiOf(value){
 let s=String(value??'').trim().replace(/^doi:\s*/i,'');
 if(/^https:\/\/(?:dx\.)?doi\.org\//i.test(s)){
  try{const u=new URL(s);if(u.username||u.password||u.port)return '';s=decodeURIComponent(u.pathname.slice(1));}catch{return '';}
 }
 return /^10\.\d{4,9}\/[a-z0-9._;()+:/-]{1,140}$/i.test(s)?s.toLowerCase():'';
}
export function urlKey(value){
 const safe=safeUrl(value);if(!safe)return '';
 const u=new URL(safe);const doi=doiOf(safe);if(doi)return 'https://doi.org/'+doi;
 u.hash='';for(const k of [...u.searchParams.keys()])if(/^utm_|^(gclid|fbclid)$/i.test(k))u.searchParams.delete(k);
 return u.href;
}
export function consolidate(records){
 const groups=new Map(),out=[];
 for(const c of records){
  const k=urlKey(c.url);
  if(!k){if(c.demo)out.push(c);continue;}
  if(!groups.has(k)){
   const row={...c,facts:[...(c.facts||[])],receipts:[],origins:[]};groups.set(k,row);out.push(row);
  }
  const row=groups.get(k);
  for(const receipt of c.receipts?.length?c.receipts:[{source:c.source,note:c.note}])
   if(!row.receipts.some(x=>x.source===receipt.source&&x.note===receipt.note))row.receipts.push(receipt);
  for(const f of c.facts||[])if(!row.facts.some(x=>x.kind===f.kind&&x.value===f.value))row.facts.push(f);
  for(const value of c.origins?.length?c.origins:[c.origin]){
   const origin=urlKey(value);if(origin&&origin!==k&&!row.origins.includes(origin))row.origins.push(origin);
  }
 }
 return out;
}
export function evidenceLedger(cards){
 const index=new Map(cards.map(c=>[urlKey(c.url),c]).filter(([key])=>key));
 const groups=new Map(), dates=[], rows=[];
 for(const card of cards){
  const url=urlKey(card.url);if(!url)continue;
  const ancestors=new Set([url]);
  let current=card, root=url, status='unlinked';
  while(current){
   const candidates=[...new Set((current.origins?.length?current.origins:[current.origin]).map(urlKey).filter(x=>x&&x!==root))];
   if(candidates.length>1){root='';status='ambiguous';break;}
   if(!candidates.length)break;
   const next=candidates[0];
   if(ancestors.has(next)){root='';status='cycle';break;}
   ancestors.add(next);root=next;status='linked';current=index.get(next);
  }
  const row={url,root,status,title:card.title};rows.push(row);
  if(root){if(!groups.has(root))groups.set(root,[]);groups.get(root).push(row);}
  for(const fact of card.facts||[])if(/^\d{4}(?:$|-\d{2}(?:$|-\d{2}(?:$|T)))/.test(fact.value))
   dates.push({kind:fact.kind,value:fact.value,url,title:card.title});
 }
 dates.sort((a,b)=>a.kind.localeCompare(b.kind,'tr')||a.value.localeCompare(b.value)||a.url.localeCompare(b.url));
 return {lineages:[...groups.entries()].map(([root,members])=>({root,members})),dates,rows};
}
