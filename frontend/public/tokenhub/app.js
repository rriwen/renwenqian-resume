function noteIndex(group){return group==='empty'?5:group==='future'?6:/^[0-4]$/.test(group)?Number(group):-1}
const $=id=>document.getElementById(id),compact=n=>n>0&&n<10000?'<0.01M':new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(n/1e6)+'M',full=n=>new Intl.NumberFormat('en-US').format(n);
let colors=['#bed5ed','#92b9df','#699dce','#437eb7','#225f9d'];
const thresholds=[10e6,50e6,100e6,300e6,Infinity];
const labels=['0–10M','10–50M','50–100M','100–300M','300M+'];
const now=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
let data={days:{}},year=Number(now.slice(0,4)),mode='2d',filter=null,selected=null;
let camera={scale:1,yaw:0,tilt:1},cameraKey='',suppressClick=false;
let sources={},enabled={codex:true,cursor:true},scope='all';

function category(n){return thresholds.findIndex(t=>n<t)}
// Front faces retain the palette color; subtle top light and side shade add depth.
function litColor(hex,light){const rgb=hex.replace('#','').match(/.{2}/g).map(v=>parseInt(v,16));return '#'+rgb.map(v=>Math.round(light>=0?v+(255-v)*light:v*(1+light)).toString(16).padStart(2,'0')).join('')}

