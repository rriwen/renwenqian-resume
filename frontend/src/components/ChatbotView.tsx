import { useEffect, useLayoutEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeftIcon } from '@phosphor-icons/react/dist/csr/ArrowLeft'
import { NotePencilIcon } from '@phosphor-icons/react/dist/csr/NotePencil'
import { useLanguage } from '../i18n/LanguageContext'
import { ChatHistory } from './chat/ChatHistory'
import { ChatPanel } from './chat/ChatPanel'
import { useChatThread } from './chat/useChatThread'

export function ChatbotView() {
  const { m, locale } = useLanguage()
  const { key, state } = useLocation()
  const navigate = useNavigate()
  const thread = useChatThread(locale, m.chatbot)
  const { current, conversations, storageError, store, consume } = thread

  useEffect(() => { document.title = m.footer.botLink + ' · DESIGN.4x' }, [m])

  useLayoutEffect(() => {
    if (typeof state?.question !== 'string' || !state.question.trim()) return
    // Key commands by the navigation and clear the handoff after the store saves it.
    // Reloading or going forward must never send the same question twice.
    consume([{ id: key + '-new', type: 'new' }, { id: key + '-ask', type: 'ask', text: state.question }])
    navigate('/chat', { replace: true, state: null })
  }, [key, state, consume, navigate])

  return <main aria-label={m.chatbot.dialogAria} className="chatbot-view" data-clarity-mask="true">
    <div className="chatbot-stack chatbot-stack--conversation">
      <header className="chatbot-toolbar">
        <Link to="/#contact" aria-label="返回首页" className="icon-button"><ArrowLeftIcon size={20} aria-hidden="true"/></Link>
        <h1>{m.footer.botLink}</h1>
        <ChatHistory conversations={conversations} activeId={current.id} onSelect={store.select} onDelete={store.remove}/>
        <button type="button" className="icon-button" onClick={store.newConversation} aria-label="新建对话" title="新建对话">
          <NotePencilIcon size={20} aria-hidden="true"/>
        </button>
      </header>
      {storageError && <p className="chatbot-storage-warning" role="status">{m.chatbot.storageError}</p>}
      <ChatPanel thread={thread}/>
    </div>
  </main>
}
