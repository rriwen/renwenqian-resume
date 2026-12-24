import { ArrowCounterClockwiseIcon, CheckIcon, XIcon } from '@phosphor-icons/react'
import { useId, useState, type CSSProperties } from 'react'
import type { ProjectDetailSection } from '../../data/projectDetails'
import '../../styles/components/design-workflow-figures.css'

type Comparison = NonNullable<ProjectDetailSection['workflowComparison']>
type Feedback = NonNullable<ProjectDetailSection['feedbackLoop']>

type Stage = Comparison['stages'][number]
type Task = Stage['after'][number]
type LaneTask = Task | ['人', string]

const versions = [['before', '改造前'], ['after', '改造后']] as const
type Version = (typeof versions)[number][0]

const humanRoles = ['产品', '设计', '研发'] as const
const lanes = { before: humanRoles, after: ['人', 'Agent'] } as const

// 只在图中合并连续的人工操作，保留原始交接顺序和各角色的职责。
function groupHumanTasks(tasks: Task[]): LaneTask[] {
  const result: LaneTask[] = []
  for (const task of tasks) {
    const previous = result[result.length - 1]
    if (task[0] === 'Agent') result.push(task)
    else if (previous?.[0] === '人') previous[1] += '\n' + task[1]
    else result.push(['人', task[1]])
  }
  return result
}

const agentFields = [
  ['operation', '执行'],
  ['output', '产出'],
] as const

function LaneLabels({ version, label, active, onSelect }: {
  version: Version; label: string; active: boolean; onSelect: () => void
}) {
  return (
    <div className="swim-roles" data-active={active}>
      <button className="swim-version" type="button" aria-label={`突出显示${label}流程`} aria-pressed={active} onClick={onSelect}>{label}</button>
      {version === 'before' ? humanRoles.map(name => <span key={name}>{name}</span>) : <span>人</span>}
      {version === 'after' && (
        <div className="swim-agent-key">
          <span>Agent</span>
          {agentFields.map(([key, name]) => <span key={key}>{name}</span>)}
        </div>
      )}
    </div>
  )
}

function HandoffPath({ version, tasks, next, label, active, highlight }: {
  version: Version; tasks: LaneTask[]; next?: LaneTask[]; label: string; active: boolean; highlight?: Task[0]
}) {
  const roles: readonly LaneTask[0][] = lanes[version]
  const highlightedRole = version === 'after' && highlight && highlight !== 'Agent' ? '人' : highlight
  return (
    <div className="swim-route" data-active={active}>
      <span className="swim-version">{label}</span>
      <ol aria-label={label}>
        {tasks.map(([role, action], index) => {
          const lane = roles.indexOf(role)
          const target = tasks[index + 1] ?? next?.[0]
          const shift = target ? roles.indexOf(target[0]) - lane : 0
          return (
            <li key={role} data-up={shift < 0} data-agent={role === 'Agent'} data-highlight={role === highlightedRole || undefined}
              style={{ gridRow: role === 'Agent' ? `${lane + 1} / -1` : lane + 1, '--distance': Math.abs(shift) } as CSSProperties}>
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
  const stages = data.stages.map(stage => ({ ...stage, after: groupHumanTasks(stage.after) }))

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
          {stages.map((stage, i) => (
            <div className="swim-stage" role="group" aria-label={stage.title} key={stage.title}>
              <span className="swim-heading">{stage.title}</span>
              {versions.map(([version, label]) => (
                <HandoffPath key={version} version={version} tasks={stage[version]} next={stages[i + 1]?.[version]}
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
                  <li className={version === 'before' ? 'swim-issue' : 'swim-benefit'} key={change.before}>
                    {version === 'before'
                      ? <XIcon size={14} weight="bold" aria-hidden />
                      : <CheckIcon size={14} weight="bold" aria-hidden />}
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
