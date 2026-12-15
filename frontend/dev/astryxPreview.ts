import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build, createServer, type InlineConfig, type Plugin } from 'vite'

// The iframe runs Astryx with React 19. The portfolio's React plugin dedupes to React 18.
const preview = {
  root: fileURLToPath(new URL('../prototype/astryx/', import.meta.url)),
  base: '/prototype/astryx/',
  configFile: false,
  appType: 'mpa',
  esbuild: { jsx: 'automatic' },
  resolve: { dedupe: ['react', 'react-dom'] },
} satisfies InlineConfig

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
      await build({
        ...preview,
        build: {
          outDir: resolve(dir, 'prototype/astryx'),
          emptyOutDir: false,
          rollupOptions: {
            onwarn(warning, warn) {
              // The preview only runs in the browser, so React Server Component directives have no effect.
              if (warning.code === 'MODULE_LEVEL_DIRECTIVE' && warning.message.includes('use client')) return
              warn(warning)
            },
          },
        },
      })
    },
  }
}
