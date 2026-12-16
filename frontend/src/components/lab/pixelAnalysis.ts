export type Pixels = Pick<ImageData, 'width' | 'height' | 'data'>
type Bounds = { x: number; y: number; width: number; height: number }
type Band = Bounds & { color: string; ratio: number }
type Tone = { color: string; fraction: number }
export type DesignTokens = {
  background: string
  text: string
  accent: string
  fontSize: number
  space: number
  radius: number
}

export const defaultDesignSizes = { fontSize: 14, space: 16, radius: 6 } as const

function hex(r: number, g: number, b: number) {
  return '#' + [r, g, b].map(n => Math.round(n).toString(16).padStart(2, '0')).join('').toUpperCase()
}

function channels(color: string) {
  return [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16))
}

function luminance(color: string) {
  const [r, g, b] = channels(color).map(value => {
    const c = value / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a: string, b: string) {
  const l1 = luminance(a)
  const l2 = luminance(b)
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}

// Accumulate 4-bit RGB buckets, but keep their actual mean rather than a quantized swatch.
function palette({ data, width, height }: Pixels) {
  const counts = new Map<number, { count: number; r: number; g: number; b: number }>()
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2]
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4)
    const bin = counts.get(key) ?? { count: 0, r: 0, g: 0, b: 0 }
    bin.count++
    bin.r += r
    bin.g += g
    bin.b += b
    counts.set(key, bin)
  }
  return [...counts.values()].sort((a, b) => b.count - a.count)
    .map(({ count, r, g, b }) => ({ color: hex(r / count, g / count, b / count), fraction: count / (width * height) }))
}

function representativeColors(tones: Tone[]) {
  const background = tones[0].color
  const candidates = tones.slice(0, 36).filter(tone => tone.fraction >= 0.001)
  if (!candidates.length) candidates.push(tones[0])
  const text = candidates.reduce((best, t) => contrast(t.color, background) > contrast(best, background) ? t.color : best, background)
  function vibrancy({ color, fraction }: Tone) {
    const rgb = channels(color)
    return (Math.max(...rgb) - Math.min(...rgb)) * fraction ** 0.25
  }
  const vivid = candidates.reduce((best, t) => vibrancy(t) > vibrancy(best) ? t : best)
  const accent = vibrancy(vivid) > 5 ? vivid.color : text
  return { background, text, accent }
}

// Look for a long, solid accent fill with two straight sides and matching top corners.
// Text inside a button can interrupt its fill, so only trace the outside edges.
function cornerRadius({ data, width, height }: Pixels, color: string) {
  const [r, g, b] = channels(color)
  const matches = (x: number, y: number) => {
    const i = (y * width + x) * 4
    return Math.abs(data[i] - r) + Math.abs(data[i + 1] - g) + Math.abs(data[i + 2] - b) < 40
  }
  let left = 0, right = 0, row = 0
  for (let y = 1; y < height - 1; y++) {
    let start = 0
    for (let x = 0; x < width; x++) {
      if (!matches(x, y)) start = x + 1
      else if (x - start > right - left) { left = start; right = x; row = y }
    }
  }
  if (!left || right === width - 1 || right - left < 32) return
  let base = row
  while (base + 1 < height && matches(left, base + 1) && matches(right, base + 1)) base++
  if (base - row < 4) return
  let top = row
  const mid = Math.floor((left + right) / 2)
  while (top > 0 && matches(mid, top - 1)) top--
  if (!top || row - top > 40) return
  let topLeft = left, topRight = right
  while (topLeft < mid && !matches(topLeft, top)) topLeft++
  while (topRight > mid && !matches(topRight, top)) topRight--
  const inset = (topLeft - left + right - topRight) / 2
  if (Math.abs((topLeft - left) - (right - topRight)) > 2 || Math.abs(inset - (row - top)) > 3) return
  // The first covered pixel row cuts through the corner roughly half a pixel below its top.
  return inset ? Math.min(40, Math.round(inset + 0.5 + Math.sqrt(inset + 0.25))) : 0
}

