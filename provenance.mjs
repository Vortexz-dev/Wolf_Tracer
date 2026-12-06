export function evidenceRoots(cards) {
 const ids=new Map(cards.map(c=>[c.url,c]));
 const root=c=>{
  const seen=new Set();
  while(c?.origin&&ids.has(c.origin)&&!seen.has(c.origin)){
   seen.add(c.url);c=ids.get(c.origin);
  }
  if(seen.has(c?.origin))return [...seen,c.url].sort()[0];
  return c?.origin||c?.key||c?.url;
 };
 return new Map(cards.map(c=>[c,root(c)]));
}
const original='https://commons.wikimedia.org/wiki/File:%C4%B0zmir_clock_tower.jpg';
const crop='https://commons.wikimedia.org/wiki/File:%C4%B0zmir_Clock_Tower.jpg';
const directorate='https://izmir.ktb.gov.tr/TR-77373/saat-kulesi.html';
export const KONAK_SOURCES = [
 { title:'İzmir İl Kültür ve Turizm Müdürlüğü', url:directorate, source:'Kurum kaydı', note:'Kule Konak Meydanı’nda. Açılış, fotoğrafın ait olduğu dönemden farklı bir iddiadır.', facts:[{kind:'Yapı açılışı',value:'1901-09-01'},{kind:'Yer',value:'Konak Meydanı, İzmir'}],evidence:{name:'match',region:'match',place:'match'} },
 { title:'İzmir clock tower.jpg',url:original,source:'Wikimedia Commons · özgün dosya',note:'Commons, Flickr’ı kaynak olarak gösteriyor. Flickr’daki ilk yayın tarihi doğrulanmadı.',facts:[{kind:'Kamera tarihi',value:'2006-03-31'},{kind:'Commons yüklemesi',value:'2006-10-03'}],evidence:{name:'match',region:'match',place:'match',date:'match',publication:'match',project:'match'} },
 { title:'İzmir Clock Tower.jpg · kırpım',url:crop,origin:original,source:'Wikimedia Commons · türetilmiş dosya',note:'Dosya açıklaması özgün fotoğrafı işaret ediyor ve yapılan değişikliği “kırpım” olarak belgeliyor.',facts:[{kind:'Türev dosya tarihi',value:'2009-06-27'}],evidence:{name:'match',project:'match'} }
];
export const KONAK_INPUT={
 place:{name:'İzmir Saat Kulesi',region:'Konak Meydanı',country:'Türkiye'},
 time:{name:'İzmir Saat Kulesi fotoğrafı',date:'2006-03-31',publication:'2006-10-03',place:'Konak Meydanı'},
 source:{name:'İzmir Saat Kulesi fotoğrafı',project:'Wikimedia Commons',ref:original}
};
const normalized=v=>String(v??'').toLocaleLowerCase('tr').normalize('NFKD').replace(/\p{M}/gu,'').replaceAll('ı','i').replace(/[^a-z0-9]+/g,' ').trim();
export function provisional(rules,card){
 const hay=' '+normalized([card.title,card.note].join(' '))+' ';
 return Object.fromEntries(rules.filter(f=>['name','region','country','sign','place','project','quote','publisher','identifier'].includes(f.id))
  .filter(f=>{const x=normalized(f.value);return x.length>=5&&hay.includes(' '+x+' ');})
  .map(f=>[f.id,'match']));
}
