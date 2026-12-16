import { useCallback, useMemo } from 'react'
import type { Locale, Messages } from '../../i18n/translations'
import { buildSiteCorpus } from '../../lib/siteCorpus'
import { linesToChatTurns, type ChatCommand } from '../../lib/chat/thread'
import { createChatContextBuilder } from '../../lib/chat/context'
import { useChatStore } from './ChatStoreProvider'

export function useChatThread(locale: Locale, copy: Messages['chatbot'], open: boolean) {
  const context = useMemo(() => ({ systemPrompt: copy.systemPrompt, siteCorpus: buildSiteCorpus(locale) }), [locale, copy.systemPrompt])
  const buildContext = useMemo(() => createChatContextBuilder(context.systemPrompt, context.siteCorpus), [context])
  const { store, state } = useChatStore()
  const submit = useCallback((text: string) => store.submit(text, context), [store, context])
  const consume = useCallback((commands: ChatCommand[]) => store.consume(commands, context), [store, context])
  const current = state.conversations.find((conversation) => conversation.id === state.activeId)!
  const contextUsage = useMemo(() => {
    if (!open) return null
    const history = linesToChatTurns(current.messages)
    if (current.draft.trim()) history.push({ role: 'user', content: current.draft.trim() })
    return buildContext(history).usage
  }, [open, buildContext, current.messages, current.draft])
  return { current, contextUsage, conversations: state.conversations, storageError: state.storageError, submit, consume,
    setDraft: store.setDraft, select: store.select, stop: store.stop }
}
