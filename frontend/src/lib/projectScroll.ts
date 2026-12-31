import { createContext } from 'react'
import type { Location } from 'react-router-dom'

const positionKey = 'as4x-page-positions'

type PagePosition = {
  top: number
  height: number
  section?: { id: string; offset: number }
  atEnd: boolean
}

export const PagePositions = createContext(new Map<string, PagePosition>())

// offsetTop ignores the entrance animation's translateY, including on nested sections.
function sectionTop(element: HTMLElement) {
  let top = 0
  for (let node: HTMLElement | null = element; node; node = node.offsetParent as HTMLElement | null) {
    top += node.offsetTop
  }
  return top
}

export function capturePagePosition(): PagePosition {
  // Earlier images can have different heights before their lazy previews load.
  const section = Array.from(document.querySelectorAll<HTMLElement>('main section[id]')).reverse().find(element => {
    const rect = element.getBoundingClientRect()
    return rect.top <= window.innerHeight / 2 && rect.bottom > 0
  })
  const top = window.scrollY
  const height = document.documentElement.scrollHeight
  return {
    top, height,
    atEnd: top > 0 && top + window.innerHeight >= height - 1,
    section: section && { id: section.id, offset: sectionTop(section) - top },
  }
}

export function savePagePosition(key: string, positions: Map<string, PagePosition>) {
  positions.set(key, capturePagePosition())
  const snapshot = { key, url: window.location.href, entries: [...positions] }
  try { sessionStorage.setItem(positionKey, JSON.stringify(snapshot)) }
  catch { /* In-memory restoration still works. */ }
}

export function initialPagePositions(location: Location) {
  const positions = new Map<string, PagePosition>()
  // A fresh tab can inherit session storage, the same URL and the default history key.
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  if (navigation?.type !== 'reload') return positions
  try {
    const saved = JSON.parse(sessionStorage.getItem(positionKey) ?? 'null')
    if (saved?.key === location.key && saved.url === window.location.href) {
      for (const [key, position] of saved.entries) {
        if (Number.isFinite(position?.top)) positions.set(key, position)
      }
    }
  } catch { /* Storage may be unavailable in private browsing. */ }
  return positions
}

export function restoreProjectPosition(saved: PagePosition) {
  // Scroll anchoring follows the moving headings if their entrance animation is still running.
  for (const animation of document.getAnimations()) {
    if (animation instanceof CSSAnimation && animation.animationName === 'reading-enter') animation.finish()
  }
  const height = document.documentElement.scrollHeight
  let top = saved.top
  if (saved.atEnd) top = height
  else if (top > 0 && height !== saved.height && saved.section) {
    const section = document.getElementById(saved.section.id)
    if (section) top = sectionTop(section) - saved.section.offset
  }
  window.scrollTo({ top, behavior: 'instant' })
}
