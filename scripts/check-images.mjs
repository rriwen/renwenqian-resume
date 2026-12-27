import { createServer as createHttpServer } from 'node:http'
import { readdirSync, readFileSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { createServer } from 'vite'
import sharp from 'sharp'

// Resolve the same dynamic image paths as the site, including hidden tabs and full-size previews.
export async function auditImages(dist) {
  const server = await createServer({
    configFile: false, appType: 'custom', envFile: false, logLevel: 'error',
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, watch: null, hmr: { server: createHttpServer() } },
  })
  const required = new Set()
  const visit = value => {
    if (typeof value === 'string' && value.startsWith('/images/')) required.add(value.split(/[?#]/)[0])
    if (value && typeof value === 'object') Object.values(value).forEach(visit)
  }
  let routes, cards
  try {
    const load = name => server.ssrLoadModule('/frontend/src/data/' + name + '.ts')
    const { projects, getProjectCasePath } = await load('projects')
    const { featuredProjects } = await load('homeProjects')
    const { getProjectDetail } = await load('projectDetails')
    cards = featuredProjects.map(({ project }) => project.image)
    routes = projects.map(({ slug }) => getProjectCasePath(slug))
    visit(featuredProjects)
    visit(projects)
    for (const { slug } of projects) visit(getProjectDetail(slug, 'zh'))
    visit((await load('projects/dataPilot')).getDataPilotContent('zh'))
    visit(await load('projects/maas'))
    visit(await load('projects/databaseOpsVisual'))
    for (const side of ['front', 'back']) for (const theme of ['', '-dark']) visit(`/images/lanyard/${side}${theme}.svg`)
  } finally {
    await server.close()
  }

  const images = root => new Set(readdirSync(resolve(root, 'images'), { recursive: true })
    .filter(name => /\.(?:avif|gif|jpe?g|png|svg|webp)$/i.test(name))
    .map(name => '/images/' + name.split(sep).join('/')))
  const source = images('frontend/public')
  const built = images(dist)
  const errors = []
  for (const path of new Set([...required, ...source, ...built])) {
    try {
      if (!built.has(path)) throw new Error('构建产物缺图或文件名大小写不符')
      const bytes = readFileSync(dist + path)
      if (source.has(path) && !bytes.equals(readFileSync('frontend/public' + path))) throw new Error('构建文件与原图不同')
      // Stream through all scanlines and GIF frames without keeping a full RGBA copy of the design sheet.
      const image = sharp(bytes, { ...(path.endsWith('.gif') ? { animated: true, limitInputPixels: 600_000_000 } : {}), failOn: 'warning' })
      const meta = await image.metadata()
      if (!meta.width || !meta.height) throw new Error('尺寸无效')
      await image.resize({ width: 32, withoutEnlargement: true }).raw().toBuffer()
    } catch (error) {
      errors.push(path + ' — ' + error.message)
    }
  }
  if (errors.length) throw new Error('图片检查失败\n' + errors.join('\n'))
  console.log(`图片检查通过，已解码 ${built.size} 个构建文件，核对 ${required.size} 个数据引用`)
  return { routes, cards }
}
