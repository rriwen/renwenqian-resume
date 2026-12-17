import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { test } from 'node:test'

const source = readFileSync(new URL('../frontend/public/tokenhub/embed.js', import.meta.url), 'utf8')
const audioSource = source.slice(source.indexOf('// A short C-major tone'), source.indexOf('// Resume the enabled audio context'))

async function setup() {
  const starts: number[] = []
  const nodes: { disconnected: boolean }[] = []
  const listeners: Record<string, () => void> = {}
  const context = { currentTime: 0, state: 'running', destination: {},
    async decodeAudioData() { return { sampleRate: 48000, getChannelData: () => new Float32Array([0, .1]) } },
    createBufferSource() {
      const node = { disconnected: false, playbackRate: { value: 1 }, buffer: null, onended: null,
        connect() {}, disconnect() { this.disconnected = true },
        start(time: number) { starts.push(time) }, stop() {},
      }
      nodes.push(node)
      return node
    },
    createGain() { return { gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {}, disconnect() {} } },
  }
  const button = { addEventListener(name: string, fn: () => void) { listeners[name] = fn }, setAttribute() {} }
  const sandbox = {
    window: { AudioContext: function(options: { latencyHint: string }) { assert.equal(options.latencyHint, 'interactive'); return context } },
    fetch: async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(1) }),
    document: { hidden: false },
    $: () => button,
  }
  runInNewContext(audioSource + ';globalThis.play = soundNote;globalThis.ready = preparePiano();', sandbox)
  await (sandbox as typeof sandbox & { ready: Promise<void> }).ready
  return { play: (sandbox as typeof sandbox & { play: (index: number) => void }).play, starts, nodes, context, listeners, sandbox }
}

test('TokenHub starts muted on each opening and only plays after opting in', async () => {
  const audio = await setup()
  audio.play(0)
  assert.equal(audio.starts.length, 0)
  audio.listeners.click()
  audio.play(0)
  assert.equal(audio.starts.length, 1)
  const reopened = await setup()
  reopened.play(0)
  assert.equal(reopened.starts.length, 0)
})

test('TokenHub plays first and rapidly entered columns at the current audio time', async () => {
  const audio = await setup()
  audio.listeners.click()
  audio.play(0)
  audio.context.currentTime = .02
  audio.play(1)
  assert.deepEqual(audio.starts, [0, .02])
  audio.play(-1)
  audio.sandbox.document.hidden = true
  audio.play(2)
  assert.equal(audio.starts.length, 2)
})

test('TokenHub mute discards active tones and rapid movement bounds polyphony', async () => {
  const audio = await setup()
  audio.listeners.click()
  for (let i = 0; i < 12; i++) audio.play(i % 7)
  assert.equal(audio.nodes.filter(node => !node.disconnected).length, 8)
  audio.listeners.click()
  assert.ok(audio.nodes.every(node => node.disconnected))
  audio.play(0)
  assert.equal(audio.starts.length, 12)
  audio.listeners.click()
  audio.play(0)
  assert.equal(audio.starts.length, 13)
})
