import {archivePlan,parseCapture,uniqueCaptures} from './archive.mjs';
const get=id=>document.getElementById(id);
const el=(tag,label)=>{const x=document.createElement(tag);if(label)x.textContent=label;return x;};
export function installArchive(){
 const panel=get('archive-desk'),input=get('archive-url'),picks=[get('archive-date-a'),get('archive-date-b')],start=get('archive-go'),out=get('archive-out'),status=get('archive-status');
 let current,last=0;
 const say=t=>{status.textContent=t;};
 for(const i of [input,...picks])i.addEventListener('input',()=>{current?.abort();out.replaceChildren();say('');});
 start.onclick=async()=>{
  if(current)return;
  let plan;try{plan=archivePlan(input.value,picks.map(x=>x.value));}catch(e){say(e.message);return;}
  if(Date.now()-last<4200){say('Yeni sorgudan önce birkaç saniye bekle.');return;}
  const job=new AbortController();current=job;last=Date.now();out.replaceChildren();start.disabled=true;say('Arşiv sorgulanıyor…');const outcomes=[];
  try{
   for(const j of plan){
    let r;
    try{
     r=await fetch(j.request,{signal:AbortSignal.any([job.signal,AbortSignal.timeout(10000)]),redirect:'error',credentials:'omit',referrerPolicy:'no-referrer'});
     if(!r.ok)throw Error();
     const capture=parseCapture(await r.json(),j);
     outcomes.push({wanted:j.wanted,capture,state:capture?'found':'empty'});
    }catch{if(job.signal.aborted)return;outcomes.push({wanted:j.wanted,state:'failed'});if(r?.status===429||r?.status===403)break;}
   }
   if(job.signal.aborted)return;
   const records=uniqueCaptures(outcomes);
   say(records.length?records.length+' farklı arşiv yakalaması.':outcomes.some(r=>r.state==='failed')?'Arşiv sorgusu tamamlanamadı.':'Arşiv bu sorgu için kayıt döndürmedi.');
   const trace=el('ul');
   for(const q of plan){
    const found=outcomes.find(r=>r.wanted===q.wanted);const state=found?.state;
    trace.append(el('li',(q.wanted||'Tarih girilmedi')+' · '+({empty:'kayıt dönmedi',found:'yakalama bulundu',failed:'servis hatası'}[state]??'çalıştırılmadı')));
   }out.append(trace);
   for(const c of records){
    const row=el('article'), h=el('h3','En yakın arşiv yakalaması · '+c.utc), a=el('a','Yakalamayı aç ↗');
    row.className='candidate';a.href=c.url;a.target='_blank';a.rel='noopener noreferrer';
    row.append(h,el('p','Aranan tarih: '+c.windows.map(x=>x||'belirtilmedi').join(' · ')));
    if(c.windows.some(x=>x&&x!==c.utc.slice(0,10)))row.append(el('p','Yakalama günü aranan tarihten farklı.'));
    row.append(a);out.append(row);
   }
  }finally{if(current===job)current=null;start.disabled=false;}
 };
 return visible=>{panel.hidden=!visible;if(!visible){current?.abort();input.value='';for(const d of picks)d.value='';out.replaceChildren();say('');}};
}
