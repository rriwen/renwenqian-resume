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
        <ArrowLeftIcon aria-hidden="true" />
        <strong>{getProjectNavigationTitle(prev, locale)}</strong>
      </Link>
      <Link rel="next" to={`/project/${next.slug}`}>
        <strong>{getProjectNavigationTitle(next, locale)}</strong>
        <ArrowRightIcon aria-hidden="true" />
      </Link>
    </nav>
  )
}
