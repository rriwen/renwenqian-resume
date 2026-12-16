import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ReplayConversation } from './ReplayConversation'
import { IconClose } from '../Icons'
import { LabTitle } from '../lab/LabTitle'
import { replayLayers, replayRounds } from '../../data/agentReplay'
import { getReplayObjects } from '../../data/replayObjects'
import '../../styles/components/agent-replay.css'

export function AgentReplayOverlay({ title = '智能体回放', close, embedded = false }: { title?: string; close?: () => void; embedded?: boolean }) {
  const Shell = embedded ? 'div' : 'dialog'
  const dialog = useRef<HTMLDialogElement | null>(null)
  const id = useId()
  const [round, setRound] = useState(1), [step, setStep] = useState(2)
  const [hovered, setHovered] = useState<{ label: string; x: number; y: number } | null>(null)
  const [angle, setAngle] = useState(-Math.PI / 4 - .04)
  const drag = useRef<{ x: number; angle: number } | null>(null)
  const current = replayRounds[round], selected = current.steps[step]
  function stepStart(offset: number) {
    const seconds = Math.floor(current.time.split(':').reduce((total, part) => total * 60 + Number(part), 0) + offset)
    return [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60].map(value => String(value).padStart(2, '0')).join(':')
  }
  function selectRound(index: number) { setRound(index); setStep(0); setHovered(null) }
  function selectStep(index: number) { setStep(index); setHovered(null) }
  useEffect(() => {
    if (embedded) return
    const previous = document.activeElement as HTMLElement | null, overflow = document.body.style.overflow, element = dialog.current
    element?.showModal(); document.body.style.overflow = 'hidden'
    return () => { element?.close?.(); document.body.style.overflow = overflow; previous?.focus({ preventScroll: true }) }
  }, [embedded])
  function project(x: number, y: number, z: number) {
    const rx = x * Math.cos(angle) - y * Math.sin(angle), ry = x * Math.sin(angle) + y * Math.cos(angle)
    return [275 + rx, 220 + ry * .32 - z]
  }
  function roundedPlane(size: number, z: number) {
    const r = 18
    const point = (x: number, y: number) => project(x, y, z).join(',')
    return `M${point(-size+r,-size)} L${point(size-r,-size)} Q${point(size,-size)} ${point(size,-size+r)} L${point(size,size-r)} Q${point(size,size)} ${point(size-r,size)} L${point(-size+r,size)} Q${point(-size,size)} ${point(-size,size-r)} L${point(-size,-size+r)} Q${point(-size,-size)} ${point(-size+r,-size)} Z`
  }
  const scene = getReplayObjects(round)
  const activeLayers = scene.flatMap((objects, layer) => objects.some(object => object.steps.includes(step)) ? [layer] : [])
  function objectPosition(layer: number, index: number) {
    const size = 150 * (1 - Math.abs(layer - 2) * .15)
    const count = scene[layer].length
    const offsets = count === 1 ? [[0,0]] : count === 2 ? [[-.4,0],[.4,0]]
      : count === 3 ? [[-.5,0],[0,0],[.5,0]] : [[-.5,-.4],[0,-.4],[.5,-.4],[-.5,.4],[0,.4],[.5,.4]]
    return project(offsets[index][0]*size, offsets[index][1]*size, 152-layer*76)
  }
  const positions = scene.map((objects, layer) => objectPosition(layer, Math.max(0, objects.findIndex(object => object.steps.includes(step)))))
  const content = <Shell className={`replay-dialog${embedded ? ' replay-embedded' : ''}`} ref={(element: HTMLDivElement | HTMLDialogElement | null) => { dialog.current = element as HTMLDialogElement | null }} aria-labelledby={id} onCancel={event => { event.preventDefault(); close?.() }} onClick={event => { if (event.target === event.currentTarget) { const r = event.currentTarget.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) close?.() } }}>
    <header className="replay-header"><div><LabTitle id={id} project="replay" embedded={embedded}>{title}</LabTitle></div>{!embedded && <button className="icon-button" onClick={close} aria-label={`关闭 ${title}`}><IconClose /></button>}</header>
    <div className="replay-layout">
      <nav className="replay-rounds" aria-label="对话轮次"><div className="replay-round-list">{replayRounds.map((item, i) => <div className="replay-round-item" key={item.time}><button className="replay-round" aria-pressed={round === i} onClick={() => selectRound(i)}><strong>{item.question}</strong><span className="replay-round-meta">第 {i + 1} 轮 · {item.time}<RoundStatus count={item.steps.filter(step => step.status === '异常').length}/></span></button>{i < replayRounds.length - 1 && <svg className="replay-round-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>}</div>)}</div></nav>

      <section className="replay-workspace" role="tabpanel" id={`${id}-step-panel`} aria-labelledby={`${id}-step-${step}`}>
        <div className="replay-visual">
        <div className="replay-steps" role="tablist" aria-label="执行步骤" aria-orientation="vertical">{current.steps.map((item,i) => <button key={item.title} role="tab" id={`${id}-step-${i}`} aria-controls={`${id}-step-panel`} aria-selected={step===i} tabIndex={step===i ? 0 : -1} onKeyDown={event => { const next = event.key === "ArrowDown" ? (i + 1) % current.steps.length : event.key === "ArrowUp" ? (i + current.steps.length - 1) % current.steps.length : event.key === "Home" ? 0 : event.key === "End" ? current.steps.length - 1 : null; if (next !== null) { event.preventDefault(); selectStep(next); document.getElementById(`${id}-step-${next}`)?.focus() } }} onClick={() => selectStep(i)}><span className="replay-step-heading"><strong>{item.title}</strong><span className={`replay-step-status ${item.status === '异常' ? 'error' : ''}`} role="img" aria-label={item.status} title={item.status}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{item.status === '异常' ? <><path fill="currentColor" stroke="none" d="M10.3 3.8a2 2 0 0 1 3.4 0l8.1 14A2 2 0 0 1 20.1 21H3.9a2 2 0 0 1-1.7-3.2Z"/><path d="M12 9v5m0 3h.01" stroke="var(--page-bg)" strokeWidth="2"/></> : <><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></>}</svg></span></span><small className="replay-tab-timing"><span>开始于 {stepStart(item.start)}</span><span>耗时 {item.duration}</span></small></button>)}</div>
        <div className="replay-map">
          <svg viewBox="0 -20 600 480" aria-label="分层数据关系图，可拖动旋转" onPointerDown={event => { if ((event.target as Element).closest('[role=button]')) return; drag.current = { x: event.clientX, angle }; event.currentTarget.setPointerCapture(event.pointerId) }} onPointerMove={event => { if (drag.current) setAngle(drag.current.angle + (event.clientX - drag.current.x) / 220) }} onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }}>
            {[4, 3, 2, 1, 0].map(i => { const z = 152 - i * 76; const size = 150 * (1 - Math.abs(i - 2) * .15); const outline = roundedPlane(size, z); return <g key={i} data-replay-layer={i}><path className={activeLayers.includes(i) ? 'replay-plane active' : 'replay-plane'} d={outline}/>{[-.6,-.2,.2,.6].map(ratio => { const x = size * ratio; const a=project(x,-size,z),b=project(x,size,z); return <line className="replay-gridline" key={x} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]}/> })}</g> })}
            {replayLayers.map((label, i) => <g key={label} data-replay-layer={i} className={`replay-layer-key ${activeLayers.includes(i) ? 'active' : ''}`}><circle cx="520" cy={68 + i * 76} r="3"/><text className="replay-layer-label" x="532" y={72 + i * 76}>{label}</text></g>)}
            {selected.connections.map(([from, to]) => <g key={`${from}-${to}`} data-replay-layer={to}><line className={`replay-connection active ${selected.status === '异常' && (from === 3 || to === 3) ? 'error' : ''}`} x1={positions[from][0]} y1={positions[from][1]} x2={positions[to][0]} y2={positions[to][1]}/></g>)}
            {replayLayers.flatMap((_, layer) => {
              return scene[layer].map((object, index) => {
                const [x,y] = objectPosition(layer, index)
                const label = `${object.name}：${object.detail}`
                const active = object.steps.includes(step)
                return <g key={`${layer}-${index}`} data-replay-layer={layer} role="button" tabIndex={0} aria-label={`查看${replayLayers[layer]}：${object.name}`} aria-pressed={active} className={`replay-object ${active ? 'active' : ''}`} onMouseEnter={() => setHovered({label,x,y})} onMouseLeave={() => setHovered(null)} onFocus={() => setHovered({label,x,y})} onBlur={() => setHovered(null)} onClick={() => { selectStep(object.step); setHovered({label,x,y}) }} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectStep(object.step); setHovered({label,x,y}) } }}>
                <rect x={x-16} y={y-18} width="32" height="34" fill="transparent"/>
                <path className="replay-cube-top" d={`M${x} ${y-10} l9 5 -9 5 -9 -5 Z`}/>
                <path className="replay-cube-left" d={`M${x-9} ${y-5} l9 5 v11 l-9 -5 Z`}/>
                <path className="replay-cube-right" d={`M${x} ${y} l9 -5 v11 l-9 5 Z`}/>
              </g>
              })
            })}
            {hovered && (() => {
              const lines = hovered.label.match(/[^\n]{1,24}/gu) ?? []
              const width = Math.min(284, Math.max(100, hovered.label.length * 11 + 20))
              const height = lines.length * 18 + 16
              const x = Math.max(8, Math.min(hovered.x + 16, 590 - width))
              const y = Math.max(-12, hovered.y - height - 14)
              return <g className="replay-object-tooltip" pointerEvents="none"><rect x={x} y={y} width={width} height={height} rx="6"/><text>{lines.map((line, i) => <tspan key={i} x={x+10} y={y+21+i*18}>{line}</tspan>)}</text></g>
            })()}

          </svg>
        </div>


        </div>
      <aside className="replay-evidence"><ReplayConversation round={round} step={step}/>{round===2&&<button className="replay-history-link" onClick={()=>{selectRound(1);setStep(2)}}>查看原轮失败记录 ↗</button>}</aside>
      </section>

    </div>
  </Shell>
  return embedded ? content : createPortal(content, document.body)
}

function RoundStatus({ count }: { count: number }) {
  return <span className={`replay-round-status ${count ? 'error' : ''}`} role="img" aria-label={count ? `${count} 处异常` : '已完成'} title={count ? `${count} 处异常` : '已完成'}>
    {count ? <><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M10.3 3.8a2 2 0 0 1 3.4 0l8.1 14A2 2 0 0 1 20.1 21H3.9a2 2 0 0 1-1.7-3.2Z"/><path d="M12 9v5m0 3h.01" fill="none" stroke="var(--page-bg)" strokeWidth="2" strokeLinecap="round"/></svg><span>{count}</span></> : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>}
  </span>
}
