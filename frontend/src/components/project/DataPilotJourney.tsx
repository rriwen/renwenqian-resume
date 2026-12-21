import { MeshGradientBackground } from './MeshGradientBackground'
import type { DataPilotSection } from '../../data/projects/dataPilot'

export function DataPilotJourney({ diagram, showLegend = true, mesh = true }: { diagram: NonNullable<DataPilotSection['diagram']>; showLegend?: boolean; mesh?: boolean }) {
  const legend = showLegend && diagram.kind === 'paths'
    ? Array.from(new Map(diagram.lanes.flatMap(lane => lane.steps).filter(step => step.actor).map(step => [step.actor, step.actorLabel])).entries())
    : []
  return <figure className={`datapilot-journey datapilot-journey--${diagram.kind === 'flow' ? 'paths datapilot-journey--flow' : diagram.kind}`} aria-label={diagram.caption}>
    {mesh && diagram.kind !== 'journey' && <MeshGradientBackground speed={0.4} />}
    {diagram.kind === 'paths' && (diagram.example || legend.length > 0) && <div className="datapilot-path-meta">
      {diagram.example ? <span className="datapilot-path-example">{diagram.example}</span> : <span />}
      {legend.length > 0 && <div className="datapilot-path-legend" aria-label="角色图例">
        {legend.map(([actor, label]) => <span key={actor}><i data-actor={actor} aria-hidden="true" />{label}</span>)}
      </div>}
    </div>}
    <div className="datapilot-journey-lanes">
      {diagram.lanes.map((lane, laneIndex) => <div className="datapilot-journey-lane" key={lane.title}>
        {diagram.kind !== 'flow' && <h3>{lane.title}</h3>}
        {lane.summary && <p className="datapilot-path-summary">{lane.summary}</p>}
        <div>
        <div className={lane.loopBack ? 'datapilot-path-steps is-loop' : 'datapilot-path-steps'}>
        <ol className={diagram.kind === 'paths' ? `datapilot-path-rail${lane.steps.length === 4 ? ' datapilot-path-rail--four' : ' datapilot-path-rail--many'}` : undefined} data-steps={diagram.kind === 'paths' ? lane.steps.length : undefined}>{lane.steps.map((step, index) => <li key={step.title} data-actor={step.actor} aria-label={step.actorLabel ? `${step.actorLabel}：${step.title}` : undefined}>
          {diagram.kind !== 'journey' && index > 0 && <>
            <svg className="datapilot-path-connector datapilot-path-connector--h" viewBox="0 0 40 16" aria-hidden="true">
              <path className="datapilot-path-track" d="M 0 8 H 38" />
              <path className="datapilot-path-arrow" d="m 32 3 6 5 -6 5" />
            </svg>
            <svg className="datapilot-path-connector datapilot-path-connector--v" viewBox="0 0 16 40" aria-hidden="true">
              <path className="datapilot-path-track" d="M 8 0 V 38" />
              <path className="datapilot-path-arrow" d="m 3 32 5 6 5 -6" />
            </svg>
          </>}
          <strong>{step.title}</strong>
          {step.detail && <p>{step.detail}</p>}
          {step.response && <p className="datapilot-journey-response">{step.response}</p>}
        </li>)}</ol>
        {lane.loopBack && <>
          <svg className="datapilot-path-loop-note" viewBox="0 0 16 28" aria-hidden="true">
            <path className="datapilot-path-track" d="M 8 0 V 25" />
            <path className="datapilot-path-arrow" d="m 3 20 5 5 5 -5" />
          </svg>
          <svg className="datapilot-path-loop datapilot-path-loop--h" viewBox="0 0 1000 48" preserveAspectRatio="none" aria-hidden="true">
            <path className="datapilot-path-track" d="M 1000 0 V 32 H 0 V 8" />
            <path className="datapilot-path-arrow" d="m -6 14 6 -6 6 6" />
          </svg>
          <svg className="datapilot-path-loop datapilot-path-loop--v" viewBox="0 0 100 1000" preserveAspectRatio="none" aria-hidden="true">
            <path className="datapilot-path-track" d="M 0 970 V 1000 H 88 V 20 H 0 V 0" />
            <path className="datapilot-path-arrow" d="m -6 12 6 -6 6 6" />
          </svg>
        </>}
        </div>
        {diagram.kind === 'paths' && lane.processingLabel && <>
          {!lane.loopBack && <div className="datapilot-path-guide" aria-hidden="true"><span /></div>}
          <p className={`datapilot-path-note${lane.loopBack ? ' datapilot-path-note--loop' : ''}`} data-tone={laneIndex === 0 ? 'problem' : 'benefit'}><span aria-hidden="true">{laneIndex === 0 ? '✕' : '✓'}</span>{lane.processingLabel}</p>
        </>}
        </div>
      </div>)}
    </div>
    {diagram.kind === 'journey' && <figcaption>{diagram.caption}</figcaption>}
  </figure>
}
