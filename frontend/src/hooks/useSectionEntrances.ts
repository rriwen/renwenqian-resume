import { useLayoutEffect, useRef } from 'react'

// The timeline enters as one unit so its connecting lines stay in sequence.
export function useSectionEntrances() {
  const sections = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (!sections.current || typeof IntersectionObserver === 'undefined') return
    const items = sections.current.querySelectorAll(
      '.folio-heading, .showcase-card, .folio-row, .lab-slide, .about-career-timeline, .inquiry'
    )
    const threshold = .06
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting, intersectionRatio } of entries) {
        // Only reset fully offscreen items, even when scroll snapping changes direction.
        if (!isIntersecting) target.setAttribute('data-entrance', 'waiting')
        else if (intersectionRatio >= threshold) target.setAttribute('data-entrance', 'visible')
      }
    }, { threshold: [0, threshold] })
    for (const item of items) {
      item.setAttribute('data-entrance', 'waiting')
      observer.observe(item)
    }
    return () => {
      observer.disconnect()
      for (const item of items) item.removeAttribute('data-entrance')
    }
  }, [])
  return sections
}
