import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import test from 'node:test'
import { createElement, type ComponentProps } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ProjectGallery } from '../frontend/src/components/project/ProjectGallery'
import { PrototypePreview } from '../frontend/src/components/project/PrototypePreview'
import { featuredProjects } from '../frontend/src/data/homeProjects'
import { labProjects } from '../frontend/src/data/playground'
import coverLayers from '../frontend/src/components/lab/coverLayers.json'
import { LanguageProvider } from '../frontend/src/i18n/LanguageContext'

const renderGallery = (props: ComponentProps<typeof ProjectGallery>) =>
  renderToStaticMarkup(createElement(LanguageProvider, { children: createElement(ProjectGallery, props) }))

test('only nearby demos mount, and embedded views share one document without delaying the cover', () => {
  const renderPreview = (url: string, eager: boolean, interactive = false) =>
    renderToStaticMarkup(createElement(PrototypePreview, { url, eager, interactive, title: 'Demo' }))
  const url = '/prototype/dataagent/?view=application&select=1'
  assert.doesNotMatch(renderPreview(url, false), /<iframe|media-loading/)
  const embedded = renderPreview(url, true)
  assert.match(embedded, /loading="eager"/)
  assert.ok(embedded.includes('src="/prototype/dataagent/index.html#view=application&amp;select=1"'))
  assert.ok(renderPreview('/prototype/dataagent/index.html?embed=1', true).includes('index.html#embed=1'))
  assert.ok(renderPreview(url, true, true).includes('/?view=application&amp;select=1'))
})

test('featured cards use small local previews and keep the original case covers', () => {
  const size = (path: string) => statSync(new URL(`../frontend/public${path}`, import.meta.url)).size
  assert.deepEqual(featuredProjects.map(({ project }) => project.slug),
    ['dataagent', 'aidesignsystem'])
  for (const { project, thumbnail } of featuredProjects) {
    assert.ok(size(thumbnail) < size(project.image), thumbnail)
    assert.notEqual(thumbnail, project.overviewImage?.src)
  }
})

test('each AI Lab cover has a 3:4 background and a strip of movable elements', async () => {
  const { default: sharp } = await import('sharp')
  const { fileURLToPath } = await import('node:url')
  for (const { id } of labProjects) {
    const file = new URL(`../frontend/public/images/lab-covers/${id}.webp`, import.meta.url)
    const { width, height } = await sharp(fileURLToPath(file)).metadata()
    assert.deepEqual([width, height], [1200, 1600], id)
    const parts = new URL(`${id}-parts.webp`, file)
    assert.ok((await sharp(fileURLToPath(parts)).metadata()).hasAlpha, id)
    assert.ok(Object.keys(coverLayers[id]).length > 0, id)
  }
})

test('only the cover gets eager loading and the gallery reserves space for the preview', () => {
  const items = [{ src: '/original.jpg', previewSrc: '/preview.jpg', previewSize: [960, 600] as const, caption: '图一' },
    { src: '/second.gif', caption: '图二' }]
  const html = renderGallery({ items, priority: true, layout: 'stacked' })
  assert.match(html, /width="960" height="600"/)
  assert.match(html, /src="\/preview.jpg"/)
  assert.ok(!html.includes('/original.jpg'))
  assert.deepEqual(html.match(/loading="\w+"/g), ['loading="eager"', 'loading="lazy"'])
  const body = renderGallery({ items, layout: 'stacked' })
  assert.doesNotMatch(body, /loading="eager"|preview\.jpg/)
  assert.match(body, /aspect-ratio:960 \/ 600/)
  assert.match(body, /src="\/second.gif"/)
})

test('cropped design sheets wait for the visible frame to approach the viewport', () => {
  const html = renderGallery({ items: [{
    src: '/sheet.png', caption: '交互细节',
    sourceRegion: { x: 10, y: 1000, width: 900, height: 600, sourceWidth: 1600, sourceHeight: 2200 },
  }] })
  assert.match(html, /aspect-ratio:900 \/ 600/)
  assert.doesNotMatch(html, /<img/)
})

test('a precomputed region displays at its source resolution without loading the entire sheet', () => {
  const html = renderGallery({ priority: true, layout: 'stacked', items: [{
    src: '/sheet.png', caption: '交互细节',
    sourceRegion: { tile: '/selection.png', x: 100, y: 250, width: 1530, height: 660, sourceWidth: 14000, sourceHeight: 5120 },
  }] })
  assert.match(html, /width="1530" height="660"/)
  assert.match(html, /src="\/selection.png"/)
  assert.doesNotMatch(html, /sheet\.png/)
})

test('featured thumbnails decode as full 800px JPEGs and project covers are readable', async () => {
  const { default: sharp } = await import('sharp')
  const { fileURLToPath } = await import('node:url')
  const { projects } = await import('../frontend/src/data/projects')
  const image = (path: string) => sharp(fileURLToPath(new URL(`../frontend/public${path}`, import.meta.url)))
  for (const { thumbnail } of featuredProjects) {
    const preview = image(thumbnail)
    assert.equal((await preview.metadata()).format, 'jpeg', thumbnail)
    const { info } = await preview.raw().toBuffer({ resolveWithObject: true })
    assert.equal(info.width, 800, thumbnail)
  }
  for (const { image: path } of projects) {
    assert.ok((await image(path).metadata()).width, path)
  }
})
