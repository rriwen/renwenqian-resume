import assert from 'node:assert/strict'
import { test } from 'node:test'
import { canvasPrompt, example, fitView, height, nextIdea, width, zoomView, type Idea } from '../frontend/src/components/lab/canvasModel'
import { defaultRoles, handoff, moveRole, demoStep } from '../frontend/src/components/lab/agentModel'

test('canvas follow-up excludes sibling branches, a merge keeps shared parents only once', () => {
  const items: Idea[] = [...example, { ...example[0], id: 4, parents: [2, 3] }]
  assert.deepEqual(JSON.parse(canvasPrompt(items, [2], '追问')).context.map((n: Idea) => n.id), [1, 2])
  assert.deepEqual(JSON.parse(canvasPrompt(items, [4], '继续')).context.map((n: Idea) => n.id), [1, 2, 3, 4])
  assert.deepEqual(JSON.parse(canvasPrompt(items, [], '新话题')).context, [])
})

test('canvas keeps nodes separate, fits a narrow viewport and zooms around the pointer', () => {
  const spot = nextIdea(example, [example[0]])
  assert.ok(example.every(n => Math.abs(n.y - spot.y) >= height || Math.abs(n.x - spot.x) >= width))
  const v = fitView(example, 300, 320)
  assert.ok(example.every(n => n.x * v.scale + v.x >= 0 && (n.x + width) * v.scale + v.x <= 300))
  const pointer = { x: 100, y: 101 }
  const next = zoomView(v, pointer, 1.25)
  assert.ok(Math.abs((pointer.x - v.x) / v.scale - (pointer.x - next.x) / next.scale) < .001)
})

test('team reorder preserves inputs and handoff keeps only completed steps', () => {
  const order = moveRole(defaultRoles, 0, 1)
  assert.deepEqual(order, ['design', 'plan', 'check'])
  assert.deepEqual(defaultRoles, ['plan', 'design', 'check'])
  assert.equal(moveRole(defaultRoles, 0, -1), defaultRoles)
  assert.deepEqual(JSON.parse(handoff('方案', order, ['草稿'])), {
    task: '方案', contributions: [{ role: '设计师', text: '草稿' }], next: '评审员',
  })
})

test('stopping a local agent interrupts its pending result', async () => {
  const control = new AbortController()
  const pending = demoStep('plan', control.signal)
  control.abort()
  await assert.rejects(pending, { name: 'AbortError' })
})
