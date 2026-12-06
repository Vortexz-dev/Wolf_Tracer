const id=x=>document.getElementById(x);
const meter=id('progress'), journal=id('log'), results=id('results'), modeTitle=id('mode-title');
const root=id('telemetry'), phase=id('scan-state'), pct=id('scan-percent');
function sync(){
 const value=Math.min(100,Math.max(0,parseInt(meter.style.width,10)||0));
 const active=id('go').disabled;
 const state=active?'active':value&&(!results.hidden)?'done':'idle';
 const stopped=state==='done'&&Array.from(journal.children).some(e=>e.textContent.startsWith('Tarama durduruldu.'));
 root.dataset.state=stopped?'stopped':state;
 phase.textContent=stopped?'Durduruldu':({active:'Taranıyor',done:'Tamamlandı',idle:'Beklemede'})[state];
 pct.textContent=String(value).padStart(2,'0')+'%';
 meter.parentElement.setAttribute('aria-valuenow',String(value));
 id('desk-mode').textContent=modeTitle.textContent;
}
const observer=new MutationObserver(sync);
for(const [el, opts] of [[meter,{attributes:true,attributeFilter:['style']}],[id('go'),{attributes:true,attributeFilter:['disabled']}],[results,{attributes:true,attributeFilter:['hidden']}],[modeTitle,{childList:true}]])observer.observe(el,opts);
const status=id('engine-status');
function service(){id('engine-toggle').dataset.connected=String(/(?:Gemini web araması|YouTube) bağlı(?:\s|$)/.test(status.textContent));}
new MutationObserver(service).observe(status,{childList:true,subtree:true});
service();sync();
