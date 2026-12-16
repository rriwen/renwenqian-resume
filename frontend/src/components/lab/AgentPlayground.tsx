import { useEffect, useRef, useState } from 'react'
import { ArrowUpIcon } from '@phosphor-icons/react/dist/csr/ArrowUp'
import { ArrowDownIcon } from '@phosphor-icons/react/dist/csr/ArrowDown'
import { PlayIcon } from '@phosphor-icons/react/dist/csr/Play'
import { StopIcon } from '@phosphor-icons/react/dist/csr/Stop'
import { TargetIcon } from '@phosphor-icons/react/dist/csr/Target'
import { PenNibIcon } from '@phosphor-icons/react/dist/csr/PenNib'
import { CodeIcon } from '@phosphor-icons/react/dist/csr/Code'
import { PencilSimpleIcon } from '@phosphor-icons/react/dist/csr/PencilSimple'
import { ListChecksIcon } from '@phosphor-icons/react/dist/csr/ListChecks'
import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check'
import { PlusIcon } from '@phosphor-icons/react/dist/csr/Plus'
import { requestLabText } from './labAI'
import { agents, defaultRoles, demoStep, handoff, instructions, moveRole, roles, sampleBrief, type Agent } from './agentModel'
import './agent.css'

const icons = { plan: TargetIcon, design: PenNibIcon, write: PencilSimpleIcon, build: CodeIcon, check: ListChecksIcon }
const stages = { idle: '待开始', running: '执行中', stopped: '已停止', failed: '未完成', done: '已完成' }

