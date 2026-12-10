// Selection captures report text locally; no screenshot or network request is made.
export function startReportSelection(report, trigger, onConfirm, initial) {
  const bounds = report.getBoundingClientRect();
  const layer = document.createElement('div');
  layer.className = 'report-selection-layer';
  Object.assign(layer.style, {left:`${bounds.left}px`, top:`${bounds.top}px`, width:`${bounds.width}px`, height:`${bounds.height}px`});
  layer.setAttribute('role', 'dialog');
  layer.setAttribute('aria-label', '框选报告并提出修改要求');
  layer.innerHTML = '<div class="report-selection-box" hidden></div><form class="report-selection-form" hidden><textarea required aria-label="修改要求" placeholder="描述希望如何修改选中内容…" rows="1"></textarea><button type="submit" class="selection-send" aria-label="发送修改要求"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg></button></form>';
  const box = layer.querySelector('.report-selection-box');
  const form = layer.querySelector('form');
  const input = form.querySelector('textarea');
  const blocks = [...report.querySelectorAll('.summary, .metrics > section, .chart-panel, .detail, .report-section')].filter(el => {const r=el.getBoundingClientRect();return r.bottom>bounds.top && r.top<bounds.bottom;});
  let start = null, selected = [], chosenRect = null;
  const rectOf = el => {const r=el.getBoundingClientRect();return {x:r.left-bounds.left,y:r.top-bounds.top,w:r.width,h:r.height};};
  const close = () => {layer.remove();trigger.setAttribute('aria-pressed','false');document.removeEventListener('keydown', onKey, true);window.removeEventListener('resize', close);report.removeEventListener('scroll', close);trigger.focus({preventScroll:true});};
  const onKey = event => {
    if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();}
    if(event.key==='Tab'){const focusable=[...layer.querySelectorAll('button, textarea')].filter(el=>!el.closest('[hidden]'));const first=focusable[0],last=focusable.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}
  };
  const paint = r => {box.hidden=false;Object.assign(box.style,{left:`${r.x}px`,top:`${r.y}px`,width:`${r.w}px`,height:`${r.h}px`});};
  const resizeInput = () => {
    const width=Math.min(document.body.classList.contains('application-embed') ? 420 : 360,bounds.width-24);
    form.style.width=`${width}px`;
    input.style.height='auto';
    const maxHeight=Math.min(240, Math.max(80, window.innerHeight-48));
    input.style.height=`${Math.min(input.scrollHeight,maxHeight)}px`;
    input.style.overflowY=input.scrollHeight>maxHeight?'auto':'hidden';
    if(!chosenRect)return;
    const right=bounds.left+chosenRect.x+chosenRect.w;
    const left=Math.max(bounds.left+8,Math.min(right-width,bounds.right-width-8));
    const below=bounds.top+chosenRect.y+chosenRect.h+8;
    const height=form.offsetHeight;
    form.style.left=`${left}px`;
    const above = bounds.top + chosenRect.y - height - 8;
    form.style.top=`${above >= 8 ? above : Math.max(8, Math.min(below, window.innerHeight-height-8))}px`;
  };
  input.addEventListener('input',resizeInput);
  input.addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();form.requestSubmit();}});
  const choose = r => {
    selected=blocks.filter(el=>{const b=rectOf(el);return b.x<r.x+r.w&&b.x+b.w>r.x&&b.y<r.y+r.h&&b.y+b.h>r.y;});
    if(!selected.length){box.hidden=true;return;}
    paint(r);chosenRect=r;form.hidden=false;resizeInput();
    input.focus({preventScroll:true});
  };
  blocks.forEach(el=>{const b=rectOf(el);const button=document.createElement('button');button.type='button';button.className='report-selection-target';button.setAttribute('aria-label',`选择${el.querySelector('h2')?.textContent||el.innerText.split('\n')[0]}`);Object.assign(button.style,{left:`${b.x}px`,top:`${Math.max(0,b.y)}px`,width:`${b.w}px`,height:`${Math.min(b.y+b.h,bounds.height)-Math.max(0,b.y)}px`});button.onclick=event=>{if(event.detail===0)choose(b);};layer.append(button);});
  const point = e => ({x:Math.max(0,Math.min(bounds.width,e.clientX-bounds.left)),y:Math.max(0,Math.min(bounds.height,e.clientY-bounds.top))});
  const selectionRect = end => ({x:Math.min(start.x,end.x),y:Math.min(start.y,end.y),w:Math.abs(start.x-end.x),h:Math.abs(start.y-end.y)});
  layer.onpointerdown = event => {if(event.button!==0||event.target.closest('form'))return;event.preventDefault();form.hidden=true;start=point(event);layer.setPointerCapture(event.pointerId);};
  layer.onpointermove = event => {if(start)paint(selectionRect(point(event)));};
  layer.onpointerup = event => {if(!start)return;const p=point(event),r=selectionRect(p);start=null;layer.releasePointerCapture(event.pointerId);if(r.w<5&&r.h<5){const el=blocks.find(el=>{const b=rectOf(el);return p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h;});if(el)choose(rectOf(el));}else choose(r);};
  layer.onpointercancel = () => {start=null;box.hidden=true;};
  form.onsubmit=event=>{event.preventDefault();const request=input.value.trim();if(!request){input.focus();return;}const content=selected.map(el=>el.innerText.trim()).join('\n\n');close();onConfirm({request,content});};
  document.body.append(layer);trigger.setAttribute('aria-pressed','true');
  const initialBlock = typeof initial === 'string' ? report.querySelector(initial) : initial;
  if (initialBlock) choose(rectOf(initialBlock));
  else layer.querySelector('.report-selection-target')?.focus({preventScroll:true});
  document.addEventListener('keydown',onKey,true);window.addEventListener('resize',close);report.addEventListener('scroll',close,{passive:true});
  return close;
}
