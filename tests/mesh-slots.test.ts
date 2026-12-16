import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createMeshSlots } from '../frontend/src/components/project/meshSlots.ts'

test('mesh slots cap active boards, skip cancelled waiters and hand off in order', () => {
  const reserve = createMeshSlots(2)
  const granted: string[] = []
  const enter = (id: string) => reserve(() => granted.push(id))
  const first = enter('first')
  const second = enter('second')
  const skipped = enter('skipped')
  const third = enter('third')
  const fourth = enter('fourth')
  skipped()
  skipped()
  assert.deepEqual(granted, ['first', 'second'])
  second()
  second()
  assert.deepEqual(granted, ['first', 'second', 'third'])
  first()
  assert.deepEqual(granted, ['first', 'second', 'third', 'fourth'])
  third()
  fourth()
  const fifth = enter('fifth')
  assert.equal(granted[4], 'fifth')
  fifth()
})
