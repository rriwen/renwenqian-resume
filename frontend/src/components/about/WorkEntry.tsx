import { ArrowUpRight } from '@phosphor-icons/react'
import type { AboutWorkEntry, AboutProjectEntry } from '../../content/about/parseAboutContent'
import { renderMarkdownInline } from './renderMarkdownInline'
import { getProjectBySlug, getProjectCasePath } from '../../data/projects'

const projectSlugs: Record<string, string> = {
  analytics: 'dataagent',
  'design-engineering': 'aidesignsystem',
  'database-operations': 'databaseops',
  'data-development': 'datadevelop',
}

type CareerDetailsProps = {
  period: string
  organization: string
  role: string
  summary?: string
}

export function CareerDetails({ period, organization, role, summary }: CareerDetailsProps) {
  const years = period.replace(/(\d{4})\/\d{2}/g, '$1')
  return (
    <>
      <div className="about-career-period">{years}</div>
      <h3 className="about-career-heading">
        <span className="about-career-name">{renderMarkdownInline(organization)}</span>{' '}
        <span className="about-career-role">{renderMarkdownInline(role)}</span>
      </h3>
      {summary && <p className="about-career-summary">{renderMarkdownInline(summary)}</p>}
    </>
  )
}

export function WorkEntry({ entry, projects = [] }: { entry: AboutWorkEntry; projects?: AboutProjectEntry[] }) {
  return (
    <article id={`work-${entry.id}`} className="about-career-entry">
      <div className="about-career-content">
        <CareerDetails period={entry.period} organization={entry.meta} role={entry.title} summary={entry.summary} />
        {entry.id === 'oceanbase' && projects.length > 0 && (
          <ul className="about-career-projects" aria-label="蚂蚁集团项目经历">
            {projects.filter(project => projectSlugs[project.id]).map(project => (
              <li key={project.id}>
                <a href={getProjectCasePath(projectSlugs[project.id])}>
                  <span className="about-career-project-info">
                    <span className="about-career-project-title">{getProjectBySlug(projectSlugs[project.id])?.title ?? project.title}</span>
                    <span className="about-career-project-meta">
                      {project.role}
                    </span>
                  </span>
                  <ArrowUpRight className="about-career-project-arrow" size={18} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}
