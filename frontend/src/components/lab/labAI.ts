import { sendDeepseekChatStream } from '../../lib/deepseekChat'

export class LabResponseError extends Error {
  override name = 'LabResponseError'
}

export type LabRequest = {
  system: string
  prompt: string
  signal: AbortSignal
  model?: 'chat' | 'reasoner'
  requireComplete?: boolean
  onDelta?: (delta: string) => void
}

/** An experiment never sends the portfolio corpus, personal chat history or uploads. */
export async function requestLabText({ system, prompt, signal, model = 'chat', onDelta, requireComplete }: LabRequest) {
  let result = ''
  try {
    await sendDeepseekChatStream(system, '', [{ role: 'user', content: prompt }], delta => {
      if (signal.aborted) return
      result += delta
      onDelta?.(delta)
    }, signal, model, requireComplete)
  } catch (error) {
    if (signal.aborted) throw error
    if (error instanceof Error && error.message === 'CONTEXT_LIMIT_EXCEEDED') {
      throw new Error('内容过长，请精简后重试。')
    }
    if (error instanceof Error && error.message === 'INCOMPLETE_RESPONSE') {
      throw new LabResponseError('回复不完整，请缩短选区或重试。')
    }
    throw new Error('暂时无法连接模型，请稍后重试。')
  }
  signal.throwIfAborted()
  if (!result.trim()) throw new LabResponseError('模型没有返回内容，请重新生成。')
  return result.trim()
}
