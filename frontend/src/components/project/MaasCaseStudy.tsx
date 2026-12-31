import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowRight, ArrowsOut, ArrowUp } from '@phosphor-icons/react'
import type { ProjectDetailBlock } from '../../data/projectDetails'
import { getProjectNavigationTitle, type Project } from '../../data/projects'
import {
  maasBoards, maasCover, maasIntroduction,
  maasDesignColumns, maasDesignDecisions, maasFlow, maasJourney, maasModelPerformance,
} from '../../data/projects/maas'
import { CaseStudyGallery } from './CaseStudyMedia'
import { DataPilotJourney } from './DataPilotJourney'
import { ProjectLightbox } from './ProjectLightbox'
import { useProjectOverlay } from '../../hooks/useProjectOverlay'
import { StandardProjectDetail } from './StandardProjectDetail'
import '../../styles/components/maas.css'

function DeveloperJourney() {
  const [expanded, setExpanded] = useProjectOverlay(maasFlow.src)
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
    <figure className="datapilot-goal-derivation maas-design-map" aria-label="结合产品功能与用户目的推导设计目标">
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
      {maasDesignDecisions.map(({ features, purpose, dimension }) => (
        <div className="maas-design-row" key={purpose} role="group" aria-label={features.join('、')}>
          <ArrowRight className="maas-feature-arrow" aria-hidden="true" />
          <div className="datapilot-goal-column--1">
            <div className="datapilot-goal-node">
              <div className="datapilot-goal-body">{purpose}</div>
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

function ModelPerformance() {
  const { description, regions, models, maxThroughput, maxLatency } = maasModelPerformance
  const [active, setActive] = useState<number | null>(null)
  const selected = active === null ? null : models[active]

  return (
    <figure className="maas-performance" aria-label={description}>
      <div className="maas-chart">
        <div className="maas-chart-head">
          <span><img src="/images/oceanbase-icon.svg" alt="" width="15" />OceanBase MaaS</span>
          <span>平均吞吐量 (tokens/s)</span>
          <span>示例数据</span>
        </div>
        <div className="maas-scatter">
          <span className="maas-y-title">P90 首字延迟 (s)</span>
          {[25, 50, 75, 100, 125, 150].map(value => (
            <span className="maas-x-tick" key={value} style={{ left: value / maxThroughput * 100 + '%' }}>{value}</span>
          ))}
          {[0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4].map(value => (
            <span className="maas-y-tick" key={value} style={{ top: value / maxLatency * 100 + '%' }}>{value}</span>
          ))}
          <span className="maas-region-callout maas-region-latency">
            <ArrowUp aria-label="首字延迟低" weight="bold" />{regions.lowLatency}
          </span>
          <span className="maas-region-callout maas-region-throughput">
            {regions.highThroughput}<ArrowRight aria-label="吞吐量高" weight="bold" />
          </span>
          <span className="maas-region-balanced">{regions.balanced}</span>
          {models.map(({ name, color, throughput, latency }, index) => (
            <button type="button" key={name} className="maas-model-point" aria-pressed={active === index}
              onClick={() => setActive(active === index ? null : index)} data-side={throughput > maxThroughput / 2 ? 'left' : 'right'}
              onKeyDown={event => { if (event.key === 'Escape') setActive(null) }}
              title={`示例数据 · ${throughput} tokens/s · ${latency} s`}
              aria-label={`${name}，平均吞吐量 ${throughput} tokens/s，P90 首字延迟 ${latency} 秒`}
              style={{
                '--model-color': color,
                '--label-space': Math.max(throughput, maxThroughput - throughput) / maxThroughput,
                left: throughput / maxThroughput * 100 + '%',
                top: latency / maxLatency * 100 + '%',
              } as CSSProperties}>
              <span className="maas-model-dot" />
              <span className="maas-point-label">{name}</span>
            </button>
          ))}
        </div>
        <output className="maas-model-readout" aria-live="polite">
          {selected ? <>
            <strong>{selected.name}</strong>
            <span>平均吞吐量 {selected.throughput} tokens/s</span>
            <span>P90 首字延迟 {selected.latency} 秒</span>
          </> : '选择图中的模型，查看吞吐量和首字延迟'}
        </output>
      </div>
    </figure>
  )
}

export function MaasCaseStudy({ project, detail }: { project: Project; detail: ProjectDetailBlock }) {
  return (
    <StandardProjectDetail project={project} detail={detail}
      presentation={{ project, title: getProjectNavigationTitle(project, 'zh'), introduction: maasIntroduction }}
      overviewMedia={<CaseStudyGallery items={[maasCover]} />}
      sectionMedia={{
        'service-scenario': <DeveloperJourney />,
        'design-approach': <DesignDecisions />,
        'model-selection': <ProductBoard board={maasBoards.selection} />,
        'rate-limits': <ProductBoard board={maasBoards.usage} />,
        monitoring: <ModelPerformance />,
      }}
    />
  )
}
