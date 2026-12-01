import type { ReplayConversationStep } from '../../data/replayConversation'

// A deterministic timeline keeps text, tool feedback and structured output in order.
export function replayStream(entry: ReplayConversationStep, elapsed: number) {
  const messageEnd = entry.message.length * 18
  const callEnd = messageEnd + (entry.call ? 650 : 0)
  const resultEnd = callEnd + (entry.call?.result.length ?? 0) * 18
  let total = resultEnd
  const artifacts = (entry.artifacts ?? []).map(artifact => {
    const start = total
    const duration = artifact.type === 'sql' ? artifact.code.length * 8
      : artifact.type === 'table' ? artifact.rows.length * 240 : artifact.items.length * 500
    total += duration
    return Math.max(0, Math.min(1, (elapsed - start) / Math.max(duration, 1)))
  })
  return {
    total, artifacts,
    messageChars: Math.min(entry.message.length, Math.max(0, Math.floor(elapsed / 18))),
    callVisible: elapsed >= messageEnd,
    callRunning: elapsed < callEnd,
    resultChars: Math.min(entry.call?.result.length ?? 0, Math.max(0, Math.floor((elapsed - callEnd) / 18))),
  }
}
