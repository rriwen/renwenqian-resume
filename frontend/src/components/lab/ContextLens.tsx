import { Fragment, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { LabSlider } from './LabSlider'
import { LabProgress } from './LabProgress'
import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react/dist/csr/ArrowCounterClockwise'
import { ArrowUpIcon } from '@phosphor-icons/react/dist/csr/ArrowUp'
import { LockIcon } from '@phosphor-icons/react/dist/csr/Lock'
import { LockOpenIcon } from '@phosphor-icons/react/dist/csr/LockOpen'
import { PlusIcon } from '@phosphor-icons/react/dist/csr/Plus'
import { StopIcon } from '@phosphor-icons/react/dist/csr/Stop'
import { TrashIcon } from '@phosphor-icons/react/dist/csr/Trash'
import { demoItinerary, demoMemories, demoQuestion, makeWindow, memoryContent, type Memory } from './conversationModel'
import { ConversationAnswer, useLabAnswer } from './conversationAnswer'

const colors = ['var(--text)', 'var(--accent)', 'var(--architecture-guidance)', 'var(--architecture-delivery)', 'var(--architecture-applications)']

type Turn = { id: string; question: string; text: string; stopped?: boolean }

function ResetButton({ label, onClick }: { label: string; onClick: () => void }) {
  return <button type="button" className="icon-button cv-reset" aria-label={label} title={label} onClick={onClick}>
    <ArrowCounterClockwiseIcon size={18} aria-hidden="true" />
  </button>
}

export default function ContextLens() {
  const [items, setItems] = useState(demoMemories)
  const [limit, setLimit] = useState(256)
  const [question, setQuestion] = useState('')
  const [example, setExample] = useState('')
  const [turns, setTurns] = useState<Turn[]>([])
  const [sent, setSent] = useState('')
  const [note, setNote] = useState('')
  const serial = useRef(0)
  const records = useRef<HTMLUListElement>(null)
  const previousCount = useRef(items.length)
  const transcript = useRef<HTMLDivElement>(null)
  const followLatest = useRef(true)
  const composer = useRef<HTMLTextAreaElement>(null)
  const answer = useLabAnswer()
  const input = answer.busy ? sent : question
  const continueDemo = !turns.some(turn => !turn.stopped)
  const window = useMemo(() => makeWindow(items, input, limit, continueDemo), [items, input, limit, continueDemo])
  const entries = Object.entries(window.groups).map(([name, value], i) => ({ name, value, color: colors[i] }))
  const total = Math.max(limit, window.total)
  useLayoutEffect(() => {
    const list = records.current
    if (list && items === demoMemories) list.scrollTop = 0
    else if (list && items.length > previousCount.current) list.scrollTop = list.scrollHeight
    previousCount.current = items.length
  }, [items])
  useLayoutEffect(() => {
    const log = transcript.current
    if (!log) return
    if (!turns.length && !sent) log.scrollTop = 0
    else if (followLatest.current) log.scrollTop = log.scrollHeight
  }, [turns, sent, answer.text, answer.status])
  function patch(item: Memory, change: Partial<Memory>) {
    setItems(items.map(old => old.id === item.id ? { ...old, ...change } : old))
  }
  function resetContext() {
    setItems(demoMemories)
    setNote('')
  }
  function resetChat() {
    answer.clear()
    setQuestion('')
    setExample('')
    setTurns([])
    setSent('')
    const turnIds = new Set(turns.map(turn => turn.id))
    setItems(current => current.filter(item => !turnIds.has(item.id)))
  }
  function stop() {
    answer.clear()
    setTurns([...turns, { id: String(++serial.current), question: sent, text: answer.text, stopped: true }])
    setSent('')
    composer.current?.focus()
  }
  async function submit() {
    const message = question.trim()
    if (!message || answer.busy || window.over) return
    // Keep the visible transcript stable when the next context window changes.
    if (!example) setExample(demoItinerary(window.included))
    followLatest.current = true
    setSent(message)
    setQuestion('')
    composer.current?.focus()
    const result = await answer.run(window.system, window.prompt)
    if (result) {
      const record: Memory = { type: '历史对话', id: String(++serial.current), text: '问：' + message + '\n答：' + result }
      setItems(current => [...current, record])
      setTurns([...turns, { id: record.id, question: message, text: result }])
      setSent('')
    }
  }
  return <div className="cv-lab cv-context lab-stack">
    <section className="lab-panel cv-meter">
      <div className="lab-row cv-between">
        <div>
          <span className="lab-kicker">下次请求 · 估算输入 Token</span>
          <div className={window.over ? 'cv-count cv-over' : 'cv-count'}>{window.total} <small>/ {limit}</small></div>
        </div>
        <div className="cv-budget">
          <span className="lab-muted">模拟窗口大小</span>
          <LabSlider label="模拟窗口大小" min={64} max={1024} step={16} value={limit} valueText={limit + ' Token'}
            disabled={answer.busy} onChange={setLimit} />
        </div>
      </div>
      <LabProgress label="上下文用量" value={window.total} max={total} segments={entries}
        valueText={`预计使用 ${window.total} Token，窗口大小 ${limit} Token${window.over ? '，已超出' : ''}`} />
      <div className="lab-row cv-legend">
        {entries.map(({ name, value, color }) => <span key={name}><i style={{ background: color }} />{name} {value}</span>)}
      </div>
    </section>
    <div className="cv-columns">
      <section className="lab-panel cv-memory">
        <div className="lab-row cv-between">
          <div className="lab-row">
            <h3 className="lab-heading">上下文</h3>
            <span className="lab-muted" aria-live="polite">{window.included.size}/{items.length} 已选入</span>
          </div>
          <ResetButton label="重置上下文" onClick={resetContext} />
        </div>
        <ul className="cv-records" ref={records}>
          {items.map((item, index) => <li key={item.id}>
            <div className={window.included.has(item.id) ? 'cv-note' : 'cv-note cv-omitted'}>{memoryContent(item)}</div>
            <div className="lab-row cv-between">
              <span className="lab-kicker">{item.type} · {window.included.has(item.id) ? item.locked ? '已锁定' : '已选入' : '已移出'}</span>
              <div className="cv-actions">
                <button className="cv-link" disabled={answer.busy || (!item.summary && Array.from(item.text).length <= 49)} onClick={() => patch(item, { compact: !item.compact })}>
                  {item.compact ? '还原' : '压缩'}
                </button>
                <button className="cv-icon" title={item.locked ? '解锁' : '锁定'} aria-label={'锁定第 ' + (index + 1) + ' 条记忆'} aria-pressed={!!item.locked} disabled={answer.busy} onClick={() => patch(item, { locked: !item.locked })}>
                  {item.locked ? <LockIcon size={16} weight="fill" /> : <LockOpenIcon size={16} />}
                </button>
                <button className="cv-icon" title="删除" aria-label={'删除第 ' + (index + 1) + ' 条记忆'} disabled={answer.busy} onClick={() => setItems(items.filter(entry => entry.id !== item.id))}>
                  <TrashIcon size={16} />
                </button>
              </div>
            </div>
          </li>)}
        </ul>
        <form className="cv-inline" onSubmit={e => {
          e.preventDefault()
          if (!note.trim() || answer.busy) return
          setItems([...items, { type: '长期记忆', id: String(++serial.current), text: note.trim() }])
          setNote('')
        }}>
          <input className="lab-input" value={note} maxLength={300} disabled={answer.busy} placeholder="补充一条偏好或约束" aria-label="新增记忆" onChange={e => setNote(e.target.value)} />
          <button type="submit" className="lab-button icon-button" aria-label="添加记忆" title="添加记忆" disabled={answer.busy || !note.trim()}>
            <PlusIcon size={18} aria-hidden="true" />
          </button>
        </form>
      </section>
      <section className="lab-panel lab-stack cv-response">
        <div className="lab-row cv-between">
          <h3 className="lab-heading">对话体验</h3>
          <ResetButton label="重置对话" onClick={resetChat} />
        </div>
        <div className="lab-stack cv-transcript" role="log" aria-label="对话记录" ref={transcript}
          onScroll={e => {
            const log = e.currentTarget
            followLatest.current = log.scrollHeight - log.clientHeight - log.scrollTop < 40
          }}>
          <div className="cv-question">{demoQuestion}</div>
          <div className="cv-answer">{example || demoItinerary(window.included)}</div>
          {turns.map(turn => <Fragment key={turn.id}>
            <div className="cv-question">{turn.question}</div>
            <div>
              {turn.text && <div className="cv-answer">{turn.text}</div>}
              {turn.stopped && <span className="lab-kicker">已停止生成</span>}
            </div>
          </Fragment>)}
          {sent && <>
            <div className="cv-question">{sent}</div>
            <div>
              <ConversationAnswer answer={answer} />
              {answer.status === 'error' && !question && <button className="cv-link" onClick={() => {
                setQuestion(sent)
                composer.current?.focus()
              }}>重新编辑</button>}
            </div>
          </>}
        </div>
        <form className="cv-composer" onSubmit={e => { e.preventDefault(); void submit() }}>
          <textarea ref={composer} rows={2} aria-label="继续提问" placeholder="继续提问，看看上下文如何影响回答" maxLength={1000}
            value={question} onChange={e => setQuestion(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault()
                void submit()
              }
            }} />
          {window.over && <p className="lab-error" role="alert">已超出窗口，请增大窗口、解锁记忆或缩短问题</p>}
          <div className="lab-row cv-between">
            <span className="cv-provider lab-muted">
              <img src="/images/deepseek-logo.svg" width="19" height="14" alt="" />DeepSeek
            </span>
            {answer.busy ?
              <button key="stop" type="button" className="lab-button icon-button is-primary" aria-label="停止生成" title="停止生成" onClick={stop}>
                <StopIcon size={16} weight="fill" aria-hidden="true" />
              </button> :
              <button type="submit" className="lab-button icon-button is-primary" aria-label="发送给 AI" title="发送给 AI" disabled={!question.trim() || window.over}>
                <ArrowUpIcon size={18} weight="bold" aria-hidden="true" />
              </button>}
          </div>
        </form>
      </section>
    </div>
  </div>
}
