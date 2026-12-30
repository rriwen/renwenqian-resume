import type { AboutContent } from '../../content/about'
import { useLanguage } from '../../i18n/LanguageContext'
import { CareerDetails, WorkEntry } from './WorkEntry'
import { renderMarkdownInline } from './renderMarkdownInline'
import { anchorTarget } from './styles'

export function AboutTags() {
  const { m } = useLanguage()
  return (
    <ul className="about-tags" aria-label="专业领域">
      {m.about.tags.map(tag => <li key={tag} className="project-case-tag">{tag}</li>)}
    </ul>
  )
}

export function AboutIntro({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="about-intro">
      {paragraphs.map(paragraph => <p key={paragraph}>{renderMarkdownInline(paragraph)}</p>)}
    </div>
  )
}

export function AboutExperience({ about, showProjects = true }: { about: AboutContent; showProjects?: boolean }) {
  const [period, degree] = about.education.period.split('|').map(part => part.trim()).reverse()
  const major = about.education.summary
  return (
    <section id="experience" aria-label="工作与教育经历" style={anchorTarget}>
      <div className="about-career-timeline">
        {about.work.map(entry => <WorkEntry key={entry.id} entry={entry} projects={showProjects ? about.projects : undefined} />)}
        <article id="education" className="about-career-entry about-career-education">
          <div className="about-career-content">
            <CareerDetails period={period} organization={about.education.title}
              role={major || degree} summary={major ? degree : undefined} />
          </div>
        </article>
      </div>
    </section>
  )
}
