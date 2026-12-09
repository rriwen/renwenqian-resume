import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { useNearViewport } from '../../hooks/useNearViewport'

/** Keep page scrolling available until the reader deliberately dwells on the demo. */
export function PrototypePreview({
  url,
  title,
  viewportWidth,
  viewportHeight,
  interactive = true,
  fitHeight = false,
  eager = false,
}: {
  url: string
  title: string
  viewportWidth?: number
  viewportHeight?: number
  interactive?: boolean
  fitHeight?: boolean
  /** Load immediately for above-the-fold heroes; otherwise wait until near the viewport. */
  eager?: boolean
}) {
  const container = useRef<HTMLDivElement>(null)
  const nearViewport = useNearViewport(container, { rootMargin: '240px 0px', once: false })
  const [keptAlive, setKeptAlive] = useState(eager)
  useEffect(() => {
    if (eager || nearViewport) {
      setKeptAlive(true)
      return
    }
    // Keep recently seen demos briefly so short scrolls do not remount iframes.
    const timer = window.setTimeout(() => setKeptAlive(false), 4000)
    return () => window.clearTimeout(timer)
  }, [eager, nearViewport])
  const shouldMount = eager || keptAlive
  const [scale, setScale] = useState(1)
  const [fittedHeight, setFittedHeight] = useState<number>()
  useEffect(() => {
    if (!viewportWidth || !container.current) return
    const element = container.current
    const update = () => {
      const nextScale = element.clientWidth / viewportWidth
      setScale(nextScale)
      if (fitHeight && nextScale > 0) setFittedHeight(element.clientHeight / nextScale)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [viewportWidth, fitHeight])
  const [active, setActive] = useState(false)
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null)
  const loading = shouldMount && loadedUrl !== url
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    setSlow(false)
    if (!loading) return
    const timeout = setTimeout(() => setSlow(true), 15000)
    return () => clearTimeout(timeout)
  }, [url, loading])
  useEffect(() => {
    if (shouldMount) return
    setLoadedUrl(null)
    setActive(false)
  }, [shouldMount])
  const [remaining, setRemaining] = useState<number | null>(null)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)
  const frame = useRef<HTMLIFrameElement>(null)

  const clearTimer = () => {
    if (timer.current !== null) clearInterval(timer.current)
    timer.current = null
  }
  const reset = () => {
    clearTimer()
    setActive(false)
    setRemaining(null)
  }
  const activate = (focus = false) => {
    clearTimer()
    setActive(true)
    setRemaining(null)
    if (focus) frame.current?.focus()
  }
  const trackPointer = (event: PointerEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    setPosition({ x: Math.max(8, Math.min(event.clientX - rect.left + 16, rect.width - 172)), y: Math.max(8, Math.min(event.clientY - rect.top + 16, rect.height - 40)) })
  }
  const start = (event: PointerEvent<HTMLButtonElement>) => {
    if (loading || !shouldMount || event.pointerType !== 'mouse') return
    clearTimer()
    trackPointer(event)
    const started = performance.now()
    setRemaining(2)
    timer.current = setInterval(() => {
      const left = 2000 - (performance.now() - started)
      if (left <= 0) activate()
      else setRemaining(Math.ceil(left / 1000))
    }, 50)
  }
  useEffect(() => {
    reset()
    return clearTimer
  }, [url])

  return (
    <div ref={container} style={fitHeight ? { height: '100%' } : viewportWidth && viewportHeight ? { aspectRatio: `${viewportWidth} / ${viewportHeight}` } : undefined} {...(!interactive ? { inert: '' } : {})} className={`project-detail-prototype-preview${active ? ' is-interactive' : ''}`} onPointerLeave={reset} onKeyDown={event => { if (event.key === 'Escape') reset() }}>
      {shouldMount ? (
        <iframe key={url} ref={frame} className={`media-image${loading ? '' : ' is-ready'}`} onLoad={() => setLoadedUrl(url)} style={viewportWidth ? { position: 'absolute', width: viewportWidth, height: (fitHeight ? fittedHeight : undefined) ?? viewportHeight ?? viewportWidth * 9 / 16, transform: `scale(${scale})`, transformOrigin: 'top left' } : undefined} src={url} title={title} loading={eager ? 'eager' : 'lazy'} allowFullScreen tabIndex={active ? 0 : -1} />
      ) : (
        <div className="media-image media-image--deferred" aria-hidden="true" />
      )}
      {(loading || !shouldMount) && <span className="media-loading" role="status" aria-label="Demo 加载中"><span className="media-loading-dot" aria-hidden="true" /></span>}
      {loading && slow && <a className="media-load-fallback" href={url} target="_blank" rel="noopener noreferrer">加载较慢，单独打开 Demo ↗</a>}
      {interactive && !active && <button type="button" disabled={loading || !shouldMount} className="project-detail-prototype-gate"
        aria-label={`启用${title}，鼠标停留两秒或按 Enter`}
        onPointerEnter={start} onPointerMove={trackPointer}
        onPointerDown={event => { if (event.pointerType !== 'mouse') activate() }}
        onClick={event => { if (event.detail === 0) activate(true) }}>
        {remaining !== null && <span className="project-detail-prototype-countdown" style={{ left: position.x, top: position.y }} aria-hidden="true">{`${remaining} 秒后可交互`}</span>}
      </button>}
      {interactive && active && <button type="button" className="project-detail-prototype-exit" onClick={reset}>{'退出交互'}</button>}
    </div>
  )
}
