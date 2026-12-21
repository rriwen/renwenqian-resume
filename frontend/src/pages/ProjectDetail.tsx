import { lazy, Suspense, useEffect } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { getProjectDetail } from '../data/projectDetails'
import { getProjectBySlug, getProjectTitle } from '../data/projects'
import { getProjectViewBySlug } from '../data/projectViews'
import { useLanguage } from '../i18n/LanguageContext'
import '../styles/project.css'

const MaasCaseStudy = lazy(() => import('../components/project/MaasCaseStudy').then(module => ({ default: module.MaasCaseStudy })))
const DataPilotCaseStudy = lazy(() => import('../components/project/DataPilotCaseStudy').then(module => ({ default: module.DataPilotCaseStudy })))
const DevelopmentEditorsCaseStudy = lazy(() => import('../components/project/DevelopmentEditorsCaseStudy').then(module => ({ default: module.DevelopmentEditorsCaseStudy })))
const DatabaseOpsVisualCaseStudy = lazy(() => import('../components/project/DatabaseOpsVisualCaseStudy').then(module => ({ default: module.DatabaseOpsVisualCaseStudy })))
const StandardProjectDetail = lazy(() => import('../components/project/StandardProjectDetail').then(module => ({ default: module.StandardProjectDetail })))

export function ProjectDetail() {
  const { slug } = useParams<{ slug: string }>()
  const location = useLocation()
  const { locale, m } = useLanguage()
  const view = getProjectViewBySlug(slug)
  const project = getProjectBySlug(view?.sourceSlug ?? slug)
  const detail = project ? getProjectDetail(project.slug, locale) : undefined

  useEffect(() => {
    document.title = project ? `${(['datadevelop', 'workflow-editor'].includes(project.slug) ? '开发编辑器' : view?.title[locale] ?? getProjectTitle(project, locale))} | ${m.header.name}` : m.home.title
  }, [project, view, locale, m.home.title, m.header.name])

  if (!project || !detail) {
    return (
      <main className="page-shell project-detail-page">
        <p style={{ margin: 'var(--space-2) 0 var(--paragraph-gap)', fontSize: 'var(--text-base)', lineHeight: 'var(--leading-body)', color: 'var(--text)' }}>
          {m.workDetail.notFound}
        </p>
        <Link to="/" className="back-link project-detail-back-link">{m.workDetail.back}</Link>
      </main>
    )
  }

  if (slug === 'databaseops-visual') {
    return <Navigate replace to={`/project/databaseops${location.search}${location.hash}`} />
  }

  if (slug === 'workflow-editor') {
    const search = new URLSearchParams(location.search)
    search.set('editor', 'workflow')
    return <Navigate replace to={`/project/datadevelop?${search}${location.hash}`} />
  }

  const fallback = <main className="route-loading" aria-busy="true" aria-label="页面加载中" />

  if (project.slug === 'datadevelop') {
    // Keep links to SQL-only sections on the SQL tab when following further anchors.
    const search = new URLSearchParams(location.search)
    if (location.hash && !search.has('editor')) {
      const anchor = location.hash.slice(1)
      const hasAnchor = (slug: string) => getProjectDetail(slug, locale)?.sections?.some(section =>
        section.id === anchor || `${section.id}-title` === anchor || section.legacyIds?.includes(anchor) ||
        section.subsections?.some(sub => sub.id === anchor || `${section.id}-${sub.id}-title` === anchor)
      )
      if (hasAnchor('datadevelop') && !hasAnchor('workflow-editor')) {
        search.set('editor', 'sql')
        return <Navigate replace to={{ pathname: location.pathname, search: search.toString(), hash: location.hash }} />
      }
    }
    return <Suspense fallback={fallback}><DevelopmentEditorsCaseStudy /></Suspense>
  }

  if (project.slug === 'maas') {
    return <Suspense fallback={fallback}><MaasCaseStudy project={project} detail={detail} /></Suspense>
  }

  if (project.slug === 'dataagent') {
    return <Suspense fallback={fallback}><DataPilotCaseStudy key={project.slug} locale={locale} /></Suspense>
  }

  if (project.slug === 'databaseops') {
    return <Suspense fallback={fallback}><DatabaseOpsVisualCaseStudy key={project.slug} project={project} detail={detail} /></Suspense>
  }

  return <Suspense fallback={fallback}><StandardProjectDetail key={project.slug} project={project} detail={detail} /></Suspense>
}
