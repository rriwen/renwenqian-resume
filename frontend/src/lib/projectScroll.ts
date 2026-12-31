import type { Location } from 'react-router-dom'

const positionKey = 'as4x-home-positions'

type PagePosition = {
  key: string
  url: string
  top: number
  height: number
  section?: { id: string; offset: number }
  atEnd: boolean
  entries: [string, number][]
}

// offsetTop ignores the entrance animation's translateY, including on nested sections.
function sectionTop(element: HTMLElement) {
  let top = 0
  for (let node: HTMLElement | null = element; node; node = node.offsetParent as HTMLElement | null) {
    top += node.offsetTop
  }
  return top
}

export function savePagePosition(key: string, positions: Map<string, number>) {
  // Earlier images can have different heights before their lazy previews load.
  const section = Array.from(document.querySelectorAll<HTMLElement>('main section[id]')).reverse().find(element => {
    const rect = element.getBoundingClientRect()
    return rect.top <= window.innerHeight / 2 && rect.bottom > 0
  })
  const top = window.scrollY
  const height = document.documentElement.scrollHeight
  const snapshot: PagePosition = {
    key, url: window.location.href, top, height, entries: [...positions],
    atEnd: top > 0 && top + window.innerHeight >= height - 1,
    section: section && { id: section.id, offset: sectionTop(section) - top },
  }
  try { sessionStorage.setItem(positionKey, JSON.stringify(snapshot)) }
  catch { /* In-memory restoration still works. */ }
}

function savedPagePosition(location: Location) {
  if (location.pathname !== '/' && !location.pathname.startsWith('/project/')) return
  try {
    const saved: PagePosition | null = JSON.parse(sessionStorage.getItem(positionKey) ?? 'null')
    if (saved?.key === location.key && saved.url === window.location.href && Array.isArray(saved.entries)) return saved
  } catch { /* Storage may be unavailable in private browsing. */ }
}

export function pageReloadPosition(location: Location) {
  // Fresh visits and new tabs can have the same URL and the same default history key.
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  if (navigation?.type !== 'reload') return
  const saved = savedPagePosition(location)
  if (saved && Number.isFinite(saved.top)) return saved
}

export function initialHomePositions(location: Location) {
  const home = location.pathname === '/'
  const saved = home ? pageReloadPosition(location) : savedPagePosition(location)
  const positions = new Map(saved?.entries)
  // Seed the active entry once. Subsequent Back/Forward visits use its latest position.
  if (home && saved) positions.set(location.key, saved.top)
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
