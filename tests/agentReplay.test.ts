import test from 'node:test'
import assert from 'node:assert/strict'
import { replayRounds } from '../frontend/src/data/agentReplay'
import { traceSpans } from '../frontend/src/data/traceWaterfall'
import { getReplayObjects } from '../frontend/src/data/replayObjects'

test('scene objects match each round and link to valid execution steps', () => {
  replayRounds.forEach((round, index) => {
    const layers = getReplayObjects(index)
    assert.equal(layers.length, 5)
    assert.deepEqual(layers[0].map(object => object.name), ['问题', '答案'])
    assert.equal(layers[0][0].detail, round.question)
    assert.equal(layers[0][1].detail, round.answer)
    for (const objects of layers) {
      assert.equal(new Set(objects.map(object => object.name)).size, objects.length)
      for (const object of objects) {
        assert.ok(object.detail)
        assert.ok(round.steps[object.step])
        assert.ok(object.steps.every(step => Boolean(round.steps[step])))
      }
    }
    assert.ok(layers[3].every(object => object.name.endsWith('SQL') && object.detail.startsWith('SELECT')))
    assert.ok(layers[4].every(object => /表|日历/.test(object.name)))
  })
})

test('replay steps reference Trace calls and highlight only their related graph edges', () => {
  for (const round of replayRounds) {
    assert.equal(round.steps.length, 5)
    round.steps.forEach((step, index) => {
      const trace = traceSpans.find(span => span.id === step.traceId)!
      assert.ok(trace)
      assert.equal(step.kind, trace.kind)
      assert.equal(parseFloat(step.duration), trace.duration)
      assert.equal(Boolean(trace.error), step.status === '异常')
      if (index) assert.ok(step.start >= round.steps[index - 1].start + parseFloat(round.steps[index - 1].duration))
      assert.ok(step.input && step.output && step.connections.length)
      for (const [from, to] of step.connections) {
        assert.ok(step.layers.includes(from) && step.layers.includes(to))
        assert.ok(from >= 0 && to < 5 && from !== to)
      }
    })
  }
  assert.match(replayRounds[1].steps[2].output, /3 秒/)
})


test('conversation fixtures cover each step and preserve timeout evidence', async () => {
  const { replayConversations } = await import('../frontend/src/data/replayConversation')
  assert.equal(replayConversations.length, replayRounds.length)
  replayConversations.forEach((entries, round) => {
    assert.equal(entries.length, replayRounds[round].steps.length)
    entries.forEach((entry, index) => {
      assert.ok(entry.message && entry.call?.input && entry.call.result)
      assert.equal(Boolean(entry.call.error), replayRounds[round].steps[index].status === '异常')
    })
  })
  assert.ok(!replayConversations[1][2].artifacts?.some(item => item.type === 'table'))
  assert.ok(replayConversations[0][2].artifacts?.some(item => item.type === 'sql'))
  assert.ok(replayConversations[0][3].artifacts?.some(item => item.type === 'chart'))
  assert.ok(replayConversations[2][2].artifacts?.some(item => item.type === 'table'))
})
