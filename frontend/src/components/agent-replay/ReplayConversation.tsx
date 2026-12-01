import { useEffect, useRef, useState } from 'react'
import { replayRounds } from '../../data/agentReplay'
import { replayConversations, type ReplayArtifact } from '../../data/replayConversation'
import { ReplaySqlBlock } from './ReplaySqlBlock'
import { replayStream } from './replayStream'

function Artifact({ artifact, progress = 1 }: { artifact: ReplayArtifact; progress?: number }) {
  if (artifact.type === 'sql') return <ReplaySqlBlock code={artifact.code.slice(0, Math.ceil(artifact.code.length * progress))}/>
  if (artifact.type === 'table') return <div className="replay-result-table"><table><thead><tr>{artifact.columns.map(column => <th key={column}>{column}</th>)}</tr></thead><tbody>{artifact.rows.slice(0, Math.ceil(artifact.rows.length * progress)).map((row, index) => <tr key={index}>{row.map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody></table></div>
  const max = Math.max(...artifact.items.map(item => item.value), 1)
  return <figure className="replay-result-chart"><figcaption>{artifact.title}</figcaption>{artifact.items.map((item, index) => <div key={item.label}><span>{item.label}</span><div className="replay-bar-track"><div style={{ width: `${item.value / max * 100 * Math.max(0, Math.min(1, progress * artifact.items.length - index))}%` }}/></div><strong>{Math.round(item.value * Math.max(0, Math.min(1, progress * artifact.items.length - index)))} {artifact.unit}</strong></div>)}</figure>
}

export function ReplayConversation({ round, step }: { round: number; step: number }) {
  const selection = `${round}-${step}`
  const entry = replayConversations[round][step]
  const [clock, setClock] = useState({ selection: '', elapsed: 0 })
  const elapsed = clock.selection === selection ? clock.elapsed : 0
  const scroll = useRef<HTMLDivElement>(null)
  const active = useRef<HTMLElement>(null)
  const follow = useRef(true)
  useEffect(() => {
    follow.current = true
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const start = performance.now()
    const total = replayStream(entry, Infinity).total
    const update = () => setClock({ selection, elapsed: motion.matches ? total : Math.min(performance.now() - start, total) })
    update()
    const timer = window.setInterval(() => {
      update()
      if (motion.matches || performance.now() - start >= total) window.clearInterval(timer)
    }, 40)
    motion.addEventListener('change', update)
    return () => { window.clearInterval(timer); motion.removeEventListener('change', update) }
  }, [selection, entry])
  useEffect(() => {
    const container = scroll.current, target = active.current
    if (container && target && follow.current) {
      const top = target.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop
      container.scrollTop = Math.max(step === 0 ? 0 : top, container.scrollHeight - container.clientHeight)
    }
  }, [elapsed, round, step])
  return <div ref={scroll} className="replay-conversation" aria-label="历史执行对话" onWheel={event => { if (event.deltaY < 0) follow.current = false }} onScroll={event => { const el = event.currentTarget; follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24 }}>
    <div className="replay-message replay-message--input"><div>{replayRounds[round].question}</div></div>
    {replayConversations[round].slice(0, step + 1).map((entry, index) => {
      const stream = replayStream(entry, index === step ? elapsed : Infinity)
      return <article ref={index === step ? active : undefined} key={`${round}-${index}`} className={`replay-conversation-entry ${index === step ? 'current' : ''}`}>
      <p>{entry.message.slice(0, stream.messageChars)}</p>
      {entry.call && stream.callVisible && <details className={`replay-call ${entry.call.error ? 'error' : ''}`} key={`${round}-${index}-${step}`}><summary><span className={`replay-call-indicator ${stream.callRunning ? 'running' : ''}`} aria-hidden="true">{stream.callRunning ? '' : entry.call.error ? '×' : '✓'}</span><span className="replay-call-name">{entry.call.kind} · {entry.call.name}</span><span className="replay-call-state replay-status-accessible" aria-live="polite">{stream.callRunning ? '执行中' : entry.call.error ? '执行失败' : '已完成'}</span></summary><div className="replay-call-body"><div className="replay-call-arguments">{entry.call.input}</div></div></details>}
      {entry.call && stream.resultChars > 0 && <p className="replay-output-prose">{entry.call.result.slice(0, stream.resultChars)}</p>}
      {entry.artifacts?.map((artifact, i) => stream.artifacts[i] > 0 && <Artifact key={i} artifact={artifact} progress={stream.artifacts[i]}/>)}
    </article>})}
  </div>
}
