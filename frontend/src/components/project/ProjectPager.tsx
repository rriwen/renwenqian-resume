import { ArrowLeftIcon } from '@phosphor-icons/react/dist/csr/ArrowLeft'
import { ArrowRightIcon } from '@phosphor-icons/react/dist/csr/ArrowRight'
import { Link } from 'react-router-dom'
import { getProjectNeighbors } from '../../data/homeProjects'
import { getProjectNavigationTitle } from '../../data/projects'
import { useLanguage } from '../../i18n/LanguageContext'

export function ProjectPager({ slug }: { slug: string }) {
  const { locale } = useLanguage()
  const { prev, next } = getProjectNeighbors(slug)

  return (
    <nav className="project-pager" aria-label="切换项目">
      <Link rel="prev" to={`/project/${prev.slug}`}>
        <span><ArrowLeftIcon aria-hidden="true" />上一个</span>
        <strong>{getProjectNavigationTitle(prev, locale)}</strong>
      </Link>
      <Link rel="next" to={`/project/${next.slug}`}>
        <span>下一个<ArrowRightIcon aria-hidden="true" /></span>
        <strong>{getProjectNavigationTitle(next, locale)}</strong>
      </Link>
    </nav>
  )
}
