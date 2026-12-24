import { ClipboardTextIcon, MagnifyingGlassIcon, SquaresFourIcon, CodeIcon, ChecksIcon, ArrowsClockwiseIcon, PencilRulerIcon, GitPullRequestIcon, PlugsConnectedIcon } from '@phosphor-icons/react'
import type { DesignTokenLayer, ProjectDetailSection, ProjectDetailTable, ProjectWorkflowData } from '../../data/projectDetails'
import { DesignFeedbackLoop, DesignWorkflowComparison } from './DesignWorkflowFigures'
import { DesignGenerationDemo } from './DesignGenerationDemo'
import { MeshGradientBackground } from './MeshGradientBackground'
import '../../styles/components/design-approach.css'

const developmentIcons = [ClipboardTextIcon, SquaresFourIcon, MagnifyingGlassIcon, CodeIcon, ChecksIcon, ArrowsClockwiseIcon]
const deliveryIcons = [ClipboardTextIcon, PencilRulerIcon, GitPullRequestIcon, PlugsConnectedIcon]

export function DesignFlow({ data, delivery }: { data: ProjectWorkflowData; delivery: boolean }) {
  const icons = delivery ? deliveryIcons : developmentIcons
  return <figure className="engineering-flow" data-delivery={delivery}>
    {data.title && <figcaption>{data.title}</figcaption>}
    <ol>
      {data.steps.map(({ title, body }, index) => {
        const Icon = icons[index] ?? ChecksIcon
        return <li key={title}>
          <span className="engineering-flow-mark"><Icon size={21} aria-hidden /></span>
          <strong>{title}</strong>
          <span>{body}</span>
        </li>
      })}
    </ol>
  </figure>
}

export function DesignTokenDiagram({ layers }: { layers: DesignTokenLayer[] }) {
  return <ol className="design-token-diagram" role="list" aria-label="Design Token 三层映射示例">
    {layers.map(layer => (
      <li key={layer.title}>
        <strong>{layer.title}</strong>
        <div className="design-token-card">
          <span>{layer.example}</span>
          <span className="design-token-purpose">{layer.description}</span>
          <span className="design-token-sample" aria-hidden="true">
            {layer.buttonLabel
              ? <span className="design-token-button">{layer.buttonLabel}</span>
              : <span className="design-token-color" />}
          </span>
          <code>{layer.token}</code>
        </div>
      </li>
    ))}
  </ol>
}

function DesignMatrix({ table, id }: { table: ProjectDetailTable; id: string }) {
  const matrix = <table className="decision-paths" aria-labelledby={id + '-title'}>
    <thead><tr>{table.columns.map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
    {table.rows.map((row, index) => {
      const stage = row.cells[0]
      if (stage === null) return null
      const span = typeof stage === 'string' ? 1 : stage.rowSpan
      const stageName = typeof stage === 'string' ? stage : stage.text
      return <tbody key={row.id}>
        {table.rows.slice(index, index + span).map(({ id: rowId, cells }, offset) => {
          const [, issue, approach] = cells
          const problems = typeof issue === 'string' ? issue : issue?.text
          const plan = typeof approach === 'object' ? approach?.groups?.[0] : undefined
          const detail = typeof approach === 'string' ? approach : approach?.text
          return <tr key={rowId}>
            {offset === 0 && <th scope="rowgroup" rowSpan={span}>{stageName}</th>}
            <td className="decision-issue" data-label={table.columns[1]}>
              <ul>{problems?.split('\n').map(problem => <li key={problem}>{problem}</li>)}</ul>
            </td>
            <td className="decision-approach" data-label={table.columns[2]}>
              <div className="decision-summary">
                {plan && <span>{plan.title}</span>}
                {plan?.items.join('、') ?? detail}
              </div>
            </td>
          </tr>
        })}
      </tbody>
    })}
  </table>
  return <figure className="decision-board project-hero-gradient" aria-label={table.columns.join('、')}>
    <MeshGradientBackground speed={0.4} />
    {matrix}
  </figure>
}

export function DesignEngineeringFigures({ section }: { section: ProjectDetailSection }) {
  const { id, table, workflow, feedbackLoop, workflowComparison } = section
  if (id === 'generation-example') return <DesignGenerationDemo />
  if (workflowComparison) return <DesignWorkflowComparison data={workflowComparison} />
  if (feedbackLoop) return <DesignFeedbackLoop data={feedbackLoop} />
  if (table && id === 'design-approach') return <DesignMatrix table={table} id={id} />
  if (id === 'outcomes' && table && workflow) {
    return <div className="engineering-delivery">
      <DesignFlow data={workflow} delivery />
      <dl>
        {table.columns.map((role, index) => <div key={role}>
          <dt>{role}</dt><dd>{String(table.rows[0].cells[index])}</dd>
        </div>)}
      </dl>
    </div>
  }
  return workflow ? <DesignFlow data={workflow} delivery={false} /> : null
}