export default function AgentPlayground() {
  const [task, setTask] = useState(sampleBrief)
  const [live, setLive] = useState(false)
  const [order, setOrder] = useState(defaultRoles)
  const [outputs, setOutputs] = useState<string[]>([])
  const [stage, setStage] = useState<keyof typeof stages>('idle')
  const [partial, setPartial] = useState('')
  const [error, setError] = useState('')
  const controller = useRef<AbortController>()
  useEffect(() => () => controller.current?.abort(), [])

  const busy = stage === 'running'
  const progress = outputs.length
  const restart = stage === 'failed' || stage === 'stopped'
  const valid = !!order.length && (!live || !!task.trim())

  function reset() {
    setStage('idle')
    setOutputs([])
    setPartial('')
    setError('')
  }

  function updateRoles(next: Agent[]) {
    if (next === order) return
    setOrder(next)
    reset()
  }

  async function start(retry = false) {
    if (!valid || controller.current) return
    const run = new AbortController()
    const { signal } = run
    controller.current = run
    let complete = retry ? outputs : []
    setOutputs(complete)
    setStage('running')
    setError('')
    setPartial('')
    try {
      for (const role of order.slice(complete.length)) {
        const text = live ? await requestLabText({
          system: instructions(role), prompt: handoff(task.trim(), order, complete), signal,
          onDelta: delta => { if (!signal.aborted) setPartial(s => s + delta) },
        }) : await demoStep(role, signal)
        signal.throwIfAborted()
        complete = [...complete, text]
        setPartial('')
        setOutputs(complete)
      }
      setStage('done')
    } catch (reason) {
      if (!signal.aborted) {
        setError(reason instanceof Error ? reason.message : '本步未完成，请重试。')
        setStage('failed')
      }
    } finally {
      if (controller.current === run) controller.current = undefined
    }
  }

  function stop() {
    controller.current?.abort()
    controller.current = undefined
    setStage('stopped')
  }

  return (
    <div className="ag-lab">
      <section className="ag-setup lab-stack">
        <div className="lab-row ag-between">
          <h3 className="lab-heading">协作任务</h3>
          <div className="ag-mode" role="group" aria-label="执行模式">
            <button type="button" disabled={busy} aria-pressed={!live} onClick={() => { if (live) { setLive(false); reset() } }}>本地演示</button>
            <button type="button" disabled={busy} aria-pressed={live} onClick={() => { if (!live) { setLive(true); reset() } }}>AI 协作</button>
          </div>
        </div>
        <div>
          <textarea className="lab-input" aria-label="协作任务" rows={3} maxLength={1500} disabled={busy}
            placeholder="想让团队一起完成什么？" value={live ? task : sampleBrief} readOnly={!live}
            onChange={e => { setTask(e.target.value); reset() }} />
          <p className="lab-kicker">{live ? '每个角色调用一次模型，按顺序传递任务和前序结果。' : '演示使用预设内容。切换到 AI 协作可输入自己的任务。'}</p>
        </div>
        <div className="lab-row ag-between">
          <h3 className="lab-heading">选择角色</h3>
          <span className="lab-kicker">已选 {order.length} / {roles.length}</span>
        </div>
        <div className="ag-list">
          {roles.map(role => {
            const Icon = icons[role]
            const selected = order.includes(role)
            return <button key={role} type="button" disabled={busy} aria-pressed={selected}
              onClick={() => updateRoles(selected ? order.filter(id => id !== role) : [...order, role])}>
              <Icon size={20} /><span>{agents[role].label}</span><small>{agents[role].goal}</small>
              {selected ? <CheckIcon size={16} weight="bold" /> : <PlusIcon size={16} />}
            </button>
          })}
        </div>
        <div className="lab-row">
          {busy ? <button className="lab-button" type="button" onClick={stop}><StopIcon weight="fill" />停止协作</button>
            : <button type="button" className="lab-button is-primary" disabled={!valid} onClick={() => void start(restart)}>
              <PlayIcon weight="fill" />{restart ? '重试当前步骤' : stage === 'done' ? '重新运行' : live ? '开始 AI 协作' : '开始演示'}
            </button>}
          {restart && <button type="button" className="lab-button" onClick={() => void start()}>重新运行</button>}
          {live && <span className="lab-kicker">{order.length} 次模型请求</span>}
        </div>
        {error && <p className="lab-error" role="alert">{error}</p>}
      </section>
      <section className="ag-log">
        <div className="lab-row ag-between">
          <h3 className="lab-heading">执行顺序</h3>
          <span className="lab-status" role="status">{stages[stage]} · {progress} / {order.length}</span>
        </div>
        <p className="lab-muted">上下调整角色顺序。更改团队或任务后会清空本次结果。</p>
        {!order.length && <div className="lab-panel lab-muted">选择至少一个角色来开始协作。</div>}
        <ol className="ag-path">
          {order.map((role, index) => {
            const member = agents[role]
            const Icon = icons[role]
            const current = index === progress
            const done = index < progress
            const state = done ? 'done' : current ? stage : 'idle'
            const text = outputs[index] || (current && partial)
            return (
              <li key={role} data-stage={state}>
                <div className="ag-badge"><Icon size={21} aria-hidden="true" /></div>
                <div className="ag-step">
                  <div className="lab-row ag-between">
                    <div className="lab-row">
                      <h4>0{index + 1}　{member.label}</h4>
                      <span className="ag-state">{stages[state]}</span>
                    </div>
                    <div className="ag-order">
                      <button type="button" aria-label={`上移${member.label}`} disabled={busy || index === 0} onClick={() => updateRoles(moveRole(order, index, -1))}><ArrowUpIcon /></button>
                      <button type="button" aria-label={`下移${member.label}`} disabled={busy || index === order.length - 1} onClick={() => updateRoles(moveRole(order, index, 1))}><ArrowDownIcon /></button>
                    </div>
                  </div>
                  {text ? <p className="ag-result">{text}</p> :
                    <p className="lab-muted">{current && busy ? `正在${member.goal}…` : member.goal}</p>}
                  {index > 0 && (done || (current && stage !== 'idle')) ?
                    <span className="lab-kicker">已接收{agents[order[index - 1]].label}的输出</span> : null}
                </div>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
