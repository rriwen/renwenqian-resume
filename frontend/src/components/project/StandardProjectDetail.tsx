import { createElement, Fragment, useRef, type ReactNode, type CSSProperties } from 'react'
import { type ProjectDetailBlock, type ProjectDetailComparison, type ProjectDetailParagraph, type ProjectDetailSection, type ProjectDetailTable, type ProjectGalleryItem } from '../../data/projectDetails'
import { getProjectTitle, type Project } from '../../data/projects'
import { useLanguage } from '../../i18n/LanguageContext'
import { TermTooltip } from './TermTooltip'
import { DetailTable } from './DetailTable'
import { WorkflowLayoutComparison } from './WorkflowLayoutComparison'
import { WorkflowCanvasControls } from './WorkflowCanvasControls'
import { WorkflowOperationCards } from './WorkflowOperationCards'
import { WorkflowExecutionCards } from './WorkflowExecutionCards'
import { CaseStudyHeroPalette, CaseStudyGallery, CaseStudyMediaFrame, CaseStudyPlaceholder, CaseStudyPrototype } from './CaseStudyMedia'
import { ProjectFunnel } from './ProjectFunnel'
import { DesignEngineeringFigures, DesignFlow, DesignTokenDiagram } from './DesignEngineeringFigures'
import { DesignCliDemo } from './DesignCliDemo'
import { DesignMappingDemo } from './DesignMappingDemo'
import { DesignRuleDemo } from './DesignRuleDemo'
import { designMdIllustration } from '../../data/projects/designEngineering'
import { ProjectWorkflow } from './ProjectWorkflow'
import { SqlInteractionDemo } from './SqlInteractionDemo'
import { ProjectArchitecture } from './ProjectArchitecture'
import { ScreenshotCarousel } from './ScreenshotCarousel'
import { PrototypePreview } from './PrototypePreview'
import { ProjectAnchorNav } from './ProjectAnchorNav'
import { ProjectPager } from './ProjectPager'
import { getProjectAnchors } from '../../data/projectAnchors'
import { ReadingPageHeader } from '../ReadingPageHeader'
import { getCaseStudyIntroduction, getCaseStudyMethods } from '../../data/projects/caseStudyPresentation'

const body: CSSProperties = {
  margin: '0 0 var(--paragraph-gap)',
  fontSize: 'var(--text-base)',
  lineHeight: 'var(--leading-body)',
  color: 'var(--text)',
}

function MappingSteps({ children }: { children: ReactNode }) {
  return <div className="design-mapping-layout">
    <div className="design-mapping-steps">{children}</div>
    <DesignMappingDemo />
  </div>
}

function renderParagraphList(items?: ProjectDetailParagraph[]) {
  if (!items?.length) return null
  return (
    <ul className="project-detail-subsection-list">
      {items.map((item, idx) => <li key={idx}>{renderParagraphContent(item)}</li>)}
    </ul>
  )
}

function renderParagraphContent(para: ProjectDetailParagraph) {
  if (typeof para === 'string') return para
  return para.map((run, j) =>
    run.definition ? <TermTooltip key={j} text={run.text} definition={run.definition} title={run.definitionTitle} format={run.definitionFormat} /> : createElement(
      run.href ? 'a' : run.bold ? 'strong' : 'span',
      {
        key: j,
        ...(run.href ? { href: run.href, target: '_blank', rel: 'noopener noreferrer', className: run.appearance === 'button' ? 'ui-button project-detail-link-button' : 'project-detail-reference-link' } : {}),
        style: run.bold || run.tone ? {
          fontWeight: run.bold ? 700 : undefined,
          color: run.tone === 'danger' ? 'var(--danger)' : undefined,
        } : undefined,
      },
      run.text,
      run.href && run.appearance === 'button' ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10" /></svg> : null,
    ),
  )
}