let rangeType='year',rangeStart=year+'-01-01',rangeEnd=year+'-12-31';
function dateKey(date){return date.toISOString().slice(0,10)}
function validDate(value){return /^\d{4}-\d{2}-\d{2}$/.test(value)&&!isNaN(Date.parse(value))&&dateKey(new Date(value))===value}
function daysForYear(){if(rangeType==='day')return Array.from({length:24},(_,hour)=>({key:rangeStart+'T'+String(hour).padStart(2,'0')+':00',m:0,d:hour+1,hour,record:null,future:rangeStart>now,group:rangeStart>now?'future':'unavailable'}));const days=[];for(let date=new Date(rangeStart+'T00:00:00Z');dateKey(date)<=rangeEnd;date.setUTCDate(date.getUTCDate()+1)){const key=dateKey(date),record=data.days[key],future=key>now;days.push({key,m:date.getUTCMonth(),d:date.getUTCDate(),record,future,group:future?'future':!record?'empty':String(category(record.total))})}return days}
function rangeLabel(){return rangeType==='year'?rangeStart.slice(0,4):rangeType==='month'?new Intl.DateTimeFormat('en',{month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(rangeStart+'T00:00:00Z')):rangeType==='day'?rangeStart:rangeStart+' — '+rangeEnd}
function renderLegend(days=daysForYear()){
 const legend=$('legend');
 legend.classList.remove('daily');
 legend.setAttribute('aria-label','Daily token usage legend');
 if(rangeType==='day'){legend.innerHTML='<p class="hourly-unavailable">Hourly breakdown unavailable · The account API provides daily totals only.</p>';return}
 const groups=[...labels.map((label,i)=>({key:String(i),label,color:colors[i]})),{key:'empty',label:'No records',color:getComputedStyle(document.documentElement).getPropertyValue('--empty-cell').trim()},{key:'future',label:'Future',color:'transparent'}];
 $('legend').innerHTML=groups.map(g=>`<button class="legend-row ${g.key} ${filter===g.key?'active':''}" data-filter="${g.key}" aria-pressed="${filter===g.key}"><i style="--swatch:${g.color}"></i><span>${g.label}</span><span>${days.filter(d=>d.group===g.key).length}d</span></button>`).join('');
 }
function render(){
 hideUsageTooltip();
 colors=chartColors();
 const days=daysForYear(),records=days.filter(d=>d.record),total=rangeType==='day'?(data.days[rangeStart]?.total||0):records.reduce((a,d)=>a+d.record.total,0),peak=Math.max(1,...records.map(d=>d.record.total));
 $('total').textContent=compact(total).replace(/M$/, '\u00a0M');$('range-label').textContent=rangeLabel();updateRangeControls();
 renderLegend(days);
 const svg=$('chart'),annual=rangeType==='year',cols=annual?31:rangeType==='day'?6:7,offset=(rangeType==='month'||rangeType==='custom')?(new Date(rangeStart+'T00:00:00Z').getUTCDay()+6)%7:0,rows=annual?12:Math.ceil((days.length+offset)/cols),step=annual?24:60;
 document.querySelector('.plot').classList.toggle('compact-range',!annual);
 const width=annual?810:Math.max(260,cols*step+90),height=annual?380:Math.max(180,rows*step+90);
 svg.setAttribute('viewBox',mode==='2d'?`0 0 ${width} ${height}`:`${annual?0:100-rows*17} -70 ${annual?900:Math.max(360,cols*18+rows*17+180)} ${Math.max(480,rows*13+200)}`);
 let html='<title>Daily token usage</title><desc>Each cell represents a day. Color indicates the usage band; 3D height scales to the peak daily usage in the selected range.</desc>';
 const nextCameraKey=rangeStart+rangeEnd+mode;if(cameraKey!==nextCameraKey){camera={scale:1,yaw:0,tilt:1};cameraKey=nextCameraKey}
 const project=(x,y,z=0)=>{const cx=(cols-1)/2,cy=(rows-1)/2,dx=x-cx,dy=y-cy,c=Math.cos(camera.yaw),s=Math.sin(camera.yaw),rx=cx+dx*c-dy*s,ry=cy+dx*s+dy*c;return [260+cx*18-cy*17+((rx-cx)-(ry-cy))*18,55+cx*5.5+cy*13+((rx-cx)+(ry-cy))*10.3923048454*camera.tilt-z]};
 const polygon=(points,fill,cls='')=>`<polygon class="${cls}" points="${points.map(p=>p.join(',')).join(' ')}" fill="${fill}"/>`;
 if(annual){ for(let m=0;m<12;m++){const p=mode==='2d'?[35,64+m*25]:project(-1.8,m+.7);html+=`<text x="${p[0]}" y="${p[1]}" text-anchor="end">${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m]}</text>`}
 for(let d=1;d<=31;d++){const p=mode==='2d'?[59+(d-1)*24,31]:project(d-1,-.7);html+=`<text x="${p[0]}" y="${p[1]}" text-anchor="middle">${String(d).padStart(2,'0')}</text>`}
}
 else if(mode==='2d'&&rangeType!=='day'){for(let col=0;col<7;col++)html+=`<text x="${69+col*step}" y="30" text-anchor="middle">${["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][col]}</text>`}
 for(const [index,item] of [...days.entries()].sort((a,b)=>mode==='2d'?0:project(annual?a[1].d-1:(a[0]+offset)%cols,annual?a[1].m:Math.floor((a[0]+offset)/cols))[1]-project(annual?b[1].d-1:(b[0]+offset)%cols,annual?b[1].m:Math.floor((b[0]+offset)/cols))[1])){const {m,d,key,record,group,future}=item,n=record?.total||0,color=record?colors[category(n)]:getComputedStyle(document.documentElement).getPropertyValue('--empty-cell').trim(),label=`${key} · ${future?'Future date':group==='unavailable'?'Hourly breakdown unavailable':record?full(n)+' tokens':'No records'}`;
 html+=`<g class="tile ${group==='empty'?'empty':''} ${group==='unavailable'?'unavailable':''} ${future?'future':''} ${filter!==null&&filter!==group?'dim':''} ${selected===key?'selected':''}" data-date="${key}" data-note="${noteIndex(group)}" tabindex="0" role="button" aria-label="${label}" aria-pressed="${selected===key}">`;
 const col=annual?d-1:(index+offset)%cols,row=annual?m:Math.floor((index+offset)/cols);
 if(mode==='2d'){const x=49+col*step,y=49+row*(annual?25:step),size=annual?20:40;html+=`<rect class="top" x="${x}" y="${y}" width="${size}" height="${size}" fill="${color}"/>`;if(!annual)html+=`<text pointer-events="none" x="${x+20}" y="${y+53}" text-anchor="middle" style="font-size:9px">${rangeType==='day'?key.slice(11):rangeType==='month'?d:key.slice(5)}</text>`}

 else{const h=record?3+n/peak*90:0,x=col,y=row,A=project(x,y,h),B=project(x+.84,y,h),C=project(x+.84,y+.84,h),D=project(x,y+.84,h);if(h){const top=[A,B,C,D],base=[project(x,y),project(x+.84,y),project(x+.84,y+.84),project(x,y+.84)];html+=`<path class="column-footprint" d="M${base.map(p=>p.join(',')).join('L')}Z"/>`;const hitFaces=[top,...top.map((p,i)=>[p,top[(i+1)%4],base[(i+1)%4],base[i]])];html+=`<path class="column-hit" d="${hitFaces.map(points=>'M'+points.map(p=>p.join(',')).join('L')+'Z').join(' ')}" fill="transparent"/><g class="column-body">`;const faces=[0,1,2,3].sort((i,j)=>(base[i][1]+base[(i+1)%4][1])-(base[j][1]+base[(j+1)%4][1]));for(const i of faces){const j=(i+1)%4;const dx=base[j][0]-base[i][0],dy=base[j][1]-base[i][1],length=Math.hypot(dx,dy)||1,frontFacing=-dx/length;const light=frontFacing>0?(dy<0?0:-.23):-.28;html+=polygon([top[i],top[j],base[j],base[i]],litColor(color,light))}}html+=polygon([A,B,C,D],record?litColor(color,document.documentElement.dataset.theme==='dark'?.06:.22):color,'top');if(h)html+='</g>';if(rangeType==='day'){const labelPoint=project(x+.42,y+1);html+=`<text x="${labelPoint[0]}" y="${labelPoint[1]+5}" text-anchor="middle" style="font-size:7px">${key.slice(11)}</text>`}}
 html+='</g>';
 }
 
 svg.innerHTML=mode==='3d'?`<g id="camera-scene">${html}</g>`:html;svg.classList.toggle('interactive-3d',mode==='3d');applyCamera();document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
}
$('chart').addEventListener('click',e=>{if(suppressClick){suppressClick=false;return}const cell=e.target.closest('[data-date]');if(!cell)return;selected=selected===cell.dataset.date?null:cell.dataset.date;document.querySelectorAll('.tile').forEach(t=>{t.classList.toggle('selected',t.dataset.date===selected);t.setAttribute('aria-pressed',t.dataset.date===selected)});renderLegend()});
$('chart').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}if(['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();const cells=[...document.querySelectorAll('.tile')],i=cells.indexOf(e.target),delta={ArrowRight:1,ArrowLeft:-1,ArrowDown:rangeType==='year'?31:rangeType==='day'?6:7,ArrowUp:rangeType==='year'?-31:rangeType==='day'?-6:-7}[e.key];cells[Math.min(cells.length-1,Math.max(0,i+delta))]?.focus()}});
$('legend').onclick=e=>{if(e.target.closest('[data-clear]')){selected=null;render();return}const b=e.target.closest('[data-filter]');if(b){filter=filter===b.dataset.filter?null:b.dataset.filter;render()}};
let modeTransition=0,modeFrame=0;
function switchView(next){
 const ticket=++modeTransition;cancelAnimationFrame(modeFrame);
 if(next===mode){render();return}
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){mode=next;render();return}
 const svg=$('chart'),forward=next==='3d';
 // Both endpoints use the same daily cells; interpolate their actual vertices.
 mode='2d';render();
 const flatBox=svg.getAttribute('viewBox').split(' ').map(Number),flatCells=new Map();
 const flatLabels=new Map([...svg.querySelectorAll('text')].map(el=>[el.textContent,{x:Number(el.getAttribute('x')),y:Number(el.getAttribute('y'))}]));
 svg.querySelectorAll('.tile').forEach(cell=>{const r=cell.querySelector('rect'),x=Number(r.getAttribute('x')),y=Number(r.getAttribute('y')),w=Number(r.getAttribute('width')),h=Number(r.getAttribute('height'));flatCells.set(cell.dataset.date,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]])});
 mode='3d';render();
 const depthBox=svg.getAttribute('viewBox').split(' ').map(Number),tracks=[];
 svg.querySelectorAll('.tile').forEach(cell=>{
  const flat=flatCells.get(cell.dataset.date),top=cell.querySelector('.top'),vertices=[...top.points].map(p=>[p.x,p.y]),polys=[...cell.querySelectorAll('polygon')];
  const side=polys.length>1?polys[0]:null,height=side?side.points[2].y-side.points[1].y:0;
  polys.forEach(poly=>{
   const end=[...poly.points].map(p=>[p.x,p.y]),start=[],ground=[];
   end.forEach(point=>{let corner=vertices.findIndex(v=>Math.abs(v[0]-point[0])<.001&&Math.abs(v[1]-point[1])<.001),raised=corner>=0;if(corner<0)corner=vertices.findIndex(v=>Math.abs(v[0]-point[0])<.001&&Math.abs(v[1]+height-point[1])<.001);start.push(flat[Math.max(0,corner)]);ground.push([point[0],point[1]+(raised?height:0)])});
   tracks.push({points:[...poly.points],start,delta:ground.map((p,i)=>[p[0]-start[i][0],p[1]-start[i][1]]),rise:end.map((p,i)=>[p[0]-ground[i][0],p[1]-ground[i][1]])});
  });
 });
 const annotations=[...svg.querySelectorAll('text')].map(el=>({el,start:flatLabels.get(el.textContent)||{x:Number(el.getAttribute('x')),y:Number(el.getAttribute('y'))},end:{x:Number(el.getAttribute('x')),y:Number(el.getAttribute('y'))}}));
 svg.classList.remove('interactive-3d');svg.style.pointerEvents='none';
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===next)));
 const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
 // Lightly damped spring: near-zero initial velocity and a restrained settling tail.
 const spring=t=>{if(t<=0)return 0;if(t>=1)return 1;const damping=.84,frequency=12,oscillation=frequency*Math.sqrt(1-damping*damping);return 1-Math.exp(-damping*frequency*t)*(Math.cos(oscillation*t)+damping/Math.sqrt(1-damping*damping)*Math.sin(oscillation*t))};
 const startTime=performance.now(),duration=1050;
 function frame(time){
  if(ticket!==modeTransition)return;
  const elapsed=Math.min(1,(time-startTime)/duration),progress=forward?elapsed:1-elapsed,tilt=forward?spring(elapsed/.86):1-spring((elapsed-.16)/.84),growth=forward?spring((elapsed-.2)/.8):Math.max(0,1-spring(elapsed/.64));
  svg.setAttribute('viewBox',flatBox.map((v,i)=>mix(v,depthBox[i],tilt)).join(' '));
  for(const {points,start,delta,rise} of tracks)for(let i=0;i<points.length;i++){points[i].x=start[i][0]+delta[i][0]*tilt+rise[i][0]*growth;points[i].y=start[i][1]+delta[i][1]*tilt+rise[i][1]*growth;}
  annotations.forEach(({el,start,end})=>{el.setAttribute('x',mix(start.x,end.x,tilt));el.setAttribute('y',mix(start.y,end.y,tilt))});
  if(elapsed<1)modeFrame=requestAnimationFrame(frame);else{svg.style.pointerEvents='';mode=next;render()}
 }
 frame(startTime);
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{ $('chart').style.pointerEvents='';switchView(b.dataset.mode)});


