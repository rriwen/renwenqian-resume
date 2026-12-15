import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getProjectNavigationTitle, type ProjectCategory } from '../data/projects'
import { getProjectNavigationGroups } from '../data/projectViews'
import { useLanguage } from '../i18n/LanguageContext'
import { IconPlayground, IconFileText, IconNewChat, IconPalette, IconSparkle, IconTerminal } from './Icons'

export function SidebarRail({ onNewChat }: { onNewChat: () => void }) {
  const { pathname, hash, key } = useLocation()
  const selectedPathname = hash === '#chat' ? '' : pathname
  const projectGroups = getProjectNavigationGroups()
  const isDesignEngineering = projectGroups.find((group) => group.id === 'design-systems')!.projects.some((project) => selectedPathname === `/project/${project.slug}`)
  const { locale, m } = useLanguage()
  const [openGroup, setOpenGroup] = useState<ProjectCategory | null>(null)
  const groupRefs = useRef<Partial<Record<ProjectCategory, HTMLDivElement | null>>>({})
  const triggerRefs = useRef<Partial<Record<ProjectCategory, HTMLButtonElement | null>>>({})

  useEffect(() => { setOpenGroup(null) }, [key])

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 901px)')
    const onResize = () => { if (!desktop.matches) setOpenGroup(null) }
    desktop.addEventListener('change', onResize)
    return () => desktop.removeEventListener('change', onResize)
  }, [])

  useEffect(() => {
    if (!openGroup) return
    const onPointerDown = (event: PointerEvent) => {
      if (!groupRefs.current[openGroup]?.contains(event.target as Node)) setOpenGroup(null)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setOpenGroup(null)
      if (groupRefs.current[openGroup]?.contains(document.activeElement)) triggerRefs.current[openGroup]?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [openGroup])

  const closeGroup = (id: ProjectCategory) => setOpenGroup(current => current === id ? null : current)

  const openOnHover = (id: ProjectCategory) => setOpenGroup(current => {
    if (current && current !== id && groupRefs.current[current]?.querySelector('.sidebar-project-flyout')?.contains(document.activeElement)) return current
    return id
  })

  return (
    <nav className="sidebar-rail" aria-label={m.header.navAria}>
      <button type="button" className="sidebar-rail-link sidebar-tooltip-host" aria-label={m.header.home} aria-current={selectedPathname === '/' && !hash ? 'page' : undefined} onClick={onNewChat}>
        <IconNewChat /><span className="sidebar-tooltip" aria-hidden="true">{m.header.home}</span>
      </button>
      <Link to="/about" className="sidebar-rail-link sidebar-tooltip-host" aria-label={m.header.about} aria-current={selectedPathname === '/about' ? 'page' : undefined}>
        <IconFileText /><span className="sidebar-tooltip" aria-hidden="true">{m.header.about}</span>
      </Link>
      {projectGroups.map(group => group.id === 'design-systems' ? (
        <Link key={group.id} to="/project/aidesignsystem" className="sidebar-rail-link sidebar-tooltip-host" aria-label={group.label[locale]} aria-current={isDesignEngineering ? 'page' : undefined}>
        <IconPalette /><span className="sidebar-tooltip" aria-hidden="true">{group.label[locale]}</span>
      </Link>
      ) : (
        <div key={group.id} className="sidebar-rail-projects" ref={element => { groupRefs.current[group.id] = element }}
          onMouseEnter={() => openOnHover(group.id)}
          onMouseLeave={() => { if (!groupRefs.current[group.id]?.contains(document.activeElement)) closeGroup(group.id) }}
          onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) closeGroup(group.id) }}>
          <button ref={element => { triggerRefs.current[group.id] = element }} type="button" className="sidebar-rail-link" aria-label={group.label[locale]} aria-expanded={openGroup === group.id} aria-controls={`sidebar-${group.id}-flyout`} data-active={group.projects.some(project => selectedPathname === `/project/${project.slug}`) || undefined}
            onClick={() => setOpenGroup(group.id)}>
            {group.id === 'ai-products' ? <IconSparkle /> : <IconTerminal />}
          </button>
          <div id={`sidebar-${group.id}-flyout`} className="sidebar-project-flyout" hidden={openGroup !== group.id}>
            <div className="sidebar-project-flyout-panel">
              <section aria-labelledby={`rail-${group.id}`}>
                <h2 id={`rail-${group.id}`}>{group.label[locale]}</h2>
                <ul>
                  {group.projects.filter((item) => !item.hiddenFromNavigation).map((project) => (
                    <li key={project.id}><Link to={`/project/${project.slug}`} className="sidebar-link" aria-current={selectedPathname === `/project/${project.slug}` ? 'page' : undefined}>{getProjectNavigationTitle(project, locale)}</Link></li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </div>
      ))}
      <Link to="/playground" className="sidebar-rail-link sidebar-tooltip-host" aria-label="AI Lab" aria-current={selectedPathname === '/playground' || selectedPathname === '/experiments' ? 'page' : undefined}><IconPlayground /><span className="sidebar-tooltip" aria-hidden="true">AI Lab</span></Link>
    </nav>
  )
}
