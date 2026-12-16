import assert from 'node:assert/strict'
import { test } from 'node:test'
import { canvasPrompt, example, fitView, height, layoutIdeas, nextIdea, removeIdea, width, wire, zoomView, type Idea } from '../frontend/src/components/lab/canvasModel'
import { defaultRoles, demoStep, handoff, isDemoTask, moveRole, sampleBrief } from '../frontend/src/components/lab/agentModel'

test('canvas follow-up excludes sibling branches, a merge keeps shared parents only once', () => {
  const items: Idea[] = [...example, { ...example[0], id: 4, parents: [2, 3] }]
  assert.deepEqual(JSON.parse(canvasPrompt(items, [2], '追问')).context.map((n: Idea) => n.id), [1, 2])
  assert.deepEqual(JSON.parse(canvasPrompt(items, [4], '继续')).context.map((n: Idea) => n.id), [1, 2, 3, 4])
  assert.deepEqual(JSON.parse(canvasPrompt(items, [], '新话题')).context, [])
})

test('deleting a branch preserves other nodes and removes its links from the canvas and AI context', () => {
  const merge = { ...example[0], id: 4, x: 670, parents: [2, 3] }
  const items = structuredClone([...example, merge])
  const remaining = removeIdea(items, 2)
  assert.deepEqual(items, [...example, merge])
  assert.deepEqual(remaining, [example[0], example[2], { ...merge, parents: [3] }])
  const { context } = JSON.parse(canvasPrompt(remaining, [4], '继续'))
  assert.deepEqual(context.map((n: Idea) => [n.id, n.parents]), [[1, []], [3, [1]], [4, [3]]])
})

test('deleting a topic detaches its children and the last node can be removed', () => {
  const branches = removeIdea(example, 1)
  assert.deepEqual(branches, example.slice(1).map(item => ({ ...item, parents: [] })))
  assert.deepEqual(removeIdea(removeIdea(branches, 2), 3), [])
})

test('canvas layout restores the example and leaves room for new branches and merges', () => {
  const moved = example.map(item => ({ ...item, x: -200, y: 100 }))
  assert.deepEqual(layoutIdeas(moved), example)
  assert.deepEqual(example.map(({ x, y }) => [x, y]), [[0, 98], [334, 0], [334, 196]])
  assert.deepEqual(nextIdea(example, [example[0]]), { x: 334, y: 392 })
  assert.deepEqual(nextIdea(example, example.slice(1)), { x: 668, y: 98 })
  assert.deepEqual(layoutIdeas([]), [])
})

test('canvas layout follows parent order across multiple roots and centers merged columns without reordering history', () => {
  const node = (id: number, ...parents: number[]): Idea => ({ ...example[0], id, parents, x: 0, y: 0 })
  const items = [node(1), node(2), node(3, 2), node(4, 1), node(5, 1, 3, 4), node(6, 5)]
  const arranged = layoutIdeas(items)
  assert.deepEqual(arranged.map(n => [n.id, n.x, n.y]), [
    [1, 0, 0], [2, 0, 196], [3, 334, 196], [4, 334, 0], [5, 668, 98], [6, 1002, 98],
  ])
  assert.ok(items.every(n => !n.x && !n.y))
  assert.deepEqual(layoutIdeas(arranged), arranged)
})

test('canvas fit caps at 100% and reserves toolbar space on both axes', () => {
  assert.deepEqual(fitView(example, 1000, 600), { scale: 1, x: 211, y: 137 })
  const moved = example.map(item => ({ ...item, x: item.x - 200, y: item.y - 600 }))
  for (const [w, h] of [[300, 320], [700, 300]]) {
    const v = fitView(moved, w, h)
    assert.ok(moved.every(n => n.x * v.scale + v.x >= 32 - 1e-6 && (n.x + width) * v.scale + v.x <= w - 32 + 1e-6))
    assert.ok(moved.every(n => n.y * v.scale + v.y >= 64 - 1e-6 && (n.y + height) * v.scale + v.y <= h - 76 + 1e-6))
  }
})

test('canvas routes reversed edges around cards and zooms around the pointer', () => {
  const path = wire({ x: 334, y: 0 }, { x: 0, y: 0 })
  assert.ok(path.startsWith('M578 59') && path.endsWith(',0 59') && path.includes('-24'))
  const v = fitView(example, 300, 320)
  const pointer = { x: 100, y: 101 }
  const next = zoomView(v, pointer, 1.25)
  assert.ok(Math.abs((pointer.x - v.x) / v.scale - (pointer.x - next.x) / next.scale) < .001)
})

test('only the default task runs the local demo, ignoring surrounding whitespace', () => {
  assert.equal(isDemoTask(sampleBrief), true)
  assert.equal(isDemoTask(`  ${sampleBrief}\n`), true)
  assert.equal(isDemoTask('设计一款旅行应用'), false)
  assert.equal(isDemoTask('  '), false)
})

test('team drag can cross multiple roles in either direction and keeps handoffs in order', () => {
  const reordered = moveRole(defaultRoles, 0, 2)
  assert.deepEqual(reordered, ['design', 'check', 'plan'])
  assert.deepEqual(moveRole(reordered, 2, -2), defaultRoles)
  assert.equal(moveRole(reordered, 1, 0), reordered)
  assert.deepEqual(JSON.parse(handoff('方案', reordered, ['草稿'])), {
    task: '方案', contributions: [{ role: '设计师', text: '草稿' }], next: '产品经理',
  })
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
