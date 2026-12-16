import { useLayoutEffect, type RefObject } from 'react'

// Keep the panel inside its dialog's DOM and keyboard order, above scrollable panes.
export function useAnchoredPanel(open: boolean, trigger: RefObject<HTMLElement>, panel: RefObject<HTMLElement>, align: 'start' | 'end' = 'start') {
  useLayoutEffect(() => {
    const anchor = trigger.current
    const popup = panel.current
    if (!open || !anchor || !popup) return
    if (typeof popup.showPopover === 'function') {
      popup.setAttribute('popover', 'manual')
      popup.showPopover()
    }
    const place = () => {
      const rect = anchor.getBoundingClientRect()
      const edge = 12
      const gap = 6
      const viewport = window.visualViewport
      const left = (viewport?.offsetLeft ?? 0) + edge
      const top = (viewport?.offsetTop ?? 0) + edge
      const right = left + (viewport?.width ?? window.innerWidth) - 2 * edge
      const bottom = top + (viewport?.height ?? window.innerHeight) - 2 * edge
      popup.style.setProperty('--anchor-width', rect.width + 'px')
      popup.style.maxHeight = bottom - top + 'px'
      const { width, height } = popup.getBoundingClientRect()
      const x = align === 'end' ? rect.right - width : rect.left
      const above = rect.top - top
      const below = bottom - rect.bottom
      const y = below < height + gap && above > below ? rect.top - gap - height : rect.bottom + gap
      popup.style.left = Math.max(left, Math.min(right - width, x)) + 'px'
      popup.style.top = Math.max(top, Math.min(bottom - height, y)) + 'px'
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(anchor)
    observer.observe(popup)
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    window.visualViewport?.addEventListener('resize', place)
    window.visualViewport?.addEventListener('scroll', place)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
      window.visualViewport?.removeEventListener('resize', place)
      window.visualViewport?.removeEventListener('scroll', place)
      if (popup.isConnected && popup.hasAttribute('popover')) {
        popup.hidePopover()
        popup.removeAttribute('popover')
      }
    }
  }, [open, trigger, panel, align])
}
