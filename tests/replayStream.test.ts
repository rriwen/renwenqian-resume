import test from 'node:test'
import assert from 'node:assert/strict'
import { replayStream } from '../frontend/src/components/agent-replay/replayStream'
import { replayConversations } from '../frontend/src/data/replayConversation'

test('stream orders text, tool execution, result and all structured outputs', () => {
  for (const entry of replayConversations.flat()) {
    const initial = replayStream(entry, 0)
    assert.equal(initial.messageChars, 0)
    assert.equal(initial.callVisible, false)
    assert.ok(initial.artifacts.every(value => value === 0))
    const calling = replayStream(entry, entry.message.length * 18 + 100)
    assert.equal(calling.callRunning, true)
    assert.equal(calling.resultChars, 0)
    const complete = replayStream(entry, Infinity)
    assert.equal(complete.messageChars, entry.message.length)
    assert.equal(complete.resultChars, entry.call!.result.length)
    assert.equal(complete.callRunning, false)
    assert.ok(complete.artifacts.every(value => value === 1))
    for (let time = 0; time <= complete.total; time += 40) {
      const state = replayStream(entry, time)
      state.artifacts.forEach((progress, i) => {
        if (progress > 0) {
          assert.equal(state.resultChars, entry.call!.result.length)
          assert.ok(state.artifacts.slice(0, i).every(value => value === 1))
        }
      })
    }
  }
})
