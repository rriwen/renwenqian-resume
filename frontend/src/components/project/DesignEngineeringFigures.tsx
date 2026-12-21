import { ClipboardTextIcon, MagnifyingGlassIcon, SquaresFourIcon, CodeIcon, ChecksIcon, ArrowsClockwiseIcon, PencilRulerIcon, GitPullRequestIcon, PlugsConnectedIcon } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import type { DesignTokenLayer, ProjectDetailSection, ProjectDetailTable, ProjectWorkflowData } from '../../data/projectDetails'
import { DesignFeedbackLoop, DesignWorkflowComparison } from './DesignWorkflowFigures'
import { DesignIssueSketch } from './DesignIssueSketch'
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
        <span>{layer.example}</span>
        <span className="design-token-sample" aria-hidden="true">
          {layer.buttonLabel
            ? <span className="design-token-button">{layer.buttonLabel}</span>
            : <span className="design-token-color" />}
        </span>
        <code>{layer.token}</code>
        <span className="design-token-purpose">{layer.description}</span>
      </li>
    ))}
  </ol>
}

function DesignMatrix({ table, id }: { table: ProjectDetailTable; id: string }) {
  const matrix = <table className="decision-paths" aria-labelledby={id + '-title'}>
    <thead><tr>{table.columns.map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
    <tbody>
      {table.rows.map(row => {
        const [issue, decision, action] = row.cells.map(cell => typeof cell === 'string' ? cell : cell?.text)
        return <tr key={row.id}>
          <th scope="row">
            <div className="decision-issue">
              <DesignIssueSketch topic={row.id} />
              <ul>{issue?.split('\n').map(problem => <li key={problem}>{problem}</li>)}</ul>
            </div>
          </th>
          <td><div className="decision-reason">{decision}</div></td>
          <td><Link preventScrollReset to={'#' + row.id}>{action}</Link></td>
        </tr>
      })}
    </tbody>
  </table>
  return <figure className="decision-board project-hero-gradient" aria-label="设计问题、判断和对应能力">
    <MeshGradientBackground speed={0.4} />
    {matrix}
  </figure>
}

export function DesignEngineeringFigures({ section }: { section: ProjectDetailSection }) {
  const { id, table, workflow, feedbackLoop, workflowComparison } = section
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
