import assert from 'node:assert/strict'
import { test } from 'node:test'
import { estimateMessagesTokens, estimateTextTokens } from '../frontend/src/lib/chat/context'
import {
  arenaOrder, demoItinerary, demoMemories, demoQuestion, makeWindow, voiceInstruction, voicePreview, voicePrompt, voiceQuestion, voices,
} from '../frontend/src/components/lab/conversationModel'

test('Context Lens allocates the actual input estimate, with no private records in the system instruction', () => {
  const state = makeWindow(demoMemories, demoQuestion, 256)
  assert.equal(state.included.size, 4)
  for (const item of demoMemories) {
    assert.ok(state.prompt.includes(item.text))
    assert.ok(!state.system.includes(item.text))
  }
  assert.equal(state.total, estimateMessagesTokens([
    { role: 'system', content: state.system }, { role: 'user', content: state.prompt },
  ]))
  assert.equal(Object.values(state.groups).reduce((a, b) => a + b), state.total)
  const compact = makeWindow(demoMemories.map(m => ({ ...m, compact: true })), demoQuestion, 256)
  assert.ok(compact.total < state.total)
  assert.ok(compact.prompt.includes(demoMemories[0].summary!))
  assert.ok(!compact.prompt.includes(demoMemories[0].text))
})

test('Context Lens keeps pinned notes first, omits overflow and flags unavoidable excess', () => {
  const first = { ...demoMemories[0], locked: true }
  const limit = makeWindow([first], demoQuestion, 1024).total
  const state = makeWindow([first, ...demoMemories.slice(1)], demoQuestion, limit)
  assert.deepEqual([...state.included], ['hobby'])
  assert.equal(state.over, false)
  assert.equal(makeWindow([first], demoQuestion, limit - 1).over, true)
  assert.doesNotMatch(state.prompt, /阵雨/)
  assert.doesNotMatch(demoItinerary(state.included), /折伞/)
  assert.match(demoItinerary(state.included), /书店/)
  const deleted = makeWindow([], demoQuestion, limit)
  assert.equal(deleted.included.size, 0)
  assert.doesNotMatch(deleted.prompt, /书店/)
})

test('Context Lens uses remaining history space for the first follow-up without displacing records', () => {
  const question = '为什么要这么早返程？'
  const base = makeWindow(demoMemories, question, 256)
  const state = makeWindow(demoMemories, question, 256, true)
  assert.equal(state.included.size, 4)
  assert.ok(state.prompt.includes(demoQuestion))
  assert.match(state.prompt, /17 点前返程.*湖滨书店.*交通 20 元.*餐饮 80 元内/)
  assert.ok(!state.prompt.includes(demoItinerary(state.included)))
  assert.ok(state.total <= 256)
  assert.equal(state.total, estimateMessagesTokens([
    { role: 'system', content: state.system }, { role: 'user', content: state.prompt },
  ]))
  assert.equal(Object.values(state.groups).reduce((a, b) => a + b), state.total)
  assert.equal(state.groups['历史对话'] - base.groups['历史对话'], state.total - base.total)
  assert.deepEqual(makeWindow(demoMemories, question, state.total - 1, true), base)
})

test('Context Lens summarizes only the selected itinerary and respects compacted memories', () => {
  const hobby = { ...demoMemories[0], compact: true, locked: true }
  const question = '能展开说说吗？'
  const expected = makeWindow([hobby], question, 256, true)
  const long = { ...demoMemories[3], text: '预报有阵雨。'.repeat(20) }
  const state = makeWindow([hobby, long], question, expected.total, true)
  assert.deepEqual(state, expected)
  assert.match(state.prompt, /北山街/)
  assert.doesNotMatch(state.prompt, /独立书店|杭州东站|返程|交通|餐饮|雨|折伞|湖滨/)
  assert.deepEqual(makeWindow([], question, 256, true), makeWindow([], question, 256))
  const notes = [{ id: '1', type: '长期记忆' as const, text: '我想看海。' }]
  assert.deepEqual(makeWindow(notes, question, 256, true), makeWindow(notes, question, 256))
})

test('Context Lens prioritizes the latest real exchange on subsequent turns', () => {
  const exchange = { id: '1', type: '历史对话' as const, text: '问：能再早一点吗？\n答：建议 16 点出发。' }
  const question = '那要几点到？'
  const limit = makeWindow([exchange], question, 256).total
  const state = makeWindow([...demoMemories, exchange], question, limit)
  assert.deepEqual([...state.included], [exchange.id])
  assert.ok(state.prompt.includes(exchange.text))
  assert.ok(!state.prompt.includes(demoQuestion))
})

test('Model Arena can assign either order and always compares two distinct models', () => {
  assert.deepEqual(arenaOrder(0.3), ['chat', 'reasoner'])
  assert.deepEqual(arenaOrder(0.7), ['reasoner', 'chat'])
})

test('AI Personality presets have distinct previews and each slider changes the model instruction', () => {
  const presets = Object.values(voices)
  assert.equal(new Set(presets.map(voicePreview)).size, presets.length)
  const original = presets[0]
  for (const key of Object.keys(original)) {
    const other = { ...original, [key]: 0 }
    assert.notEqual(voiceInstruction(other), voiceInstruction(original))
    assert.notEqual(voicePreview(other), voicePreview(original))
  }
})

test('AI Personality keeps the opening example and complete exchanges separate from the current question', () => {
  const example = voicePreview(voices['灵感搭子'])
  const prompt = voicePrompt([
    { question: voiceQuestion, text: example },
    { question: '换个方向', text: '未完成的回复', stopped: true },
    { question: '试着展开', text: '   ' },
    { question: '', text: '缺少问题' },
    { question: '给个开头', text: '早上八点，那趟车又没挤上去。' },
  ], '这句可以再短一点吗？')
  assert.deepEqual(JSON.parse(prompt), {
    history: [
      { question: voiceQuestion, answer: example },
      { question: '给个开头', answer: '早上八点，那趟车又没挤上去。' },
    ],
    question: '这句可以再短一点吗？',
  })
})

test('AI Personality drops older exchanges in full to fit the lab prompt budget', () => {
  const turns = Array.from({ length: 4 }, (_, i) => ({ question: String(i), text: '文'.repeat(8_000) }))
  const question = '接着写'
  const prompt = voicePrompt(turns, question)
  assert.ok(estimateTextTokens(prompt) <= 11_000)
  assert.deepEqual(JSON.parse(prompt), {
    history: turns.slice(-2).map(turn => ({ question: turn.question, answer: turn.text })),
    question,
  })
})
