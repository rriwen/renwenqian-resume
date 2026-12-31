import { useRef, type ReactNode } from 'react'
import { ArrowUpRight } from '@phosphor-icons/react'
import type { ProjectDetailBlock, ProjectDetailTable } from '../../data/projectDetails'
import { getCaseStudyMethods } from '../../data/projects/caseStudyPresentation'
import { useNearViewport } from '../../hooks/useNearViewport'
import { useLanguage } from '../../i18n/LanguageContext'
import { AsciiField, AsciiPattern } from '../AsciiField'
import { ReadingPageHeader } from '../ReadingPageHeader'
import { formatProjectTitle } from './formatProjectTitle'
import { useProjectAnchorNav, type ProjectNavigation } from './ProjectAnchorNav'
import { ProjectPager } from './ProjectPager'

type Props = {
  slug: string
  title: string
  lead: ReactNode
  facts?: ProjectDetailBlock['overviewFacts']
  titleLink?: { href: string; label: string; hrefLang?: string }
  cover: ReactNode
  navigation: ProjectNavigation
  readingTitle?: string
  headerControls?: ReactNode
  children: ReactNode
}

export function cellText(cell: ProjectDetailTable['rows'][number]['cells'][number]) {
  return typeof cell === 'string' ? cell : cell?.text ?? ''
}

export function factsFromRows(table?: ProjectDetailTable) {
  return table?.rows.map(({ cells }) => ({ label: cellText(cells[0]), value: cellText(cells[1]) }))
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

export function ProjectLayout({ slug, title, lead, facts, titleLink, cover, navigation, readingTitle, headerControls, children }: Props) {
  const { locale } = useLanguage()
  const titleRef = useRef<HTMLHeadingElement>(null)
  const { mobileMenu, desktopNav } = useProjectAnchorNav(navigation)

  return <>
    <ReadingPageHeader title={readingTitle ?? title} titleRef={titleRef}
      controls={mobileMenu ? <>{headerControls}{mobileMenu}</> : headerControls} />
    {/* The overview anchor must scroll with the document, independently of the sticky title. */}
    {slug !== 'dataagent' && <span id="project-overview" className="project-detail-anchor-alias" aria-hidden="true" />}
    <div className="project-layout">
      <div className="project-sidebar">
        <header className="project-summary">
          <div className="project-title-row">
            <h1 ref={titleRef}>{formatProjectTitle(title)}</h1>
            {titleLink && <a className="icon-button" href={titleLink.href} hrefLang={titleLink.hrefLang}
              target="_blank" rel="noopener noreferrer" aria-label={titleLink.label}>
              <ArrowUpRight size={24} aria-hidden="true" />
            </a>}
          </div>
          {lead && <p className="project-lead">{lead}</p>}
          <div className="project-case-tags">
            {getCaseStudyMethods(slug, locale).map(tag => <span className="project-case-tag" key={tag}>{tag}</span>)}
          </div>
          {headerControls && <div className="project-controls">{headerControls}</div>}
          {!!facts?.length && <dl className="project-facts">
            {facts.map(({ label, value }) => <div key={label}>
              <dt>{label}</dt>
              <dd><ul>{value.split('\n').filter(Boolean).map(item => <li key={item}>{item}</li>)}</ul></dd>
            </div>)}
          </dl>}
        </header>
        <ProjectPager slug={slug} />
      </div>
      <div className="project-main">
        {cover && <ProjectCover>{cover}</ProjectCover>}
        <div className="project-body">{children}</div>
      </div>
    </div>
    {desktopNav}
  </>
}
