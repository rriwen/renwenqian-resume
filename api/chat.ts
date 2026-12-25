import { once } from 'node:events'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { CHAT_INPUT_TOKENS, CHAT_MAX_REQUEST_BYTES, CHAT_REPLY_TOKENS, estimateMessagesTokens } from '../frontend/src/lib/chat/context.js'

export const config = { maxDuration: 60 }

type ChatRequest = IncomingMessage & { body?: unknown }

// Vite exposes a stream. Serverless runtimes may supply a string or parsed JSON.
async function readChatBody(req: ChatRequest) {
  const tooLarge = { status: 413, error: 'Request too large' }
  let body = req.body
  if (body === undefined) {
    const chunks: Buffer[] = []
    let size = 0
    for await (const chunk of req) {
      size += Buffer.byteLength(chunk)
      if (size > CHAT_MAX_REQUEST_BYTES) return tooLarge
      chunks.push(Buffer.from(chunk))
    }
    body = Buffer.concat(chunks).toString('utf8')
  }
  if (typeof body === 'string') {
    if (Buffer.byteLength(body) > CHAT_MAX_REQUEST_BYTES) return tooLarge
    try { body = JSON.parse(body) } catch { return { status: 400, error: 'Invalid JSON' } }
  }
  return { body }
}

export async function handleChat(req: ChatRequest, res: ServerResponse, key: string | undefined) {
  res.setHeader('Cache-Control', 'no-store')
  const fail = (status: number, message: string) => {
    res.statusCode = status
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ error: { message } }))
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return fail(405, 'Method not allowed')
  }
  if (!key?.trim()) return fail(503, 'Chat service is unavailable')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 55000)
  const onClose = () => controller.abort()
  res.on('close', onClose)
  try {
    const result = await readChatBody(req)
    if ('error' in result) return fail(result.status, result.error)
    const { body } = result
    const input = body as { messages?: unknown; stream?: unknown; labModel?: unknown } | null
    if (!input || !Array.isArray(input.messages) || !input.messages.length ||
      input.messages.some((m) => !m || !['system', 'user', 'assistant'].includes(m.role) || typeof m.content !== 'string')) return fail(400, 'Invalid messages')
    if (Buffer.byteLength(JSON.stringify(input)) > CHAT_MAX_REQUEST_BYTES) return fail(413, 'Request too large')
    const lab = input.labModel !== undefined
    if (lab && (input.labModel !== 'chat' && input.labModel !== 'reasoner'
      || input.messages.length !== 2 || input.messages[0].role !== 'system' || input.messages[1].role !== 'user')) {
      return fail(400, 'Invalid experiment request')
    }
    if (estimateMessagesTokens(input.messages) > (lab ? 12_000 : CHAT_INPUT_TOKENS)) return fail(413, 'CONTEXT_LIMIT_EXCEEDED')
    // Only the experiment aliases are selectable. Keep regular portfolio chat unchanged.
    const provider = lab
      ? { model: input.labModel === 'reasoner' ? 'deepseek-v4-pro' : 'deepseek-flash', thinking: { type: 'disabled' } }
      : { model: 'deepseek-chat' }
    const stream = input.stream === true
    const upstream = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({ ...provider, messages: input.messages.map((m) => ({ role: m.role, content: m.content })), temperature: 0.65, stream, max_tokens: CHAT_REPLY_TOKENS }),
      signal: controller.signal,
    })
    if (!upstream.ok || !upstream.body) return fail(upstream.status === 429 ? 429 : 502, 'Chat service is temporarily unavailable')
    res.setHeader('Content-Type', stream ? 'text/event-stream; charset=utf-8' : 'application/json')
    res.flushHeaders()
    for await (const chunk of upstream.body as unknown as AsyncIterable<Uint8Array>) {
      if (res.destroyed) break
      if (res.write(chunk) === false) {
        await once(res, 'drain', { signal: controller.signal })
      }
    }
    res.end()
  } catch {
    if (!res.destroyed) {
      if (!res.headersSent) fail(502, 'Chat request failed')
      else res.destroy()
    }
  } finally {
    clearTimeout(timer)
    res.off('close', onClose)
  }
}

export default async function handler(req: ChatRequest, res: ServerResponse) {
  return handleChat(req, res, process.env.DEEPSEEK_API_KEY)
}
