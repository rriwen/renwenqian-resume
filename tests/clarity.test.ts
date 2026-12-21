import assert from 'node:assert/strict'
import { test } from 'node:test'
import { applyChoice, clarityProject, readChoice } from '../frontend/src/lib/clarity'

test('Clarity only runs with a valid ID on a portfolio production domain', () => {
  assert.equal(clarityProject('www.rriwen4x.me', ' sample123 '), 'sample123')
  assert.equal(clarityProject('renwenqian-resume.vercel.app', 'sample123'), 'sample123')
  assert.equal(clarityProject('localhost', 'sample123'), null)
  assert.equal(clarityProject('renwenqian-resume-preview.vercel.app', 'sample123'), null)
  assert.equal(clarityProject('www.rriwen4x.me', '../invalid'), null)
  assert.equal(clarityProject('www.rriwen4x.me'), null)
})

test('Clarity waits for opt-in, runs once, and supports withdrawal and re-enabling', () => {
  const scripts: HTMLScriptElement[] = []
  const originals = new Map(['window', 'document', 'localStorage'].map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]))
  try {
    Object.defineProperties(globalThis, {
      window: { configurable: true, value: {} },
      document: { configurable: true, value: {
        createElement: () => ({}),
        head: { appendChild: (script: HTMLScriptElement) => scripts.push(script) },
      } },
      localStorage: { configurable: true, get: () => { throw new Error('Storage disabled') } },
    })
    applyChoice('sample123', readChoice())
    applyChoice('sample123', 'denied')
    assert.equal(scripts.length, 0)
    applyChoice('sample123', 'granted')
    applyChoice('sample123', 'granted')
    assert.equal(scripts[0].src, 'https://www.clarity.ms/tag/sample123')
    assert.equal(scripts[0].async, true)
    const accept = ['consentv2', { analytics_Storage: 'granted', ad_Storage: 'denied' }]
    assert.deepEqual(window.clarity?.q, [accept])
    const calls: unknown[][] = []
    window.clarity = (...args) => { calls.push(args) }
    applyChoice('sample123', 'denied')
    applyChoice('sample123', 'granted')
    assert.deepEqual(calls, [
      ['consentv2', { analytics_Storage: 'denied', ad_Storage: 'denied' }],
      ['stop'], ['start'], accept,
    ])
    assert.equal(scripts.length, 1)
  } finally {
    for (const [key, descriptor] of originals) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor)
      else Reflect.deleteProperty(globalThis, key)
    }
  }
})
