import { test } from 'node:test'
import assert from 'node:assert/strict'
import { analyzePixels, contrast, exportDesign, type Pixels } from '../frontend/src/components/lab/pixelAnalysis'

test('design inspector measures actual contrast, line regions and gaps', () => {
  assert.equal(contrast('#FFFFFF', '#000000'), 21)
  assert.equal(contrast('#333333', '#333333'), 1)
  const pixels: Pixels = { data: new Uint8ClampedArray(48 * 48 * 4).fill(255), width: 48, height: 48 }
  for (const y of [2, 16]) {
    for (let line = y; line < y + 8; line++) {
      for (let x = 4; x < 40; x += 2) {
        const i = (line * 48 + x) * 4
        pixels.data.fill(y === 2 ? 0 : 166, i, i + 3)
      }
    }
  }
  const { faint, narrowest, smallest, tones, tokens } = analyzePixels(pixels)
  assert.equal(faint?.y, 16)
  assert.equal(faint?.color, '#A6A6A6')
  assert.equal(smallest?.height, 8)
  assert.equal(narrowest?.height, 6)
  assert.equal(tones[0].fraction, 0.875)
  assert.equal(tokens.text, '#000000')
  assert.equal(tokens.space, 6)
})

test('a solid accent rectangle contributes its measured radius', () => {
  const pixels: Pixels = { data: new Uint8ClampedArray(120 * 84 * 4).fill(255), width: 120, height: 84 }
  for (let y = 12; y < 52; y++) {
    for (let x = 10; x < 110; x++) {
      const dx = Math.max(0, Math.abs(x + 0.5 - 60) - 40)
      const dy = Math.max(0, Math.abs(y + 0.5 - 32) - 10)
      if (dx ** 2 + dy ** 2 <= 100) pixels.data.set([35, 94, 224], (y * 120 + x) * 4)
    }
  }
  const result = analyzePixels(pixels)
  assert.equal(result.radiusDetected, true)
  assert.equal(result.tokens.radius, 10)
})

test('flat input has no invented regions and exports current edited design values', () => {
  const result = analyzePixels({ data: new Uint8ClampedArray([10, 11, 12, 255]), width: 1, height: 1 })
  assert.equal(result.faint, undefined)
  assert.equal(result.smallest, undefined)
  assert.equal(result.narrowest, undefined)
  assert.equal(result.tokens.background, '#0A0B0C')
  assert.equal(result.tokens.fontSize, 14)
  assert.equal(result.tokens.space, 16)
  assert.equal(result.tokens.radius, 6)
  const values = { ...result.tokens, radius: 14, text: '#FFFFFF' }
  assert.deepEqual(JSON.parse(exportDesign(values, 'JSON')), values)
  assert.match(exportDesign(values, 'CSS'), /--radius: 14px;/)
  assert.match(exportDesign(values, 'DESIGN.md'), /正文 #FFFFFF/)
})
