import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useAnchoredPanel } from '../../hooks/useAnchoredPanel'

type Props = {
  label: string
  description?: string
  trigger: ReactNode
  className?: string
  panelClassName?: string
  children: (close: () => void) => ReactNode
}

export function LabPopover({ label, description, trigger, className = '', panelClassName = '', children }: Props) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  useAnchoredPanel(open, button, panel)

  function close() {
    setOpen(false)
    button.current?.focus({ preventScroll: true })
  }
  useLayoutEffect(() => {
    const el = panel.current
    if (!open || !el) return
    const initial = el.querySelector<HTMLElement>('[data-autofocus]') ??
      el.querySelector<HTMLElement>('button:enabled,input:enabled,[tabindex="0"]')
    initial?.focus({ preventScroll: true })
  }, [open])
  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  return <div ref={root} className={`lab-popover ${className}`}
    onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }}
    onKeyDown={event => {
      if (!open || event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      close()
    }}>
    <button ref={button} type="button" className="lab-popover-trigger" aria-label={label} aria-haspopup="dialog"
      aria-description={description} aria-controls={open ? id : undefined} aria-expanded={open} onClick={() => setOpen(!open)}>
      {trigger}
    </button>
    {open && <div id={id} ref={panel} role="dialog" aria-label={label} className={`lab-popover-panel ${panelClassName}`}>
      {children(close)}
    </div>}
  </div>
}
