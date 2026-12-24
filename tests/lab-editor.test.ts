import test from 'node:test'
import assert from 'node:assert/strict'
import { requestEditorText } from '../frontend/src/components/ai-editor/editorAI'

const content = (text: string) => 'data: ' + JSON.stringify({ choices: [{ delta: { content: text } }] }) + '\n\n'
const done = 'data: [DONE]\n\n'
const input = { selection: '第一句。\n第二句。', instruction: '  精简这段文字  ', intent: 'edit' } as const

test('AI Editor sends only the selected text and instruction, with distinct edit and question prompts', async t => {
  const systems: string[] = []
  const { signal } = new AbortController()
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    assert.equal(url, '/api/chat')
    assert.equal(init.signal, signal)
    const body = JSON.parse(String(init.body))
    assert.equal(body.labModel, 'chat')
    assert.equal(body.stream, true)
    assert.deepEqual(body.messages.map((m: { role: string }) => m.role), ['system', 'user'])
    systems.push(body.messages[0].content)
    assert.deepEqual(JSON.parse(body.messages[1].content), {
      selection: input.selection, instruction: input.instruction.trim(),
    })
    return new Response(content('甲。\n') + content('乙。') + 'data: {"choices":[{"finish_reason":"stop"}]}\n\n' + done)
  })
  for (const intent of ['edit', 'ask'] as const) {
    const deltas: string[] = []
    const result = await requestEditorText({ ...input, intent, signal, onDelta: delta => deltas.push(delta) })
    assert.equal(result, '甲。\n乙。')
    assert.deepEqual(deltas, ['甲。\n', '乙。'])
  }
  assert.match(systems[0], /直接替换原选区/)
  assert.match(systems[1], /回答/)
  for (const system of systems) assert.doesNotMatch(system, /面试|任文倩|个人简历/)
})

test('AI Editor rejects incomplete, truncated, malformed and empty previews', async t => {
  const { signal } = new AbortController()
  let stream = ''
  t.mock.method(globalThis, 'fetch', async () => new Response(stream))
  for (const tail of ['', 'data: {"choices":[{"finish_reason":"length"}]}\n\n' + done, 'data: {broken\n\n' + done]) {
    stream = content('部分文字') + tail
    await assert.rejects(requestEditorText({ ...input, signal }), /回复不完整/)
  }
  stream = content('   ') + done
  await assert.rejects(requestEditorText({ ...input, signal }), /没有返回内容/)
  await assert.rejects(requestEditorText({ ...input, selection: ' ', signal }), /请选中文字/)
})

test('AI Editor ignores further deltas and cannot return a replacement after cancellation', async t => {
  const controller = new AbortController()
  const deltas: string[] = []
  t.mock.method(globalThis, 'fetch', async () => new Response(content('前') + content('后') + done))
  await assert.rejects(requestEditorText({
    ...input, signal: controller.signal, onDelta: text => { deltas.push(text); controller.abort() },
  }), { name: 'AbortError' })
  assert.deepEqual(deltas, ['前'])
})
