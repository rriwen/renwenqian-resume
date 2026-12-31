import { useContext, useEffect, useLayoutEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { PagePositions, restoreProjectPosition } from '../../lib/projectScroll'
import { CaretDownIcon } from '@phosphor-icons/react/dist/csr/CaretDown'
import { DropdownMenu } from '../DropdownMenu'
import { SectionAnchorNav, type SectionAnchor } from '../SectionAnchorNav'

export type ProjectNavigation = { sections: SectionAnchor[]; label: string; scrollToHash?: boolean }

/** Shared case-study navigation; existing section IDs are also shareable URLs. */
export function useProjectAnchorNav({ sections, label, scrollToHash = true }: ProjectNavigation) {
  const location = useLocation()
  const positions = useContext(PagePositions)
  const navigate = useNavigate()
  const [activeId, setActiveId] = useState(sections[0]?.id)
  const ids = sections.map(({ id }) => id).join('|')

  useEffect(() => {
    const elements = ids.split('|').map((id) => document.getElementById(id)).filter((element): element is HTMLElement => Boolean(element))
    const readingLine = (elements[0] ? parseFloat(getComputedStyle(elements[0]).scrollMarginTop) || 0 : 0)
      + (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + 2
    const update = () => {
      const passed = elements.filter((element) => element.getBoundingClientRect().top <= readingLine)
      const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      const current = atBottom ? elements[elements.length - 1] : passed[passed.length - 1] ?? elements[0]
      if (current) setActiveId(current.id)
    }
    const observer = new IntersectionObserver(update, { rootMargin: `-${readingLine}px 0px -45% 0px`, threshold: [0, 0.25, 0.5, 0.75, 1] })
    elements.forEach((element) => observer.observe(element))
    update()
    return () => observer.disconnect()
  }, [ids])

  useLayoutEffect(() => {
    // A reader may have scrolled well past the section named in the URL.
    const top = location.state?.projectOverlay?.top
    const saved = positions.get(location.key)
    if (typeof top === 'number' || saved) {
      // Responsive boards measure their width in layout effects before the first frame.
      const frame = requestAnimationFrame(() => {
        if (typeof top === 'number') window.scrollTo({ top, behavior: 'instant' })
        else if (saved) restoreProjectPosition(saved)
      })
      return () => cancelAnimationFrame(frame)
    }
    if (!scrollToHash) return
    const id = location.hash.slice(1)
    const target = document.getElementById(id)
    const anchorId = ids.split('|').find((sectionId) => document.getElementById(sectionId)?.contains(target))
    if (!target || !anchorId) return
    // Wait until the route's scroll reset and lazy content have committed.
    const frame = requestAnimationFrame(() => {
      target.scrollIntoView({ block: 'start', behavior: 'instant' })
      setActiveId(anchorId)
    })
    return () => cancelAnimationFrame(frame)
  }, [location.pathname, location.hash, ids, scrollToHash, positions])

  const onNavigate = (id: string) => {
    if (location.hash === `#${id}`) document.getElementById(id)?.scrollIntoView({ block: 'start' })
    else navigate({ pathname: location.pathname, search: location.search, hash: `#${id}` }, { preventScrollReset: true })
    setActiveId(id)
  }

  const mobileMenu = sections.length > 3 && <div className="project-section-menu"
    onFocus={event => {
      if (event.target.getAttribute('role') === 'menuitemradio') event.target.scrollIntoView({ block: 'nearest' })
    }}>
    <DropdownMenu label={label} align="end" icon={<>目录<CaretDownIcon size={14} /></>}
      options={sections.map(({ id, title }) => ({ value: id, label: title }))}
      value={activeId} onSelect={onNavigate} />
  </div>
  const desktopNav = <SectionAnchorNav sections={sections} activeId={activeId} label={label}
    className="project-anchor-nav" onNavigate={onNavigate} />
  return { mobileMenu, desktopNav }
}
