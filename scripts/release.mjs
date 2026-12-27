import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const mode = process.argv[2]

function check(cwd) {
  const run = (...args) => execFileSync(process.execPath, args, { cwd, stdio: 'inherit' })
  run('--test', 'scripts/test.mjs')
  run('node_modules/typescript/bin/tsc', '--noEmit')
  run('node_modules/typescript/bin/tsc', '-p', 'tsconfig.node.json', '--noEmit')
  run('node_modules/vite/bin/vite.js', 'build', 'frontend', '--config', 'frontend/vite.config.ts')
  run('scripts/check-render.mjs')
}

// Never let an untracked local image or an old dist file mask a broken release.
function checkTree(tree) {
  const temp = mkdtempSync(join(tmpdir(), 'as4x-release-'))
  try {
    console.log('检查 Git 快照', tree)
    const archive = join(temp, 'source.tar')
    git('archive', '--format=tar', '-o', archive, tree, '--', '.', ':(exclude)output', ':(exclude)tmp', ':(exclude).env*')
    execFileSync('tar', ['-xf', archive, '-C', temp])
    for (const folder of ['node_modules', 'frontend/prototype/astryx/node_modules']) {
      symlinkSync(resolve(folder), join(temp, folder), 'junction')
    }
    if (!existsSync(join(temp, 'scripts/check-render.mjs'))) {
      throw new Error('快照中缺少发布检查脚本，请将 scripts/ 和相关依赖清单一起提交')
    }
    check(temp)
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
}

if (!mode) check(process.cwd())
else if (mode === 'pre-commit') checkTree(git('write-tree'))
else if (mode === 'pre-push') {
  const trees = new Set()
  for (const line of readFileSync(0, 'utf8').split('\n')) {
    if (!line.trim()) continue
    const [, sha] = line.split(' ')
    if (/^0+$/.test(sha)) continue // deleting a ref
    if (!/^[a-f0-9]{40,64}$/.test(sha)) throw new Error('无效的推送记录')
    trees.add(git('rev-parse', '--verify', sha + '^{tree}'))
  }
  for (const tree of trees) checkTree(tree)
} else throw new Error('未知检查阶段 ' + mode)
