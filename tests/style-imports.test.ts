import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

test('local styles imported by the site and project pages exist and are nonempty', () => {
  const visited = new Set<string>()
  function check(file: URL) {
    if (visited.has(file.href)) return
    visited.add(file.href)
    const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    assert.ok(css.trim(), file.pathname)
    for (const [, path] of css.matchAll(/@import\s+['"](\.[^'"]+\.css)['"]/g)) {
      check(new URL(path, file))
    }
  }
  check(new URL('../frontend/src/index.css', import.meta.url))
  check(new URL('../frontend/src/styles/project.css', import.meta.url))
})
