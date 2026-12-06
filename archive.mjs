// Narrow publisher + section rules keep access links and unrelated personal paths out.
const publishers=new Map([
 ['www.w3.org',[/^\/$/, /^\/TR(?:\/[a-zA-Z0-9_.-]+)*\/?$/]],
 ['www.rfc-editor.org',[/^\/rfc(?:\/(?:rfc\d+(?:\.html|\.txt|\.pdf)?|index\.html))?\/?$/]],
 ['datatracker.ietf.org',[/^\/doc\/(?:html\/)?(?:rfc\d+|draft-[a-z0-9-]+)\/?$/]],
 ['docs.python.org',[/^\/\d(?:\.\d{1,2})?\/(?:library|reference|tutorial|howto|whatsnew|using|installing|distributing|extending|c-api)(?:\/[A-Za-z0-9_.-]+)*\/?$/]],
 ['www.nasa.gov',[/^\/$/, /^\/(?:missions|solar-system|universe|science|image-article)(?:\/[a-zA-Z0-9_.-]+){0,4}\/?$/]],
]);
export function publicArchiveUrl(input){
 const raw=String(input??'').trim();
 if(!raw||raw.length>380||!/^https:\/\//i.test(raw)||/[?#%\\\s]/.test(raw)||/\/\.{1,2}(?:\/|$)/.test(raw))return '';
 try{
  const u=new URL(raw);
  if(u.username||u.password||u.port||!publishers.get(u.hostname)?.some(p=>p.test(u.pathname)))return '';
  return u.href;
 }catch{return '';}
}
function validDay(s){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||s<'1996-01-01')return false;
 const d=new Date(s+'T00:00:00.000Z');
 return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s;
}
export function archivePlan(raw,inputs){
 const url=publicArchiveUrl(raw);if(!url)throw Error('Bu sürüm yalnızca desteklenen kamusal yayıncıların belge bağlantılarını sorgular.');
 const dates=[...new Set(inputs.map(x=>String(x??'').trim()).filter(Boolean))].slice(0,2);
 if(dates.some(d=>!validDay(d)))throw Error('1996 veya sonrasından geçerli bir yıl-ay-gün gir.');
 return (dates.length?dates:['']).map(wanted=>{
  const q=new URLSearchParams({url});
  if(wanted)q.set('timestamp',wanted.replaceAll('-',''));
  return {wanted,url,request:'https://archive.org/wayback/available?'+q};
 });
}
export function parseCapture(data,job){
 if(!data||typeof data.archived_snapshots!=='object'||!data.archived_snapshots||Array.isArray(data.archived_snapshots))throw Error('Arşiv yanıtı okunamadı.');
 const pick=data.archived_snapshots.closest;
 if(!pick){if(Object.keys(data.archived_snapshots).length)throw Error('Beklenmeyen arşiv yanıtı.');return null;}
 if(Array.isArray(pick)||typeof pick!=='object')throw Error('Beklenmeyen arşiv yanıtı.');
 if(pick.available===false)return null;
 if(pick.available!==true||!/^2\d\d$/.test(String(pick.status)))throw Error('Beklenmeyen arşiv yanıtı.');
 const m=/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/.exec(pick.timestamp);
 if(!m)throw Error('Geçersiz yakalama tarihi.');
 const date=m.slice(1,4).join('-'), time=m.slice(4).join(':');
 if(!validDay(date)||m[4]>'23'||m[5]>'59'||m[6]>'59')throw Error('Geçersiz yakalama tarihi.');
 const replay=new URL(pick.url),expected=new URL(job.url);
 if(!['https:','http:'].includes(replay.protocol)||replay.hostname!=='web.archive.org'||replay.username||replay.password||replay.port||replay.search||replay.hash)throw Error('Arşiv oynatma adresi doğrulanamadı.');
 const target=new RegExp('^/web/'+pick.timestamp+'/(https?://.+)$').exec(replay.pathname);
 if(!target)throw Error('Yakalama adresi ve zamanı eşleşmedi.');
 const saved=new URL(target[1]);
 if(saved.hostname!==expected.hostname||saved.pathname!==expected.pathname||saved.username||saved.password||saved.port||saved.search||saved.hash)throw Error('Arşiv farklı bir sayfaya işaret ediyor.');
 return {stamp:pick.timestamp,utc:date+' '+time+' UTC',url:'https://web.archive.org'+replay.pathname,wanted:job.wanted};
}
export function uniqueCaptures(outcomes){
 const groups=new Map();
 for(const r of outcomes){
  if(!r.capture)continue;
  const {stamp,utc,url,wanted}=r.capture;
  if(!groups.has(stamp))groups.set(stamp,{stamp,utc,url,windows:[]});
  const windows=groups.get(stamp).windows;if(!windows.includes(wanted))windows.push(wanted);
 }
 return [...groups.values()].sort((a,b)=>a.stamp.localeCompare(b.stamp));
}