function rebuild(jump=false){data=UsageData.merge(sources,enabled,scope);if(jump){year=Number((Object.keys(data.days).sort().at(-1)||now).slice(0,4));rangeType='year';rangeStart=year+'-01-01';rangeEnd=year+'-12-31'}filter=null;render();document.querySelectorAll('[data-source]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.source===scope))}
document.querySelectorAll('[data-source]').forEach(b=>b.onclick=()=>{scope=b.dataset.source;selected=null;rebuild(true)});



function updateRangeControls(){
 $('range-prev').setAttribute('aria-label','Previous '+rangeType);$('range-next').setAttribute('aria-label','Next '+rangeType);
 $('range-prev').disabled=rangeStart<='1900-01-01';$('range-next').disabled=rangeEnd>='2100-12-31';
}
function changeRange(step){
 const y=Number(rangeStart.slice(0,4))+step;
 if(y<1900||y>2100)return;
 rangeType='year';year=y;rangeStart=y+'-01-01';rangeEnd=y+'-12-31';
 ++modeTransition;cancelAnimationFrame(modeFrame);selected=null;filter=null;render();
}
$('range-prev').onclick=()=>changeRange(-1);$('range-next').onclick=()=>changeRange(1);

function applyCamera(){const scene=$('camera-scene');if(scene){const c=viewCenter();scene.setAttribute('transform',`translate(${c.x} ${c.y}) scale(${camera.scale}) translate(${-c.x} ${-c.y})`)}}
function viewCenter(){const b=$('chart').viewBox.baseVal;return {x:b.x+b.width/2,y:b.y+b.height/2}}
function zoomCamera(factor){camera.scale=Math.max(.5,Math.min(4,camera.scale*factor));applyCamera()}
$('chart').addEventListener('wheel',e=>{if(mode!=='3d')return;e.preventDefault();const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?300:1);zoomCamera(Math.exp(-Math.max(-200,Math.min(200,delta))*.002))},{passive:false});
const pointers=new Map();let gesture=null,dragOrigin=null;
function gestureState(){const points=[...pointers.values()];if(points.length===1)return {x:points[0].x,y:points[0].y,distance:0};return {x:(points[0].x+points[1].x)/2,y:(points[0].y+points[1].y)/2,distance:Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y)}}
$('chart').addEventListener('pointerdown',e=>{if(mode!=='3d'||e.button!==0)return;suppressClick=false;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});gesture=gestureState();dragOrigin={x:e.clientX,y:e.clientY};if(pointers.size>1)suppressClick=true;$('chart').setPointerCapture(e.pointerId);$('chart').classList.add('dragging')});
let orbitFrame=0;
$('chart').addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId)||mode!=='3d')return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const next=gestureState();if(Math.hypot(e.clientX-dragOrigin.x,e.clientY-dragOrigin.y)>4)suppressClick=true;if(next.distance&&gesture.distance){zoomCamera(next.distance/gesture.distance)}else{camera.yaw+=(next.x-gesture.x)*.006;camera.tilt=Math.max(.35,Math.min(1.8,camera.tilt+(next.y-gesture.y)*.006));if(!orbitFrame)orbitFrame=requestAnimationFrame(()=>{orbitFrame=0;render()})}gesture=next});
function releasePointer(e){pointers.delete(e.pointerId);if(pointers.size)gesture=gestureState();else{$('chart').classList.remove('dragging');gesture=null}if($('chart').hasPointerCapture(e.pointerId))$('chart').releasePointerCapture(e.pointerId)}
$('chart').addEventListener('pointerup',releasePointer);$('chart').addEventListener('pointercancel',releasePointer);$('chart').addEventListener('lostpointercapture',e=>{pointers.delete(e.pointerId);if(!pointers.size)$('chart').classList.remove('dragging')});

