/**
 * Copies the DevQuest static sub-app from the repo root into the Pages build.
 *
 * devquest/ is plain static HTML — no bundler step — so build:pages copies it
 * wholesale (excluding test/, which is development-only) and maps the
 * landing.html entry to index.html so /devquest/ resolves like any other
 * directory. Kept as a Node script rather than shell so the exclusion and
 * entry rules are unit-testable: web/test/publish-devquest.test.mjs.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

/** Sub-app source at the repo root; the old nginx served this same directory. */
export const DEVQUEST_SOURCE = path.join(repoRoot, 'devquest')

/** Top-level entries never published (dev-only material). */
export const DEVQUEST_EXCLUDES = ['test']

/** The sub-app's entry document; the build copies it to index.html too. */
export const DEVQUEST_ENTRY = 'landing.html'

/** True when candidatePath sits inside a top-level excluded entry. */
export function isExcluded(sourceRoot, candidatePath) {
  const rel = path.relative(sourceRoot, candidatePath)
  if (rel === '') return false
  return DEVQUEST_EXCLUDES.includes(rel.split(path.sep)[0])
}

export function publishDevquest(
  source = DEVQUEST_SOURCE,
  dest = path.join(repoRoot, 'web', 'dist', 'devquest'),
) {
  if (!fs.existsSync(path.join(source, DEVQUEST_ENTRY))) {
    throw new Error(`DevQuest source missing ${DEVQUEST_ENTRY}: ${source}`)
  }
  fs.rmSync(dest, { recursive: true, force: true })
  fs.cpSync(source, dest, {
    recursive: true,
    filter: (src) => !isExcluded(source, src),
  })
  fs.copyFileSync(path.join(dest, DEVQUEST_ENTRY), path.join(dest, 'index.html'))
  return dest
}

// CLI entry — invoked by build:pages; importable (side-effect-free) for tests.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dest = publishDevquest()
  console.log(
    `[publish-devquest] devquest/ -> ${path.relative(repoRoot, dest).split(path.sep).join('/')}` +
      ` (excluded: ${DEVQUEST_EXCLUDES.join(', ')}; entry: ${DEVQUEST_ENTRY} -> index.html)`,
  )
}