import { pathToFileURL } from 'node:url'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { atlassianJson } from '../../lib/atlassian.js'
import { confluenceBaseUrl, requireAtlassianEnv } from '../../lib/env.js'
import { confluencePageDir, fetchReceipt, rejectOutputArg } from '../../lib/tmp.js'
import { pageText } from './page.js'

/**
 * Write child pages under a Confluence page.
 * Writes `mcp/.out/confluence-pages/<id>/children`.
 * @param {string} pageId
 */
export async function childPages (pageId) {
  if (!pageId) throw new Error('Usage: node child-pages.js PAGE_ID')
  requireAtlassianEnv()
  const maxChildren = '10'
  const childrenDir = join(confluencePageDir(pageId), 'children')
  mkdirSync(childrenDir, { recursive: true })
  const response = await atlassianJson(`${confluenceBaseUrl()}/rest/api/content/${pageId}/child/page?limit=${maxChildren}&expand=page`)
  if (response?.statusCode) throw new Error(response.message || 'Unknown error')
  const results = response.results || []
  const saved = []
  const children = []
  const fetchedAt = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z')
  const lines = [
    `Child pages for Confluence page ${pageId}`,
    `Fetched: ${fetchedAt}`,
    '',
    `Child pages (full content, max ${maxChildren}):`
  ]
  if (!results.length) lines.push('  (none)')
  for (const child of results) {
    const childDir = join(childrenDir, child.id)
    mkdirSync(childDir, { recursive: true })
    const textPath = join(childDir, 'page.txt')
    const jsonPath = join(childDir, 'page.json')
    writeFileSync(textPath, (await pageText(child.id, 'full')) + '\n')
    writeFileSync(jsonPath, (await pageText(child.id, 'json')) + '\n')
    saved.push(textPath, jsonPath)
    children.push({ id: child.id, title: child.title })
    lines.push(`  ${child.id} — ${child.title}`)
  }
  const textPath = join(childrenDir, 'index.txt')
  const jsonPath = join(childrenDir, 'index.json')
  writeFileSync(textPath, lines.join('\n') + '\n')
  writeFileSync(jsonPath, JSON.stringify({ pageId, fetchedAt, children }, null, 2) + '\n')
  saved.push(textPath, jsonPath)
  return saved
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  Promise.resolve((async (argv) => {
  rejectOutputArg(argv[1] || '')
  const pageId = argv[0] || ''
  const saved = await childPages(pageId)
  console.log(fetchReceipt('child pages', join(confluencePageDir(pageId), 'children'), saved))
})(process.argv.slice(2))).catch((error) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  })
}