function renderSqlDescription(item: ProjectDetailParagraph) {
  if (typeof item === 'string') return <p>{item}</p>
  const runs = item.slice(1)
  const split = runs.findIndex(run => run.text.endsWith('\n'))
  if (split < 0 && !runs[0]?.bold) return <p>{renderParagraphContent(runs)}</p>
  return (
    <ul className="project-detail-subsection-list">
      <li>{renderParagraphContent(split < 0 ? runs : runs.slice(0, split + 1))}</li>
      {split >= 0 && <li>{renderParagraphContent(runs.slice(split + 1))}</li>}
    </ul>
  )
}

function BackgroundFacts({ table }: { table: ProjectDetailTable }) {
  return <dl className="datapilot-background-facts">
    {table.columns.map((column, index) => <div key={column}>
      <dt>{column}</dt>
      <dd>{String(table.rows[0].cells[index])}</dd>
    </div>)}
  </dl>
}

function SectionGallery({ items, disclosure, layout }: { items: ProjectGalleryItem[]; disclosure?: string; layout?: 'row' | 'carousel' }) {
  const gallery = layout === 'carousel'
    ? <ScreenshotCarousel locale="zh" titles={items.map(item => item.caption)} renderSlide={index => <CaseStudyGallery items={[items[index]]} lightboxItems={items} />} />
    : layout === 'row'
    ? <div className="project-detail-gallery-row"><CaseStudyGallery items={items} /></div>
    : <CaseStudyGallery items={items} />
  return disclosure ? (
    <details className="project-detail-design-comparison project-detail-evidence">
      <summary><span className="project-detail-comparison-heading"><span>{disclosure}</span></span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
      <div className="project-detail-comparison-content">{gallery}</div>
    </details>
  ) : gallery
}

function DesignComparison({ comparison }: { comparison: ProjectDetailComparison }) {
  const labels = ['优势', '局限']
  return (
    <details id={comparison.id} className="project-detail-design-comparison project-detail-evidence" aria-labelledby={`${comparison.id}-title`}>
      <summary id={`${comparison.id}-title`}><span className="project-detail-comparison-heading"><span>{comparison.title}</span>{comparison.description && <span className="project-detail-comparison-subtitle">{comparison.description}</span>}</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
      <div className="project-detail-comparison-content">
      {comparison.paragraphs.map((para, index) => <p key={index}>{renderParagraphContent(para)}</p>)}
      <div className="project-detail-table-scroll" role="region" aria-labelledby={`${comparison.id}-title`} tabIndex={0}>
        <table className="project-detail-table project-detail-stepper-table" aria-labelledby={`${comparison.id}-title`}>
          <thead><tr>{comparison.options.map(option => <th key={option.id} scope="col">{option.title}</th>)}</tr></thead>
          <tbody>
            <tr>{comparison.options.map(option => <td key={option.id}><SectionGallery items={option.images.map(image => ({ ...image, caption: option.title }))} /></td>)}</tr>
            <tr>{comparison.options.map(option => <td key={option.id}>
              <div className="project-detail-tradeoffs">
                {[0, 1].map(index => <div key={index} className="project-detail-tradeoff">
                  <span className={`project-detail-tradeoff-mark${index === 0 ? ' is-positive' : ' is-negative'}`} role="img" aria-label={labels[index]}>{index === 0 ? '✓' : '✕'}</span>
                  <span>{renderParagraphContent(option.listItems[index])}</span>
                </div>)}
              </div>
            </td>)}</tr>
          </tbody>
        </table>
      </div>
      </div>
    </details>
  )
}

type Props = {
  project: Project
  detail: ProjectDetailBlock
  presentation?: { project: Project; title: string; introduction: string }
  beforeTabsParagraphs?: ProjectDetailParagraph[]
  tabs?: ReactNode
  headerControls?: ReactNode
  readingTitle?: string
  overviewMedia?: ReactNode
  sectionMedia?: Partial<Record<string, ReactNode>>
  panelId?: string
  labelledBy?: string
}

