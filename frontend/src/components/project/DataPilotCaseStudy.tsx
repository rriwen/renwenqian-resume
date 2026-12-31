import { MeshGradientBackground } from './MeshGradientBackground'
import { DataPilotDiagnosis } from './DataPilotDiagnosis'
import { DataPilotDesignLayers, DataPilotInputDiagram, DataPilotTaskStates } from './DataPilotDesignSystem'
import { DataPilotScenario } from './DataPilotScenario'
import { DataPilotWorkflow } from './DataPilotWorkflow'
import { DataPilotDialogueTabs } from './DataPilotDialogueTabs'
import { DataPilotQATabs } from './DataPilotQATabs'
import { DataPilotResults } from './DataPilotResults'
import { DataPilotJourney } from './DataPilotJourney'
import { DataPilotEvolution } from './DataPilotEvolution'
import { DataPilotDesignBoards } from './DataPilotDesignBoards'
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, X } from '@phosphor-icons/react'
import { Link, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { factsFromRows, ProjectLayout } from './ProjectLayout'
import { DataPilotPartMenu } from './DataPilotPartMenu'
import { getDataPilotContent, DATA_PILOT_VISIBLE_PARTS, type DataPilotPart, type DataPilotSection } from '../../data/projects/dataPilot'
import type { Locale } from '../../i18n/translations'
import { CaseStudyHeroPalette, CaseStudyMediaFrame, CaseStudyGallery, CaseStudyPlaceholder } from './CaseStudyMedia'
import { DataPilotPocSection } from './DataPilotPocSection'
import { DetailTable } from './DetailTable'
import { ScreenshotCarousel } from './ScreenshotCarousel'
import { DataAgentPrototype } from './DataAgentPrototype'
import { TermTooltip } from './TermTooltip'
import { ProjectLightbox } from './ProjectLightbox'
import { useProjectOverlay } from '../../hooks/useProjectOverlay'
import { ProjectGallery } from './ProjectGallery'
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

function renderBodyParagraph(text: string, { bodyLink, bodyDefinition, bodyEmphasis }: DataPilotSection) {
  const format = (part: string) => {
    if (bodyDefinition) return defineBody(part, bodyDefinition)
    return bodyEmphasis ? emphasizeBody(part, bodyEmphasis) : part
  }
  if (!bodyLink) return format(text)
  const { href, label } = bodyLink
  const link = href.startsWith('/')
    ? <Link className="datapilot-project-link" to={href}>{label}</Link>
    : <a className="datapilot-inline-link" href={href} target="_blank" rel="noopener noreferrer">{label}</a>
  return text.split(label).map((part, index) => <Fragment key={index}>
    {index > 0 && link}{format(part)}
  </Fragment>)
}

function ProductResearch({ research }: { research: NonNullable<DataPilotSection['productResearch']> }) {
  const categories = [...new Set(research.examples.map(({ category }) => category))]
  const images = research.examples.map(({ screenshot }) => ({ ...screenshot, hideCaption: true }))
  return <div className="datapilot-research">
    <h3 className="datapilot-subheading">1. {research.title}</h3>
    <p>{emphasizeBody(research.intro, research.introEmphasis)}</p>
    <CaseStudyMediaFrame animated speed={0.25}>
      {categories.map(category => <div className="datapilot-research-group" key={category}>
        <h4>{category}</h4>
        <p>
          <span><Check size={16} weight="bold" color="#087440" role="img" aria-label="优点" />{research.categoryNotes[category].advantage}</span>
          <span><X size={16} weight="bold" color="#bd2929" role="img" aria-label="缺点" />{research.categoryNotes[category].drawback}</span>
        </p>
        <ul className="datapilot-research-grid" aria-label={category}>
          {research.examples.map((example, index) => example.category === category && <li key={example.product}>
            <ProjectGallery items={[images[index]]} lightboxItems={images} layout="stacked" />
            <span>{example.product}</span>
          </li>)}
        </ul>
      </div>)}
    </CaseStudyMediaFrame>
  </div>
}

const canvasExploreQuotes = [
  { avatar: '林', tone: 'a', text: '我忘记刚才要用哪个趋势图了？' },
  { avatar: '周', tone: 'b', text: '这个结果不对，我要怎么改？' },
  { avatar: '陈', tone: 'c', text: '我怎么把这几个图表变成一份报告？' },
] as const

function InfiniteCanvasBoard({ src, caption }: { src: string; caption: string }) {
  const [open, setOpen] = useProjectOverlay(src)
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
        <LoadingImage src={src} alt="" width={2880} height={1800} loading="lazy" decoding="async" className="datapilot-canvas-explore-image" />
      </button>
    </figure>
    {open && <ProjectLightbox items={[{ src, caption }]} index={0} onChange={() => {}} onClose={() => setOpen(false)} returnFocusTo={trigger.current} />}
  </>
}

function renderGroupSections(
  sections: DataPilotSection[],
  activePart: DataPilotPart,
  locale: Locale,
  renderSection: (section: DataPilotSection, direction: string) => ReactNode,
) {
  if (activePart === 'poc') {
    return sections.map(section => <DataPilotPocSection key={section.id} section={section} />)
  }

  // 每种 Tab 只在首个对应小节的位置渲染，仍传入整组内容以保留旧锚点。
  const firstDialogueId = sections.find(section => section.dialogue && !section.groupIntro)?.id
  const firstQAId = sections.find(section => section.qaExperience)?.id
  const directionLabels = ['方向一', '方向二', '方向三']
  let direction = 0
  return sections.map(section => {
    if (!section.groupIntro) direction++
    if (section.dialogue && !section.groupIntro) {
      return section.id === firstDialogueId
        ? <DataPilotDialogueTabs key="dialogue-tabs" sections={sections} locale={locale} />
        : null
    }
    if (section.qaExperience) {
      return section.id === firstQAId
        ? <DataPilotQATabs key="qa-tabs" sections={sections} locale={locale} />
        : null
    }
    return renderSection(section, directionLabels[direction - 1] ?? `方向${direction}`)
  })
}

type Props = { locale: Locale }

export function DataPilotCaseStudy({ locale }: Props) {
  const content = getDataPilotContent(locale)
  const navigationParts = DATA_PILOT_VISIBLE_PARTS
  const [activePart, setActivePart] = useState<DataPilotPart>('narrative')
  const location = useLocation()
  const navigate = useNavigate()
  const navigationType = useNavigationType()
  const preserveTabScroll = navigationType === 'PUSH' && location.state?.preserveDataPilotTabScroll === true
  const visibleSections = content.parts[activePart].sections
  const factsTable = visibleSections.find(section => section.id === 'narrative-experience-goals')?.table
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
    <main className="datapilot-case-page case-study-page" data-project-slug="dataagent">
      <ProjectLayout slug="dataagent" title={content.title} lead={content.lead} facts={factsFromRows(factsTable)}
        navigation={{ sections: anchors, label: content.labels.contents, scrollToHash: !preserveTabScroll }}
        titleLink={{ href: 'https://en.oceanbase.com/product/datapilot', hrefLang: 'en', label: '查看产品' }}
        cover={<CaseStudyHeroPalette slug="dataagent"><CaseStudyMediaFrame><DataAgentPrototype /></CaseStudyMediaFrame></CaseStudyHeroPalette>}
        headerControls={navigationParts.length > 1 &&
          <DataPilotPartMenu label={content.labels.tabs} value={activePart} onSelect={selectPart}
            currentLabel={content.parts[activePart].title}
            options={navigationParts.map((part) => ({ value: part, label: content.parts[part].title }))} />
        }
      >
        {navigationParts.length > 1 && <div className="datapilot-part-tabs" role="tablist" aria-label={content.labels.tabs}>
          {navigationParts.map((part, index) => (
            <button key={part} type="button" role="tab" aria-selected={activePart === part} className={activePart === part ? 'is-active' : ''} onClick={() => selectPart(part, true)}>
              <span className="datapilot-tab-number" aria-hidden="true">{index + 1}</span>
              {content.parts[part].title}
            </button>
          ))}
        </div>}
        <div className="datapilot-case-layout">
          <article data-part={activePart} className={`datapilot-case-content project-case-content${activePart === 'poc' ? ' datapilot-poc-content' : ''}`}>
            {sectionGroups.map(group => <section key={group.id} id={group.title ? group.id : undefined} className={group.title ? 'datapilot-content-group project-detail-section' : 'project-detail-section'} aria-labelledby={group.title ? `${group.id}-title` : undefined}>
            {group.title && <h2 id={`${group.id}-title`}>{group.title}</h2>}
            {renderGroupSections(group.sections, activePart, locale, (section, direction) => (
              <section className={`project-detail-section${section.continuationOf ? ' datapilot-section-continuation' : ''}`} id={section.id} key={section.id} aria-label={section.continuationOf || section.groupIntro ? section.title : undefined} aria-labelledby={section.continuationOf || section.groupIntro ? undefined : `${section.id}-title`}>
                {section.legacyIds?.map(id => <span key={id} id={id} className="project-detail-anchor-alias" aria-hidden="true" />)}
                <div className={`project-detail-section-copy${['narrative-clarification', 'narrative-exploration', 'narrative-publishing', 'narrative-diagnosis'].includes(section.id) ? ' datapilot-decision-layout' : ''}`}>
                {!section.continuationOf && !section.groupIntro && (group.title && activePart === 'narrative'
                  ? <h3 className="datapilot-subheading" id={`${section.id}-title`}>{section.index} {section.title}</h3>
                  : <HeadingTag id={`${section.id}-title`} grouped={Boolean(group.title)}>
                    {group.title ? `${direction}：` : ''}{section.title}
                  </HeadingTag>)}
                {(activePart === 'narrative' || activePart === 'growth') && section.intro && <p className="datapilot-section-subtitle">{section.intro}</p>}
                {section.workflow && <DataPilotWorkflow workflow={section.workflow} />}
                {section.productResearch && <ProductResearch research={section.productResearch} />}
                {section.adoptionResult ? <DataPilotResults result={section.adoptionResult} description={section.body} formula={section.bullets?.[0] ?? ''} /> : section.body.split('\n\n').filter(Boolean).map((paragraph, paragraphIndex) => {
                  const heading = section.bodyHeadings?.[paragraphIndex]
                  const canvasMedia = section.id === 'narrative-workspace' && paragraphIndex === 0 ? section.evolutionMedia?.find(item => item.src?.includes('infinite-canvas')) : undefined
                  return <Fragment key={paragraph}>
                    {heading && <h3 className="datapilot-subheading">{paragraphIndex + (section.productResearch ? 2 : 1)}. {heading}</h3>}
                    <p>{renderBodyParagraph(paragraph, section)}</p>
                    {canvasMedia?.src && <InfiniteCanvasBoard src={canvasMedia.src} caption={canvasMedia.caption} />}
                  </Fragment>
                })}
                {section.scenario && <DataPilotScenario scenario={section.scenario} />}
                {section.adoptionResult && section.bullets?.slice(1).map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                {section.groupIntro && !['continuous-dialogue', 'agent-troubleshooting'].includes(section.group?.id ?? '') && section.steps && <ul className="qa-overview-labels">{section.steps.map(step => <li key={step.title}><strong>{step.title}{'：'}</strong><span>{step.detail}</span></li>)}</ul>}
                {section.diagram && section.id === 'overview' ? <DataPilotJourney diagram={section.diagram} /> : null}
                {section.id === 'narrative-design-layers' && section.steps && <DataPilotDesignLayers layers={section.steps} />}
                {section.id === 'narrative-design-input' && section.steps && <DataPilotInputDiagram zones={section.steps} />}
                {section.id === 'narrative-design-task-states' && <DataPilotTaskStates />}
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
                  const separator = (section.group?.id === 'agent-troubleshooting' || ['growth-context', 'growth-funnel', 'narrative-clarification', 'narrative-exploration', 'narrative-publishing'].includes(section.id)) ? bullet.search(/[：:]/) : -1
                  return <li key={bullet}>{separator > -1 ? ['growth-context', 'growth-funnel'].includes(section.id) ? <><strong>{bullet.slice(0, separator)}</strong><span className="datapilot-decision-description">{bullet.slice(separator + 1)}</span></> : <><strong>{bullet.slice(0, separator)}</strong>{bullet.slice(separator)}</> : bullet}</li>
                })}{section.prototypeLink && <li className="datapilot-prototype-action"><a className="ui-button case-study-demo" href={section.prototypeLink.href} target="_blank" rel="noopener noreferrer">{section.prototypeLink.label} ↗</a></li>}</ul> : null}
                {section.diagram && section.id !== 'overview' ? <DataPilotJourney diagram={section.diagram} /> : null}
                {section.id === 'narrative-workspace' && <figure className="datapilot-layout-decision" aria-label="多栏工作台的分工与操作流程">
                  <MeshGradientBackground speed={0.25} />
                  <div className="datapilot-layout-labels">
                    <strong>导航区</strong>
                    <strong>对话区</strong>
                    <strong>成果区</strong>
                  </div>
                  <div className="datapilot-layout-stage">
                    <DataAgentPrototype workspace />
                    <ol className="datapilot-layout-links" aria-label="从会话到报告的操作流程">
                      <li>① 打开<span>历史</span>会话</li>
                      <li>② <span>从对话</span>生成报告</li>
                      <li>③ <span>切换情景后</span>继续追问</li>
                    </ol>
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
                {section.table && ['overview', 'narrative-overview', 'narrative-summary'].includes(section.id) ? <dl className="datapilot-background-facts">{section.table.rows.map(row => <div key={row.id}>{row.cells.map((cell, index) => {
                  const text = typeof cell === 'string' ? cell : cell?.text
                  return index === 0 ? <dt key={index}>{text}</dt> : <dd key={index}>{text}</dd>
                })}</div>)}</dl> : null}
                {section.designPlaceholder && section.id !== 'design-strategy' && !section.evolutionMedia && !section.dialogue ? <div className="datapilot-evidence"><CaseStudyPlaceholder title={section.designPlaceholder} /></div> : null}
                {section.id === 'narrative-diagnosis' && <DataPilotDiagnosis steps={section.bullets ?? []} />}
                {section.evolutionMedia || section.id === 'narrative-diagnosis' ? null : ['narrative-clarification', 'narrative-exploration', 'narrative-publishing'].includes(section.id) && section.images.length ? <div className="datapilot-evidence is-single datapilot-decision-evidence">
                  <ScreenshotCarousel locale={locale} titles={section.images.map(image => image.caption)}
                    renderSlide={index => <CaseStudyGallery lightboxItems={section.images} items={[{ ...section.images[index], hideCaption: section.id !== 'narrative-clarification' }]} />} />
                </div> : section.images.length ? <div className={`datapilot-evidence ${section.images.length > 1 ? 'is-multi' : 'is-single'}`}>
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
      </ProjectLayout>
    </main>
  )
}

function HeadingTag({ grouped, children, id }: { grouped: boolean; children: React.ReactNode; id: string }) {
  const Tag = grouped ? 'h3' : 'h2'
  return <Tag id={id}>{children}</Tag>
}
