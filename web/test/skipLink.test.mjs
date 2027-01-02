import { test } from 'node:test'
import assert from 'node:assert/strict'
// Node runs the TypeScript source directly (type stripping, no build step),
// so the test exercises the exact module App.tsx imports.
import { skipLinkTarget } from '../src/lib/skipLink.ts'

test('home keeps the #work skip target', () => {
  assert.deepEqual(skipLinkTarget('/'), { href: '#work', label: 'Skip to work' })
})

test('routes without a #work anchor target the page main', () => {
  for (const p of ['/about', '/loglens', '/work/loglens', '/definitely-not-a-page']) {
    assert.deepEqual(skipLinkTarget(p), { href: '#main', label: 'Skip to content' }, p)
  }
})