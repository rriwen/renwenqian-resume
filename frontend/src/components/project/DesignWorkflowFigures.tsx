import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react'
import { useId, type CSSProperties } from 'react'
import type { ProjectDetailSection } from '../../data/projectDetails'
import { MeshGradientBackground } from './MeshGradientBackground'
import '../../styles/components/design-workflow-figures.css'

type Comparison = NonNullable<ProjectDetailSection['workflowComparison']>
type Feedback = NonNullable<ProjectDetailSection['feedbackLoop']>

export function DesignWorkflowComparison({ data }: { data: Comparison }) {
  const titleId = useId()
  return (
    <>
      <h3 id={titleId}>{data.title}</h3>
      <figure className="design-workflow-comparison project-hero-gradient" aria-labelledby={titleId}>
        <MeshGradientBackground speed={0.4} />
        <div className="design-workflow-lanes">
          {data.lanes.map(({ title, steps }, laneIndex) => (
            <div key={title} className="design-workflow-lane">
              <strong id={titleId + laneIndex}>{title}</strong>
              <ol role="list" aria-labelledby={titleId + laneIndex}>
                {steps.map((step, index) => (
                  <li key={step}>
                    {index > 0 && (
                      <svg aria-hidden="true" viewBox="0 0 28 14" fill="none" stroke="white" strokeWidth="1.75">
                        <path d="M1 7H26" strokeDasharray="4 3" />
                        <path d="m20 1 6 6-6 6" />
                      </svg>
                    )}
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </figure>
    </>
  )
}

export function DesignFeedbackLoop({ data }: { data: Feedback }) {
  return (
    <figure className="design-feedback-loop">
      <ol role="list">
        {data.steps.map((title, index) => (
          <li key={title}>
            <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            <strong>{title}</strong>
          </li>
        ))}
      </ol>
      <div className="design-feedback-return" style={{ '--step-offset': `${50 / data.steps.length}%` } as CSSProperties}>
        <span><ArrowCounterClockwiseIcon aria-hidden size={16} />{data.returnLabel}</span>
      </div>
    </figure>
  )
}