function hideUsageTooltip(){const tip=$('usage-tooltip');if(tip)tip.hidden=true;document.querySelectorAll('.tile[aria-describedby]').forEach(cell=>cell.removeAttribute('aria-describedby'))}
function showUsageTooltip(cell,x,y){
 if(!cell||$('chart').classList.contains('dragging')){hideUsageTooltip();return}
 const key=cell.dataset.date,hourly=key.includes('T'),day=key.slice(0,10),r=hourly?null:data.days[key],tip=$('usage-tooltip');
 const date=new Intl.DateTimeFormat('en-US',{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(day+'T00:00:00Z'));
 tip.replaceChildren();
 const heading=document.createElement('div');heading.className='tooltip-date';heading.textContent=date+(hourly?' · '+key.slice(11):'');tip.append(heading);
 if(r&&key<=now){const total=document.createElement('div');total.className='tooltip-total';const value=document.createElement('strong');value.textContent=compact(r.total);const unit=document.createElement('span');unit.textContent='tokens';total.append(value,unit);tip.append(total);
 if(r.input!==null&&r.input!==undefined){for(const [label,value] of [['Uncached input',Math.max(0,r.input-r.cached-(r.cacheWrite||0))],['Cache reads',r.cached],['Cache writes',r.cacheWrite||0],['Output',r.output]]){const row=document.createElement('div');row.className='tooltip-row';const name=document.createElement('span'),amount=document.createElement('span');name.textContent=label;amount.textContent=compact(value);row.append(name,amount);tip.append(row)}}
 }else{const status=document.createElement('p');status.className='tooltip-status';status.textContent=day>now?'Future date':hourly?'Hourly breakdown unavailable':'No usage recorded';tip.append(status)}
 document.querySelectorAll('.tile[aria-describedby]').forEach(el=>el.removeAttribute('aria-describedby'));cell.setAttribute('aria-describedby','usage-tooltip');tip.hidden=false;
 const bounds=tip.getBoundingClientRect(),margin=12;let left=x+16,top=y-bounds.height-14;if(left+bounds.width>innerWidth-margin)left=x-bounds.width-16;if(top<margin)top=y+18;tip.style.left=Math.max(margin,Math.min(left,innerWidth-bounds.width-margin))+'px';tip.style.top=Math.max(margin,Math.min(top,innerHeight-bounds.height-margin))+'px';
}
$('chart').addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;showUsageTooltip(e.target.closest('.tile'),e.clientX,e.clientY)});
$('chart').addEventListener('pointerleave',hideUsageTooltip);
$('chart').addEventListener('pointerdown',hideUsageTooltip);
$('chart').addEventListener('wheel',hideUsageTooltip,{passive:true});
$('chart').addEventListener('focusin',e=>{const cell=e.target.closest('.tile');if(cell){const rect=cell.getBoundingClientRect();showUsageTooltip(cell,rect.x+rect.width/2,rect.y)}});
$('chart').addEventListener('focusout',hideUsageTooltip);
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideUsageTooltip()});window.addEventListener('scroll',hideUsageTooltip,true);window.addEventListener('resize',hideUsageTooltip);

