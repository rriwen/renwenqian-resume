import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react'
import type { CSSProperties } from 'react'
import type { ProjectDetailSection } from '../../data/projectDetails'
import { MeshGradientBackground } from './MeshGradientBackground'
import '../../styles/components/design-workflow-figures.css'

type Comparison = NonNullable<ProjectDetailSection['workflowComparison']>
type Feedback = NonNullable<ProjectDetailSection['feedbackLoop']>

function WorkflowArrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 28 14" fill="none" stroke="white" strokeWidth="1.75">
      <path d="M1 7H26" strokeDasharray="4 3" />
      <path d="m20 1 6 6-6 6" />
    </svg>
  )
}

export function DesignWorkflowComparison({ data }: { data: Comparison }) {
  const [stage, before, after] = data.columns
  return (
    <figure className="design-workflow-comparison project-hero-gradient">
      <MeshGradientBackground speed={0.4} />
      <table aria-label={data.label}>
        <thead>
          <tr>
            <th scope="col" aria-label={stage} />
            <th scope="col">Before <span>{before}</span></th>
            <th scope="col">After <span>{after}</span></th>
          </tr>
        </thead>
        <tbody>
          {data.rows.map(([name, previous, current]) => (
            <tr key={name}>
              <th scope="row">{name}<WorkflowArrow /></th>
              <td>{previous}<WorkflowArrow /></td>
              <td>{current}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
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
