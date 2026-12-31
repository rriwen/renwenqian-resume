import { fileURLToPath } from 'node:url'
import { handleTokenHubUsage } from './dev/tokenHubUsage'
import { astryxPreview } from './dev/astryxPreview'
import { dataPilotPreview } from './dev/dataPilotPreview'
import { sqlInteractionTiles } from './dev/sqlInteractionTiles'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { handleChat } from '../api/chat'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const deepseekKey = env.DEEPSEEK_API_KEY ?? ''
  return {
    envDir: '..',
    plugins: [react(), astryxPreview(), dataPilotPreview(env.DATAPILOT_SOURCE), sqlInteractionTiles(), {
      name: 'local-chat-api',
      configureServer(server) {
        server.middlewares.use('/api/tokenhub/usage', (req, res) => { void handleTokenHubUsage(req, res) })
        server.middlewares.use('/api/chat', (req, res) => { void handleChat(req, res, deepseekKey) })
      },
    }],
    build: { outDir: '../dist', emptyOutDir: true, rollupOptions: { input: { workflow: fileURLToPath(new URL('./prototype/workflow/index.html', import.meta.url)), main: fileURLToPath(new URL('./index.html', import.meta.url)), dataagent: fileURLToPath(new URL('./prototype/dataagent/index.html', import.meta.url)) } } },
  }
})
