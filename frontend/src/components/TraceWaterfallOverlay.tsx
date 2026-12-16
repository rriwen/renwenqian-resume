import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { DropdownMenu } from './DropdownMenu'
import { TraceNodeIcon } from './TraceNodeIcon'
import { IconClose } from './Icons'
import { LabTitle } from './lab/LabTitle'
import { traceDuration, traceSpans, traceSelfIntervals, visibleTraceSpans, type TraceSort } from '../data/traceWaterfall'
import '../styles/components/trace-waterfall.css'

export function TraceWaterfallOverlay({ title = 'Trace Waterfall', close, embedded = false, initialView = 'trace' }: { title?: string; close?: () => void; embedded?: boolean; initialView?: 'overview' | 'trace' | 'evidence' }) {
  const dialog = useRef<HTMLElement | null>(null)
  const titleId = useId()
  const Shell = embedded ? 'div' : 'dialog'
  const [inView, setInView] = useState(!embedded)
  useEffect(() => {
    if (!embedded || !dialog.current) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    observer.observe(dialog.current)
    return () => observer.disconnect()
  }, [embedded])
  const connections = useRef<HTMLDivElement>(null)
  const table = useRef<HTMLDivElement>(null)
  const [stepWidth, setStepWidth] = useState<number | null>(null)
  const [resizing, setResizing] = useState(false)
  const resizeOrigin = useRef<{x:number;width:number;max:number;scale:number} | null>(null)
  const resizeSteps = (event:ReactPointerEvent<HTMLDivElement>) => {
    const origin = resizeOrigin.current
    if (origin) setStepWidth(Math.max(180, Math.min(origin.max, origin.width + (event.clientX - origin.x) / origin.scale)))
  }
  const [timelineWidth, setTimelineWidth] = useState(1000)
  const [scrollTop, setScrollTop] = useState(0)
  const [isScrolling, setIsScrolling] = useState(false)
  const scrollEndTimer = useRef<ReturnType<typeof setTimeout>>()
  useEffect(() => () => clearTimeout(scrollEndTimer.current), [])
  useEffect(() => {
    const element = connections.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setTimelineWidth(Math.max(1, entry.contentRect.width)))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const [autoplay] = useState(() => (!embedded || initialView === 'trace') && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [now, setNow] = useState(() => autoplay ? 0 : traceDuration)
  const [playing, setPlaying] = useState(autoplay)
  const [query, setQuery] = useState('')
  const [legendFilter, setLegendFilter] = useState<'llm' | 'tool' | 'skill' | 'waiting' | 'error' | null>(null)
  const toggleLegend = (filter: NonNullable<typeof legendFilter>) => {
    setLegendFilter(current => current === filter ? null : filter)
    setSelected(null)
  }
  const [sort, setSort] = useState<TraceSort>('default')
  const [zoom, setZoom] = useState<number | null>(null)
  const [windowStart, setWindowStart] = useState(0)
  const domain = zoom ?? Math.min(traceDuration, Math.max(20, Math.ceil(now / 20) * 20))
  const viewport = useRef({domain, start:windowStart, full:domain})
  useEffect(() => {
    viewport.current={domain,start:zoom===null?0:windowStart,full:Math.min(traceDuration,Math.max(domain,20,Math.ceil(now/20)*20))}
  }, [domain,windowStart,zoom,now])
  const tickCount = zoom === null ? domain / 20 : 4
  const viewStart = zoom === null ? 0 : windowStart
  const position = (time:number) => (time-viewStart)/domain*100
  const [brush, setBrush] = useState<{start:number;end:number} | null>(null)
  const gesture = useRef<{start:number;end:number;left:number;width:number;domain:number;offset:number} | null>(null)
  const suppressClick = useRef(false)
  const resetZoom = () => {setZoom(null);setWindowStart(0);setSelected(null);setBrush(null)}
  const startBrush = (event:ReactPointerEvent<HTMLDivElement>) => {
    if(event.button!==0 || !(event.target as Element).closest('.trace-track,.trace-axis-scale'))return
    const axis=event.currentTarget.querySelector('.trace-axis-scale')!.getBoundingClientRect()
    const start=Math.max(0,Math.min(1,(event.clientX-axis.left)/axis.width))
    gesture.current={start,end:start,left:axis.left,width:axis.width,domain,offset:viewStart}
    suppressClick.current=false
  }
  const moveBrush = (event:ReactPointerEvent<HTMLDivElement>) => {
    const g=gesture.current;if(!g)return
    g.end=Math.max(0,Math.min(1,(event.clientX-g.left)/g.width))
    if(Math.abs(g.end-g.start)*g.width<6&&!suppressClick.current)return
    event.currentTarget.setPointerCapture(event.pointerId)
    suppressClick.current=true;setPlaying(false);setSelected(null)
    setBrush({start:Math.min(g.start,g.end)*100,end:Math.max(g.start,g.end)*100})
  }
  const endBrush = () => {
    const g=gesture.current;gesture.current=null;setBrush(null)
    if(g&&suppressClick.current){setWindowStart(g.offset+Math.min(g.start,g.end)*g.domain);setZoom(Math.max(.1,Math.abs(g.end-g.start)*g.domain))}
  }
  const [collapsed, setCollapsed] = useState<string[]>(initialView === 'overview' ? traceSpans.filter(span => span.kind === 'agent' && span.parent).map(span => span.id) : [])
  const [selected, setSelected] = useState<string | null>(null)
  const [tip, setTip] = useState<{left:number;top:number;maxHeight?:number}>({left:0,top:0})
  const detailPanel = useRef<HTMLDivElement>(null)
  const detailAnchor = useRef<{element:HTMLElement;x:number} | null>(null)
  useLayoutEffect(() => {
    const panel=detailPanel.current, anchor=detailAnchor.current, host=dialog.current
    if(!selected||!panel||!anchor||!host)return
    const place=()=>{
      const row=dialog.current?.querySelector<HTMLElement>('.trace-row.is-selected') || anchor.element.closest('.trace-row') || anchor.element
      const r=row.getBoundingClientRect(), d=host.getBoundingClientRect()
      const scale=d.width / host.offsetWidth
      const gap=8, margin=16
      const below=Math.max(0,(d.bottom-r.bottom)/scale-margin-gap), above=Math.max(0,(r.top-d.top)/scale-margin-gap)
      const height=Math.min(panel.scrollHeight+2,400)
      const useBelow=below>=height || below>=above
      const maxHeight=Math.min(400,useBelow?below:above)
      const top=useBelow?(r.bottom-d.top)/scale+gap:(r.top-d.top)/scale-gap-Math.min(height,maxHeight)
      const left=Math.max(margin,Math.min((anchor.x-d.left)/scale,host.offsetWidth-panel.offsetWidth-margin))
      setTip(previous=>previous.left===left&&previous.top===top&&previous.maxHeight===maxHeight?previous:{left,top,maxHeight})
    }
    place()
    const observer=new ResizeObserver(place)
    observer.observe(panel)
    window.addEventListener('resize',place)
    return ()=>{observer.disconnect();window.removeEventListener('resize',place)}
  },[selected])
  useEffect(() => {
    const element=table.current
    if(!element)return
    const onWheel=(event:WheelEvent)=>{
      if(!(event.target instanceof Element)||!event.target.closest('.trace-track,.trace-axis-scale'))return
      const pinch=event.ctrlKey
      const horizontal=Math.abs(event.deltaX)>Math.abs(event.deltaY)
      if(!pinch&&!horizontal)return
      const axis=element.querySelector('.trace-axis-scale')!.getBoundingClientRect()
      if(axis.width<=0)return
      const view=viewport.current
      // Preserve ordinary vertical scrolling; only consume timeline gestures.
      event.preventDefault()
      // The default fitted view cannot pan; incidental horizontal gestures must not freeze playback or its scale.
      if (!pinch && view.domain >= view.full) return
      const unit=event.deltaMode===1?16:event.deltaMode===2?axis.width:1
      const anchor=Math.max(0,Math.min(1,(event.clientX-axis.left)/axis.width))
      const nextDomain=pinch?Math.max(.1,Math.min(view.full,view.domain*Math.exp(Math.max(-1,Math.min(1,event.deltaY*unit*.01))))):view.domain
      const nextStart=Math.max(0,Math.min(view.full-nextDomain,pinch?view.start+anchor*(view.domain-nextDomain):view.start+event.deltaX*unit/axis.width*view.domain))
      viewport.current={...view,domain:nextDomain,start:nextStart}
      setZoom(nextDomain);setWindowStart(nextStart);setPlaying(false);setSelected(null);setBrush(null)
    }
    element.addEventListener('wheel',onWheel,{passive:false})
    return ()=>element.removeEventListener('wheel',onWheel)
  }, [])

  const showDetail = (id:string, element:HTMLElement, point?:{clientX:number;clientY:number}) => {
    const r=element.getBoundingClientRect()
    detailAnchor.current={element,x:(point?.clientX ?? r.left)+16}
    setSelected(id)
  }
  useLayoutEffect(() => {
    if (!embedded || initialView !== 'evidence') return
    const element = table.current?.querySelector<HTMLElement>('[data-span-id="query-error"] .trace-name-button')
    if (!element) return
    const row = element.closest<HTMLElement>('.trace-row')
    const scroller = table.current?.closest<HTMLElement>('.trace-scroll')
    if (row && scroller) {
      const scale = scroller.getBoundingClientRect().height / scroller.offsetHeight
      scroller.scrollTop += (row.getBoundingClientRect().top - scroller.getBoundingClientRect().top) / scale - 140
    }
    const frame = requestAnimationFrame(() => showDetail('query-error', element))
    return () => cancelAnimationFrame(frame)
  }, [embedded, initialView])
  useEffect(() => {
    if (embedded) return
    const previous = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    const element = dialog.current as HTMLDialogElement | null
    element?.showModal(); document.body.style.overflow = 'hidden'
    return () => { element?.close(); document.body.style.overflow = overflow; previous?.focus({ preventScroll:true }) }
  }, [embedded])
  useEffect(() => {
    if (!playing || !inView) return
    let last = performance.now()
    let frame = 0
    const tick = () => {
      const next = performance.now(), elapsed = (next - last) / 1000; last = next
      if (!document.hidden) setNow(value => Math.min(traceDuration, value + elapsed * 2))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, inView])
  useEffect(() => { if (now >= traceDuration) setPlaying(false) }, [now])
  const branchColor = (span: typeof traceSpans[number]):string => { const branch=span.kind==='agent'?span.id:span.parent; return branch==='semantic'?'var(--trace-green)':branch==='query'?'var(--trace-purple)':branch==='application'?'var(--trace-yellow)':branch==='modify'?'var(--trace-blue)':'var(--trace-blue)' }
  const completed = traceSpans.filter(span => span.start + span.duration <= now)
  const detail = traceSpans.find(span => span.id === selected)
  const matchesLegend = (span: typeof traceSpans[number]) => legendFilter === null ||
    (legendFilter === 'error' ? Boolean(span.error) && now >= span.start + span.duration :
      legendFilter === 'waiting' ? traceSpans.some(child => child.parent === span.id && child.start <= now) :
      span.kind === legendFilter)
  const rows = visibleTraceSpans(query, collapsed, sort).filter(span => span.start <= now)
  const stats = [['总耗时', `${now.toFixed(1)}s`], ['费用', `$${completed.reduce((sum,s) => sum+(s.cost || 0),0).toFixed(2)}`], ['Tokens', `${(completed.filter(s=>s.kind==='llm').reduce((sum,s)=>sum+(s.tokensIn||0)+(s.tokensOut||0),0)/1000).toFixed(1)}k`], ['异常', completed.filter(s=>s.error).length]]
  const content = <Shell ref={(element: HTMLDivElement | HTMLDialogElement | null) => { dialog.current = element }} className={`trace-dialog${embedded ? ' trace-embedded' : ''}`} aria-labelledby={titleId} onCancel={e=>{e.preventDefault();if(selected)setSelected(null);else close?.()}} onClick={e=>{if(!(e.target as Element).closest('.trace-name-button,.trace-track,.trace-hover-detail'))setSelected(null);if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close?.()}}}>
    <header className="trace-header"><div><LabTitle id={titleId} project="trace" embedded={embedded}>{title}</LabTitle></div>{!embedded && <button className="trace-icon" aria-label={`关闭 ${title}`} onClick={close}><IconClose /></button>}</header>
    <div className="trace-toolbar">
      <div className="trace-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input type="search" aria-label="搜索执行步骤" placeholder="搜索执行步骤…" value={query} onChange={e=>{setQuery(e.target.value);setSelected(null)}} /></div>
      <div className="trace-toolbar-actions">
        <button className="trace-icon" aria-label={playing?'暂停':'播放'} title={playing?'暂停':'播放'} onClick={()=>{if(now>=traceDuration){setNow(0);resetZoom()}setPlaying(p=>!p)}}><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{playing?<path d="M6 5h4v14H6zm8 0h4v14h-4z"/>:<path d="m7 4 14 8-14 8z"/>}</svg></button>
        <button className="trace-icon" aria-label="重新播放" title="重新播放" onClick={()=>{setNow(0);resetZoom();setLegendFilter(null);setPlaying(true)}}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 11a9 9 0 1 1 2 7M3 5v6h6"/></svg></button>
      </div>
    </div>
    <section className="trace-panel">
    <dl className="trace-stats">{stats.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <div className="trace-content"><div className="trace-scroll" onScroll={event=>{const top=event.currentTarget.scrollTop;flushSync(()=>{setSelected(null);setScrollTop(top);setIsScrolling(true)});clearTimeout(scrollEndTimer.current);scrollEndTimer.current=setTimeout(()=>setIsScrolling(false),180)}}><div ref={table} className={`trace-table${resizing?' is-resizing':''}`} style={{'--trace-grid-step':`${100/tickCount}%`,...(stepWidth===null?{}:{'--trace-step-width':`${stepWidth}px`})} as CSSProperties} onPointerDown={startBrush} onPointerMove={moveBrush} onPointerUp={endBrush} onPointerCancel={()=>{gesture.current=null;setBrush(null);suppressClick.current=false}} onClickCapture={e=>{if(suppressClick.current){e.preventDefault();e.stopPropagation();suppressClick.current=false}}} onDoubleClick={e=>{if((e.target as Element).closest('.trace-track,.trace-axis-scale'))resetZoom()}}>
      <div className="trace-column-resizer" role="separator" aria-label="调整执行步骤列宽" aria-orientation="vertical" aria-valuemin={180} aria-valuenow={stepWidth??undefined} tabIndex={0} title="拖动调整列宽，双击恢复"
        onPointerDown={event=>{
          if(event.button!==0)return
          event.preventDefault();event.stopPropagation()
          const table=event.currentTarget.parentElement!, name=table.querySelector<HTMLElement>('.trace-step-heading')!
          resizeOrigin.current={x:event.clientX,width:name.offsetWidth,max:table.clientWidth-280,scale:table.getBoundingClientRect().width/table.offsetWidth}
          event.currentTarget.setPointerCapture(event.pointerId);setResizing(true);setSelected(null)
        }}
        onPointerMove={resizeSteps}
        onPointerUp={event=>{resizeSteps(event);resizeOrigin.current=null;setResizing(false);event.currentTarget.releasePointerCapture(event.pointerId)}}
        onLostPointerCapture={()=>{resizeOrigin.current=null;setResizing(false)}}
        onDoubleClick={()=>setStepWidth(null)}
        onKeyDown={event=>{
          if(event.key==='Home'){event.preventDefault();setStepWidth(null)}
          if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
            event.preventDefault()
            const table=event.currentTarget.parentElement!, width=table.querySelector<HTMLElement>('.trace-step-heading')!.offsetWidth
            setStepWidth(Math.max(180,Math.min(table.clientWidth-280,width+(event.key==='ArrowRight'?16:-16))))
            setSelected(null)
          }
        }}/>
      <div className="trace-axis"><span className="trace-step-heading">执行步骤<DropdownMenu label="执行步骤排序" value={sort} options={[{value:'default',label:'默认排序'},{value:'duration',label:'按耗时排序'},{value:'tokens',label:'按 Token 消耗排序'}]} onSelect={value=>{setSort(value);setSelected(null)}} triggerClassName="trace-sort-trigger" icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 20V4m-4 4 4-4 4 4M16 4v16m-4-4 4 4 4-4"/></svg>}/></span><div className="trace-axis-scale" tabIndex={0} aria-label="时间轴：触控板捏合缩放、横向滑动平移；拖选放大，双击或 Escape 恢复" title="触控板捏合缩放 · 横向滑动平移 · 拖选放大 · 双击恢复" onKeyDown={e=>{if(e.key==='Escape'||e.key==='Home'){e.preventDefault();e.stopPropagation();resetZoom()}}}>{position(now)>=0&&position(now)<=100&&<i className="trace-playhead-dot" style={{left:`${position(now)}%`}} aria-hidden="true"/>}{brush&&<i className="trace-brush" style={{left:`${brush.start}%`,width:`${brush.end-brush.start}%`}}/>}{(zoom===null?[...Array.from({length:Math.ceil(domain/20)},(_,i)=>i*20),domain]:Array.from({length:5},(_,i)=>viewStart+domain*i/4)).map(t=><span key={t} style={{left:`${position(t)}%`}}>{Number(t.toFixed(1))}s</span>)}</div></div>
      <div className="trace-rows">{brush&&<div className="trace-brush-region"><i className="trace-brush" style={{left:`${brush.start}%`,width:`${brush.end-brush.start}%`}}/></div>}
      {position(now)>=0&&position(now)<=100&&<div className="trace-playhead-region" aria-hidden="true"><span className="trace-playhead" style={{left:`${position(now)}%`}}/></div>}
      <div ref={connections} className={`trace-connections${isScrolling?' is-scrolling':''}`} aria-hidden="true"><svg viewBox={`0 0 ${timelineWidth} ${rows.length*36}`} preserveAspectRatio="none">{rows.filter(s=>s.parent&&s.kind==='agent').map(span=>{
        const pi=rows.findIndex(s=>s.id===span.parent), ci=rows.indexOf(span)
        if(pi<0)return null
        const nextParent=rows.findIndex((item,index)=>index>ci&&item.kind==='agent'&&item.parent===span.parent)
        if(nextParent>=0&&nextParent*36<=scrollTop+36)return null
        // Match the visible segment edges, including their 1px inset.
        const x=position(span.start)*timelineWidth/100+1
        const end=position(Math.min(now,span.start+span.duration))*timelineWidth/100-1
        const radius=Math.min(8,Math.max(0,(end-x)/2))
        const y=Math.max(ci*36,scrollTop+36)+18, py=Math.max(pi*36,scrollTop)+27
        const color=branchColor(span)
        return <g key={span.id} style={{color,opacity:legendFilter&&!matchesLegend(span) ? .2 : 1}}><path d={`M ${x} ${py} V ${y-radius} Q ${x} ${y} ${x+radius} ${y}`} /><circle cx={x} cy={py} r="3"/>{now>=span.start+span.duration&&<><path d={`M ${end-radius} ${y} Q ${end} ${y} ${end} ${y-radius} V ${py}`} /><circle cx={end} cy={py} r="3"/></>}</g>
      })}</svg></div>
      {rows.map(span=>{
        const hasChildren=traceSpans.some(s=>s.parent===span.id), depth=span.parent ? (span.parent==='run'?1:2):0
        const started=now>=span.start, done=now>=span.start+span.duration
        const children=traceSpans.filter(s=>s.parent===span.id)
        const width=Math.max(0,Math.min(span.duration,now-span.start))/domain*100
        return <div key={span.id} data-span-id={span.id} style={{'--trace-branch':branchColor(span)} as CSSProperties} className={`trace-row${span.id==='application'||span.parent==='application'?' trace-warm':''}${legendFilter?(matchesLegend(span)?' is-legend-match':' is-legend-muted'):''}${selected===span.id?' is-selected':''}${hasChildren?' trace-parent':''}${!span.parent?' trace-root':''}${span.error&&done?' is-error-highlight':''}`}>
          <div className="trace-name" style={{paddingLeft:12+depth*18}}>{Array.from({length:depth},(_,i)=><i key={i} className="trace-tree-guide" style={{left:20+i*18}}/>)}{hasChildren?<button className="trace-fold" aria-label={`${collapsed.includes(span.id)?'展开':'收起'}${span.name}`} aria-expanded={!collapsed.includes(span.id)} onClick={()=>setCollapsed(ids=>ids.includes(span.id)?ids.filter(id=>id!==span.id):[...ids,span.id])}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m5 6 3 3 3-3"/></svg></button>:<span className="trace-fold-space"/>}<span className={`trace-node-icon trace-${span.kind}`} aria-hidden="true"><TraceNodeIcon span={span}/></span><button className="trace-name-button" aria-describedby={selected===span.id?'trace-hover-detail':undefined} onClick={e=>showDetail(span.id,e.currentTarget,e.detail?e:undefined)}>{span.name}</button>{span.error&&done&&<svg className="trace-failed-icon" viewBox="0 0 24 24" role="img" aria-label="Failed"><path d="M12 3 2 21h20Z"/><path d="M12 9v5m0 3v.1"/></svg>}</div>
          <div className="trace-track"><button className="trace-track-target" aria-label={`查看${span.name}详情，${span.duration}秒${span.error?'，异常':''}`} aria-describedby={selected===span.id?'trace-hover-detail':undefined} onClick={e=>showDetail(span.id,e.currentTarget,e.detail?e:undefined)}>
            {hasChildren?traceSelfIntervals(span,children,now).map(part=><span key={part.start} className="trace-bar trace-summary-bar" style={{left:`calc(${position(part.start)}% + 1px)`,width:`max(0px, calc(${part.duration/domain*100}% - 2px))`}}/>):<span className={`trace-bar trace-${span.kind}${hasChildren?' trace-summary-bar':''}${!done?' is-running':''}${span.error&&done?' trace-error':''}`} style={{left:`${position(span.start)}%`,width:`${width}%`,opacity:started?1:0}} >{!hasChildren && !done && <span className="trace-bar-pulse" />}{span.error&&done?<svg viewBox="0 0 24 24"><path d="m8 8 8 8m0-8-8 8"/></svg>:span.retryOf?<svg viewBox="0 0 24 24"><path d="M3 11a9 9 0 1 1 2 7M3 5v6h6"/></svg>:''}</span>}
            </button>
            {children.filter(child=>child.start<=now).map(child=><button type="button" aria-label={`查看子节点${child.name}详情，${child.duration}秒`} aria-describedby={selected===child.id?'trace-hover-detail':undefined} onClick={e=>showDetail(child.id,e.currentTarget,e.detail?e:undefined)} key={child.id} className={`trace-segment trace-${child.kind}${child.error&&now>=child.start+child.duration?' trace-error':''}`} style={{color:child.error&&now>=child.start+child.duration?'var(--trace-red)':branchColor(child),left:`calc(${position(child.start)}% + 1px)`,width:`max(0px, calc(${Math.min(child.duration,now-child.start)/domain*100}% - 2px))`}}>{child.error&&now>=child.start+child.duration&&<svg className="trace-wait-error" viewBox="0 0 16 16" aria-hidden="true"><path className="trace-wait-error-outline" d="m5 5 6 6m0-6-6 6"/><path d="m5 5 6 6m0-6-6 6"/></svg>}</button>)}

          </div>
        </div>
      })}
      </div>
      {!rows.length&&<p className="trace-empty">没有匹配的执行步骤</p>}
    </div></div>

    </div>

    </section>

    {detail&&<div ref={detailPanel} id="trace-hover-detail" role="dialog" aria-label={`${detail.name}详情`} className="trace-hover-detail" style={tip}>
      <header><div className="trace-detail-heading"><span className="trace-detail-logo"><TraceNodeIcon span={detail}/></span><h3>{detail.name}</h3></div><span className={`trace-status ${now<detail.start+detail.duration?'running':detail.error?'failed':'done'}`}>{now<detail.start+detail.duration?'执行中':detail.error?'失败':'完成'}</span><button className="trace-icon" aria-label="关闭步骤详情" onClick={()=>setSelected(null)}><IconClose/></button></header>
      <dl aria-label="步骤统计">
        <div><dt>耗时</dt><dd>{Number(Math.max(0,Math.min(detail.duration,now-detail.start)).toFixed(1))}s</dd></div>
        <div><dt>开始时间</dt><dd>+{detail.start}s</dd></div>
        <div><dt>费用</dt><dd>${(detail.cost??0).toFixed(2)}</dd></div>
        {detail.tokensIn!==undefined&&<div><dt>输入 Tokens</dt><dd>{detail.tokensIn.toLocaleString('zh-CN')}</dd></div>}
        {detail.tokensOut!==undefined&&<div><dt>输出 Tokens</dt><dd>{detail.tokensOut.toLocaleString('zh-CN')}</dd></div>}
      </dl>
      {detail.kind==='skill'&&<h4>Skill 调用</h4>}
      {detail.error&&now>=detail.start+detail.duration&&<TraceFailureMessage key={detail.id} errorCode={detail.errorCode ?? detail.id} message={detail.error} />}
      {detail.input&&<><h4>输入</h4><p>{detail.input}</p></>}{detail.output&&now>=detail.start+detail.duration&&<><h4>输出</h4><p>{detail.output}</p></>}
    </div>}
    <div className="trace-legend" aria-label="时间轴图例">
      <div className="trace-legend-group" aria-label="执行状态与关系">
        <button type="button" aria-pressed={legendFilter==='llm'} onClick={()=>toggleLegend('llm')} title="深色实心条表示模型调用，长度表示调用耗时。"><i className="trace-legend-sample trace-legend-solid" aria-hidden="true"/>模型调用</button>
        <button type="button" aria-pressed={legendFilter==='tool'} onClick={()=>toggleLegend('tool')} title="中等深浅的实色条表示工具调用，颜色沿用所属智能体。"><i className="trace-legend-sample trace-legend-tool" aria-hidden="true"/>工具调用</button>
        <button type="button" aria-pressed={legendFilter==='skill'} onClick={()=>toggleLegend('skill')} title="最浅色实心条表示 Skill 调用。"><i className="trace-legend-sample trace-legend-skill" aria-hidden="true"/>Skill 调用</button>
        <button type="button" aria-pressed={legendFilter==='waiting'} onClick={()=>toggleLegend('waiting')} title="斜线描边表示当前节点等待子任务执行或返回；实色时段表示当前节点自身执行。点击斜线分段查看对应子节点。"><i className="trace-legend-sample trace-legend-summary" aria-hidden="true"/>等待子任务</button>
        <button type="button" aria-pressed={legendFilter==='error'} onClick={()=>toggleLegend('error')} title="红色叉号表示该次调用失败。"><i className="trace-legend-sample trace-legend-error" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m8 8 8 8m0-8-8 8"/></svg></i>异常</button>
      </div>
    </div>
  </Shell>
  return embedded ? content : createPortal(content, document.body)
}

function TraceFailureMessage({ errorCode, message }: { errorCode: string; message: string }) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')
  async function copyErrorCode() {
    try {
      await navigator.clipboard.writeText(errorCode)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
  }
  return <div className="trace-failure-message"><p>{message}</p><div className="trace-span-id"><span>Error Code：<code>{errorCode}</code></span><button type="button" onClick={copyErrorCode} aria-label="复制 Error Code" title={copyState === 'copied' ? '已复制' : '复制 Error Code'}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{copyState === 'copied' ? <path d="m5 12 4 4L19 6"/> : <><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></>}</svg></button></div><span className="trace-copy-feedback" role="status">{copyState === 'copied' ? '已复制' : copyState === 'failed' ? '复制失败，请手动选择 Error Code 复制' : ''}</span></div>
}
