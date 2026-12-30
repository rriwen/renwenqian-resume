import type { AboutContent } from '../../content/about'
import { useLanguage } from '../../i18n/LanguageContext'
import { WorkEntry } from './WorkEntry'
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

export function AboutExperience({ about }: { about: AboutContent }) {
  return (
    <section id="experience" aria-label="工作与教育经历" style={anchorTarget}>
      <div className="about-career-timeline">
        {about.work.map(entry => <WorkEntry key={entry.id} entry={entry} projects={about.projects} />)}
        <article id="education" className="about-career-entry about-career-education">
          <div className="about-career-content">
            <h3>{renderMarkdownInline(about.education.title)}</h3>
            <p className="about-career-role">
              {about.education.period.split('|').map((part, index) => (
                <span key={index}>
                  {index > 0 && <span className="about-career-separator"> | </span>}
                  {renderMarkdownInline(part.trim())}
                </span>
              ))}
            </p>
            {about.education.summary && <p className="about-career-summary">{renderMarkdownInline(about.education.summary)}</p>}
          </div>
        </article>
      </div>
    </section>
  )
}
