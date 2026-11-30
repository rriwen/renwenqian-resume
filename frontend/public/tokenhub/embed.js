function syncTheme(message){
 document.documentElement.dataset.theme=message.dark?'dark':'light';
 for(const [name,value] of Object.entries(message.tokens||{}))if(['--page-bg','--surface','--text','--muted','--rule','--control-border','--hover-bg'].includes(name))document.documentElement.style.setProperty(name,value);
 render();
}
window.addEventListener('message',event=>{if(event.source===parent&&event.origin===location.origin&&event.data?.type==='tokenhub-theme')syncTheme(event.data)});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){if(!$('palette-panel').hidden)return;parent.postMessage({type:'tokenhub-close'},location.origin)}},true);
fetch('./usage.json').then(response=>{if(!response.ok)throw Error('unavailable');return response.json()}).then(result=>{sources={codex:UsageData.parse(JSON.stringify(result),'codex')};rebuild(true)}).catch(()=>{$('total').textContent='—';$('viewer-label').hidden=false;$('viewer-label').textContent='Usage snapshot unavailable';renderLegend([])});
parent.postMessage({type:'tokenhub-ready'},location.origin);