export function StandardProjectDetail({ project, detail, presentation, beforeTabsParagraphs, tabs, headerControls, readingTitle, overviewMedia, sectionMedia, panelId, labelledBy }: Props) {
  const { locale, m } = useLanguage()
  const titleRef = useRef<HTMLHeadingElement>(null)
  const heroProject = presentation?.project ?? project
  const title = presentation?.title ?? getProjectTitle(project, locale)
  const heroImage = heroProject.overviewImage ?? { src: heroProject.image, caption: title }
  const introduction = getCaseStudyIntroduction(project.slug, locale)
  const bodyParagraphs = introduction ? detail.paragraphs : detail.paragraphs.slice(1)
  const heroArchitecture = project.slug === 'aidesignsystem' && !detail.hideOverviewMedia
    ? detail.sections?.find(section => section.architecture)?.architecture
    : undefined
  const anchors = getProjectAnchors(detail, locale)
  const titleFor = (id: string) => anchors.find((anchor) => anchor.id === id)!.title
  const overviewFacts = detail.overviewFacts && (
    <div className="project-overview-facts">
      <dl>{detail.overviewFacts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl>
    </div>
  )
  const isEngineering = project.slug === 'aidesignsystem'
  const renderSection = (section: ProjectDetailSection) => {
    const Heading = `h${section.headingLevel ?? 2}` as const
    const Subheading = section.headingLevel === 4 ? 'h5' : section.headingLevel === 3 ? 'h4' : 'h3'
    const sharedMappingDemo = isEngineering && section.id === 'code-mapping'
    const showBackgroundFacts = (project.slug === 'workflow-editor' && section.id === 'context')
      || (project.slug === 'maas' && section.id === 'project-background')
    const SubsectionLayout = sharedMappingDemo ? MappingSteps : Fragment
    return <section key={section.id} id={section.id} className="project-detail-section" aria-labelledby={`${section.id}-title`}>
      <div className="project-detail-section-copy">
        {section.legacyIds?.map((id) => <span key={id} id={id} className="project-detail-anchor-alias" aria-hidden="true" />)}
        {section.chapterTitle && <h2>{section.chapterTitle}</h2>}
        <Heading id={`${section.id}-title`} hidden={section.hideTitle}>{section.title}</Heading>
        {section.paragraphs.map((para, idx) => (
          <p key={idx}>{renderParagraphContent(para)}</p>
        ))}
        {renderParagraphList(section.listItems)}
        {project.slug === 'agentops' && section.id === 'project-origin' && overviewFacts}
        {isEngineering && section.id !== 'context'
          ? <DesignEngineeringFigures section={section} />
          : section.table && (showBackgroundFacts
          ? <BackgroundFacts table={section.table} />
          : project.slug === 'workflow-editor' && section.id === 'core-problems'
            ? <dl className="workflow-problem-cards" aria-labelledby={`${section.id}-title`}>
                {section.table.rows.map(row => <div className="workflow-problem-card" key={row.id}>
                  <dt>{String(row.cells[0])}</dt>
                  <dd>{String(row.cells[1])}</dd>
                </div>)}
              </dl>
            : <DetailTable table={section.table} titleId={`${section.id}-title`} />)}
        {section.architecture && section.architecture !== heroArchitecture && <ProjectArchitecture architecture={section.architecture} />}
        {!isEngineering && section.workflow && (section.workflow.variant === 'delivery'
          ? <DesignFlow data={section.workflow} delivery />
          : <ProjectWorkflow workflow={section.workflow} />)}
        <SubsectionLayout>{section.subsections?.map((subsection) => (
          <div key={subsection.id} data-subsection={subsection.id} className="project-detail-subsection">
            <Subheading id={`${section.id}-${subsection.id}-title`} hidden={subsection.hideTitle || (project.slug === 'workflow-editor' && ['layout', 'canvas', 'task-configuration', 'nodes-and-connections', 'task-status', 'failed-task'].includes(subsection.id))}>{subsection.title}</Subheading>
            {project.slug === 'text2sql' && section.id === 'contextual-entry' && subsection.images?.length ? (
              <SqlInteractionDemo stage={subsection.id} title={subsection.title} descriptions={subsection.listItems?.map(renderSqlDescription) ?? []}>
                <SectionGallery items={subsection.images} layout={subsection.imagesLayout} />
              </SqlInteractionDemo>
            ) : (
            <div className={`project-detail-subsection-body${subsection.layout === 'text-image' ? ' project-detail-subsection-body--text-image' : ''}`}>
              {subsection.mediaFirst && <>
                {subsection.funnel && <ProjectFunnel data={subsection.funnel} />}
                {!!subsection.images?.length && <SectionGallery items={subsection.images} disclosure={subsection.imagesDisclosure} layout={subsection.imagesLayout} />}
              </>}
              <div className="project-detail-subsection-text">
                {subsection.paragraphs.map((para, idx) => (
                  <p key={idx} className={project.slug === 'workflow-editor' && ['layout', 'canvas', 'task-configuration', 'nodes-and-connections', 'task-status', 'failed-task'].includes(subsection.id) && idx === 0 ? 'workflow-layout-description' : undefined}>
                    {project.slug === 'workflow-editor' && ['layout', 'canvas', 'task-configuration', 'nodes-and-connections', 'task-status', 'failed-task'].includes(subsection.id) && idx === 0 && <><span aria-hidden="true" className="workflow-layout-bullet">•</span><strong>{subsection.title}：</strong></>}
                    {renderParagraphContent(para)}
                  </p>
                ))}
                {subsection.prototypeEmbed && !subsection.prototypeEmbed.preview && (
                  <a className="ui-button case-study-demo" href={subsection.prototypeEmbed.url} target="_blank" rel="noopener noreferrer">{subsection.prototypeEmbed.title} ↗</a>
                )}
                {renderParagraphList(subsection.listItems)}
                {subsection.table && (isEngineering && subsection.id === 'goals-and-role'
                  ? <BackgroundFacts table={subsection.table} />
                  : project.slug === 'workflow-editor' && subsection.id === 'layout'
                  ? <WorkflowLayoutComparison table={subsection.table} />
                  : project.slug === 'workflow-editor' && subsection.id === 'canvas'
                    ? <WorkflowCanvasControls table={subsection.table} />
                    : project.slug === 'workflow-editor' && ['task-configuration', 'nodes-and-connections'].includes(subsection.id)
                      ? <WorkflowOperationCards table={subsection.table} nodes={subsection.id === 'task-configuration'} />
                      : project.slug === 'workflow-editor' && ['task-status', 'failed-task'].includes(subsection.id)
                        ? <WorkflowExecutionCards table={subsection.table} failure={subsection.id === 'failed-task'} />
                        : <DetailTable table={subsection.table} titleId={`${section.id}-${subsection.id}-title`} />)}
                {subsection.closingParagraphs?.map((para, idx) => (
                  <p key={`closing-${idx}`}>{renderParagraphContent(para)}</p>
                ))}
                {!!subsection.evidenceRequests?.length && (
                  <details className="project-detail-design-comparison project-detail-evidence">
                    <summary><span>待补证据 · 需要你提供的材料（{subsection.evidenceRequests.length} 项）</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
                    <div className="project-detail-comparison-content">
                      <ul className="project-detail-subsection-list">
                        {subsection.evidenceRequests.map((request) => <li key={request}>{request}</li>)}
                      </ul>
                    </div>
                  </details>
                )}
              </div>
              {subsection.prototypeEmbed?.preview && (
                <CaseStudyPrototype url={subsection.prototypeEmbed.url} title={subsection.prototypeEmbed.title} {...subsection.prototypeEmbed.preview}>
                  {subsection.tokenLayers && <DesignTokenDiagram layers={subsection.tokenLayers} />}
                </CaseStudyPrototype>
              )}
              {isEngineering && subsection.id === 'rule-practice' && <DesignRuleDemo />}
              {isEngineering && subsection.id === 'project-design-rules' && <CaseStudyGallery items={[designMdIllustration]} />}
              {isEngineering && subsection.id === 'agent-tools'
                ? <DesignCliDemo />
                : project.slug === 'workflow-editor' && subsection.id === 'workflow-overview'
                  ? <CaseStudyMediaFrame><PrototypePreview url="/prototype/workflow/" title="任务流编辑器 · 本地模拟" viewportWidth={1320} viewportHeight={760} interactive={false} /></CaseStudyMediaFrame>
                : !sharedMappingDemo && subsection.screenshotPlaceholder && <CaseStudyPlaceholder title={subsection.screenshotPlaceholder} />}
              {subsection.comparison && <DesignComparison comparison={subsection.comparison} />}
              {subsection.comparisonPlaceholder && (
                <div className="project-detail-comparison" role="group" aria-label={'方案前后对比，配图待补'}>
                  {(['before', 'after'] as const).map((side) => {
                    const item = subsection.comparisonPlaceholder![side]
                    return (
                      <figure key={side} className="project-detail-comparison-panel">
                        <figcaption>
                          <span className="project-detail-comparison-label">{(side === 'before' ? '优化前' : '优化后')}</span>
                          <strong>{item.title}</strong>
                        </figcaption>
                        <div className="project-detail-image-placeholder">
                          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8" cy="8" r="1.5" /><path d="m3 17 6-6 4 4 3-3 5 5" /></svg>
                          <span>{'配图待补'}</span>
                        </div>
                        <span className="project-detail-comparison-description">{item.description}</span>
                      </figure>
                    )
                  })}
                </div>
              )}
              {!subsection.mediaFirst && subsection.funnel && <ProjectFunnel data={subsection.funnel} />}
              {!subsection.mediaFirst && !!subsection.images?.length && <SectionGallery items={subsection.images} disclosure={subsection.imagesDisclosure} layout={subsection.imagesLayout} />}
              {subsection.afterImagesParagraphs?.map((para, idx) => <p key={`after-images-${idx}`}>{renderParagraphContent(para)}</p>)}
            </div>
            )}
          </div>
        ))}</SubsectionLayout>
      </div>
      {section.screenshotPlaceholder && <CaseStudyPlaceholder title={section.screenshotPlaceholder} />}
      {sectionMedia?.[section.id] ?? (section.images.length > 0 && <SectionGallery items={section.images} disclosure={section.imagesDisclosure} />)}
    </section>
  }
  return (
    <main className="datapilot-case-page project-detail-standard-page case-study-page" data-project-slug={project.slug}>
      <ReadingPageHeader title={readingTitle ?? title} titleRef={titleRef} controls={headerControls} />
      <div className="page-shell datapilot-case-shell">
        <header id="project-overview" className="datapilot-case-hero project-case-overview">
          <h1 ref={titleRef} className="page-title">
            {title}
          </h1>

          {(presentation?.introduction ?? introduction) ? <p className="case-study-lead">{presentation?.introduction ?? introduction}</p> : detail.paragraphs.slice(0, 1).map((para, idx) => <p key={idx} className="case-study-lead">{renderParagraphContent(para)}</p>)}
          <div className="datapilot-meta project-case-tags project-case-tags--filled">
            {getCaseStudyMethods(heroProject.slug, locale).map(tag => <span className="project-case-tag" key={tag}>{tag}</span>)}
          </div>
          {!detail.hideOverviewMedia && <div className="project-case-cover"><CaseStudyHeroPalette slug={heroProject.slug}>
            {overviewMedia ?? (heroArchitecture ? <ProjectArchitecture architecture={heroArchitecture} />
              : detail.overviewPrototype ? <CaseStudyMediaFrame><PrototypePreview {...detail.overviewPrototype} /></CaseStudyMediaFrame>
              : ['design-token', 'design-md'].includes(project.slug) ? <CaseStudyPlaceholder title={title} />
              : <CaseStudyGallery items={[{ ...heroImage, hideCaption: true, previewCrop: { aspectRatio: heroProject.slug === 'text2sql' ? 2 : 1.88, objectPosition: 'top' } }]} />)}
          </CaseStudyHeroPalette></div>}
          {(detail.demoUrl || detail.externalUrl) && <a className="ui-button case-study-demo" href={detail.demoUrl || detail.externalUrl} target="_blank" rel="noopener noreferrer">{detail.demoUrl ? ('体验交互原型') : m.workDetail.viewSite} ↗</a>}
        </header>
        {beforeTabsParagraphs && <div className="case-study-introduction">{beforeTabsParagraphs.map((para, idx) => <p key={idx}>{renderParagraphContent(para)}</p>)}</div>}
        {tabs}
        <article id={panelId} role={tabs ? "tabpanel" : undefined} aria-labelledby={labelledBy} tabIndex={tabs ? 0 : undefined} className="datapilot-case-content project-case-content">
          {bodyParagraphs.length > 0 && <div className="case-study-introduction">{bodyParagraphs.map((para, idx) => <p key={idx}>{renderParagraphContent(para)}</p>)}</div>}
          {detail.sections?.filter((section) => section.placement === 'overview').map(renderSection)}

          {project.slug !== 'agentops' && overviewFacts}

          {detail.responsibilities ? (
            <section id="responsibilities" className="project-detail-section" aria-labelledby="responsibilities-title">
              <h2 id="responsibilities-title">{titleFor('responsibilities')}</h2>
              <p style={{ ...body, marginBottom: 'var(--space-3)' }}>{detail.responsibilities.intro}</p>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: 'var(--space-6)',
                  listStyleType: 'disc',
                  fontSize: 'var(--text-base)',
                  lineHeight: 'var(--leading-body)',
                  color: 'var(--text)',
                }}
              >
                {detail.responsibilities.items.map((item, idx) => (
                  <li key={idx} style={{ marginBottom: 'var(--space-4)' }}>
                    <strong style={{ fontWeight: 700 }}>{item.title}</strong>
                    {item.body ? (
                      <>
                        {'：'}
                        {item.body}
                      </>
                    ) : null}
                    {item.nested?.length ? (
                      <ul
                        style={{
                          margin: 'var(--space-2) 0 0',
                          paddingLeft: 'var(--space-5)',
                          listStyleType: 'circle',
                        }}
                      >
                        {item.nested.map((sub, j) => (
                          <li key={j} style={{ marginBottom: 'var(--space-2)' }}>
                            <strong style={{ fontWeight: 700 }}>{sub.title}</strong>
                            {'：'}
                            {sub.body}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                ))}
              </ul>
              {detail.afterResponsibilities?.map((para, idx) => <p key={idx} style={body}>{para}</p>)}
            </section>
          ) : detail.afterResponsibilities?.map((para, idx) => <p key={idx} style={body}>{para}</p>)}

          {detail.highlightBullets?.length ? (
            <section id="design-highlights" className="project-detail-section" aria-labelledby="design-highlights-title">
              <h2 id="design-highlights-title">{titleFor('design-highlights')}</h2>
              {createElement(
                detail.highlightBulletsOrdered ? 'ol' : 'ul',
                {
                  style: {
                    margin: '0 0 var(--space-4)',
                    paddingLeft: detail.highlightBulletsOrdered ? 'var(--space-6)' : 'var(--space-5)',
                    fontSize: 'var(--text-base)',
                    lineHeight: 'var(--leading-body)',
                    color: 'var(--text)',
                    listStyleType: detail.highlightBulletsOrdered ? 'decimal' : 'disc',
                  },
                },
                detail.highlightBullets.map((item, idx) => (
                  <li key={idx} style={{ marginBottom: 'var(--space-2)' }}>
                    <strong style={{ fontWeight: 700 }}>{item.keyword}</strong>
                    {'：'}
                    {item.text}
                  </li>
                )),
              )}
              {detail.afterHighlightBullets && <p style={body}>{detail.afterHighlightBullets}</p>}
            </section>
          ) : detail.afterHighlightBullets ? <p style={body}>{detail.afterHighlightBullets}</p> : null}

          {detail.sections?.filter((section) => section.placement !== 'overview').map(renderSection)}

          {detail.gallery.length > 0 && <section id="project-gallery" className="project-detail-section" aria-labelledby="project-gallery-title">
            <h2 id="project-gallery-title">{titleFor('project-gallery')}</h2>
            <CaseStudyGallery items={detail.gallery} />
          </section>}
        </article>
        <ProjectPager slug={heroProject.slug} />
      </div>
      <ProjectAnchorNav sections={anchors} label={'项目目录'} />
    </main>
  )
}