// Vertical projections in narrow strips locate likely text bands and whitespace.
// These are shape estimates only. Charts, icons and photos can produce similar edges.
function scan(image: Pixels, bg: string) {
  const { width, height, data } = image
  const [r, g, b] = channels(bg)
  const bands: Band[] = []
  const gaps: Bounds[] = []
  const strip = Math.max(48, Math.round(width / 8))
  for (let x = 0; x < width; x += strip) {
    const right = Math.min(width, x + strip)
    let previous: Band | undefined
    let start = -1, peak = -1, index = 0, left = right, last = x, total = 0
    for (let y = 0; y <= height; y++) {
      let ink = 0
      if (y < height) for (let col = x; col < right; col++) {
        const i = (y * width + col) * 4
        const delta = (data[i] - r) ** 2 + (data[i + 1] - g) ** 2 + (data[i + 2] - b) ** 2
        if (delta < 60 ** 2) continue
        if (delta > peak) { peak = delta; index = i }
        ink++
        left = Math.min(left, col)
        last = Math.max(last, col)
      }
      if (ink) {
        if (start < 0) start = y
        total += ink
        continue
      }
      if (start < 0) continue
      const h = y - start, w = last - left + 1
      if (h >= 5 && h <= 48 && w > 12 && total < w * h * 0.8) {
        const color = hex(data[index], data[index + 1], data[index + 2])
        const band = { x: left, y: start, width: w, height: h, color, ratio: contrast(color, bg) }
        bands.push(band)
        if (previous) {
          const top = previous.y + previous.height
          const x1 = Math.max(left, previous.x)
          const x2 = Math.min(last + 1, previous.x + previous.width)
          if (x2 - x1 > 10 && start - top >= 2 && start - top <= 64) {
            gaps.push({ x: x1, y: top, width: x2 - x1, height: start - top })
          }
        }
        previous = band
      } else previous = undefined
      start = -1; peak = -1; left = right; last = x; total = 0
    }
  }
  bands.sort((a, b) => a.height - b.height)
  gaps.sort((a, b) => a.height - b.height)
  return { bands, gaps }
}

export function analyzePixels(image: Pixels) {
  const tones = palette(image)
  const colors = representativeColors(tones)
  const { bands, gaps } = scan(image, colors.background)
  const type = bands[Math.floor(bands.length / 2)]
  const gap = gaps[Math.floor(gaps.length / 2)]
  const faint = bands.reduce<Band | undefined>((best, band) => !best || band.ratio < best.ratio ? band : best, undefined)
  const radius = colors.accent !== colors.background ? cornerRadius(image, colors.accent) : undefined
  const tokens: DesignTokens = {
    ...colors,
    fontSize: type ? Math.min(36, Math.max(10, Math.round(type.height * 1.15))) : defaultDesignSizes.fontSize,
    space: gap ? Math.min(40, gap.height) : defaultDesignSizes.space,
    radius: radius ?? defaultDesignSizes.radius,
  }
  return {
    tokens, tones: tones.slice(0, 6), faint, radiusDetected: radius !== undefined,
    narrowest: gaps[0] as Bounds | undefined,
    smallest: bands[0] as Band | undefined,
  }
}

export type Analysis = ReturnType<typeof analyzePixels>
export type ExportFormat = 'CSS' | 'JSON' | 'DESIGN.md'

export function exportDesign(tokens: DesignTokens, format: ExportFormat) {
  const { background, text, accent, fontSize, space, radius } = tokens
  if (format === 'JSON') return JSON.stringify(tokens, null, 2)
  if (format === 'CSS') return [
    ':root {', '  --background: ' + background + ';', '  --text: ' + text + ';', '  --accent: ' + accent + ';',
    '  --font-size: ' + fontSize + 'px;', '  --space: ' + space + 'px;', '  --radius: ' + radius + 'px;', '}',
  ].join('\n')
  return ['# 设计变量', '', '## 颜色', '- 背景 ' + background, '- 正文 ' + text, '- 强调色 ' + accent,
    '', '## 排版与形状', '- 正文字号 ' + fontSize + 'px', '- 基础间距 ' + space + 'px', '- 圆角 ' + radius + 'px',
    '', '设计变量由截图提取并校准，尺寸按像素估算。'].join('\n')
}
