import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { ArrowUpIcon } from '@phosphor-icons/react/dist/csr/ArrowUp'
import { ArrowDownIcon } from '@phosphor-icons/react/dist/csr/ArrowDown'
import { DotsSixVerticalIcon } from '@phosphor-icons/react/dist/csr/DotsSixVertical'
import { PlayIcon } from '@phosphor-icons/react/dist/csr/Play'
import { StopIcon } from '@phosphor-icons/react/dist/csr/Stop'
import { TargetIcon } from '@phosphor-icons/react/dist/csr/Target'
import { PenNibIcon } from '@phosphor-icons/react/dist/csr/PenNib'
import { CodeIcon } from '@phosphor-icons/react/dist/csr/Code'
import { PencilSimpleIcon } from '@phosphor-icons/react/dist/csr/PencilSimple'
import { ListChecksIcon } from '@phosphor-icons/react/dist/csr/ListChecks'
import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check'
import { PlusIcon } from '@phosphor-icons/react/dist/csr/Plus'
import { LabResponseError, requestLabText } from './labAI'
import { agents, defaultRoles, demoStep, handoff, instructions, isDemoTask, moveRole, roles, sampleBrief, type Agent } from './agentModel'
import './agent.css'

const icons = { plan: TargetIcon, design: PenNibIcon, write: PencilSimpleIcon, build: CodeIcon, check: ListChecksIcon }
const stages = { idle: '待开始', running: '执行中', stopped: '已停止', failed: '执行失败', abnormal: '异常', done: '执行成功' }

type DragPreview = { from: number; to: number; offset: number; stride: number }

function rowOffset(drag: DragPreview | null, index: number) {
  if (!drag) return 0
  if (index === drag.from) return drag.offset
  if (index > drag.from && index <= drag.to) return -drag.stride
  if (index < drag.from && index >= drag.to) return drag.stride
  return 0
}

// Keep the execution order and previous results intact until the pointer is released.
function useRoleSort(order: Agent[], update: (roles: Agent[]) => void) {
  const list = useRef<HTMLOListElement>(null)
  const [drag, setDrag] = useState<DragPreview | null>(null)
  const cancelDrag = useRef<() => void>()
  useEffect(() => () => cancelDrag.current?.(), [order])

  function grab(event: ReactPointerEvent<HTMLButtonElement>, from: number) {
    if (event.button !== 0 || !event.isPrimary || cancelDrag.current) return
    const path = list.current
    const viewport = path?.closest('.lab-body')
    if (!path || !viewport) return
    const handle = event.currentTarget
    const listeners = new AbortController()
    const { pointerId, clientY: start } = event
    const rows = Array.from(path.children, row => (row as HTMLElement).offsetTop)
    const height = path.children[from].getBoundingClientRect().height
    const stride = height + parseFloat(getComputedStyle(path).rowGap)
    const origin = start - path.getBoundingClientRect().top
    let y = start
    let to = from
    let frame = 0

    const preview = () => {
      const bounds = viewport.getBoundingClientRect()
      const speed = y < bounds.top + 36 ? -10 : y > bounds.bottom - 36 ? 10 : 0
      const top = viewport.scrollTop
      viewport.scrollTop += speed
      if (top !== viewport.scrollTop) frame = requestAnimationFrame(preview)
      const rect = path.getBoundingClientRect()
      const position = rows[from] + y - rect.top - origin
      to = rows.filter((row, i) => i > 0 && position >= (row + rows[i - 1]) / 2).length
      const offset = Math.max(0, Math.min(position, rect.height - height)) - rows[from]
      setDrag({ from, to, offset, stride })
    }
    function move(e: PointerEvent) {
      if (e.pointerId !== pointerId) return
      y = e.clientY
      cancelAnimationFrame(frame)
      preview()
    }
    function cancel() {
      cancelAnimationFrame(frame)
      listeners.abort()
      if (handle.hasPointerCapture(pointerId)) handle.releasePointerCapture(pointerId)
      cancelDrag.current = undefined
      setDrag(null)
    }
    function escape(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      e.preventDefault()
      e.stopPropagation()
      cancel()
    }
    function drop(e: PointerEvent) {
      if (e.pointerId !== pointerId) return
      cancel()
      update(moveRole(order, from, to - from))
    }
    handle.setPointerCapture(pointerId)
    const { signal } = listeners
    handle.addEventListener('pointermove', move, { signal })
    handle.addEventListener('pointerup', drop, { signal })
    handle.addEventListener('pointercancel', cancel, { signal })
    handle.addEventListener('lostpointercapture', cancel, { signal })
    document.addEventListener('keydown', escape, { capture: true, signal })
    cancelDrag.current = cancel
    setDrag({ from, to, offset: 0, stride })
  }

  return { list, drag, grab }
}

