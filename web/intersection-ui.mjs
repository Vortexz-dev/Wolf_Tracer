import {categories,validInput,anchorRows,anchorSearchUrl,anchorEntityUrl,photonRows} from './nearby.mjs';
import {intersectionPlan,narrowCandidates,lensLimit} from './intersection.mjs';
const get=id=>document.getElementById(id);
const el=(tag,label)=>{const e=document.createElement(tag);if(label)e.textContent=label;return e;};
const link=(label,url)=>{const a=el('a',label);a.href=url;a.rel='noopener noreferrer';a.target='_blank';return a;};
const meters=n=>Math.round(n).toLocaleString('tr-TR')+' m';

export function installIntersection(){
 const panel=get('intersection'), names=[get('lens-a'),get('lens-b')], sizes=[get('lens-ra'),get('lens-rb')], lists=[get('lens-pick-a'),get('lens-pick-b')],
 type=get('lens-kind'), resolve=get('lens-resolve'), start=get('lens-go'), message=get('lens-status'), out=get('lens-out');
 let chosen=[null,null],active,last=0;
 const say=s=>{message.textContent=s;};
 const clear=()=>{chosen=[null,null];for(const list of lists)list.replaceChildren();out.replaceChildren();start.disabled=true;};
 const setButtons=()=>{resolve.disabled=Boolean(active);start.disabled=Boolean(active)||!chosen.every(Boolean);};
 const form=()=>({anchors:names.map(x=>x.value.trim()),r:sizes.map(x=>Number(x.value)),category:type.value});
 const accepted=f=>f.anchors.every((anchor,i)=>validInput({anchor,radius:f.r[i],category:f.category,hint:''}));
 const stop=()=>{active?.abort();active=null;setButtons();};
 for(const [key,c] of Object.entries(categories)){const item=el('option',c.label);item.value=key;type.append(item);}
 async function getJSON(url,signal){
  const r=await fetch(url,{signal:AbortSignal.any([signal,AbortSignal.timeout(9000)]),credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
  if(!r.ok)throw Object.assign(Error('HTTP '+r.status),{status:r.status});
  const j=await r.json();
  if(!j||j.error)throw Error('Yanıt okunamadı.');
  return j;
 }
 for(const field of names)field.addEventListener('input',()=>{stop();clear();say('');});
 for(const field of [...sizes,type])field.addEventListener('input',()=>{stop();out.replaceChildren();say('');});
 resolve.onclick=async()=>{
  if(active)return;const f=form();
  if(!accepted(f)){say('İki kamusal merkez, yer türü ve 150–3000 m yarıçap gir.');return;}
  clear();const job=new AbortController();active=job;setButtons();say('Kamusal merkezler Wikidata’da aranıyor…');
  try{
   const searches=await Promise.all(f.anchors.map(a=>getJSON(anchorSearchUrl(a),job.signal).then(j=>{
    if(!Array.isArray(j.search))throw Error('Geçersiz merkez yanıtı.');
    return j.search.filter(x=>/^Q\d+$/.test(x.id)).slice(0,4);
   })));
   const ids=[...new Set(searches.flatMap(s=>s.map(r=>r.id)))];
   const entities=ids.length?(await getJSON(anchorEntityUrl(ids),job.signal)).entities??{}:{};
   if(job.signal.aborted)return;
   const found=searches.map((s,i)=>anchorRows(s,entities,f.anchors[i]));
   found.forEach((rows,i)=>{
    if(!rows.length){lists[i].append(el('p','Doğrulanabilir kamusal merkez bulunmadı.'));return;}
    for(const a of rows){
     const row=el('div'), button=el('button',a.label);button.type='button';button.className='muted';button.setAttribute('aria-pressed','false');
     button.onclick=()=>{stop();chosen[i]=a;out.replaceChildren();for(const btn of lists[i].querySelectorAll('button'))btn.setAttribute('aria-pressed',String(btn===button));setButtons();say(chosen.every(Boolean)?'İki merkez de seçildi.':'Diğer merkezi de seç.');};
     row.append(button,document.createTextNode(' '),link('Wikidata',a.url));
     if(a.description)row.append(el('p',a.description));lists[i].append(row);
    }
   });
   say(found.every(x=>x.length)?'Her alandan bir merkez seç.':'Merkezlerden en az biri doğrulanamadı.');
  }catch{if(!job.signal.aborted)say('Merkez servisine ulaşılamadı veya yanıt eksik.');}
  finally{if(active===job){active=null;setButtons();}}
 };
 start.onclick=async()=>{
  if(active||!chosen.every(Boolean))return;
  const f=form(),[a,b]=chosen,[ra,rb]=f.r;let plan;
  try{if(!accepted(f))throw Error('Yer türünü ve iki yarıçapı kontrol et.');plan=intersectionPlan(a,b,ra,rb,f.category);}catch(e){out.replaceChildren();say(e.message);return;}
  out.replaceChildren();
  if(!plan.overlap){say('İki arama alanı kesişmiyor. Harita servisine istek gönderilmedi.');return;}
  if(Date.now()-last<5000){say('Yeni sorgudan önce birkaç saniye bekle.');return;}
  const job=new AbortController();active=job;last=Date.now();setButtons();say('Hedef adı olmadan kesişim alanı taranıyor…');
  const sets=[],attempts=[];
  try{
   for(const query of plan.queries){
    try{
     const rows=photonRows(await getJSON(query.url,job.signal));sets.push(rows);attempts.push({filter:query.filter,state:rows.length?'Kayıt döndü':'Boş yanıt',count:rows.length});
    }catch(e){if(job.signal.aborted)return;attempts.push({filter:query.filter,state:'Servis hatası'});if(e.status===429||e.status===403)break;}
   }
   if(job.signal.aborted)return;
   const found=narrowCandidates(sets.flat(),a,b,ra,rb,f.category);
   say(found.length?found.length+' aday iki sınırı da karşılıyor.':sets.length?'Bu indekste iki sınırı da karşılayan kayıt dönmedi.':'Harita indeksi geçerli yanıt vermedi.');
   const d=el('details');d.className='evidence-desk';
   d.append(el('summary','Arama sınırları ve kaynak'));
   const limits=el('ul');
   for(const [item,n] of [[a,ra],[b,rb]]){const li=el('li');li.append(link(item.label,item.url),document.createTextNode(' · '+meters(n)+' kuş uçuşu sınır'));limits.append(li);}
   const trace=el('ul');for(const q of plan.queries){const r=attempts.find(o=>o.filter===q.filter);trace.append(el('li',q.filter+' · '+(r?.state??'Gönderilmedi')+(r?.count?' ('+r.count+' ham kayıt)':'')));}
   d.append(limits,trace,el('p','Tek indeks: Photon / OpenStreetMap. Adayların erişime açık olduğu doğrulanmadı. Boş yanıt, bölgede böyle bir yer olmadığını kanıtlamaz.'));
   if(sets.some(x=>x.length>=lensLimit))d.append(el('p','En az bir kategori sorgusu sonuç sınırına ulaştı.'));
   const save=el('button','Kesişim kanıtını indir (JSON)');save.type='button';save.className='muted';
   save.onclick=()=>{
    const record={kind:'public_place_intersection',targetNameSearched:false,method:'straight_line',
     anchors:[[a,ra],[b,rb]].map(([x,r])=>({name:x.label,source:x.url,lat:x.lat,lon:x.lon,radiusMeters:r})),
     category:f.category,source:'Photon / OpenStreetMap',sourceIndependence:'single_index',bbox:plan.bbox,
     searches:plan.queries.map(q=>attempts.find(x=>x.filter===q.filter)??{filter:q.filter,state:'Gönderilmedi'}),candidates:found};
    const url=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}));
    const dl=el('a');dl.download='Wolf_Tracer-kesisim-kaniti.json';dl.href=url;dl.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
   };
   d.append(save);
   if(attempts.some(r=>r.state==='Servis hatası'))d.open=true;out.append(d);
   for(const row of found){
    const card=el('article'),h=el('h3');card.className='candidate';h.append(link(row.name,row.url));
    card.append(h,el('p',a.label+': '+meters(row.d1)+' kuş uçuşu'),el('p',b.label+': '+meters(row.d2)+' kuş uçuşu'));out.append(card);
   }
  }finally{if(active===job){active=null;setButtons();}}
 };
 return on=>{panel.hidden=!on;if(!on){stop();clear();}};
}
