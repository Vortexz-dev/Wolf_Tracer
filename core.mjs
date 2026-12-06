const field = (id,label,placeholder,weight=2) => ({id,label,placeholder,weight});
export const MODES = {
 person:{title:'Kişi',en:'PUBLIC PROFILE',icon:'◉',desc:'Herkese açık profil adaylarını karşılaştır. Bir isim tek başına kimlik kanıtı değil.', groups:[
 ['Açık kimlik',field('name','Görünen ad','Örn. sahne adı',3),field('handle','Bilinen kullanıcı adı','@kullaniciadi',5),field('alias','Yayımlanmış takma ad','Açıkça kullanılan ikinci ad',2)],
 ['Kamusal çalışmalar',field('project','Proje / yayın adı','Örn. açık kaynak proje adı',3),field('role','Yayımlanmış görev / unvan','Örn. konferans konuşmacısı'),field('org','Kamuya açık kurum / ekip','Örn. proje ekibi')],
 ['Doğrudan bağlantılar',field('site','Resmî site veya bilinen profil URL’si','https://…',6),field('platform','Bakılacak platform','Örn. GitHub, Instagram'),field('language','İçerik dili','Örn. Türkçe'),field('worklink','Bağlantı verilen yayın / proje URL’si','https://…',5),field('credit','Kamusal imza / yayın kredisi','Örn. proje sayfasında görülen ad'),field('timeframe','Kamusal etkinlik dönemi','Örn. halka açık 2023 konuşması')]]},
 place:{title:'Yer / Konum',en:'PLACE SIGNAL',icon:'⌖',desc:'Kamusal yerleri tabelalar, yer şekilleri ve yapılarla karşılaştır.',groups:[
 ['Bölge',field('name','Kamusal yer veya yapı','Örn. Galata Kulesi',4),field('region','Şehir / bölge','Örn. İstanbul'),field('country','Ülke / ülke kodu','Örn. Türkiye veya TR')],
 ['Görsel işaretler',field('sign','Tabela / kitabe metni','Görüntüde okuduğun metin',4),field('style','Mimari / yapı türü','Örn. silindirik taş kule'),field('terrain','Çevre / yer şekli','Örn. kıyı, yokuş, köprü')],
 ['Bağlam',field('event','Kamusal etkinlik','Örn. meydan festivali'),field('ref','Açık referans URL’si','https://…'),field('language','Tabela dili','Örn. Türkçe'),field('surface','Cephe / malzeme','Örn. kesme taş'),field('layout','Yerleşim planı','Örn. meydan, dört geçiş'),field('transport','Kamusal ulaşım işareti','Örn. tramvay durağı')]]},
 time:{title:'Zaman',en:'TIME TRACE',icon:'◷',desc:'Çekim, yayın ve ilk görülen paylaşımı birbirine karıştırma.',groups:[
 ['Olay',field('name','Olay / içerik adı','Örn. tam güneş tutulması',4),field('date','Aranan tarih / aralık','Örn. 2024-04-08',4),field('zone','Saat dilimi / bölge','Örn. UTC−05:00')],
 ['Doğrulama ipuçları',field('sign','Afiş / ekrandaki tarih','Ekranda görünen ifade'),field('place','Kamusal yer','Örn. Mexico City'),field('calendar','Program veya takvim','Örn. resmî etkinlik programı')],
 ['Yayın izi',field('publication','Bilinen yayın zamanı','Örn. 2024-04-09'),field('ref','İlk bilinen bağlantı','https://…'),field('capture','Olası çekim zamanı','Örn. gündüz, 08:00–10:00'),field('era','Dönem','Örn. yapı açıkken'),field('edition','Dosya / sürüm tarihi','Örn. arşiv sürümü')]]},
 source:{title:'Kaynak',en:'ORIGIN TRACE',icon:'◇',desc:'İddia, alıntı veya içeriğin dayandığı birincil kaynağı ara.',groups:[
 ['İz',field('name','İddia / başlık','Örn. bir proje duyurusu',4),field('quote','Tam alıntı','Aranacak özgün ifade',5),field('author','Yayımlanmış yazar / kurum','Örn. kuruluş adı')],
 ['Yayın',field('project','Yayın / proje','Örn. sürüm sayfası'),field('date','Bilinen tarih / aralık','Örn. Mart 2024'),field('language','Orijinal dil','Örn. İngilizce')],
 ['Köken',field('ref','Bilinen bağlantı','https://…'),field('context','Belge türü','Örn. basın bülteni, makale'),field('identifier','Belge numarası / DOI','Örn. 10.…',5),field('edition','Baskı / sürüm','Örn. ilk baskı'),field('publisher','Yayıncı / arşiv','Örn. üniversite arşivi')]]}
};
export const fields = mode => MODES[mode].groups.flatMap(g=>g.slice(1));
const clean = v => String(v??'').trim().slice(0,380);
export const norm = v => clean(v).toLocaleLowerCase('tr').normalize('NFKD').replace(/\p{M}/gu,'').replaceAll('ı','i').replace(/[^a-z0-9]+/g,' ').trim();
export function safeUrl(v) {
 try {const u = new URL(v); return u.protocol==='https:' && !u.username && !u.password ? u.href : '';} catch {return '';}
}
export function criteria(mode, data) {return fields(mode).filter(f=>clean(data[f.id])).map(f=>({...f,value:clean(data[f.id])}));}
export const STATES={match:'Destek', conflict:'Çelişki', unknown:'Bilinmiyor'};
export function score(rules, evidence) {
 let plus=0, minus=0, total=0;
 for(const {id,weight} of rules){total+=weight;if(evidence[id]==='match')plus+=weight;if(evidence[id]==='conflict')minus+=weight;}
 return {points:plus-minus,plus,minus,total,coverage:total?Math.round(100*(plus+minus)/total):0};
}
export function queryPlan(mode, data, depth) {
 const rs=criteria(mode,data).filter(f=>!safeUrl(f.value));
 if(!rs.length)return [];
 const pairs = [rs.slice(0,2),rs.slice(0,1),...(depth==='deep'?rs.slice(1,4).map(x=>[rs[0],x]):[])];
 return [...new Set(pairs.map(group=>[...new Set(group.map(f=>f.value))].join(' ').slice(0,145)))].slice(0,depth==='deep'?4:2);
}
export function mergeSources(arr) {
 const seen=new Set();
 return arr.filter(c=>{const u=safeUrl(c.url);if(!u)return !!c.demo;const key=new URL(u); key.hash=''; for(const p of [...key.searchParams.keys()]) if(p.startsWith('utm_'))key.searchParams.delete(p); if(seen.has(key.href))return false;seen.add(key.href);return true;});
}
export const DEMOS={
 person:{input:{name:'Ada Neon',handle:'adaneon',project:'Relay Atlas',site:'https://example.org/ada'},rows:[
 ['Ada Neon / Relay Atlas','Birincil örnek: proje sayfası görünen adı, kullanıcı adını ve bilinen siteye bağlantıyı doğruluyor.',{name:'match',handle:'match',project:'match',site:'match'}],
 ['Ada Neon / açık profil','Görünen ad ve proje uyumlu; kullanıcı adı bilinmiyor. Profil başka bir siteye bağlantı veriyor; çelişki silme sebebi değil.',{name:'match',project:'match',site:'conflict'}],
 ['Ada Neon / etkinlik arşivi','Sadece görünen ad örtüşüyor.',{name:'match'}]]},
 place:{input:{name:'Kuzey Feneri',sign:'Mavi Hat',terrain:'Taş mendirek'},rows:[
 ['Kuzey Feneri','Örnek kamusal yapı: tabela ve mendirek uyuyor.',{name:'match',sign:'match',terrain:'match'}],
 ['Kuzey İskelesi','Tabela uyuyor ancak kıyı yapısı farklı.',{sign:'match',terrain:'conflict'}]]},
 time:{input:{name:'Liman Işıkları',date:'2025-03-08',publication:'2025-03-10'},rows:[
 ['Etkinlik programı','Etkinlik tarihi 8 Mart; yükleme tarihi belirtilmiyor.',{name:'match',date:'match'}],
 ['Video yayını','Yükleme 10 Mart; çekim tarihi doğrulanmıyor.',{name:'match',publication:'match'}],
 ['Arşiv kaydı','Yayın tarihi aynı; etkinlik için 9 Mart yazıyor.',{name:'match',publication:'match',date:'conflict'}]]},
 source:{input:{name:'Ortak Hat duyurusu',quote:'İstasyon yarın açılıyor',date:'2025-03-08'},rows:[
 ['Yayımlayanın arşivi','Örnek ilk duyuru: tam alıntı ve yayın tarihi uyuyor.',{name:'match',quote:'match',date:'match'}],
 ['Yeniden paylaşım','Aynı ifadeyi içeriyor ama ilk duyurunun bağımsız kanıtı değil.',{quote:'match'}]]}
};
export function compare(rules,a,b){
 return {
  common: rules.filter(f=>a[f.id]==='match'&&b[f.id]==='match'),
  divergent: rules.filter(f=>(a[f.id]==='match'&&b[f.id]==='conflict')||(b[f.id]==='match'&&a[f.id]==='conflict')),
  gaps: rules.filter(f=>!a[f.id]||a[f.id]==='unknown'||!b[f.id]||b[f.id]==='unknown')
 };
}
