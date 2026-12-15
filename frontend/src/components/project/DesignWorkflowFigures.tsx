import { ArrowCounterClockwiseIcon, ArrowRightIcon } from '@phosphor-icons/react'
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
          {(['before', 'after'] as const).map(side => (
            <div key={side} className="design-workflow-lane" data-side={side}>
              <strong id={titleId + side}>{data[side]}</strong>
              <ol role="list" aria-labelledby={titleId + side}>
                {data.rows.map((row, index) => (
                  <li key={row.stage}>
                    {index > 0 && <ArrowRightIcon aria-hidden size={20} />}
                    <span className="sr-only">{row.stage}：</span>
                    {row[side]}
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
