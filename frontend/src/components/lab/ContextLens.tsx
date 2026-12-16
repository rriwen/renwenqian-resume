import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { LabSlider } from './LabSlider'
import { LabProgress } from './LabProgress'
import { LockIcon } from '@phosphor-icons/react/dist/csr/Lock'
import { LockOpenIcon } from '@phosphor-icons/react/dist/csr/LockOpen'
import { PlusIcon } from '@phosphor-icons/react/dist/csr/Plus'
import { TrashIcon } from '@phosphor-icons/react/dist/csr/Trash'
import { AssistantMarkdown } from '../chat/AssistantMarkdown'
import { demoItinerary, demoMemories, demoQuestion, makeWindow, memoryContent, type Exchange, type Memory } from './conversationModel'
import { ConversationPanel, ResetButton, useLabConversation } from './ConversationPanel'

const colors = ['var(--chart-blue)', 'var(--chart-purple)', 'var(--chart-orange)', 'var(--chart-green)', 'var(--chart-red)']

function MemoryNote({ item, turn }: { item: Memory; turn?: Exchange }) {
  if (!turn || item.compact) return <>{memoryContent(item)}</>
  return <>
    问：{turn.question}
    <div className="cv-note-answer"><span>答：</span><AssistantMarkdown content={turn.text} /></div>
  </>
}

export default function ContextLens() {
  const [items, setItems] = useState(demoMemories)
  const [limit, setLimit] = useState(256)
  const chat = useLabConversation()
  const { answer, input, turns } = chat
  const exchanges = useMemo(() => new Map(turns.map(turn => [turn.id, turn])), [turns])
  const [note, setNote] = useState('')
  const serial = useRef(0)
  const records = useRef<HTMLUListElement>(null)
  const previousCount = useRef(items.length)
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
  function patch(item: Memory, change: Partial<Memory>) {
    setItems(items.map(old => old.id === item.id ? { ...old, ...change } : old))
  }
  function resetContext() {
    setItems(demoMemories)
    setNote('')
  }
  function clearChatRecords() {
    setItems(current => current.filter(item => !exchanges.has(item.id)))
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
        <ul className="cv-records" ref={records}>
          {items.map((item, index) => <li key={item.id}>
            <div className={window.included.has(item.id) ? 'cv-note' : 'cv-note cv-omitted'}>
              <MemoryNote item={item} turn={exchanges.get(item.id)} />
            </div>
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
      </section>
      <ConversationPanel
        chat={chat}
        example={{ question: demoQuestion, text: demoItinerary(window.included) }}
        placeholder="继续提问，看看上下文如何影响回答"
        error={window.over ? '已超出窗口，请增大窗口、解锁记忆或缩短问题' : undefined}
        request={() => window}
        onComplete={({ id, question, text }) => setItems(current => [
          ...current, { type: '历史对话', id, text: '问：' + question + '\n答：' + text },
        ])}
        onReset={clearChatRecords}
      />
    </div>
  </div>
}
