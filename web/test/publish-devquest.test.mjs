import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { publishDevquest, isExcluded } from '../scripts/publish-devquest.mjs'

function makeFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'devquest-fixture-'))
  const src = path.join(root, 'devquest')
  for (const dir of ['css', 'js', 'assets', 'test']) {
    fs.mkdirSync(path.join(src, dir), { recursive: true })
  }
  fs.writeFileSync(path.join(src, 'landing.html'), '<html>landing</html>')
  fs.writeFileSync(path.join(src, 'aboutme.html'), '<html>about</html>')
  fs.writeFileSync(path.join(src, 'css', 'shared.css'), 'body{}')
  fs.writeFileSync(path.join(src, 'js', 'landing.js'), 'console.log(1)')
  // Real sub-app asset names contain spaces — make sure they survive the copy.
  fs.writeFileSync(path.join(src, 'assets', 'cube sprite.png'), 'png-bytes')
  fs.writeFileSync(path.join(src, 'test', 'e2e.spec.js'), 'test()')
  return { root, src }
}

test('publishDevquest copies the sub-app and maps landing.html -> index.html', (t) => {
  const { root, src } = makeFixture()
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  const dest = path.join(root, 'dist', 'devquest')

  publishDevquest(src, dest)

  const landing = '<html>landing</html>'
  assert.equal(fs.readFileSync(path.join(dest, 'landing.html'), 'utf8'), landing)
  assert.equal(fs.readFileSync(path.join(dest, 'index.html'), 'utf8'), landing)
  assert.equal(fs.readFileSync(path.join(dest, 'aboutme.html'), 'utf8'), '<html>about</html>')
  assert.equal(fs.readFileSync(path.join(dest, 'css', 'shared.css'), 'utf8'), 'body{}')
  assert.equal(fs.readFileSync(path.join(dest, 'js', 'landing.js'), 'utf8'), 'console.log(1)')
  assert.equal(fs.readFileSync(path.join(dest, 'assets', 'cube sprite.png'), 'utf8'), 'png-bytes')
})

test('publishDevquest never publishes test/', (t) => {
  const { root, src } = makeFixture()
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  const dest = path.join(root, 'dist', 'devquest')

  publishDevquest(src, dest)

  assert.ok(!fs.existsSync(path.join(dest, 'test')), 'test/ must not be published')
})

test('publishDevquest fails loudly when the entry document is missing', (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'devquest-fixture-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  const src = path.join(root, 'devquest')
  fs.mkdirSync(src, { recursive: true })

  assert.throws(() => publishDevquest(src, path.join(root, 'dist', 'devquest')), /landing\.html/)
})

test('isExcluded flags top-level test/ but nothing else', () => {
  const src = path.resolve('devquest')
  assert.equal(isExcluded(src, path.join(src, 'test')), true)
  assert.equal(isExcluded(src, path.join(src, 'test', 'e2e.spec.js')), true)
  assert.equal(isExcluded(src, path.join(src, 'landing.html')), false)
  // A file *named* test-ish but not inside the excluded directory is fine.
  assert.equal(isExcluded(src, path.join(src, 'css', 'test.css')), false)
})