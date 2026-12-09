import { MeshGradientBackground } from './MeshGradientBackground'
import { DataPilotDiagnosis } from './DataPilotDiagnosis'
import { DataPilotScenario } from './DataPilotScenario'
import { DataPilotWorkflow } from './DataPilotWorkflow'
import { DataPilotDialogueTabs } from './DataPilotDialogueTabs'
import { DataPilotQATabs } from './DataPilotQATabs'
import { DataPilotDialogue } from './DataPilotDialogue'
import { DataPilotResults } from './DataPilotResults'
import { DataPilotJourney } from './DataPilotJourney'
import { DataPilotEvolution } from './DataPilotEvolution'
import { DataPilotDesignBoards } from './DataPilotDesignBoards'
import { getCaseStudyMethods } from '../../data/projects/caseStudyPresentation'
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { ProjectAnchorNav } from './ProjectAnchorNav'
import { DataPilotPartMenu } from './DataPilotPartMenu'
import { getDataPilotContent, DATA_PILOT_VISIBLE_PARTS, type DataPilotPart, type DataPilotSection } from '../../data/projects/dataPilot'
import type { Locale } from '../../i18n/translations'
import { ReadingPageHeader } from '../ReadingPageHeader'
import { CaseStudyHeroPalette, CaseStudyMediaFrame, CaseStudyGallery, CaseStudyPlaceholder } from './CaseStudyMedia'
import { DataPilotPocSection } from './DataPilotPocSection'
import { DetailTable } from './DetailTable'
import { ScreenshotCarousel } from './ScreenshotCarousel'
import { PrototypePreview } from './PrototypePreview'
import { TermTooltip } from './TermTooltip'
import { ProjectLightbox } from './ProjectLightbox'
import { LoadingImage } from './LoadingImage'

function defineBody(text: string, term: NonNullable<DataPilotSection['bodyDefinition']>) {
  const index = text.indexOf(term.text)
  if (index < 0) return text
  return <>{text.slice(0, index)}<TermTooltip text={term.text} definition={term.definition} />{text.slice(index + term.text.length)}</>
}

function emphasizeBody(text: string, emphasis: string | string[]) {
  const words = Array.isArray(emphasis) ? emphasis : [emphasis]
  return words.filter(Boolean).reduce<ReactNode[]>((parts, word) => parts.flatMap<ReactNode>((part, partIndex) => {
    if (typeof part !== 'string') return [part]
    return part.split(word).flatMap((piece, index) => index === 0
      ? [piece]
      : [<strong key={`${word}-${partIndex}-${index}`}>{word}</strong>, piece])
  }), [text])
}

const canvasExploreQuotes = [
  { avatar: '林', tone: 'a', text: '我忘记刚才要用哪个趋势图了？' },
  { avatar: '周', tone: 'b', text: '这个结果不对，我要怎么改？' },
  { avatar: '陈', tone: 'c', text: '我怎么把这几个图表变成一份报告？' },
] as const

function InfiniteCanvasBoard({ src, caption }: { src: string; caption: string }) {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  return <>
    <figure className="datapilot-canvas-explore" aria-label={caption}>
      <MeshGradientBackground speed={0.35} />
      <ul className="datapilot-canvas-quotes" aria-label="用户问题示例">
        {canvasExploreQuotes.map(quote => <li key={quote.text} data-tone={quote.tone}>
          <span className="datapilot-canvas-quote-avatar" aria-hidden="true">{quote.avatar}</span>
          <p>{quote.text}</p>
        </li>)}
      </ul>
      <button ref={trigger} type="button" className="datapilot-canvas-explore-trigger" aria-label={`全屏查看：${caption}`} onClick={() => setOpen(true)}>
        <LoadingImage src={src} alt="" className="datapilot-canvas-explore-image" />
      </button>
    </figure>
    {open && <ProjectLightbox items={[{ src, caption }]} index={0} onChange={() => {}} onClose={() => setOpen(false)} returnFocusTo={trigger.current} />}
  </>
}

