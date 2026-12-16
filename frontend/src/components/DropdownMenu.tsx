import { useEffect, useId, useRef, useState } from 'react'
import { CaretDownIcon } from '@phosphor-icons/react/dist/csr/CaretDown'
import { useAnchoredPanel } from '../hooks/useAnchoredPanel'
import type { ReactNode } from 'react'
import '../styles/components/dropdown-menu.css'

type Props<T extends string> = {
  icon?: ReactNode
  align?: 'start' | 'end'
  floating?: boolean
  triggerClassName?: string
  label: string
  currentLabel?: string
  /** Leave unset for a menu of actions. */
  value?: T
  options: { value: T; label: string; icon?: ReactNode }[]
  onSelect: (value: T) => void
}

export function DropdownMenu<T extends string>({ label, currentLabel, value, options, onSelect, icon, align = 'start', floating = false, triggerClassName = '' }: Props<T>) {
  const [open, setOpen] = useState(false)
  const [focusedIndex, setFocusedIndex] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  useAnchoredPanel(open && floating, triggerRef, panelRef, align)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])
  const menuId = useId()
  const selected = options.find((option) => option.value === value)
  const selectedLabel = selected?.label ?? currentLabel ?? label
  const triggerLabel = value === undefined ? label : `${label}：${selectedLabel}`
  const openMenu = () => {
    setFocusedIndex(Math.max(0, options.findIndex((option) => option.value === value)))
    setOpen(true)
  }
  const closeAndFocus = () => {
    setOpen(false)
    triggerRef.current?.focus({ preventScroll: true })
  }

  useEffect(() => {
    if (open) itemRefs.current[focusedIndex]?.focus({ preventScroll: true })
  }, [open, focusedIndex])

  useEffect(() => {
    if (!open) return
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  return <div ref={rootRef} className="dropdown-menu-root"
    onBlur={(event) => {
      if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }}
    onKeyDown={(event) => {
      if (event.key === 'Escape' && open) {
        event.preventDefault()
        event.stopPropagation()
        closeAndFocus()
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        if (!open) openMenu()
        else setFocusedIndex((index) => (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length)
      } else if (open && (event.key === 'Home' || event.key === 'End')) {
        event.preventDefault()
        setFocusedIndex(event.key === 'Home' ? 0 : options.length - 1)
      }
    }}>
    <button ref={triggerRef} type="button" className={`dropdown-menu-trigger ${triggerClassName}`} title={icon || selected?.icon ? triggerLabel : undefined}
      aria-label={triggerLabel} aria-haspopup="menu" aria-expanded={open} aria-controls={open ? menuId : undefined}
      onClick={() => open ? setOpen(false) : openMenu()}>
      {icon ?? <><span>{selected?.icon ?? selectedLabel}</span><CaretDownIcon size={14} aria-hidden="true" /></>}
    </button>
    {open && <div ref={panelRef} id={menuId} className="dropdown-menu-panel" data-align={align} data-floating={floating || undefined} role="menu" aria-label={label}>
      {options.map((option, index) => <button key={option.value} ref={(element) => { itemRefs.current[index] = element }}
        type="button" role={value === undefined ? 'menuitem' : 'menuitemradio'}
        aria-checked={value === undefined ? undefined : value === option.value} tabIndex={focusedIndex === index ? 0 : -1}
        onFocus={() => setFocusedIndex(index)}
        onClick={() => { closeAndFocus(); onSelect(option.value) }}>
        <span className={option.icon ? 'dropdown-menu-with-icon' : undefined}>{option.icon}{option.label}</span>
      </button>)}
    </div>}
  </div>
}
