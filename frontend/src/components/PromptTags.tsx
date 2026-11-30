import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'

export function PromptTags({ tags }: { tags: string[] }) {
  const container = useRef<HTMLDivElement>(null)
  const tooltipId = useId()
  const tooltip = useRef<HTMLDivElement>(null)
  const badge = useRef<HTMLSpanElement>(null)
  const [open, setOpen] = useState(false)
  useLayoutEffect(() => {
    const popup = tooltip.current
    if (!popup || !open || !badge.current) return
    popup.showPopover()
    const anchor = badge.current.getBoundingClientRect()
    const box = popup.getBoundingClientRect()
    popup.style.left = `${Math.max(8, Math.min(anchor.left + anchor.width / 2 - box.width / 2, window.innerWidth - box.width - 8))}px`
    popup.style.top = `${anchor.top >= box.height + 16 ? anchor.top - box.height - 8 : anchor.bottom + 8}px`
    return () => { if (popup.matches(':popover-open')) popup.hidePopover() }
  }, [open])
  useEffect(() => {
    if (!open) return
    const dismiss = () => setOpen(false)
    window.addEventListener('scroll', dismiss, true)
    window.addEventListener('resize', dismiss)
    return () => {
      window.removeEventListener('scroll', dismiss, true)
      window.removeEventListener('resize', dismiss)
    }
  }, [open])
  const measure = useRef<HTMLDivElement>(null)
  const [count, setCount] = useState(tags.length)
  useLayoutEffect(() => {
    const element = container.current
    if (!element) return
    const update = () => {
      const spans = Array.from(measure.current?.children ?? []) as HTMLElement[]
      const widths = spans.slice(0, tags.length).map(span => span.getBoundingClientRect().width)
      const available = element.clientWidth
      let used = 0
      let visible = 0
      for (let i = 0; i < widths.length; i++) {
        const total = used + (i ? 6 : 0) + widths[i]
        const remaining = i < widths.length - 1 ? 6 + (spans[tags.length]?.getBoundingClientRect().width ?? 30) : 0
        if (total + remaining > available) break
        used = total
        visible++
      }
      setCount(visible)
    }
    const observer = new ResizeObserver(update)
    observer.observe(element)
    update()
    void document.fonts.ready.then(update)
    return () => observer.disconnect()
  }, [tags])
  const hidden = tags.slice(count)
  return <div ref={container} className="prompt-studio-item-tags">
    {tags.slice(0, count).map(tag => <span key={tag}>{tag}</span>)}
    {hidden.length > 0 && <span ref={badge} className="prompt-tags-more" tabIndex={0} aria-label={`全部标签：${tags.join('、')}`} aria-describedby={open ? tooltipId : undefined} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onClick={event => event.stopPropagation()} onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); setOpen(false) } }}>+{hidden.length}</span>}
    <div {...{ popover: 'manual' as const }} ref={tooltip} id={tooltipId} role="tooltip" className="prompt-tags-tooltip">{tags.join('、')}</div>
    <div ref={measure} className="prompt-tags-measure" aria-hidden="true">{tags.map(tag => <span key={tag}>{tag}</span>)}<span>+{tags.length}</span></div>
  </div>
}
