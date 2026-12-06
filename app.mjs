import {MODES,DEMOS,STATES,criteria,score,queryPlan,mergeSources,safeUrl,compare} from "./core.mjs";
import {selectedProviders,planScans,requestScan,runQueue} from './providers.mjs';
import {KONAK_INPUT,KONAK_SOURCES,evidenceRoots,provisional} from './provenance.mjs';
const $ = id=>document.getElementById(id);
function el(tag,content,cls){const e=document.createElement(tag);if(content!==undefined)e.textContent=content;if(cls)e.className=cls;return e;}
function link(label,url){const a=el('a',label);a.href=url;a.target='_blank';a.rel='noreferrer noopener';return a;}
let mode='person', example=false, active, cards=[], rules=[], manual=[], snapshot={}, aiReady=false, aiRows=[];
const drafts={};
let engine=null,engineCap={};
async function engineRequest(target,path,args={},signal){
 const opts={method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(args),signal:signal?AbortSignal.any([signal,AbortSignal.timeout(29500)]):AbortSignal.timeout(29500),credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'};
 if(target.pass)opts.headers.Authorization='Bearer '+target.pass;
 const r=await fetch(target.base+'/api/'+path,opts),j=await r.json();
 if(!r.ok)throw Error(j.error||'Servis kullanılamıyor.');
 return j;
}
function setEngine(target,cap){
 engine=target;engineCap=cap;aiReady=Boolean(target?.local&&cap.grounded);updateProviders();
 $('engine-status').textContent=['Açık kaynak araması hazır',cap.grounded?'Gemini web araması bağlı':'Gemini bağlı değil',cap.youtube?'YouTube bağlı':'YouTube bağlı değil'].join(' · ');
}
$('engine-toggle').onclick=()=>{const p=$('engine-panel');p.hidden=!p.hidden;$('engine-toggle').setAttribute('aria-expanded',String(!p.hidden));};
$('engine-connect').onclick=async()=>{
 const origin=safeUrl($('engine-url').value),pass=$('engine-pass').value.trim();
 if(!origin||pass.length<32){$('engine-status').textContent='HTTPS sunucu adresi ve en az 32 karakterli erişim parolası gerekli.';return;}
 const url=new URL(origin);
 if(url.search||url.hash||url.pathname!=='/'){ $('engine-status').textContent='Yalnızca sunucunun ana HTTPS adresini gir.';return;}
 const target={base:url.origin,pass};
 const b=$('engine-connect');b.disabled=true;
 try{setEngine(target,await engineRequest(target,'status'));$('engine-pass').value='';}
 catch{$('engine-status').textContent='Sunucuya bağlanamadım; adresi ve erişim parolasını kontrol et.';}
 finally{b.disabled=false;}
};
function retire(){
 const previous=active;active=undefined;previous?.abort();
 $('go').disabled=false;$('stop').hidden=true;
}
function updateProviders(){
 const out=$('provider-strip');out.replaceChildren();
 if(mode==='person'||example)return;
 for(const [id,p] of selectedProviders(mode,$('depth').value)){
  const label=el('label',undefined,'chip');const x=el('input');x.type='checkbox';x.value=id;x.checked=true;
  label.append(x,document.createTextNode(' '+p.name));out.append(label);
 }
 for(const [id,title] of [['grounded','Gemini / Google Search'],['youtube','YouTube Data API']]){
  if(!engineCap[id])continue;
  const l=el('label',undefined,'chip'),c=el('input');c.type='checkbox';c.value=id;
  l.append(c,document.createTextNode(' '+title));out.append(l);
 }
}
$('depth').onchange=updateProviders;
const read = ()=>Object.fromEntries([...$('fields').querySelectorAll('input')].map(x=>[x.name,x.value.trim()]));
const log = (msg,tone)=>{const line=el('li',msg);if(tone)line.dataset.tone=tone;$('log').append(line);$('log').scrollTop=$('log').scrollHeight;};
const progress = n=>$('progress').style.width=n+'%';
const info = msg=>$('disclosure').textContent=msg;
function clearResults(){cards=[];rules=[];aiRows=[];$('ai-box').hidden=true;$('ai-result').textContent='';$('results').hidden=true;$('out').replaceChildren();$('export').textContent='Özeti kopyala';}
function saveDraft(){drafts[mode]={data:read(),notes:$('notes').value,manual:[...manual]};}
function modeForm(data={}){
 const m=MODES[mode];$('mode-title').textContent=m.title;$('mode-desc').textContent=m.desc;
 $('fields').replaceChildren(...m.groups.map((g,i)=>{
  const d=el('details',undefined,'fieldset');d.open=i===0||example;
  const s=el('summary',g[0]);s.append(el('small',String(g.length-1)+' ALAN'));d.append(s);
  const row=el('div',undefined,'entry');
  for(const f of g.slice(1)){const l=el('label',f.label),x=el('input');x.name=f.id;x.placeholder=f.placeholder;x.value=data[f.id]||'';x.maxLength=180;x.autocomplete='off';l.append(x);row.append(l);}
  d.append(row);return d;
 }));
 $('depth-wrap').hidden=mode==='person';
 $('demo').textContent=example?'Örneği kapat':'Örnek';$('konak').hidden=mode==='person';updateProviders();
 [...$('modes').children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 info(mode==='person'?'Kişi: Açık profil arama bağlantılarını sen açarsın ve adayları sen eklersin. Sistem profilleri arka planda toplamaz.':'Yer, zaman ve kaynak: Yalnızca yapılandırılmış arama ipuçları seçtiğin kaynaklara gönderilir. Hassas veya kişisel bilgi girmeyin. Ekstra notlar ve manuel kaynaklar gönderilmez.');
 renderManual();
}
Object.entries(MODES).forEach(([key,m])=>{
 const b=el('button',undefined,'mode');b.dataset.mode=key;const glyph=el('b',m.icon);glyph.setAttribute('aria-hidden','true');b.append(glyph,document.createTextNode(m.title));
 b.onclick=()=>{if(mode===key)return;retire();if(!example)saveDraft();mode=key;example=false;clearResults();const d=drafts[key];manual=d?.manual??[];$('notes').value=d?.notes??'';clearManualForm();modeForm(d?.data);$('scan-stats').textContent='';$('log').replaceChildren();log('Henüz tarama başlatılmadı.');progress(0);};$('modes').append(b);
});
function clearManualForm(){for(const id of ['source-title','source-url','source-note','source-origin'])$(id).value='';}
function renderManual(){
 const list=$('source-list');list.replaceChildren();
 manual.forEach((c,i)=>{const li=el('li');li.append(link(c.title,c.url),document.createTextNode(' '));const b=el('button','Kaldır','muted');b.type='button';b.onclick=()=>{manual.splice(i,1);renderManual();};li.append(b);list.append(li);});
}
$('add-source').onclick=()=>{
 const url=safeUrl($('source-url').value),title=$('source-title').value.trim(),note=$('source-note').value.trim();
 if(!url||!title){log('Aday için başlık ve geçerli bir HTTPS bağlantısı gerekli.');return;}
 if(manual.length>=15){log('Bu dosyada en çok 15 manuel aday olabilir.');return;}
 const originRaw=$('source-origin').value.trim(),origin=safeUrl(originRaw);
 if(originRaw&&!origin){log('Özgün kaynak için geçerli bir HTTPS bağlantısı gir.');return;}
 manual.push({url,title,note,origin:origin===url?'':origin,source:'Elle eklendi',evidence:{}});clearManualForm();renderManual();log('Aday listeye alındı.');
};
function stopBoot(){const b=$('boot');b.classList.add('off');b.setAttribute('aria-hidden','true');$('skip').tabIndex=-1;setTimeout(()=>b.hidden=true,250);}
$('skip').onclick=()=>{stopBoot();$('modes').querySelector('button').focus();};if(matchMedia('(prefers-reduced-motion: reduce)').matches)stopBoot();else setTimeout(stopBoot,1300);
function showExample(kind){
 retire();clearResults();clearManualForm();$('scan-stats').textContent='';
 if(example===kind){example=false;const d=drafts[mode];manual=d?.manual??[];$('notes').value=d?.notes??'';modeForm(d?.data);$('log').replaceChildren();log('Çalışma dosyası geri yüklendi.');progress(0);return;}
 if(!example)saveDraft();
 example=kind;manual=[];$('notes').value=kind==='konak'?'Açık kaynaklardan doğrulanmış örnek. Bu vaka ağ çağrısı yapmaz.':'Kurgusal veri. Hiçbir arama hizmetine gönderilmez.';
 modeForm(kind==='konak'?KONAK_INPUT[mode]:DEMOS[mode].input);
 $('form').requestSubmit();
}
$('demo').onclick=()=>showExample(example||'fiction');
$('konak').onclick=()=>showExample('konak');
function openSearch(mode,data){
 const plan=queryPlan(mode,data,'quick');
 const rows=plan.flatMap(q=>[
  ['Açık web',q],
  ...(mode==='person'?[['Instagram',q+' site:instagram.com'],['GitHub',q+' site:github.com']]:[])
 ]);
 return rows.map(([title,q])=>link(title+' ↗','https://www.google.com/search?q='+encodeURIComponent(q)));
}
function handleLookup(input){
 const box=el('div',undefined,'querylinks');
 const handle=input.replace(/^@/,'').trim();
 const add=(provider,label,lookup)=>{
  const b=el('button',label,'muted');b.type='button';
  const p=el('span',' Tam kullanıcı adıyla bakılır; kimlik doğrulanmaz.','notice');
  b.onclick=async()=>{
   const context=snapshot;b.disabled=true;p.textContent=' Yanıt bekleniyor…';
   try{
    const rows=await lookup();
    if(snapshot!==context||$('results').hidden)return;
    if(!rows.length){p.textContent=' Açık kayıt dönmedi.';return;}
    cards=mergeSources([...rows,...cards]);snapshot.checked??={};snapshot.checked[provider]=true;renderResults();
   }catch{p.textContent=' Servis yanıt vermedi veya kota dolu.';}
   finally{b.disabled=false;}
  };
  if(snapshot.checked?.[provider])p.textContent=' Kontrol edildi; kimlik doğrulanmadı.';
  box.append(b,p);
 };
 if(/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(handle))add('github','GitHub hesabını kontrol et',async()=>{
  const r=await fetch('https://api.github.com/users/'+encodeURIComponent(handle),{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8000)});
  if(r.status===404)return [];
  if(!r.ok)throw Error();
  const x=await r.json(),url=safeUrl(x.html_url);
  if(typeof x.login!=='string'||x.login.toLowerCase()!==handle.toLowerCase()||!url||new URL(url).hostname!=='github.com')return [];
  return [{title:'@'+x.login,url,note:'Bu kullanıcı adında açık GitHub hesabı var; kimlik eşleşmesi değildir.',source:'GitHub REST',evidence:{}}];
 });
 if(engineCap.youtube&&engine&&/^[a-zA-Z0-9_.-]{3,30}$/.test(handle))add('youtube','YouTube kanalını kontrol et',async()=>(await engineRequest(engine,'channel',{handle})).rows||[]);
 return box;
}
async function run(ev){
 ev.preventDefault();if(active)return;
 const data=read(), m=mode, demo=example;
 clearResults();rules=criteria(m,data);
 if(!rules.length&&!manual.length){log('En az bir arama ipucu ya da bir aday bağlantısı ekle.');return;}
 snapshot={m,data,demo,links:[],scan:[]};$('scan-stats').textContent='';
 $('log').replaceChildren();log(demo?'Örnek veri yükleniyor. Ağ çağrısı yok.':'Araştırma planı hazır.');
 $('go').disabled=true;progress(16);
 const aborter=new AbortController();active=aborter;
 let result=manual.map(c=>({...c,evidence:{...c.evidence}}));
 try{
  if(demo==='konak'){result=KONAK_SOURCES.map(c=>({...c,evidence:{...c.evidence}}));}
  else if(demo){result=DEMOS[m].rows.map(([title,note,evidence])=>({title,note,source:'Kurgusal örnek',evidence:{...evidence},demo:true}));}
  else if(m==='person'){
   snapshot.links=openSearch(m,data);
   for(const key of ['site','worklink']){const url=safeUrl(data[key]);if(url)result.push({title:'Bilinen profil / site',url,note:'Formdan geldi. Profilin varlığı veya kimliği doğrulanmadı.',source:'Kullanıcının verdiği link',evidence:{}});}
   log('Açık profil bağlantıları hazır. Manuel adayları kanıt tablosunda karşılaştır.');
  } else {
   const seed=safeUrl(data.ref);if(seed)result.push({title:'Bilinen referans',url:seed,note:'Formdan geldi. İçeriği otomatik doğrulanmadı.',source:'Kullanıcının verdiği link',evidence:{}});
   const depth=$('depth').value, plan=queryPlan(m,data,depth);
   const enabled=new Set([...$('provider-strip').querySelectorAll('input:checked')].map(x=>x.value));
   const jobs=planScans(m,depth,plan).filter(x=>enabled.has(x.id));
   const target=engine;
   if(target&&plan.length)for(const [id,name] of [['grounded','Gemini / Google Search'],['youtube','YouTube Data API']])
    if(enabled.has(id)&&engineCap[id])jobs.push({id,name,q:plan[0],remote:true});

   if(jobs.length)$('stop').hidden=false;
   log(jobs.length+' sınırlı sorgu · '+new Set(jobs.map(x=>x.id)).size+' açık veri kaynağı.');
   const fetchOne=async(job,signal)=>{
    if(!job.remote)return requestScan(job,signal);
    const response=await engineRequest(target,job.id,{mode:m,query:job.q},signal);
    return (response.rows||[]).slice(0,12).filter(c=>safeUrl(c.url));
   };
   const output=await runQueue(jobs,fetchOne,aborter.signal,e=>{
    if(active!==aborter)return;
    if(e.state==='running'){log(e.job.name+' aranıyor…');return;}
    const label=e.state==='complete'?e.count+' kayıt':e.state==='empty'?'sonuç yok':'yanıt alınmadı';
    snapshot.scan.push({source:e.job.name,query:e.job.q,state:e.state,count:e.count||0});
    log(e.job.name+' · '+label,e.state==='complete'?'success':e.state==='empty'?undefined:'warn');
    progress(20+70*e.finished/Math.max(e.total,1));
    $('scan-stats').textContent=e.finished+'/'+e.total+' sorgu sonuçlandı';
   });
   if(active!==aborter)return;
   result.push(...output.results.map(c=>{const evidence=provisional(rules,c);return {...c,evidence,auto:Object.keys(evidence)};}));
   if(output.fail.length)log(output.fail.length+' istek başarısız. Bu, internette kayıt olmadığı anlamına gelmez.');
   if(output.aborted){snapshot.aborted=true;log('Tarama durduruldu. Önceden tamamlanan kaynaklar korunuyor.','warn');}
  }
  if(active!==aborter||m!==mode||demo!==example)return;
  cards=mergeSources(result).slice(0,72);
  aiRows=cards.filter(c=>c.provider&&c.note).slice(0,8);
  log(cards.length+' aday / kaynak kartı. Otomatik metin eşleşmeleri ön değerlendirmedir.');
  if(!snapshot.aborted)progress(100);renderResults();
 } finally {if(active===aborter){active=undefined;$('go').disabled=false;$('stop').hidden=true;}}
}
$('form').addEventListener('submit',run);$('stop').onclick=()=>active?.abort();
function metric(card){const s=score(rules,card.evidence);return 'PUAN '+(s.points>0?'+':'')+s.points+' · DESTEK '+s.plus+' / ÇELİŞKİ '+s.minus+' · KAPSAMA %'+s.coverage;}
function renderResults(){
 $('results').hidden=false;
 const out=$('out');out.replaceChildren();$('result-count').textContent=cards.length+' kayıt';
 if(snapshot.m==='person'&&!snapshot.demo&&snapshot.data.handle){out.append(handleLookup(snapshot.data.handle));}
 if(snapshot.links.length){out.append(el('p','Bu bağlantılar bir arama açar. Profil bulunduğu veya doğrulandığı anlamına gelmez.','notice'));const r=el('div',undefined,'querylinks');r.append(...snapshot.links);out.append(r);}
 if(!cards.length){out.append(el('p','Karşılaştırılacak aday yok. İpucu değiştir veya bulduğun açık kaynağı elle ekleyip yeniden çalıştır.','notice'));}
 const roots=evidenceRoots(cards);
 const coreCount=new Set([...roots.values()].filter(Boolean)).size;
 if(cards.some(c=>c.origin))out.append(el('p',cards.length+' kayıt · '+coreCount+' kaynak kökeni. Türev ile özgünü ayrı teyit sayma.','notice roots'));
 const typed=cards.flatMap(c=>(c.facts||[]).filter(f=>/^\d{4}(?:-\d{2})?/.test(f.value)).map(f=>({c,f}))).sort((a,b)=>a.f.value.localeCompare(b.f.value));
 if(typed.length){
  const d=el('details');d.open=snapshot.demo==='konak';d.append(el('summary','Chronology · Türlerine göre tarihler'));
  const list=el('ul',undefined,'fact-list timeline');for(const {c,f} of typed){const row=el('li',f.value+' · '+f.kind+' · ');row.append(link(c.title,c.url));list.append(row);}
  d.append(list);out.append(d);
 }
 const ranking=el('button','Puana göre sırala','muted');
 const pair=el('div',undefined,'pair');
 function refreshPair(a,b,box) {
  box.replaceChildren();
  if(a===b){box.append(el('p','Karşılaştırmak için iki farklı aday seç.','notice'));return;}
  const r=compare(rules,cards[a].evidence,cards[b].evidence);
  for(const [labels,data] of [['Ortak destek',r.common],['Ayrışan kanıt',r.divergent],['En az bir adayda eksik',r.gaps]]){
   box.append(el('p',labels+': '+(data.map(f=>f.label).join(', ')||'—'),'notice'));
  }
 }
 let updatePair=()=>{};
 if(cards.length>1&&rules.length){
  const d=el('details'); d.append(el('summary','Signal Matrix · İki adayı karşılaştır'));
  const grid=el('div',undefined,'entry'), comparison=el('div');
  const sels=[0,1].map(i=>{
   const label=el('label','Aday '+(i+1)),sel=el('select');
   cards.forEach((c,j)=>{const o=el('option',c.title);o.value=String(j);sel.append(o);});
   sel.value=String(i);label.append(sel);grid.append(label);return sel;
  });
  updatePair=()=>refreshPair(Number(sels[0].value),Number(sels[1].value),comparison);
  sels.forEach(s=>s.onchange=updatePair);updatePair();
  d.append(grid,comparison,el('p','Ortak ipucu, iki adayın aynı kişi veya aynı yer olduğunu tek başına kanıtlamaz.','notice'));pair.append(d);
 }
 out.append(pair);
 if(cards.length>1){ranking.onclick=()=>{cards.sort((a,b)=>score(rules,b.evidence).points-score(rules,a.evidence).points||score(rules,b.evidence).coverage-score(rules,a.evidence).coverage);renderResults();$('out').querySelector('button')?.focus();};out.append(ranking);}
 for(const c of cards){
  const article=el('article',undefined,'candidate'),h=el('h3');h.append(c.url?link(c.title,c.url):document.createTextNode(c.title));
  const m=el('p',metric(c),'metric');article.append(h,el('p',c.source,'eyebrow'),m,el('p',c.note||'Kaynağı açıp gerekçeyi kontrol et.','note'));
  if(c.origin){const p=el('p','Türev · ' ,'notice roots');p.append(link('Özgün kaynağı aç',c.origin));article.append(p);}
  if(c.auto?.length)article.append(el('p','Ön eşleşme · '+rules.filter(f=>c.auto.includes(f.id)).map(f=>f.label).join(', ')+'. Kaynağı açıp doğrula.','notice'));
  if(c.facts?.length){const ul=el('ul',undefined,'fact-list');ul.append(...c.facts.map(f=>el('li',f.kind+': '+f.value)));article.append(ul);}

  if(rules.length){const d=el('details');d.open=snapshot.demo;d.append(el('summary','Kanıtı değerlendir'));const entry=el('div',undefined,'entry');
  for(const f of rules){const label=el('label',f.label+' · '+f.value),s=el('select');
   for(const key of ['unknown','match','conflict']){const o=el('option',STATES[key]);o.value=key;s.append(o);}
   s.value=c.evidence[f.id]||'unknown';s.onchange=()=>{c.evidence[f.id]=s.value;m.textContent=metric(c);updatePair();};label.append(s);entry.append(label);
  }d.append(entry);article.append(d);}
  out.append(article);
 }
 $('ai-box').hidden=!aiReady||snapshot.m==='person'||snapshot.demo||!aiRows.length;
}
$('export').onclick=async()=>{
 const overview=[MODES[snapshot.m]?.title+' / Wolf_Tracer',...(snapshot.demo?[(snapshot.demo==='konak'?'Konak · Gerçek vaka':'Kurgusal örnek')]:[]),...cards.map(c=>c.title+' | '+metric(c)+(c.url?' | '+c.url:''))].join('\n');
 try{await navigator.clipboard.writeText(overview);$('export').textContent='Kopyalandı';}catch{const a=el('a');const url=URL.createObjectURL(new Blob([overview],{type:'text/plain'}));a.href=url;a.download='Wolf_Tracer-ozet.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);$('export').textContent='Özet indirildi';}
};
$('json').onclick=()=>{
 const roots=evidenceRoots(cards);
 const data={version:'R04',mode:snapshot.m,example:snapshot.demo||null,scans:snapshot.scan,criteria:rules.map(({id,label,weight})=>({id,label,weight})),sources:cards.map(c=>({title:c.title,url:c.url,source:c.source,note:c.note,origin:c.origin,root:roots.get(c),facts:c.facts,score:score(rules,c.evidence),evidence:c.evidence}))};
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=el('a');
 a.href=url;a.download='Wolf_Tracer-case.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
};
const isLocal=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
if(isLocal)engineRequest({base:location.origin},'status').then(cap=>setEngine({base:location.origin,local:true},cap)).catch(()=>{});
$('ai').onclick=async()=>{
 const btn=$('ai'),out=$('ai-result');btn.disabled=true;out.textContent='Kaynak kesitleri özetleniyor…';
 try{const r=await fetch('./api/summary',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sources:aiRows.map(({title,note})=>({title,note}))}),signal:AbortSignal.timeout(25000)});const j=await r.json();out.textContent=j.answer||j.error||'Özet alınamadı.';}
 catch{out.textContent='Özet hizmetine ulaşılamadı.';}finally{btn.disabled=false;}
};
modeForm();
