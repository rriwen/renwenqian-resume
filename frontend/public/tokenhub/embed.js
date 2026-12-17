function syncTheme(message){
 document.documentElement.dataset.theme=message.dark?'dark':'light';
 for(const [name,value] of Object.entries(message.tokens||{}))if(['--page-bg','--surface','--text','--muted','--rule','--control-border','--hover-bg'].includes(name))document.documentElement.style.setProperty(name,value);
 if($('chart').style.pointerEvents!=='none')render();
}
window.addEventListener('message',event=>{if(event.source===parent&&event.origin===location.origin&&event.data?.type==='tokenhub-theme')syncTheme(event.data)});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){if(!$('palette-panel').hidden)return;parent.postMessage({type:'tokenhub-close'},location.origin)}},true);
let refreshing=false;
async function refreshUsage(manual=false){
 if(refreshing)return;
 refreshing=true;
 const button=$('refresh-usage'),status=$('refresh-status');
 button.disabled=true;button.setAttribute('aria-busy','true');
 status.hidden=true;status.textContent='';
 try{
  const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const live=manual&&local;
  const response=await fetch(live?'/api/tokenhub/usage':'./usage.json',{method:live?'POST':'GET',cache:'no-store',signal:AbortSignal.timeout(50000)});
  if(!response.ok){let message='刷新失败，请稍后重试';try{message=(await response.json()).error||message}catch{}throw Error(message)}
  const result=await response.json();
  const parsed=UsageData.parse(JSON.stringify(result),'codex');
  sources={codex:parsed};rebuild(!manual);
  if(live){try{sessionStorage.setItem('tokenhub-latest-usage',JSON.stringify(result))}catch{}}
  status.hidden=true;status.textContent='';
 }catch(error){status.hidden=false;status.textContent=(error.name==='TimeoutError'?'刷新超时，请稍后重试':error.message)+'，保留现有图表'}
 finally{refreshing=false;button.disabled=false;button.removeAttribute('aria-busy')}
}
$('refresh-usage').addEventListener('click',()=>refreshUsage(true));
let restoredUsage=false;
if(['localhost','127.0.0.1','[::1]'].includes(location.hostname)){
 try{const cached=sessionStorage.getItem('tokenhub-latest-usage');if(cached){sources={codex:UsageData.parse(cached,'codex')};rebuild(true);restoredUsage=true}}catch{}
}
// Wait for the initial data before morphing, so a fetch cannot replace animated cells.
let introTimer=0,introFrame=0,introCancelled=false;
function startIntro(){
 if(introCancelled)return;
 introFrame=requestAnimationFrame(()=>{
  introTimer=setTimeout(()=>{if(!introCancelled)switchView('3d')},180);
 });
}
document.querySelectorAll('[data-mode]').forEach(button=>button.addEventListener('click',()=>{introCancelled=true;clearTimeout(introTimer);cancelAnimationFrame(introFrame)}));
if(!restoredUsage)refreshUsage().finally(startIntro);else startIntro();
parent.postMessage({type:'tokenhub-ready'},location.origin);

// A short C-major tone per entered tile; pointer movement within a tile stays quiet.
const noteFrequencies=[261.63,293.66,329.63,349.23,392,440,493.88];
let noteAudio, pianoLoading, soundEnabled=false;
const pianoSamples=new Map();
const pianoKeys=[['C4',0],['Ds4',3],['Fs4',6],['A4',9]];
const noteSemitones=[0,2,4,5,7,9,11];
function preparePiano(){
 if(pianoLoading)return pianoLoading;
 try{noteAudio??=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'})}catch{return Promise.resolve()}
 pianoLoading=Promise.all(pianoKeys.map(async ([name,semitone])=>{
  if(pianoSamples.has(semitone))return;
  const response=await fetch(`./audio/${name}.mp3`);
  if(!response.ok)throw Error('Piano sample unavailable');
  const buffer=await noteAudio.decodeAudioData(await response.arrayBuffer());
  // Skip recording silence so the hammer attack follows the pointer immediately.
  const channel=buffer.getChannelData(0);
  let onset=0;
  while(onset<Math.min(channel.length,buffer.sampleRate*.1)&&Math.abs(channel[onset])<.001)onset++;
  pianoSamples.set(semitone,{buffer,offset:Math.max(0,onset/buffer.sampleRate-.002)});
 })).catch(()=>{pianoLoading=null});
 return pianoLoading;
}
const activeNotes=new Set();
function stopNotes(){for(const voice of activeNotes)voice.stop();}
function unlockNotes(){
 if(!soundEnabled)return;
 void preparePiano();
 try{if(noteAudio?.state==='suspended')void noteAudio.resume().catch(()=>{})}catch{}
}
function soundNote(index){
 if(!soundEnabled||index<0||index>=noteFrequencies.length||document.hidden)return;
 unlockNotes();
 if(!noteAudio||noteAudio.state!=='running')return;
 const semitone=noteSemitones[index],root=pianoKeys.reduce((best,key)=>Math.abs(key[1]-semitone)<Math.abs(best[1]-semitone)?key:best)[1];
 const sample=pianoSamples.get(root);
 if(!sample)return; // Never replay an old hover after loading finishes.
 // Trigger every entered column immediately, including the first audio frame.
 const t=noteAudio.currentTime;
 if(activeNotes.size>=8)activeNotes.values().next().value.stop();
 const source=noteAudio.createBufferSource(),gain=noteAudio.createGain();
 source.buffer=sample.buffer;source.playbackRate.value=2**((semitone-root)/12);
 gain.gain.setValueAtTime(.99,t);gain.gain.setValueAtTime(.99,t+.18);gain.gain.exponentialRampToValueAtTime(.0001,t+.85);
 const voice={stop(){source.stop();source.disconnect();gain.disconnect();activeNotes.delete(voice)}};
 activeNotes.add(voice);
 source.onended=()=>{source.disconnect();gain.disconnect();activeNotes.delete(voice)};
 source.connect(gain);gain.connect(noteAudio.destination);source.start(t,sample.offset);source.stop(t+.87);
}
$('sound-toggle').addEventListener('click',()=>{
 soundEnabled=!soundEnabled;
 const button=$('sound-toggle'),label=soundEnabled?'关闭音效':'开启音效';
 button.setAttribute('aria-pressed',String(soundEnabled));button.setAttribute('aria-label',label);button.title=label;
 if(soundEnabled)unlockNotes();else stopNotes();
});
for(const host of [$('chart'),$('legend')]){
 const soundTarget=event=>{
  if(event.pointerType==='touch'||event.buttons||$('chart').classList.contains('dragging'))return;
  const target=event.target.closest('.tile,[data-filter]');
  if(!target||target.contains(event.relatedTarget))return;
  soundNote(target.matches('.tile')?Number(target.dataset.note):noteIndex(target.dataset.filter));
 };
 host.addEventListener('pointerover',soundTarget);
 host.addEventListener('focusin',soundTarget);
}
void preparePiano();
// Resume the enabled audio context on the first permitted user gesture.
document.addEventListener('pointerdown',unlockNotes);
document.addEventListener('keydown',unlockNotes);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopNotes()});
window.addEventListener('pagehide',()=>{introCancelled=true;clearTimeout(introTimer);cancelAnimationFrame(introFrame);cancelAnimationFrame(modeFrame);if(noteAudio)void noteAudio.close()});
