import { type ReactNode, useEffect, useRef, useState } from 'react'
import { createTextReveal } from '../../lib/chat/textReveal'
import { requestLabText } from './labAI'
import './conversation.css'

type Answer = { text: string; status: 'idle' | 'loading' | 'ready' | 'error' }
const empty: Answer = { text: '', status: 'idle' }

export function useLabAnswer({ reveal = false }: { reveal?: boolean } = {}) {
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
    const append = (delta: string) => {
      if (!signal.aborted) setAnswer(current => ({ text: current.text + delta, status: 'loading' }))
    }
    const output = reveal ? createTextReveal(append) : undefined
    if (output) signal.addEventListener('abort', output.cancel, { once: true })
    try {
      const result = await requestLabText({
        system, prompt, signal, model, onDelta: output?.append ?? append, requireComplete: reveal,
      })
      if (output) await output.finish()
      if (signal.aborted) return
      setAnswer({ text: result, status: 'ready' })
      return result
    } catch {
      if (!signal.aborted) setAnswer({ text: '', status: 'error' })
    } finally {
      if (output) {
        signal.removeEventListener('abort', output.cancel)
        output.cancel()
      }
      if (active.current === controller) active.current = undefined
    }
  }
  return { ...answer, run, clear, busy: answer.status === 'loading' }
}

export function ConversationAnswer({ answer, children }: { answer: Answer; children?: ReactNode }) {
  if (answer.status === 'error') return <p className="lab-error" role="alert">暂时没有收到回答，请稍后重试或体验本地示例。</p>
  if (answer.status === 'loading' && !answer.text) return <p className="lab-status" role="status">正在生成回答…</p>
  return <div className="cv-answer" aria-busy={answer.status === 'loading'}>{children ?? answer.text}</div>
}
