import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowRight, ArrowsOut, CaretDown } from '@phosphor-icons/react'
import type { ProjectDetailBlock } from '../../data/projectDetails'
import type { Project } from '../../data/projects'
import {
  maasBoards, maasCover,
  maasDesignColumns, maasDesignDecisions, maasFlow, maasJourney, maasLimitExample, maasModelPerformance,
} from '../../data/projects/maas'
import { CaseStudyGallery, CaseStudyMediaFrame } from './CaseStudyMedia'
import { DataPilotJourney } from './DataPilotJourney'
import { ProjectGallery } from './ProjectGallery'
import { ProjectLightbox } from './ProjectLightbox'
import { StandardProjectDetail } from './StandardProjectDetail'
import '../../styles/components/maas.css'

function MarketFrame({ children }: { children: ReactNode }) {
  return <CaseStudyMediaFrame mesh={false}>{children}</CaseStudyMediaFrame>
}

function DeveloperJourney() {
  const [expanded, setExpanded] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  return (
    <div className="maas-journey">
      <DataPilotJourney diagram={maasJourney} showLegend={false} mesh={false} />
      <button type="button" ref={trigger} className="maas-journey-zoom" onClick={() => setExpanded(true)}
        aria-label={`放大查看${maasFlow.caption}`}>
        <ArrowsOut size={16} aria-hidden="true" />
      </button>
      {expanded && <ProjectLightbox items={[maasFlow]} index={0} onChange={() => {}}
        onClose={() => setExpanded(false)} returnFocusTo={trigger.current} />}
    </div>
  )
}

function DesignDecisions() {
  return (
    <figure className="datapilot-goal-derivation maas-design-map" aria-label="结合产品功能、用户目的和体验难点推导设计目标">
      <div className="maas-design-head">
        {maasDesignColumns.map(label => (
          <div className="datapilot-goal-column" key={label}><h3>{label}</h3></div>
        ))}
      </div>
      <div className="maas-design-features datapilot-goal-column--0" aria-hidden="true">
        {maasDesignDecisions.flatMap(({ features }) => features).map(feature => (
          <div className="datapilot-goal-node" key={feature}>
            <div className="datapilot-goal-body">{feature}</div>
          </div>
        ))}
      </div>
      {maasDesignDecisions.map(({ features, purpose, difficulty, dimension }) => (
        <div className="maas-design-row" key={purpose} role="group" aria-label={features.join('、')}>
          <ArrowRight className="maas-feature-arrow" aria-hidden="true" />
          <div className="datapilot-goal-column--1">
            <div className="datapilot-goal-node">
              <div className="datapilot-goal-body">{purpose}</div>
            </div>
            <ArrowRight aria-hidden="true" />
          </div>
          <div className="maas-design-difficulty">
            <div className="datapilot-goal-node">
              <div className="datapilot-goal-body">{difficulty}</div>
            </div>
            <ArrowRight aria-hidden="true" />
          </div>
          <div className="datapilot-goal-column--2">
            <div className="datapilot-goal-node">
              <div className="datapilot-goal-body">{dimension}</div>
            </div>
          </div>
        </div>
      ))}
    </figure>
  )
}

function ProductBoard({ board }: { board: (typeof maasBoards)[keyof typeof maasBoards] }) {
  const frame = useRef<HTMLDivElement>(null)
  const [compact, setCompact] = useState(false)
  // Use the article width, including when the reader collapses the sidebar.
  useLayoutEffect(() => {
    const element = frame.current!
    const resize = () => setCompact(element.clientWidth < 660)
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return <div ref={frame} className="maas-board">
    <CaseStudyGallery items={[compact ? board.compact : board.wide]} />
  </div>
}

function ApplicationLimits() {
  return <>
    <ProductBoard board={maasBoards.usage} />
    <details className="maas-incident">
      <summary>
        <strong>{maasLimitExample.title}</strong>
        <span>{maasLimitExample.summary}</span>
        <CaretDown size={16} aria-hidden="true" />
      </summary>
      <ol>
        {maasLimitExample.steps.map(([label, detail], index) =>
          <li key={label}>
            <strong>{label}</strong><span>{detail}</span>
            {index < maasLimitExample.steps.length - 1 && <ArrowRight size={22} aria-hidden="true" />}
          </li>)}
      </ol>
    </details>
  </>
}

function ModelPerformance() {
  const { description, models, maxThroughput, maxLatency } = maasModelPerformance
  const [active, setActive] = useState(0)

  return (
    <figure className="maas-performance" aria-label={description}>
      <div className="maas-chart">
        <div className="maas-chart-head">
          <span><img src="/images/oceanbase-icon.svg" alt="" width="15" />OceanBase MaaS</span>
          <span>平均吞吐量 (tokens/s)</span>
        </div>
        <div className="maas-scatter">
          <span className="maas-y-title">P90 首字延迟 (s)</span>
          {[25, 50, 75, 100, 125, 150].map(value => (
            <span className="maas-x-tick" key={value} style={{ left: value / maxThroughput * 100 + '%' }}>{value}</span>
          ))}
          {[0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4].map(value => (
            <span className="maas-y-tick" key={value} style={{ top: value / maxLatency * 100 + '%' }}>{value}</span>
          ))}
          {models.map(({ name, color, throughput, latency, callout }, index) => (
            <button type="button" key={name} className="maas-model-point" aria-pressed={active === index}
              onClick={() => setActive(index)} data-side={throughput > maxThroughput / 2 ? 'left' : 'right'}
              title={`示例数据 · ${throughput} tokens/s · ${latency} s`}
              aria-label={`${name}，平均吞吐量 ${throughput} tokens/s，P90 首字延迟 ${latency} 秒`}
              aria-description={callout}
              style={{
                '--model-color': color,
                '--label-space': Math.max(throughput, maxThroughput - throughput) / maxThroughput,
                left: throughput / maxThroughput * 100 + '%',
                top: latency / maxLatency * 100 + '%',
              } as CSSProperties}>
              <span className="maas-model-dot" />
              <span className="maas-point-label">{name}</span>
              {callout && <span className="maas-point-callout">{callout}</span>}
            </button>
          ))}
        </div>
      </div>
    </figure>
  )
}

export function MaasCaseStudy({ project, detail }: { project: Project; detail: ProjectDetailBlock }) {
  return (
    <StandardProjectDetail project={project} detail={detail}
      readingTitle={project.navigationTitle?.zh}
      overviewMedia={<ProjectGallery items={[maasCover]} layout="stacked" imageFrame={MarketFrame} priority />}
      sectionMedia={{
        'service-scenario': <DeveloperJourney />,
        'design-approach': <DesignDecisions />,
        'model-selection': <ProductBoard board={maasBoards.selection} />,
        'rate-limits': <ApplicationLimits />,
        monitoring: <ModelPerformance />,
      }}
    />
  )
}
