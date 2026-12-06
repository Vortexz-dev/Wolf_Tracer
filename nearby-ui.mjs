import {categories,parseNearby,validInput,rangeForWalk,anchorSearchUrl,anchorEntityUrl,anchorRows,nearbyPlan,nearbyRows,photonRows} from './nearby.mjs';
import {mapReceipt,outcomes} from './receipt.mjs';
const get=id=>document.getElementById(id);
const el=(tag,label)=>{const e=document.createElement(tag);if(label)e.textContent=label;return e;};
const link=(label,href)=>{const a=el('a',label);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a;};

export function installNearby(){
 const panel=get('nearby'), input=get('nearby-input'), anchor=get('nearby-anchor'), hint=get('nearby-hint'), type=get('nearby-type'), radius=get('nearby-radius'), status=get('nearby-status'), picks=get('nearby-picks'), output=get('nearby-output'), resolve=get('nearby-resolve'), start=get('nearby-start');
 let key='',chosen,cuisine='',current,last=0,foundation=null;
 const say=text=>{status.textContent=text;};
 const clear=()=>{key='';chosen=null;foundation=null;picks.replaceChildren();output.replaceChildren();start.disabled=true;};
 const builder=()=>({anchor:anchor.value,hint:hint.value,category:type.value,radius:Number(radius.value),cuisine});
 async function fetchJson(url,signal){
  const r=await fetch(url,{signal:AbortSignal.any([signal,AbortSignal.timeout(9000)]),credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
  if(!r.ok)throw Object.assign(Error('HTTP '+r.status),{status:r.status});
  const j=await r.json();
  if(j.error)throw Error('response');return j;
 }
 for(const [id,{label}] of Object.entries(categories)){const o=el('option',label);o.value=id;type.append(o);}
 get('nearby-parse').onclick=()=>{
  current?.abort();
  const parts=parseNearby(input.value);clear();cuisine='';
  if(!parts){say('Bu cümleden yer, dakika ve işletme türünü güvenle ayıramadım. Aşağıdaki alanları doldurabilirsin.');return;}
  anchor.value=parts.anchor;hint.value=parts.hint;type.value=parts.category;cuisine=parts.cuisine;
  const walk=parts.mode==='walk'?rangeForWalk(parts.minutes):0;
  radius.value=walk>=150?String(walk):'';
  say(walk>=150?'Yürüyüş ipucu '+walk+' m kuş uçuşu tarama sınırına çevrildi; gerçek rota değil.':'Ulaşım türü belli değil veya süre sınır dışında. Metre cinsinden tarama yarıçapını seç.');
 };
 anchor.addEventListener('input',()=>{current?.abort();clear();});
 hint.addEventListener('input',()=>{cuisine='';current?.abort();output.replaceChildren();});
 for(const field of [type,radius])field.addEventListener('change',()=>{current?.abort();output.replaceChildren();});
 resolve.onclick=async()=>{
  if(current)return;
  if(!validInput(builder())){say('Kamusal bir merkez, yer türü ve 150–3000 m yarıçap gir. URL ve iletişim bilgisi ekleme.');return;}
  clear();const phrase=anchor.value.trim(),job=new AbortController();current=job;resolve.disabled=true;say('Kamusal merkez aranıyor…');
  try{
   const r=await fetchJson(anchorSearchUrl(phrase),job.signal),search=(r.search??[]).filter(x=>/^Q\d+$/.test(x.id)).slice(0,8);
   const ids=search.map(x=>x.id), entityResponse=ids.length?await fetchJson(anchorEntityUrl(ids),job.signal):null;
   const entities=entityResponse?.entities??{}, rows=anchorRows(search,entities,phrase);
   if(job.signal.aborted)return;
   key=phrase;
   foundation={lookup:{ok:true,count:search.length},entities:entityResponse?{ids,ok:true,count:Object.values(entities).filter(x=>x?.missing===undefined).length}:null};
   if(!rows.length){say('Doğrulanabilir kamusal merkez bulunmadı. Daha belirgin bir merkez adı dene.');return;}
   say('Aramayı başlatmadan önce doğru merkezi seç.');
   for(const row of rows){
    const item=el('div'),btn=el('button',row.label);btn.type='button';btn.className='muted';btn.setAttribute('aria-pressed','false');
    btn.onclick=()=>{current?.abort();chosen=row;output.replaceChildren();for(const other of picks.querySelectorAll('button'))other.setAttribute('aria-pressed',String(other===btn));start.disabled=false;say('Merkez: '+row.label);};
    item.append(btn,document.createTextNode(' '),link('Wikidata',row.url),el('p',row.description));picks.append(item);
   }
  }catch{if(!job.signal.aborted)say('Merkez servisi yanıt vermedi. Bu, yerin kaydı olmadığı anlamına gelmez.');}
  finally{if(current===job)current=null;resolve.disabled=false;}
 };
 start.onclick=async()=>{
  if(current||!chosen||key!==anchor.value.trim())return;
  const spec=builder();if(!validInput(spec)){say('Yer türünü ve 150–3000 m yarıçapı kontrol et.');return;}
  if(Date.now()-last<5000){say('Yeni bir sorgudan önce birkaç saniye bekle.');return;}
  const selected=chosen,job=new AbortController();current=job;last=Date.now();output.replaceChildren();start.disabled=true;say('Seçilen merkezin çevresindeki açık harita kaydı aranıyor…');
  try{
   const queries=nearbyPlan(selected,spec),attempts=[];let rows=[],limited=false;
   for(const q of queries){
    try{
     const result=photonRows(await fetchJson(q.url,job.signal));attempts.push({ok:true,count:result.length});rows.push(...result);limited||=result.length>=14;
    }catch(e){if(job.signal.aborted)return;attempts.push({ok:false});if(e.status===429||e.status===403)break;}
   }
   if(job.signal.aborted||chosen!==selected)return;
   const nearby=nearbyRows({elements:rows},selected,spec,limited);
   say(!attempts.some(t=>t.ok)?'Harita servisi yanıt vermedi.':nearby.rows.length?nearby.rows.length+' aday · '+spec.radius+' m kuş uçuşu sınırı.':'Bu harita indeksinde bu ipuçlarıyla aday dönmedi. Başka bir yazım veya yarıçap deneyebilirsin.');
   const receipt=mapReceipt({anchor:selected,spec,foundation,attempts,nearby});
   const audit=el('details');audit.className='evidence-desk';audit.append(el('summary','Sorgu makbuzu'));
   const events=el('ol');
   for(const row of [...receipt.anchorQueries,...receipt.mapQueries]){
    events.append(el('li',row.source+' · '+(row.query||row.ids?.join(', ')||'sorgu yok')+' · '+outcomes[row.state]+(row.returned?' ('+row.returned+' ham kayıt)':'')));
   }
   const button=el('button','Makbuzu indir (JSON)');button.type='button';button.className='muted';
   button.onclick=()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify(receipt,null,2)],{type:'application/json'}));
    const a=el('a');a.href=url;a.download='Wolf_Tracer-cevre-makbuzu.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
   };
   audit.append(events,el('p','Photon sorguları aynı harita indeksini kullanır; ayrı teyit sayılmaz.'),el('p','JSON, gönderilmeye çalışılan sorgu terimlerini içerir. Paylaşmadan önce kontrol et.'),button);
   if(limited)audit.append(el('p','En az bir sorgu servis sonuç sınırına ulaştı.'));
   output.append(audit);
   for(const row of nearby.rows){
    const article=el('article'), h=el('h3');h.append(link(row.label,row.url));article.className='candidate';
    const detail=el('p',row.meters.toLocaleString('tr-TR')+' m kuş uçuşu · '+categories[spec.category].label);detail.className='metric';
    article.append(h,detail,el('p',row.matches.length?'Ad ipucu: '+row.matches.join(', '):spec.hint?'Ad ipucu kayıtta desteklenmedi.':'İşletme/yer türüyle bulundu.'));
    if(spec.cuisine)article.append(el('p',row.foodMatch?'Döner: kayıt adında geçiyor.':'Döner ipucu kaynakta doğrulanmadı.'));
    output.append(article);
   }
  }catch{if(!job.signal.aborted)say('Çevre sorgusu tamamlanamadı.');}
  finally{if(current===job)current=null;start.disabled=!chosen;}
 };
 return on=>{panel.hidden=!on;if(!on){current?.abort();clear();}};
}
