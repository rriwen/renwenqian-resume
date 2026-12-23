import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react'
import { useId, useState, type CSSProperties } from 'react'
import type { ProjectDetailSection } from '../../data/projectDetails'
import '../../styles/components/design-workflow-figures.css'

type Comparison = NonNullable<ProjectDetailSection['workflowComparison']>
type Feedback = NonNullable<ProjectDetailSection['feedbackLoop']>

type Stage = Comparison['stages'][number]
type Route = Stage['after']

const versions = [['before', '改造前'], ['after', '改造后']] as const
type Version = (typeof versions)[number][0]

const roles = ['产品', '设计', '研发', 'Agent'] as const

const agentFields = [
  ['rule', '调用'],
  ['output', '产出'],
] as const

function LaneLabels({ version, label, active, onSelect }: {
  version: Version; label: string; active: boolean; onSelect: () => void
}) {
  return (
    <div className="swim-roles" data-active={active}>
      <button className="swim-version" type="button" aria-label={`突出显示${label}流程`} aria-pressed={active} onClick={onSelect}>{label}</button>
      {roles.slice(0, 3).map(name => <span key={name}>{name}</span>)}
      {version === 'after' && (
        <div className="swim-agent-key">
          <span>Agent</span>
          {agentFields.map(([key, name]) => <span key={key}>{name}</span>)}
        </div>
      )}
    </div>
  )
}

function HandoffPath({ tasks, next, label, active, highlight }: {
  tasks: Route; next?: Route; label: string; active: boolean; highlight?: Route[number][0]
}) {
  return (
    <div className="swim-route" data-active={active}>
      <span className="swim-version">{label}</span>
      <ol aria-label={label}>
        {tasks.map(([role, action], index) => {
          const lane = roles.indexOf(role)
          const target = tasks[index + 1] ?? next?.[0]
          const shift = target ? roles.indexOf(target[0]) - lane : 0
          return (
            <li key={role} data-up={shift < 0} data-agent={role === 'Agent'} data-highlight={role === highlight || undefined}
              style={{ gridRow: role === 'Agent' ? '4 / -1' : lane + 1, '--distance': Math.abs(shift) } as CSSProperties}>
              <span className="swim-role">{role}</span>
              {role === 'Agent' ? (
                <span className="swim-agent">
                  {agentFields.map(([key, name]) => (
                    <span className={`swim-${key}`} key={key}>
                      <span className="swim-field-name">{name}</span>
                      <span>{action[key]}</span>
                    </span>
                  ))}
                </span>
              ) : action}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export function DesignWorkflowComparison({ data }: { data: Comparison }) {
  const id = useId()
  const [selected, setSelected] = useState<Version>('after')

  return (
    <figure className="design-workflow-comparison" aria-label={data.label}>
      <div className="swim-layout">
        <div className="swim-board">
          <div className="swim-key">
            {versions.map(([version, label]) => (
              <LaneLabels key={version} version={version} label={label} active={selected === version}
                onSelect={() => setSelected(version)} />
            ))}
          </div>
          {data.stages.map((stage, i) => (
            <div className="swim-stage" role="group" aria-label={stage.title} key={stage.title}>
              <span className="swim-heading">{stage.title}</span>
              {versions.map(([version, label]) => (
                <HandoffPath key={version} tasks={stage[version]} next={data.stages[i + 1]?.[version]}
                  label={label} active={selected === version} highlight={stage.highlight[version]} />
              ))}
            </div>
          ))}
        </div>
        <div className="swim-notes">
          {versions.map(([version, label]) => (
            <div key={version} className="swim-note">
              <button type="button" aria-expanded={selected === version} aria-controls={`${id}-${version}`}
                onClick={() => setSelected(version)}>{label}<span>{data.handoff[version]}</span></button>
              <ul id={`${id}-${version}`} aria-hidden={selected !== version}>
                {data.changes.map(change => (
                  <li key={change.issue}>
                    <span>{version === 'before' ? change.issue : change.before}</span>
                    <span>{change[version]}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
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
