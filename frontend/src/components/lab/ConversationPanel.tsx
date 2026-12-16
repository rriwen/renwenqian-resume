import { Fragment, useLayoutEffect, useRef, useState } from 'react'
import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react/dist/csr/ArrowCounterClockwise'
import { ArrowUpIcon } from '@phosphor-icons/react/dist/csr/ArrowUp'
import { StopIcon } from '@phosphor-icons/react/dist/csr/Stop'
import { AssistantMarkdown } from '../chat/AssistantMarkdown'
import { ConversationAnswer, useLabAnswer } from './conversationAnswer'
import type { Exchange } from './conversationModel'

type Turn = Exchange & { id: string }

export function ResetButton({ label, onClick }: { label: string; onClick: () => void }) {
  return <button type="button" className="icon-button cv-reset" aria-label={label} title={label} onClick={onClick}>
    <ArrowCounterClockwiseIcon size={18} aria-hidden="true" />
  </button>
}

export function useLabConversation() {
  const [question, setQuestion] = useState('')
  const [sent, setSent] = useState('')
  const [turns, setTurns] = useState<Turn[]>([])
  const answer = useLabAnswer({ reveal: true })

  function reset() {
    answer.clear()
    setQuestion('')
    setSent('')
    setTurns([])
  }
  function stop() {
    answer.clear()
    setTurns([...turns, { id: 'turn-' + turns.length, question: sent, text: answer.text, stopped: true }])
    setSent('')
  }
  async function send(message: string, system: string, prompt: string) {
    setSent(message)
    setQuestion('')
    const result = await answer.run(system, prompt)
    if (!result) return
    const turn = { id: 'turn-' + turns.length, question: message, text: result }
    setTurns([...turns, turn])
    setSent('')
    return turn
  }
  return { question, setQuestion, sent, turns, answer, reset, stop, send, input: answer.busy ? sent : question }
}

type Props = {
  chat: ReturnType<typeof useLabConversation>
  example: Exchange
  placeholder: string
  request: (question: string, history: Exchange[]) => { system: string; prompt: string }
  error?: string
  onComplete?: (turn: Turn) => void
  onReset?: () => void
}

export function ConversationPanel({ chat, example, placeholder, request, error, onComplete, onReset }: Props) {
  const { question, setQuestion, sent, turns, answer } = chat
  const [snapshot, setSnapshot] = useState<Exchange>()
  const opening = snapshot ?? example
  const transcript = useRef<HTMLDivElement>(null)
  const followLatest = useRef(true)
  const composer = useRef<HTMLTextAreaElement>(null)
  useLayoutEffect(() => {
    const log = transcript.current
    if (!log) return
    if (!turns.length && !sent) log.scrollTop = 0
    else if (followLatest.current) log.scrollTop = log.scrollHeight
  }, [turns, sent, answer.text, answer.status])
  function reset() {
    chat.reset()
    setSnapshot(undefined)
    onReset?.()
  }
  function stop() {
    chat.stop()
    composer.current?.focus()
  }
  async function submit() {
    const message = question.trim()
    if (!message || answer.busy || error) return
    // Freeze the example once it becomes part of the conversation.
    setSnapshot(opening)
    followLatest.current = true
    composer.current?.focus()
    const { system, prompt } = request(message, [opening, ...turns])
    const turn = await chat.send(message, system, prompt)
    if (turn) onComplete?.(turn)
  }
  return <section className="lab-panel lab-stack cv-response">
    <div className="lab-row cv-between">
      <h3 className="lab-heading">对话体验</h3>
      <ResetButton label="重置对话" onClick={reset} />
    </div>
    <div className="lab-stack cv-transcript" role="log" aria-label="对话记录" ref={transcript}
      onScroll={e => {
        const log = e.currentTarget
        followLatest.current = log.scrollHeight - log.clientHeight - log.scrollTop < 40
      }}>
      <div className="cv-question">{opening.question}</div>
      <div className="cv-answer"><AssistantMarkdown content={opening.text} /></div>
      {turns.map(turn => <Fragment key={turn.id}>
        <div className="cv-question">{turn.question}</div>
        <div>
          {turn.text && <div className="cv-answer"><AssistantMarkdown content={turn.text} /></div>}
          {turn.stopped && <span className="lab-kicker">已停止生成</span>}
        </div>
      </Fragment>)}
      {sent && <>
        <div className="cv-question">{sent}</div>
        <div>
          <ConversationAnswer answer={answer}>
            <AssistantMarkdown content={answer.text} />
          </ConversationAnswer>
          {answer.status === 'error' && !question && <button className="cv-link" onClick={() => {
            setQuestion(sent)
            composer.current?.focus()
          }}>重新编辑</button>}
        </div>
      </>}
    </div>
    <form className="cv-composer" onSubmit={e => { e.preventDefault(); void submit() }}>
      <textarea ref={composer} rows={2} aria-label="继续提问" placeholder={placeholder} maxLength={1000}
        value={question} onChange={e => setQuestion(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault()
            void submit()
          }
        }} />
      {error && <p className="lab-error" role="alert">{error}</p>}
      <div className="lab-row cv-between">
        <span className="cv-provider lab-muted">
          <img src="/images/deepseek-logo.svg" width="19" height="14" alt="" />DeepSeek
        </span>
        {answer.busy ?
          <button key="stop" type="button" className="lab-button icon-button is-primary" aria-label="停止生成" title="停止生成" onClick={stop}>
            <StopIcon size={16} weight="fill" aria-hidden="true" />
          </button> :
          <button type="submit" className="lab-button icon-button is-primary" aria-label="发送给 AI" title="发送给 AI" disabled={!question.trim() || !!error}>
            <ArrowUpIcon size={18} weight="bold" aria-hidden="true" />
          </button>}
      </div>
    </form>
  </section>
}
