import { useEffect, useRef } from 'react'
import { getAboutContent } from '../content/about'
import { useLanguage } from '../i18n/LanguageContext'
import { SectionAnchorNav } from '../components/SectionAnchorNav'
import { ReadingPageHeader } from '../components/ReadingPageHeader'
import { AboutExperience, AboutIntro, AboutTags } from '../components/about/AboutDetails'
import { renderMarkdownInline } from '../components/about/renderMarkdownInline'
import { useAboutTimeline, type TimelineEntry } from '../components/about/useAboutTimeline'
import { anchorTarget } from '../components/about/styles'

export function About() {
  const { m, locale } = useLanguage()
  const about = getAboutContent(locale)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const title = renderMarkdownInline(about.heading)
  const { activeTimelineId, navigateTimeline } = useAboutTimeline()
  const timelineEntries: TimelineEntry[] = [
    { id: 'about-2026', label: '简介' },
    { id: 'experience', label: '工作经历' },
    { id: 'education', label: '教育经历' },
  ]

  useEffect(() => {
    document.title = m.about.title
  }, [m.about.title])

  return (
    <>
      <ReadingPageHeader title={title} titleRef={titleRef} />
      <main className="page-shell about-page">
        <div id="about-2026" style={{ ...anchorTarget, position: 'relative', marginBottom: 'var(--space-6)' }}>
          <h1 ref={titleRef} className="page-title">{title}</h1>
          <AboutTags />
        </div>
        <AboutIntro paragraphs={about.introParagraphs} />
        <AboutExperience about={about} />
      </main>

      <SectionAnchorNav
        sections={timelineEntries.map(({ id, label }) => ({ id, title: label }))}
        activeId={activeTimelineId}
        label={m.about.timeline.navAria}
        onNavigate={navigateTimeline}
      />
    </>
  )
}
