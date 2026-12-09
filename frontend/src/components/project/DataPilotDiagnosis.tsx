import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react'
import { CaseStudyMediaFrame } from './CaseStudyMedia'
import { useNearViewport } from '../../hooks/useNearViewport'

const AgentReplayOverlay = lazy(() => import('../agent-replay/AgentReplayOverlay').then(module => ({ default: module.AgentReplayOverlay })))
const TraceWaterfallOverlay = lazy(() => import('../TraceWaterfallOverlay').then(module => ({ default: module.TraceWaterfallOverlay })))

const views = ['overview', 'trace', 'evidence'] as const

export function DataPilotDiagnosis({ steps }: { steps: string[] }) {
  const [active, setActive] = useState(0)
  const id = useId()
  const host = useRef<HTMLDivElement>(null)
  const nearViewport = useNearViewport(host, { rootMargin: '200px 0px', once: true })
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const items = steps.map(step => {
    const split = step.indexOf('：')
    return { title: step.slice(0, split), description: step.slice(split + 1) }
  })
  return <div className="datapilot-diagnosis-tabs scenario-card" ref={host}>
    <div role="tablist" aria-label="异常排查路径" className="scenario-stepper">
      {items.map((item, index) => <button key={item.title} ref={element => { buttons.current[index] = element }} type="button" role="tab" id={`${id}-tab-${index}`} aria-selected={active === index} aria-controls={`${id}-panel`} tabIndex={active === index ? 0 : -1}
        onClick={() => setActive(index)} onKeyDown={event => {
          const next = event.key === 'ArrowRight' ? (index + 1) % items.length : event.key === 'ArrowLeft' ? (index - 1 + items.length) % items.length : event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : null
          if (next === null) return
          event.preventDefault()
          setActive(next)
          buttons.current[next]?.focus({ preventScroll: true })
        }}><span className="scenario-step-number">{index + 1}</span><span className="scenario-step-label">{item.title}</span>{index < items.length - 1 && <svg className="scenario-tab-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>}</button>)}
    </div>
    <div className="datapilot-diagnosis-panel scenario-panel" tabIndex={0} role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${active}`}>
      <p className="datapilot-diagnosis-description">{items[active]?.description}</p>
      <div className="datapilot-trace-frame"><CaseStudyMediaFrame index={1}>{nearViewport ? <Suspense fallback={<div className="media-loading" role="status" aria-label="演示加载中"><span className="media-loading-dot" aria-hidden="true" /></div>}>{active === 0 ? <EmbeddedAgentReplay /> : <TraceWaterfallOverlay key={active} embedded initialView={views[active]} />}</Suspense> : <div className="media-loading" role="status" aria-label="演示加载中"><span className="media-loading-dot" aria-hidden="true" /></div>}</CaseStudyMediaFrame></div>
    </div>
  </div>
}

function EmbeddedAgentReplay() {
  const host = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  useEffect(() => {
    if (!host.current) return
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / 1200))
    observer.observe(host.current)
    return () => observer.disconnect()
  }, [])
  return <div ref={host} className="datapilot-replay-preview" ><div style={{ width: 1200, height: `calc(var(--replay-preview-height) / ${scale})`, zoom: scale }}><AgentReplayOverlay embedded /></div></div>
}
