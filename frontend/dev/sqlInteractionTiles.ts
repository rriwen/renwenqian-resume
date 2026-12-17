import { resolve } from 'node:path'
import type { Plugin } from 'vite'
import { text2sqlDetail } from '../src/data/projects/text2sql'

/** Serve only declared regions, at original resolution, in dev and production. */
export function sqlInteractionTiles(): Plugin {
  const section = text2sqlDetail.sections?.find(section => section.id === 'contextual-entry')
  const images = section?.subsections?.flatMap(part => part.images ?? []) ?? []
  const tiles = new Map<string, { src: string; left: number; top: number; width: number; height: number }>()
  for (const { src, sourceRegion } of images) {
    if (!sourceRegion?.tile) continue
    const { tile, x, y, width, height } = sourceRegion
    tiles.set(tile, { src, left: x, top: y, width, height })
  }
  let publicDir: string
  let building: boolean

  async function render(path: string) {
    const { src, ...region } = tiles.get(path)!
    const { default: sharp } = await import('sharp')
    return sharp(resolve(publicDir, '.' + src)).extract(region).png().toBuffer()
  }

  return {
    name: 'sql-interaction-tiles',
    configResolved(config) {
      publicDir = config.publicDir
      building = config.command === 'build'
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split('?')[0]
        if (!path || !tiles.has(path)) return next()
        try {
          const buffer = await render(path)
          res.setHeader('Content-Type', 'image/png')
          res.end(buffer)
        } catch (error) { next(error) }
      })
    },
    async buildStart() {
      if (!building) return
      for (const path of tiles.keys()) {
        this.emitFile({ type: 'asset', fileName: path.slice(1), source: await render(path) })
      }
    },
  }
}
