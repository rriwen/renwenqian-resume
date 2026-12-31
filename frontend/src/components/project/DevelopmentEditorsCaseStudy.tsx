import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getProjectDetail } from '../../data/projectDetails'
import { getProjectBySlug } from '../../data/projects'
import { getProjectLead } from '../../data/projects/caseStudyPresentation'
import { useLanguage } from '../../i18n/LanguageContext'
import { StandardProjectDetail } from './StandardProjectDetail'
import { SqlEditorCover } from './SqlEditorCover'
import { DropdownMenu } from '../DropdownMenu'

const editors = [
  { id: 'sql', slug: 'datadevelop', title: 'SQL 编辑器' },
  { id: 'workflow', slug: 'workflow-editor', title: '任务流编辑器' },
] as const

/** Keep original case data and deep links while sharing one navigation entry. */
export function DevelopmentEditorsCaseStudy() {
  const { locale } = useLanguage()
  const location = useLocation()
  const navigate = useNavigate()
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const tabsRef = useRef<HTMLDivElement>(null)
  const previousTabTop = useRef<number>()
  const [tabsPassed, setTabsPassed] = useState(false)
  useEffect(() => {
    const tabs = tabsRef.current
    if (!tabs) return
    const sync = () => setTabsPassed(tabs.getBoundingClientRect().bottom <= 72)
    sync()
    const observer = new IntersectionObserver(sync, { rootMargin: '-72px 0px 0px 0px', threshold: [0, 1] })
    observer.observe(tabs)
    return () => observer.disconnect()
  }, [])
  const active = new URLSearchParams(location.search).get('editor') === 'sql' ? 0 : 1
  const editor = editors[active]
  // On narrow screens the editor-specific facts above the tabs change height.
  useLayoutEffect(() => {
    if (previousTabTop.current !== undefined && tabsRef.current) {
      const shift = tabsRef.current.getBoundingClientRect().top - previousTabTop.current
      if (shift) window.scrollBy({ top: shift, behavior: 'instant' })
    }
    previousTabTop.current = undefined
  }, [active])
  const sharedDetail = getProjectDetail('datadevelop', locale)!
  const sharedProject = getProjectBySlug('datadevelop')!
  const detail = getProjectDetail(editor.slug, locale)!
  const select = (index: number, fromHeader = false) => {
    if (index === active) return
    previousTabTop.current = fromHeader ? undefined : tabsRef.current?.getBoundingClientRect().top
    const search = new URLSearchParams(location.search)
    search.set('editor', editors[index].id)
    const firstSection = getProjectDetail(editors[index].slug, locale)?.sections?.[0]?.id
    navigate({ pathname: location.pathname, search: search.toString(), hash: fromHeader && firstSection ? `#${firstSection}` : '' }, { preventScrollReset: true })
  }
  return <StandardProjectDetail
    project={getProjectBySlug(editor.slug)!}
    detail={active === 0 ? { ...detail, paragraphs: detail.paragraphs.slice(1) } : detail}
    beforeTabsParagraphs={sharedDetail.paragraphs.slice(0, 1)}
    overviewMedia={sharedProject.overviewImage && <SqlEditorCover image={sharedProject.overviewImage} />}
    presentation={{
      project: sharedProject,
      title: '开发编辑器',
      introduction: getProjectLead('datadevelop', locale),
    }}
    panelId={`editor-panel-${editor.id}`}
    labelledBy={`editor-tab-${editor.id}`}
    headerControls={tabsPassed && <DropdownMenu label="切换开发编辑器" value={editor.id}
      options={editors.map(item => ({ value: item.id, label: item.title }))}
      onSelect={value => select(editors.findIndex(item => item.id === value), true)} />}
    tabs={<div ref={tabsRef} className="datapilot-part-tabs" role="tablist" aria-label="开发编辑器案例">
      {editors.map((item, index) => <button
        key={item.id}
        ref={node => { buttons.current[index] = node }}
        id={`editor-tab-${item.id}`}
        type="button"
        role="tab"
        aria-selected={index === active}
        aria-controls={`editor-panel-${item.id}`}
        tabIndex={index === active ? 0 : -1}
        className={index === active ? 'is-active' : ''}
        onClick={() => select(index)}
        onKeyDown={event => {
          const next = event.key === 'Home' ? 0 : event.key === 'End' ? 1
            : ['ArrowLeft', 'ArrowRight'].includes(event.key) ? 1 - index : undefined
          if (next === undefined) return
          event.preventDefault()
          select(next)
          buttons.current[next]?.focus()
        }}
      ><span className="datapilot-tab-number" aria-hidden="true">{index + 1}</span>{item.title}</button>)}
    </div>}
  />
}
