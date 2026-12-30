import { useRef, type ReactNode } from 'react'
import type { ProjectDetailTable } from '../../data/projectDetails'
import { getCaseStudyMethods } from '../../data/projects/caseStudyPresentation'
import { useNearViewport } from '../../hooks/useNearViewport'
import { useLanguage } from '../../i18n/LanguageContext'
import { AsciiField, AsciiPattern } from '../AsciiField'
import { ReadingPageHeader } from '../ReadingPageHeader'
import { formatProjectTitle } from './formatProjectTitle'
import { ProjectPager } from './ProjectPager'

type Props = {
  slug: string
  title: string
  lead: ReactNode
  facts?: { label: string; value: ReactNode }[]
  action?: ReactNode
  cover: ReactNode
  readingTitle?: string
  headerControls?: ReactNode
  children: ReactNode
}

export function cellText(cell: ProjectDetailTable['rows'][number]['cells'][number]) {
  return typeof cell === 'string' ? cell : cell?.text ?? ''
}

export function factsFromRows(table?: ProjectDetailTable, listRows: string[] = []) {
  return table?.rows.map(({ id, cells }) => {
    const text = cellText(cells[1])
    const value = listRows.includes(id)
      ? <ul>{text.split('\n').map(item => <li key={item}>{item}</li>)}</ul>
      : text
    return { label: cellText(cells[0]), value }
  })
}

function ProjectCover({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useNearViewport(ref, { rootMargin: '0px' })
  return <div className="project-case-cover" ref={ref} data-visible={visible}>
    <AsciiPattern id="project-cover-symbols" spacing={8} shuffle={visible && 'ambient'} />
    <AsciiField className="project-cover-ascii" patternId="project-cover-symbols" />
    {children}
  </div>
}

export function ProjectLayout({ slug, title, lead, facts, action, cover, readingTitle, headerControls, children }: Props) {
  const { locale } = useLanguage()
  const titleRef = useRef<HTMLHeadingElement>(null)

  return <>
    <ReadingPageHeader title={readingTitle ?? title} titleRef={titleRef} controls={headerControls} />
    {/* The overview anchor must scroll with the document, independently of the sticky title. */}
    {slug !== 'dataagent' && <span id="project-overview" className="project-detail-anchor-alias" aria-hidden="true" />}
    <div className="project-layout">
      <div className="project-sidebar">
        <header className="project-summary">
          <h1 ref={titleRef}>{formatProjectTitle(title)}</h1>
          {lead && <p className="project-lead">{lead}</p>}
          <div className="project-case-tags">
            {getCaseStudyMethods(slug, locale).map(tag => <span className="project-case-tag" key={tag}>{tag}</span>)}
          </div>
          {action}
          {headerControls && <div className="project-controls">{headerControls}</div>}
          {!!facts?.length && <dl className="project-facts">
            {facts.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>}
        </header>
        <ProjectPager slug={slug} />
      </div>
      <div className="project-main">
        {cover && <ProjectCover>{cover}</ProjectCover>}
        <div className="project-body">{children}</div>
      </div>
    </div>
  </>
}
