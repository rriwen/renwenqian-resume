import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import test from 'node:test'
import { createElement, type ComponentProps } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ProjectGallery } from '../frontend/src/components/project/ProjectGallery'
import { featuredProjects } from '../frontend/src/data/homeProjects'
import { LanguageProvider } from '../frontend/src/i18n/LanguageContext'

const renderGallery = (props: ComponentProps<typeof ProjectGallery>) =>
  renderToStaticMarkup(createElement(LanguageProvider, { children: createElement(ProjectGallery, props) }))

test('featured cards use small local previews and keep the original case covers', () => {
  const size = (path: string) => statSync(new URL(`../frontend/public${path}`, import.meta.url)).size
  assert.deepEqual(featuredProjects.map(({ project }) => project.slug),
    ['dataagent', 'aidesignsystem', 'databaseops', 'datadevelop'])
  for (const { project, thumbnail } of featuredProjects) {
    assert.ok(size(thumbnail) < size(project.image), thumbnail)
    assert.notEqual(thumbnail, project.overviewImage?.src)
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