type Props = { locale: Locale }

export function DataPilotCaseStudy({ locale }: Props) {
  const content = getDataPilotContent(locale)
  const navigationParts = DATA_PILOT_VISIBLE_PARTS
  const titleRef = useRef<HTMLHeadingElement>(null)
  const [activePart, setActivePart] = useState<DataPilotPart>('narrative')
  const location = useLocation()
  const navigate = useNavigate()
  const navigationType = useNavigationType()
  const preserveTabScroll = navigationType === 'PUSH' && location.state?.preserveDataPilotTabScroll === true
  const visibleSections = content.parts[activePart].sections
  const sectionGroups = visibleSections.reduce<{ id: string; title?: string; sections: DataPilotSection[] }[]>((groups, section) => {
    const id = section.continuationOf ?? section.group?.id ?? section.id
    const existing = groups.find(group => group.id === id)
    if (existing) existing.sections.push(section)
    else groups.push({ id, title: section.group?.title, sections: [section] })
    return groups
  }, [])
  const anchors = sectionGroups.map(group => ({ id: group.id, title: group.title ?? group.sections[0].anchorTitle ?? group.sections[0].title }))

  useEffect(() => {
    const id = location.hash.slice(1)
    const part = (Object.keys(content.parts) as DataPilotPart[]).find((key) => content.parts[key].sections.some((section) => section.id === id || section.legacyIds?.includes(id) || section.group?.id === id))
    if (part === 'growth') setActivePart('narrative')
    else if (part) setActivePart(part)
    else if (!location.hash) setActivePart('narrative')
  }, [location.hash, content])

  const selectPart = (part: DataPilotPart, preserveScroll = false) => {
    if (preserveScroll && part === activePart) return
    setActivePart(part)
    const id = content.parts[part].sections[0]?.id
    navigate({ pathname: location.pathname, search: location.search, hash: id ? `#${id}` : '' }, {
      preventScrollReset: true,
      state: preserveScroll ? { preserveDataPilotTabScroll: true } : null,
    })
  }

  return (
    <main className="datapilot-case-page case-study-page">
      <ReadingPageHeader title={content.title} titleRef={titleRef} controls={navigationParts.length > 1 &&
        <DataPilotPartMenu label={content.labels.tabs} value={activePart} onSelect={selectPart}
          currentLabel={content.parts[activePart].title}
          options={navigationParts.map((part) => ({ value: part, label: content.parts[part].title }))} />
      } />
      <div className="page-shell datapilot-case-shell">
        <header className="datapilot-case-hero">
          <h1 ref={titleRef}>{content.title}</h1>
          <p className="case-study-lead">{content.lead}</p>
          <div className="datapilot-meta project-case-tags project-case-tags--filled">{getCaseStudyMethods('dataagent', locale).map(tag => <span className="project-case-tag" key={tag}>{tag}</span>)}</div>
          <div className="project-case-cover dataagent-prototype-cover"><CaseStudyHeroPalette slug="dataagent"><CaseStudyMediaFrame mesh={false}><PrototypePreview url="/prototype/dataagent/index.html?embed=1" title="Data Agent 界面预览" viewportWidth={1440} interactive={false} eager /></CaseStudyMediaFrame></CaseStudyHeroPalette></div>
        </header>
        {navigationParts.length > 1 && <div className="datapilot-part-tabs" role="tablist" aria-label={content.labels.tabs}>
          {navigationParts.map((part, index) => (
            <button key={part} type="button" role="tab" aria-selected={activePart === part} className={activePart === part ? 'is-active' : ''} onClick={() => selectPart(part, true)}>
              <span className="datapilot-tab-number" aria-hidden="true">{index + 1}</span>
              {content.parts[part].title}
            </button>
          ))}
        </div>}
        <div className="datapilot-case-layout">
          <article className={`datapilot-case-content project-case-content${activePart === 'poc' ? ' datapilot-poc-content' : ''}`}>
            {sectionGroups.map(group => <section key={group.id} id={group.title ? group.id : undefined} className={group.title ? 'datapilot-content-group project-detail-section' : 'project-detail-section'} aria-labelledby={group.title ? `${group.id}-title` : undefined}>
            {group.title && <h2 id={`${group.id}-title`}>{group.title}</h2>}
            {group.sections.map((section, sectionIndex) => activePart === 'poc' ? <DataPilotPocSection key={section.id} section={section} /> : section.dialogue && !section.groupIntro ? (section.id === group.sections.find(item => item.dialogue && !item.groupIntro)?.id ? <DataPilotDialogueTabs key="dialogue-tabs" sections={group.sections} locale={locale} /> : null) : section.qaExperience ? (section.id === group.sections.find(item => item.qaExperience)?.id ? <DataPilotQATabs key="qa-tabs" sections={group.sections} locale={locale} /> : null) : (
              <section className={`project-detail-section${section.continuationOf ? ' datapilot-section-continuation' : ''}`} id={section.id} key={section.id} aria-label={section.continuationOf || section.groupIntro ? section.title : undefined} aria-labelledby={section.continuationOf || section.groupIntro ? undefined : `${section.id}-title`}>
                <div className={`project-detail-section-copy${['narrative-clarification', 'narrative-exploration', 'narrative-publishing', 'narrative-diagnosis'].includes(section.id) ? ' datapilot-decision-layout' : ''}`}>
                {!section.continuationOf && !section.groupIntro && <HeadingTag id={`${section.id}-title`} grouped={Boolean(group.title)}>{group.title ? `${['方向一', '方向二', '方向三'][group.sections.slice(0, sectionIndex).filter(item => !item.groupIntro).length] ?? `方向${group.sections.slice(0, sectionIndex).filter(item => !item.groupIntro).length + 1}`}：` : ''}{activePart === 'experience' || activePart === 'growth' ? section.title : section.intro || section.title}</HeadingTag>}
                {activePart === 'growth' && section.intro && <p className="datapilot-section-subtitle">{section.intro}</p>}
                {section.workflow && <DataPilotWorkflow workflow={section.workflow} />}
                {section.adoptionResult ? <DataPilotResults result={section.adoptionResult} description={section.body} formula={section.bullets?.[0] ?? ''} /> : section.body.split('\n\n').filter(Boolean).map((paragraph) => {
                  const canvasMedia = section.id === 'narrative-workspace' ? section.evolutionMedia?.find(item => item.src?.includes('infinite-canvas')) : undefined
                  return <Fragment key={paragraph}>
                    <p>{section.bodyLink ? paragraph.split(section.bodyLink.label).map((part, index) => <span key={index}>{index > 0 && <a className="datapilot-inline-link" href={section.bodyLink!.href} target="_blank" rel="noopener noreferrer">{section.bodyLink!.label}</a>}{part}</span>) : section.id === 'narrative-workspace' && paragraph.includes('无限画布') ? paragraph.split('无限画布').map((part, index) => <span key={index}>{index > 0 && <TermTooltip text="无限画布" definition="点击查看完整截图" image={canvasMedia?.src ? { src: canvasMedia.src, caption: canvasMedia.caption } : undefined} />}{part}</span>) : section.bodyDefinition ? defineBody(paragraph, section.bodyDefinition) : section.bodyEmphasis ? emphasizeBody(paragraph, section.bodyEmphasis) : paragraph}</p>
                    {canvasMedia?.src && paragraph.includes('内测发现') ? <InfiniteCanvasBoard src={canvasMedia.src} caption={canvasMedia.caption} /> : null}
                  </Fragment>
                })}
                {section.scenario && <DataPilotScenario scenario={section.scenario} />}
                {section.adoptionResult && section.bullets?.slice(1).map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                {section.groupIntro && !['continuous-dialogue', 'agent-troubleshooting'].includes(section.group?.id ?? '') && section.steps && <ul className="qa-overview-labels">{section.steps.map(step => <li key={step.title}><strong>{step.title}{'：'}</strong><span>{step.detail}</span></li>)}</ul>}
                {section.dialogue && !section.groupIntro && <DataPilotDialogue dialogue={section.dialogue} locale={locale} />}
                {section.diagram && section.id === 'overview' ? <DataPilotJourney diagram={section.diagram} /> : null}
                {section.afterDiagram && <div className="case-study-introduction">{section.afterDiagram.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>}
                {section.table && !['narrative-experience-goals', 'overview', 'narrative-overview', 'narrative-summary'].includes(section.id) ? <DetailTable table={section.table} titleId={`${section.groupIntro ? group.id : section.id}-title`} /> : null}
                {section.afterTable && <p>{section.afterTable}</p>}
                {section.applicationTypes ? <div className="datapilot-application-types">{section.applicationTypes.map((item) => <section key={item.title}>
                  <h4>{item.title}</h4>
                  <p><strong>{content.labels.scene}</strong>{item.scene}</p>
                  <p><strong>{content.labels.problem}</strong>{item.problem}</p>
                  <p><strong>{content.labels.solution}</strong>{item.solution}</p>
                  <CaseStudyPlaceholder title={item.screenshot} />
                </section>)}</div> : null}
                {section.references && section.id !== 'growth-context' && <p className="datapilot-related-link">{section.references.map((reference, index) => <span key={reference.href}>{index > 0 && ' · '}{reference.href.startsWith('/') ? <Link to={reference.href}>{reference.label}</Link> : <a href={reference.href} target="_blank" rel="noopener noreferrer">{reference.label}</a>}</span>)}</p>}
                {section.related ? <p className="datapilot-related-link">{content.labels.relatedIntro} <Link to="/project/agentops">{content.labels.relatedProject}</Link>。</p> : null}
                {section.stats ? <div className="datapilot-stat-row">{section.stats.map((stat) => <strong key={stat}>{stat}</strong>)}</div> : null}
                {section.id === 'design-strategy' && section.bullets ? <ol className="datapilot-strategies">{section.bullets.map((bullet) => {
                  const separator = bullet.indexOf('：')
                  const heading = bullet.slice(0, separator)
                  const titleEnd = heading.indexOf('，')
                  return <li key={bullet}>
                    <div className="datapilot-strategy-heading">
                      <h3>{titleEnd < 0 ? heading : heading.slice(0, titleEnd)}</h3>
                    </div>
                    <ul className="datapilot-strategy-description">{bullet.slice(separator + 1).split('；').map(point => <li key={point}>{point}</li>)}</ul>
                  </li>
                })}</ol> : null}
                {section.bullets && !['overview', 'design-strategy', 'narrative-diagnosis'].includes(section.id) && !section.evolutionMedia && !section.adoptionResult ? <ul className="project-detail-subsection-list">{section.bullets.map((bullet) => {
                  if (section.id === 'narrative-delivery') {
                    const split = bullet.indexOf('：')
                    return <li key={bullet}><strong>{bullet.slice(0, split)}</strong><ul className="datapilot-delivery-points">{bullet.slice(split + 1).split('；').map(point => <li key={point}>{point}</li>)}</ul></li>
                  }
                  if (section.id === 'narrative-focus') {
                    const split = bullet.indexOf('：')
                    return <li key={bullet}><strong>{bullet.slice(0, split)}</strong><ul className="datapilot-focus-points">{bullet.slice(split + 1).split('；').map(point => <li key={point}>{point.replace(/。$/, '')}</li>)}</ul></li>
                  }
                  const separator = (section.group?.id === 'agent-troubleshooting' || ['growth-context', 'growth-funnel', 'narrative-clarification', 'narrative-exploration', 'narrative-publishing', 'narrative-diagnosis', 'narrative-delivery'].includes(section.id)) ? bullet.search(/[：:]/) : -1
                  return <li key={bullet}>{separator > -1 ? ['growth-context', 'growth-funnel', 'narrative-diagnosis'].includes(section.id) ? <><strong>{bullet.slice(0, separator)}</strong><span className="datapilot-decision-description">{bullet.slice(separator + 1)}</span></> : <><strong>{bullet.slice(0, separator)}</strong>{bullet.slice(separator)}</> : bullet}</li>
                })}{section.prototypeLink && <li className="datapilot-prototype-action"><a className="ui-button case-study-demo" href={section.prototypeLink.href} target="_blank" rel="noopener noreferrer">{section.prototypeLink.label} ↗</a></li>}</ul> : null}
                {section.diagram && section.id !== 'overview' ? <DataPilotJourney diagram={section.diagram} /> : null}
                {section.id === 'narrative-workspace' && <figure className="datapilot-layout-decision" aria-label="多栏工作台布局决策">
                  <MeshGradientBackground speed={0.25} />
                  <div className="datapilot-layout-labels"><div><strong>数据区</strong></div><div><strong>应用区</strong></div><div><strong>对话区</strong></div></div>
                  <div className="datapilot-layout-stage">
                  <PrototypePreview url="/prototype/dataagent/index.html?embed=1" title="多栏工作台布局决策" viewportWidth={1440} viewportHeight={750} interactive={false} />
                  <svg className="datapilot-layout-links" viewBox="0 0 1000 116" role="img" aria-label="区域联动：数据区引用数据到对话区；应用区引用图表到对话区；对话区生成或修改应用。">
                    <g fill="none" stroke="white" strokeWidth="1.5" strokeDasharray="5 4" strokeLinejoin="round">
                      <path d="M360 9V38H840V9" />
                      <path d="M880 9V70H545V9" />
                      <path d="M92 9V102H920V9" />
                    </g>
                    <g fill="none" stroke="white" strokeWidth="1.5">
                      <circle cx="360" cy="5" r="4" />
                      <circle cx="880" cy="5" r="4" />
                      <circle cx="92" cy="5" r="4" />
                    </g>
                    <g fill="white">
                      <path d="M840 1L835 10H845Z" />
                      <path d="M545 1L540 10H550Z" />
                      <path d="M920 1L915 10H925Z" />
                    </g>
                    <g fill="currentColor" textAnchor="middle" fontSize="15">
                      <text x="380" y="29" textAnchor="start">③ 修改内容或持续提问</text>
                      <text x="682" y="61">② 对话生成分析应用</text>
                      <text x="112" y="93" textAnchor="start">① 选择数据进行分析</text>
                    </g>
                  </svg>
                  </div>
                </figure>}
                {section.designBoards ? <DataPilotDesignBoards section={section} /> : section.evolutionMedia && section.id !== 'narrative-workspace' ? <DataPilotEvolution section={section} /> : null}
                {section.evolutionRationale && <div className="case-study-introduction">{section.evolutionRationale.map(paragraph => <p key={paragraph}>{section.evolutionRationaleEmphasis ? paragraph.split(section.evolutionRationaleEmphasis).map((part, index) => <span key={index}>{index > 0 && <strong>{section.evolutionRationaleEmphasis}</strong>}{part}</span>) : paragraph}</p>)}</div>}
                {section.beforeTable && <p className="datapilot-positioning-intro">{section.beforeTable}</p>}
                {section.id === 'narrative-experience-goals' && section.steps && <div className="datapilot-goal-derivation" aria-label="从采纳目标到体验目标的推导">
                  <MeshGradientBackground speed={0.25} />
                  {section.steps.map((step, index) => <div className={`datapilot-goal-column datapilot-goal-column--${index}`} key={step.title}>
                    <h3>{step.title}</h3>
                    <div className="datapilot-goal-nodes">{(() => {
                      if (index === 0) return step.detail.split('\n').map((label, node) => <div className="datapilot-goal-node" key={`${step.title}-${node}`}><div className="datapilot-goal-body">{label}</div></div>)
                      const [title, ...details] = index === 1 ? step.detail.split('\n') : [step.detail]
                      return <div className="datapilot-goal-node" key={step.title}><div className="datapilot-goal-body">{title}</div>{details.length > 0 && <span>{details.join('\n')}</span>}</div>
                    })()}</div>
                    {index === 0 ? <svg className="datapilot-goal-arrow datapilot-goal-arrow--merge" viewBox="0 0 80 140" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 8C24 42 43 70 74 70M2 70H74M6 132C24 98 43 70 74 70" strokeDasharray="3 6" /><path d="m69 65 5 5-5 5" /></svg> : index < section.steps!.length - 1 && <svg className="datapilot-goal-arrow" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6" /></svg>}
                  </div>)}
                </div>}
                {section.table && ['overview', 'narrative-overview', 'narrative-experience-goals', 'narrative-summary'].includes(section.id) ? <dl className="datapilot-background-facts">{section.table.rows.map(row => <div key={row.id}>{row.cells.map((cell, index) => {
                  const text = typeof cell === 'string' ? cell : cell?.text
                  return index === 0 ? <dt key={index}>{text}</dt> : <dd key={index}>{text}</dd>
                })}</div>)}</dl> : null}
                {section.designPlaceholder && section.id !== 'design-strategy' && !section.evolutionMedia && !section.dialogue ? <div className="datapilot-evidence"><CaseStudyPlaceholder title={section.designPlaceholder} /></div> : null}
                {section.id === 'narrative-diagnosis' && <DataPilotDiagnosis steps={section.bullets ?? []} />}
                {section.evolutionMedia || section.id === 'narrative-diagnosis' ? null : ['narrative-diagnosis', 'narrative-clarification', 'narrative-exploration', 'narrative-publishing'].includes(section.id) && section.images.length ? <div className={`datapilot-evidence is-single${section.id !== 'narrative-diagnosis' ? ' datapilot-decision-evidence' : ''}`}>
                  <ScreenshotCarousel locale={locale} titles={section.images.map(image => image.caption)}
                    renderSlide={index => <CaseStudyGallery lightboxItems={section.images} items={[{ ...section.images[index], hideCaption: section.id !== 'narrative-clarification' }]} />} />
                </div> : section.images.length ? <div className={`datapilot-evidence ${section.images.length > 1 ? 'is-multi' : 'is-single'}${['narrative-clarification', 'narrative-exploration', 'narrative-publishing'].includes(section.id) ? ' datapilot-decision-evidence' : ''}`}>
                  {section.images.map(image => image.display === 'image'
                    ? <CaseStudyGallery key={image.src + image.caption} items={[{ src: image.src, caption: image.caption, hideCaption: ['growth-context', 'growth-funnel'].includes(section.id) }]} />
                    : <CaseStudyPlaceholder key={image.src + image.caption} title={image.caption} />)}
                </div> : null}
                {section.editorialNotes?.length ? <details className="qa-details datapilot-editorial-notes">
                  <summary>待补充材料（{section.editorialNotes.length}）</summary>
                  <ul>{section.editorialNotes.map(note => <li key={note}>{note}</li>)}</ul>
                </details> : null}
                {section.id === 'growth-context' && section.references && <p className="datapilot-related-link datapilot-reference-action">{section.references.map(reference => <a key={reference.href} className="ui-button case-study-demo" href={reference.href} target="_blank" rel="noopener noreferrer">{reference.label}</a>)}</p>}
                {section.bullets && section.id === 'overview' ? <ul className="project-detail-subsection-list">{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul> : null}
                </div>
              </section>
            ))}
            </section>)}
          </article>
        </div>
      </div>
      <ProjectAnchorNav sections={anchors} label={content.labels.contents} scrollToHash={!preserveTabScroll} />
    </main>
  )
}

function HeadingTag({ grouped, children, id }: { grouped: boolean; children: React.ReactNode; id: string }) {
  const Tag = grouped ? 'h3' : 'h2'
  return <Tag id={id}>{children}</Tag>
}
