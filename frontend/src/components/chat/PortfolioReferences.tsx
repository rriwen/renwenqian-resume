import { Link } from 'react-router-dom'
import { getAboutContent } from '../../content/about'
import { featuredProjects, indexProjects } from '../../data/homeProjects'
import { getProjectCasePath, getProjectNavigationTitle } from '../../data/projects'
import { getProjectLead } from '../../data/projects/caseStudyPresentation'
import { useLanguage } from '../../i18n/LanguageContext'

const featured = featuredProjects.map(item => item.project)
const projects = [...featured, ...indexProjects]
const normalize = (text: string) => text.toLowerCase().replace(/\s+/g, '')

// Keep local references out of the model's conversation and saved assistant messages.
export function PortfolioReferences({ question }: { question: string }) {
  const { locale } = useLanguage()
  const about = getAboutContent(locale)
  const query = normalize(question)
  const matches = projects.filter(project =>
    [project.slug, project.title, getProjectNavigationTitle(project, locale)].some(name => query.includes(normalize(name))))
  const related = matches.length ? matches : /项目|作品|案例/.test(query) ? featured : []

  return <aside className="chatbot-references">
    <p role="status">在线对话暂时不可用，以下内容来自作品集。</p>
    {related.length ? related.map(project => <div key={project.slug}>
      <Link to={getProjectCasePath(project.slug)}>{getProjectNavigationTitle(project, locale)}</Link>
      <p>{getProjectLead(project.slug, locale)}</p>
    </div>) : <>
      <p>{about.introParagraphs[0]}</p>
      <div className="chatbot-reference-links">
        <Link to="/#about">关于我</Link>
        <Link to="/#selected">我的项目</Link>
        <Link to="/#lab">AI - Lab</Link>
      </div>
    </>}
  </aside>
}
