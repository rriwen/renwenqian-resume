import type { PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { featuredProjects, indexProjects } from '../data/homeProjects'
import { getProjectLead, getProjectSummaryMethods } from '../data/projects/caseStudyPresentation'
import { useLanguage } from '../i18n/LanguageContext'
import { DesignEngineeringCover } from './DesignEngineeringCover'
import { AsciiPattern, ProjectAscii, useAsciiHover } from './AsciiField'
import { DataAgentCover } from './DataAgentCover'
import { formatProjectTitle } from './project/formatProjectTitle'
import '../styles/components/project-cover.css'

// Touch browsers can defer :active until the tap has already ended.
function trackCoverPress(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'touch' || !event.isPrimary) return
  event.currentTarget.toggleAttribute('data-pressed', event.type === 'pointerdown')
}

const coverEvents = {
  onPointerDown: trackCoverPress,
  onPointerUp: trackCoverPress,
  onPointerCancel: trackCoverPress,
}

function ProjectNumber({ index }: { index: number }) {
  return <span className="project-number" aria-hidden="true">[{String(index + 1).padStart(2, '0')}]</span>
}

function ProjectSummary({ slug }: { slug: string }) {
  const { locale } = useLanguage()
  const lead = getProjectLead(slug, locale)?.replace(/。$/, '')
  return <>
    <p>{lead}</p>
    <div className="project-case-tags">
      {getProjectSummaryMethods(slug, locale).map(tag =>
        <span className="project-case-tag" key={tag}>{tag}</span>)}
    </div>
  </>
}

function WorkIndex() {
  return <section id="work" aria-label="其他项目">
    {indexProjects.map((p, index) =>
      <Link className="folio-row" key={p.slug} to={'/project/'+p.slug}>
        <span className="project-rim" aria-hidden="true"/>
        <ProjectNumber index={featuredProjects.length + index} />
        <img loading="lazy" src={p.image} alt=""/>
        <strong>{formatProjectTitle(p.navigationTitle?.zh ?? p.title)}</strong>
        <div className="folio-row-summary"><ProjectSummary slug={p.slug} /></div>
      </Link>)}
  </section>
}

export function ProjectShowcase() {
  const [hovered, hoverEvents] = useAsciiHover()
  return <section className="folio-section" id="selected" aria-labelledby="showcase-title">
    <ProjectAscii/>
    <div className="folio-heading"><h2 id="showcase-title">我的项目</h2></div>
    <div className="showcase-grid" {...hoverEvents}>
      <AsciiPattern id="cover-symbols" shuffle={hovered}/>
      {featuredProjects.map(({project}, index)=>{
        const agent = project.slug === 'dataagent'
        return <Link className={`showcase-card ${agent ? 'agent-card' : 'side-project'}`} {...coverEvents} key={project.slug} to={'/project/'+project.slug}>
          <span className="project-rim" aria-hidden="true"/>
          <div className="project-info">
            <div className="showcase-heading">
              <h3>{formatProjectTitle(project.title)}</h3>
              <ProjectNumber index={index} />
            </div>
            <ProjectSummary slug={project.slug} />
          </div>
          <div className="project-preview">{agent ? <DataAgentCover/> : <DesignEngineeringCover/>}</div>
        </Link>
      })}
    </div>
    <WorkIndex/>
  </section>
}
