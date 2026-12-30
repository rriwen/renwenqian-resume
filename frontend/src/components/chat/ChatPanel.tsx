import { Fragment, useEffect, useRef } from 'react'
import { ArrowUpIcon } from '@phosphor-icons/react/dist/csr/ArrowUp'
import { useLanguage } from '../../i18n/LanguageContext'
import { followUpQuestions } from '../../lib/chat/followUpQuestions'
import type { useChatThread } from './useChatThread'
import { ContextMeter } from './ContextMeter'
import { ChatMessageContent } from './ChatMessageContent'
import { PortfolioReferences } from './PortfolioReferences'

export function ChatPanel({ thread }: { thread: ReturnType<typeof useChatThread> }) {
  const { m, locale } = useLanguage()
  const { current, contextUsage, submit, setDraft, stop } = thread
  const { messages, draft: input } = current
  const last = messages[messages.length - 1]
  const loading = current.status === 'generating'
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const sendRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (loading) sendRef.current?.focus({ preventScroll: true })
    else inputRef.current?.focus({ preventScroll: true })
  }, [current.id])

  useEffect(() => {
    // Browsers drop focus when the active textarea or stop button becomes disabled.
    if (document.activeElement !== document.body && document.activeElement !== sendRef.current) return
    const control = loading ? sendRef.current : inputRef.current
    control?.focus({ preventScroll: true })
  }, [loading])

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight
  }, [current.id, messages, loading])

  const send = (text: string) => {
    if (!loading && !contextUsage.exceedsLimit && text.trim()) {
      submit(text)
    }
  }
  const canSend = !loading && !contextUsage.exceedsLimit && input.trim().length > 0

  const inputBlock = (
    <div className="chatbot-input-wrap prompt-composer">
      <textarea
        ref={inputRef}
        rows={2}
        value={input}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          // Enter confirms a composing character before it submits a message.
          if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            if (canSend) send(input)
          }
        }}
        placeholder={m.chatbot.placeholder}
        aria-label={m.chatbot.placeholder}
        disabled={loading}
        className="chatbot-input-field prompt-composer-input"
      />
      <div className="prompt-composer-tools">
        <ContextMeter key={current.id} usage={contextUsage} />
        <button
          ref={sendRef}
          type="button"
          aria-label={loading ? m.chatbot.stop : m.chatbot.sendAria}
          title={loading ? m.chatbot.stop : m.chatbot.sendAria}
          disabled={!loading && !canSend}
          onClick={() => loading ? stop() : send(input)}
          className="chatbot-send prompt-composer-action prompt-composer-submit"
        >
          {loading ? <span className="chatbot-stop-icon" aria-hidden="true" /> : <ArrowUpIcon size={18} aria-hidden="true" />}
        </button>
      </div>
    </div>
  )

  return <>
    <div ref={listRef} className="chatbot-thread" role="log" aria-label="对话内容">
      {messages.length === 0 && <div className="chatbot-empty">
        <p>想了解我的哪些经历？</p>
        {[m.chatbot.quickPromptServices, m.chatbot.quickPromptDesignDev, m.chatbot.quickPromptTimeline].map(question =>
          <button key={question} type="button" onClick={() => send(question)}>{question}</button>)}
      </div>}
      {messages.map((line, idx) => {
        const isLast = idx === messages.length - 1
        const streamThinking =
          loading && line.role === 'assistant' && isLast && line.content === ''
        const suggestions = line.role === 'assistant' && line.content.trim() && !line.stopped
          && isLast && current.status === 'idle'
          ? followUpQuestions(messages.slice(0, idx + 1)) : []
        return (
          <Fragment key={line.id}>
            <div
              className={
                line.role === 'user' ? 'chatbot-msg-row chatbot-msg-row--user' : 'chatbot-msg-row chatbot-msg-row--assistant'
              }
            >
              {line.role === 'user' ? (
                <div className="chatbot-msg-user">{line.content}</div>
              ) : (
                <div className="chatbot-msg-ai">
                  <span className="chatbot-msg-ai-branch" aria-hidden />
                  <div className="chatbot-msg-ai-text">
                    <ChatMessageContent content={line.content} locale={locale} />
                    {streamThinking ? (
                      <span className="chatbot-thinking"> {m.chatbot.thinking}</span>
                    ) : null}
                  </div>
                </div>
              )}
              {suggestions.length > 0 && (
                <div className="chatbot-follow-ups" role="group" aria-label="推荐问题">
                  {suggestions.map((question) => (
                    <button
                      key={question}
                      type="button"
                      disabled={loading || contextUsage.exceedsLimit}
                      onClick={() => send(question)}
                    >
                      <span className="chatbot-follow-up-icon" aria-hidden="true">↵</span>
                      <span>{question}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            {line.stopped && <p className="chatbot-thread-stopped" role="status">{m.chatbot.stopped}</p>}
          </Fragment>
        )
      })}
      {current.status === 'error' && !contextUsage.exceedsLimit && (
        last?.role === 'user'
          ? <PortfolioReferences question={last.content}/>
          : <p role="alert" className="chatbot-thread-error">{m.chatbot.errorGeneric}</p>
      )}
    </div>

    <div className="chatbot-composer">
      {contextUsage.exceedsLimit
        ? <p className="chatbot-context-notice" role="status">{m.chatbot.contextTooLong}</p>
        : contextUsage.omittedMessages > 0 && <p className="chatbot-context-notice" role="status">{m.chatbot.contextTrimmed}</p>}
      {current.status === 'interrupted' && <p className="chatbot-thread-hint" role="status">{m.chatbot.interrupted}</p>}
      {current.queued.length > 0 && <p className="chatbot-pending-question" role="status">{m.chatbot.queued}{current.queued.join(' · ')}</p>}
      {inputBlock}
    </div>
  </>
}
