import { useEffect, useRef, useState } from 'react'
import { requestLabText } from './labAI'
import './conversation.css'

type Answer = { text: string; status: 'idle' | 'loading' | 'ready' | 'error' }
const empty: Answer = { text: '', status: 'idle' }

export function useLabAnswer() {
  const active = useRef<AbortController>()
  const [answer, setAnswer] = useState(empty)
  useEffect(() => () => active.current?.abort(), [])
  function clear() {
    active.current?.abort()
    setAnswer(empty)
  }
  async function run(system: string, prompt: string, model: 'chat' | 'reasoner' = 'chat') {
    active.current?.abort()
    const controller = new AbortController()
    active.current = controller
    const { signal } = controller
    setAnswer({ text: '', status: 'loading' })
    try {
      const result = await requestLabText({ system, prompt, signal, model, onDelta: delta => {
        if (!signal.aborted) setAnswer(current => ({ text: current.text + delta, status: 'loading' }))
      } })
      if (signal.aborted) return
      if (!result.trim()) throw new Error('Empty answer')
      setAnswer({ text: result, status: 'ready' })
      return result
    } catch {
      if (!signal.aborted) setAnswer({ text: '', status: 'error' })
    }
  }
  return { ...answer, run, clear, busy: answer.status === 'loading' }
}

export function ConversationAnswer({ answer }: { answer: Answer }) {
  if (answer.status === 'error') return <p className="lab-error" role="alert">暂时没有收到回答，请稍后重试或体验本地示例。</p>
  if (answer.status === 'loading' && !answer.text) return <p className="lab-status" role="status">正在生成回答…</p>
  return <div className="cv-answer" aria-busy={answer.status === 'loading'}>{answer.text}</div>
}