export default function AgentPlayground() {
  const [task, setTask] = useState(sampleBrief)
  const live = !isDemoTask(task)
  const [order, setOrder] = useState(defaultRoles)
  const [outputs, setOutputs] = useState<string[]>([])
  const [stage, setStage] = useState<keyof typeof stages>('idle')
  const [partial, setPartial] = useState('')
  const [error, setError] = useState('')
  const controller = useRef<AbortController>()
  useEffect(() => () => controller.current?.abort(), [])

  const busy = stage === 'running'
  const progress = outputs.length
  const restart = stage === 'failed' || stage === 'abnormal' || stage === 'stopped'
  const valid = !!order.length && !!task.trim()
  const { list, drag, grab } = useRoleSort(order, updateRoles)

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

  function changeTask(value: string) {
    setTask(value)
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
          system: instructions(role), prompt: handoff(task.trim(), order, complete), signal, requireComplete: true,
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
        if (reason instanceof LabResponseError) {
          setError('模型未返回完整结果，请重试当前步骤。')
          setStage('abnormal')
        } else {
          setError(reason instanceof Error ? reason.message : '本步未完成，请重试。')
          setStage('failed')
        }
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
        <h3 className="lab-heading">协作任务</h3>
        <textarea className="lab-input" aria-label="协作任务" rows={3} maxLength={1500} disabled={busy}
          placeholder="想让团队一起完成什么？" value={task} onChange={e => changeTask(e.target.value)} />
        <div className="lab-row ag-between">
          <h3 className="lab-heading">选择角色</h3>
          <span className="lab-kicker">已选 {order.length} / {roles.length}</span>
        </div>
        <div className="ag-list">
          {roles.map(role => {
            const Icon = icons[role]
            const selected = order.includes(role)
            return <button key={role} type="button" disabled={busy || !!drag} aria-pressed={selected}
              onClick={() => updateRoles(selected ? order.filter(id => id !== role) : [...order, role])}>
              <Icon size={20} /><span>{agents[role].label}</span><small>{agents[role].goal}</small>
              {selected ? <CheckIcon size={16} weight="bold" /> : <PlusIcon size={16} />}
            </button>
          })}
        </div>
        <div className="lab-row">
          {busy ? <button className="lab-button" type="button" onClick={stop}><StopIcon weight="fill" />停止协作</button>
            : <button type="button" className="lab-button is-primary" disabled={!valid || !!drag} onClick={() => void start(restart)}>
              <PlayIcon weight="fill" />{restart ? '重试当前步骤' : stage === 'done' ? '重新运行' : '开 始'}
            </button>}
          {restart && <button type="button" className="lab-button" disabled={!!drag} onClick={() => void start()}>重新运行</button>}
          {live && !busy && <button type="button" className="lab-button" onClick={() => changeTask(sampleBrief)}>恢复示例</button>}
          {live && valid && <span className="lab-kicker">{order.length} 次模型请求</span>}
        </div>
        {error && <p className="lab-error" role="alert">{error}</p>}
      </section>
      <section className="ag-log">
        <div className="lab-row ag-between">
          <h3 className="lab-heading">执行顺序</h3>
          <span className="lab-status" role="status">{stages[stage]} · {progress} / {order.length}</span>
        </div>
        <p className="lab-muted">拖动左侧图标调整角色顺序。更改团队或任务后会清空本次结果。</p>
        {!order.length && <div className="lab-panel lab-muted">选择至少一个角色来开始协作。</div>}
        <ol className="ag-path" ref={list} data-sorting={!!drag}>
          {order.map((role, index) => {
            const member = agents[role]
            const Icon = icons[role]
            const current = index === progress
            const done = index < progress
            const state = done ? 'done' : current ? stage : 'idle'
            const text = outputs[index] || (current && partial)
            return (
              <li key={role} data-stage={state} data-dragging={drag?.from === index}
                style={drag ? { transform: `translateY(${rowOffset(drag, index)}px)` } : undefined}>
                <button type="button" className="ag-badge" disabled={busy || order.length < 2}
                  aria-label={`拖动排序${member.label}，当前第 ${index + 1} 位`} title="拖动排序，也可按上下方向键调整"
                  onPointerDown={event => grab(event, index)}
                  onKeyDown={event => {
                    if (drag || !['ArrowUp', 'ArrowDown'].includes(event.key)) return
                    event.preventDefault()
                    updateRoles(moveRole(order, index, event.key === 'ArrowUp' ? -1 : 1))
                  }}>
                  <Icon size={21} aria-hidden="true" />
                  <DotsSixVerticalIcon className="ag-grip" size={22} weight="bold" aria-hidden="true" />
                </button>
                <div className="ag-step">
                  <div className="ag-step-head">
                    <h4>{member.label}</h4>
                    <span className="lab-muted">{member.goal}</span>
                    <div className="ag-order">
                      <button type="button" aria-label={`上移${member.label}`} disabled={busy || index === 0} onClick={() => updateRoles(moveRole(order, index, -1))}><ArrowUpIcon /></button>
                      <button type="button" aria-label={`下移${member.label}`} disabled={busy || index === order.length - 1} onClick={() => updateRoles(moveRole(order, index, 1))}><ArrowDownIcon /></button>
                    </div>
                  </div>
                  <div className="ag-state">{stages[state]}</div>
                  {text && <p className="ag-result">{text}</p>}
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
