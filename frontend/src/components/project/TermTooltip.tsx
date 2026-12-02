import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'

/** Inline definition available on hover, keyboard focus and touch. */
export function TermTooltip({ text, definition, title, format }: { text: string; definition: string; title?: string; format?: 'formula' }) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const tooltip = useRef<HTMLSpanElement>(null)
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null)
  const show = () => {
    const rect = trigger.current?.getBoundingClientRect()
    if (rect) setPosition({ left: Math.max(16, Math.min(rect.left, window.innerWidth - 296)), top: rect.bottom })
  }
  useLayoutEffect(() => {
    if (!position || !tooltip.current || !trigger.current) return
    const rect = trigger.current.getBoundingClientRect()
    const { height, width } = tooltip.current.getBoundingClientRect()
    const left = Math.max(16, Math.min(rect.left, window.innerWidth - width - 16))
    const preferredTop = rect.bottom + 8 + height <= window.innerHeight - 16
      ? rect.bottom + 8
      : rect.top - height - 8
    const top = Math.max(16, Math.min(preferredTop, window.innerHeight - height - 16))
    if (top !== position.top || left !== position.left) setPosition({ left, top })
  }, [position])
  useEffect(() => {
    if (!position) return
    const close = () => setPosition(null)
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') close() }
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    window.addEventListener('keydown', escape)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
      window.removeEventListener('keydown', escape)
    }
  }, [position])
  return <span className="project-term" onMouseEnter={show} onMouseLeave={() => setPosition(null)}>
    <button ref={trigger} type="button" className="project-term-trigger" aria-describedby={position ? id : undefined}
      onFocus={show} onBlur={() => setPosition(null)} onClick={show}>{text}</button>
    {position && <span ref={tooltip} id={id} role="tooltip" className={`project-term-tooltip${format === 'formula' ? ' project-term-tooltip--formula' : ''}`} style={position}>
      {title && <strong className="project-term-tooltip-title">{title}</strong>}
      {format === 'formula' ? definition.split('\n\n').map((group, index) => <span className="project-term-formula-group" key={index}>
        {group.split('\n').map((line, lineIndex) => {
          const equal = line.indexOf(' = ')
          return equal < 0
            ? <span className="project-term-formula-note" key={lineIndex}>{line}</span>
            : <span className="project-term-formula-line" key={lineIndex}><strong>{line.slice(0, equal)}</strong><span className="project-term-formula-equals">=</span><span>{line.slice(equal + 3)}</span></span>
        })}
      </span>) : definition}
    </span>}
  </span>
}
