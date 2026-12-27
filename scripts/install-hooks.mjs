import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'

if (existsSync('.git') && !process.env.CI && !process.env.VERCEL) {
  const current = spawnSync('git', ['config', '--get', 'core.hooksPath'], { encoding: 'utf8' }).stdout?.trim()
  if ((current && current !== '.githooks') || (!current && ['pre-commit', 'pre-push'].some(name => existsSync('.git/hooks/' + name)))) {
    console.warn('检测到原有 Git 钩子，未覆盖。请将 .githooks 下的检查接入原钩子。')
  } else {
    execFileSync('git', ['config', '--local', 'as4x.nodePath', process.execPath])
    execFileSync('git', ['config', '--local', 'core.hooksPath', '.githooks'])
  }
}
