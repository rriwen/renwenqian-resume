import { useEffect } from 'react'

type Destination = { slide: HTMLElement; block: 'start' | 'end' }

// CSS snap handles touch, scrollbars and long slides. Advance small wheel
// steps and keyboard input explicitly so they don't settle back on the same slide.
export function useSlideNavigation() {
  useEffect(() => {
    const slides = Array.from(document.querySelectorAll<HTMLElement>('.folio-home .folio-hero, .folio-home .folio-section'))
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const modalOpen = () => document.querySelector('dialog[open], [aria-modal="true"]')
    const destination = (direction: number, step: number): Destination | undefined => {
      const index = slides.findIndex(slide => slide.getBoundingClientRect().bottom > innerHeight / 2)
      if (index < 0) return
      const { top, bottom } = slides[index].getBoundingClientRect()
      const remaining = direction > 0 ? bottom - innerHeight : -top
      // Let the browser scroll inside a tall slide, but stop a large step at its edge.
      if (remaining > 1) {
        if (step < remaining) return
        return { slide: slides[index], block: direction > 0 ? 'end' : 'start' }
      }
      const next = slides[index + direction]
      if (next) return { slide: next, block: direction > 0 ? 'start' : 'end' }
    }
    const turn = ({ slide, block }: Destination) => {
      slide.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block })
    }

    let distance = 0, last = 0, lockedUntil = 0
    const wheel = (event: WheelEvent) => {
      if (!event.cancelable || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey ||
          Math.abs(event.deltaX) >= Math.abs(event.deltaY) || modalOpen()) return
      const now = performance.now()
      // A trackpad can continue emitting momentum events after a page has settled.
      if (now < lockedUntil) {
        event.preventDefault()
        lockedUntil = Math.max(lockedUntil, now + 120)
        return
      }
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1)
      const direction = Math.sign(delta)
      const target = destination(direction, Math.abs(delta))
      if (!target) return
      event.preventDefault()
      if (now - last > 150 || distance * direction < 0) distance = 0
      last = now
      distance += delta
      if (Math.abs(distance) < 18) return
      distance = 0
      lockedUntil = now + (reduced.matches ? 180 : 550)
      turn(target)
    }
    const key = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || modalOpen()) return
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable], [role="slider"]')) return
      if (event.key === ' ' && event.target instanceof Element && event.target.closest('button, a, summary')) return
      const direction = event.key === ' ' ? (event.shiftKey ? -1 : 1)
        : ['PageDown', 'ArrowDown'].includes(event.key) ? 1
        : ['PageUp', 'ArrowUp'].includes(event.key) ? -1 : 0
      if (!direction) return
      const target = destination(direction, event.key.startsWith('Arrow') ? 0 : innerHeight)
      if (!target) return
      event.preventDefault()
      if (!event.repeat) turn(target)
    }
    window.addEventListener('wheel', wheel, { passive:false })
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('wheel', wheel)
      window.removeEventListener('keydown', key)
    }
  }, [])
}
