import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build, createServer, type InlineConfig, type Plugin } from 'vite'

// The iframe runs Astryx with React 19. The portfolio's React plugin dedupes to React 18.
const preview = {
  root: fileURLToPath(new URL('../prototype/astryx/', import.meta.url)),
  base: '/prototype/astryx/',
  configFile: false,
  appType: 'mpa',
  esbuild: { jsx: 'automatic' },
  resolve: { dedupe: ['react', 'react-dom'] },
  build: {
    rollupOptions: {
      onwarn(warning, warn) {
        // Neither the interactive demo nor its static snapshot uses React Server Components.
        if (warning.code === 'MODULE_LEVEL_DIRECTIVE' && warning.message.includes('use client')) return
        warn(warning)
      },
    },
  },
} satisfies InlineConfig

async function renderThumbnail(outDir: string) {
  const temp = await mkdtemp(resolve(tmpdir(), 'astryx-'))
  try {
    // Bundle all dependencies here so hoisted packages also use Astryx's React 19.
    await build({
      ...preview,
      ssr: { noExternal: true },
      build: {
        ssr: 'preview.tsx',
        outDir: temp,
        emptyOutDir: false,
        rollupOptions: {
          ...preview.build.rollupOptions,
          output: { inlineDynamicImports: true, entryFileNames: 'preview.mjs' },
        },
      },
    })
    const { default: markup } = await import(pathToFileURL(resolve(temp, 'preview.mjs')).href)
    // Keep the license and the exact same hashed stylesheet as the interactive page.
    const page = await readFile(resolve(outDir, 'index.html'), 'utf8')
    const html = page
      .replace(/\s*<script\b[^>]*><\/script>/g, '')
      .replace('<div id="root"></div>', () => markup)
    await writeFile(resolve(outDir, 'preview.html'), html)
  } finally {
    await rm(temp, { recursive: true, force: true })
  }
}

export function astryxPreview(): Plugin {
  return {
    name: 'astryx-chat-preview',
    async configureServer(server) {
      const chat = await createServer({ ...preview, server: { middlewareMode: true, hmr: false } })
      server.middlewares.use((req, res, next) => {
        if (req.url?.startsWith(preview.base)) return chat.middlewares(req, res, next)
        next()
      })
      server.httpServer?.once('close', () => { void chat.close() })
    },
    async writeBundle({ dir }) {
      if (!dir) return
      const outDir = resolve(dir, 'prototype/astryx')
      await build({
        ...preview,
        build: { ...preview.build, outDir, emptyOutDir: false },
      })
      await renderThumbnail(outDir)
    },
  }
}
