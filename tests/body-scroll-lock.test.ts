import assert from 'node:assert/strict'
import test from 'node:test'
import { lockBodyScroll } from '../frontend/src/lib/bodyScrollLock'

test('overlapping dialogs restore scrolling only on the final release in either order', () => {
  const style = { overflow: 'auto' }
  for (const first of [0, 1]) {
    const release = [lockBodyScroll(style), lockBodyScroll(style)]
    assert.equal(style.overflow, 'hidden')
    release[first]()
    release[first]()
    assert.equal(style.overflow, 'hidden')
    release[1 - first]()
    assert.equal(style.overflow, 'auto')
  }
  style.overflow = ''
  lockBodyScroll(style)()
  assert.equal(style.overflow, '')
})
