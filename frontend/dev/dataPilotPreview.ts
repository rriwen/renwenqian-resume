import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'

// The self-contained export loads its workspace scripts before the final boot script.
export function embedDataPilot(html: string) {
  const boot = html.lastIndexOf('<script src="data:text/javascript')
  if (boot < 0 || !html.includes('<title>DataPilot') || !html.includes('</html>')) {
    throw new Error('DataPilot 导出文件不完整，已保留上次的演示')
  }
  const beforeBoot = html.slice(0, boot)
    .replace(/^[ \t]+(?=\r?\n)/gm, '')
    .replace('</head>', '<link rel="stylesheet" href="./portfolio.css" />\n  </head>')
  return beforeBoot + '<script src="./portfolio.js"></script>\n    ' + html.slice(boot)
}

export function dataPilotPreview(source?: string): Plugin | false {
  if (!source) return false
  const input = resolve(source)
  let output: string
  function sync() {
    if (!existsSync(input)) return false
    const html = embedDataPilot(readFileSync(input, 'utf8'))
    if (existsSync(output) && readFileSync(output, 'utf8') === html) return false
    writeFileSync(output, html)
    return true
  }
  return {
    name: 'datapilot-preview',
    configResolved(config) {
      output = resolve(config.publicDir, 'prototype/datapilot/DataPilot.html')
      if (input === output) throw new Error('DATAPILOT_SOURCE 必须指向独立的 DataPilot 导出文件')
      sync()
    },
    configureServer(server) {
      server.watcher.add(input)
      const refresh = (path: string) => {
        if (path !== input) return
        try {
          if (sync()) server.ws.send({ type: 'custom', event: 'datapilot:updated' })
        } catch (error) {
          server.config.logger.warn(String(error))
        }
      }
      server.watcher.on('add', refresh).on('change', refresh)
    },
  }
}
