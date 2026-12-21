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

test('Clarity honors opt-outs and otherwise starts once without cookie consent', () => {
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
    assert.equal(readChoice(), 'denied')
    let saved: string | null = 'denied'
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => saved } })
    applyChoice('sample123', readChoice())
    assert.equal(scripts.length, 0)
    saved = null
    assert.equal(readChoice(), 'limited')
    applyChoice('sample123', readChoice())
    applyChoice('sample123', readChoice())
    assert.equal(scripts[0].src, 'https://www.clarity.ms/tag/sample123')
    assert.equal(scripts[0].async, true)
    const noCookies = ['consentv2', { analytics_Storage: 'denied', ad_Storage: 'denied' }]
    assert.deepEqual(window.clarity?.q, [noCookies])
    const calls: unknown[][] = []
    window.clarity = (...args) => { calls.push(args) }
    applyChoice('sample123', 'denied')
    applyChoice('sample123', 'denied')
    saved = 'granted'
    assert.equal(readChoice(), 'limited')
    applyChoice('sample123', readChoice())
    assert.deepEqual(calls, [noCookies, ['stop'], ['start'], noCookies])
    assert.equal(scripts.length, 1)
  } finally {
    for (const [key, descriptor] of originals) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor)
      else Reflect.deleteProperty(globalThis, key)
    }
  }
})