const palettes={multicolor:{name:'Multicolor'},blue:{name:'Blue',h:215},green:{name:'Green',h:160},purple:{name:'Purple',h:265},orange:{name:'Orange',h:35},rose:{name:'Rose',h:345}};
let paletteName='multicolor';try{const saved=localStorage.getItem('tokenhub-palette');if(palettes[saved])paletteName=saved}catch{}
function hslHex(h,s,l){s/=100;l/=100;const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return '#'+f(0)+f(8)+f(4)}
function chartColors(){if(paletteName==='multicolor')return Array.from({length:5},(_,i)=>getComputedStyle(document.documentElement).getPropertyValue('--heat-'+i).trim());const dark=document.documentElement.dataset.theme==='dark';return [22,40,58,76,94].map((s,i)=>hslHex(palettes[paletteName].h,s,dark?35+i*7:82-i*8))}
function renderPaletteOptions(){$('palette-options').innerHTML=Object.entries(palettes).map(([key,p])=>`<button type="button" data-palette="${key}" aria-label="${p.name}" title="${p.name}" aria-pressed="${key===paletteName}"><span class="palette-dot ${key==='multicolor'?'multicolor':''}" style="${p.h!==undefined?'background:'+hslHex(p.h,80,58):''}" aria-hidden="true"></span><span class="palette-check" aria-hidden="true">${key===paletteName?'✓':''}</span></button>`).join('');const dot=$('palette-trigger').firstElementChild;dot.classList.toggle('multicolor',paletteName==='multicolor');dot.style.background=paletteName==='multicolor'?'':hslHex(palettes[paletteName].h,80,58);$('palette-trigger').setAttribute('aria-label','Chart colors: '+palettes[paletteName].name)}
function closePalette(){$('palette-panel').hidden=true;$('palette-trigger').setAttribute('aria-expanded','false')}
$('palette-trigger').onclick=()=>{const opening=$('palette-panel').hidden;$('palette-panel').hidden=!opening;$('palette-trigger').setAttribute('aria-expanded',String(opening))};
$('palette-options').onclick=e=>{const button=e.target.closest('[data-palette]');if(!button)return;paletteName=button.dataset.palette;try{localStorage.setItem('tokenhub-palette',paletteName)}catch{}renderPaletteOptions();render();$('palette-options').querySelector('[data-palette="'+paletteName+'"]').focus()};
document.addEventListener('click',e=>{if(!e.composedPath().includes(document.querySelector('.palette-control')))closePalette()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('palette-panel').hidden){closePalette();$('palette-trigger').focus()}});
renderPaletteOptions();

