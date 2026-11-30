import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import type { IncomingMessage, ServerResponse } from 'node:http'

export function readCodexUsage(): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.env.TOKEN_CODEX_BIN || 'codex', ['app-server', '--stdio'], { stdio: ['pipe', 'pipe', 'ignore'] })
    const lines = createInterface({ input: child.stdout })
    let settled = false
    const finish = (error?: Error, value?: unknown) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      lines.close()
      child.kill()
      if (error) reject(error)
      else resolve(value)
    }
    const timer = setTimeout(() => finish(new Error('读取用量超时，请稍后重试')), 45000)
    const send = (message: unknown) => child.stdin.write(JSON.stringify(message) + '\n')
    child.on('error', () => finish(new Error('无法启动 Codex，请确认已安装并登录')))
    child.stdin.on('error', () => finish(new Error('Codex 连接中断，请重试')))
    child.on('exit', () => finish(new Error('Codex 连接已关闭')))
    lines.on('line', line => {
      let response
      try { response = JSON.parse(line) } catch { return }
      if (response.id !== 1 && response.id !== 2) return
      if (response.error) return finish(new Error('无法读取账号用量，请确认 Codex 登录有效'))
      if (response.id === 1) {
        send({ method: 'initialized' })
        send({ id: 2, method: 'account/usage/read', params: {} })
        return
      }
      const buckets = response.result?.dailyUsageBuckets
      if (!Array.isArray(buckets) || buckets.length === 0) return finish(new Error('账号暂未返回每日用量，请稍后重试'))
      const days: Record<string, { total: number; breakdownAvailable: false }> = {}
      for (const row of buckets) {
        const day = typeof row.startDate === 'string' ? row.startDate.slice(0, 10) : ''
        if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isSafeInteger(row.tokens) || row.tokens < 0) {
          return finish(new Error('账号用量格式异常，保留原图表'))
        }
        days[day] = { total: row.tokens, breakdownAvailable: false }
      }
      finish(undefined, { days, source: 'Codex account', timezone: 'Asia/Shanghai', updatedAt: new Date().toISOString() })
    })
    send({ id: 1, method: 'initialize', params: { clientInfo: { name: 'tokenhub', version: '0.1.0' }, capabilities: { experimentalApi: true } } })
  })
}

let inFlight: Promise<unknown> | undefined
export async function handleTokenHubUsage(req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  if (req.method !== 'POST') { res.statusCode = 405; res.end(JSON.stringify({ error: '请通过刷新按钮更新' })); return }
  const origin = req.headers.origin
  if (!origin || origin !== `http://${req.headers.host}` || !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(req.headers.host || '')) {
    res.statusCode = 403; res.end(JSON.stringify({ error: '仅允许本机页面刷新' })); return
  }
  try {
    inFlight ??= readCodexUsage().finally(() => { inFlight = undefined })
    res.end(JSON.stringify(await inFlight))
  } catch (error) {
    res.statusCode = 502
    res.end(JSON.stringify({ error: error instanceof Error ? error.message : '刷新失败，请重试' }))
  }
}
