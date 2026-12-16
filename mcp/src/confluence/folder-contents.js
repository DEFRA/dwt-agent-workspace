import { pathToFileURL } from 'node:url'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { atlassianJson } from '../../lib/atlassian.js'
import { confluenceBaseUrl, requireAtlassianEnv } from '../../lib/env.js'
import { confluenceFolderDir, fetchReceipt, rejectOutputArg } from '../../lib/tmp.js'
import { pageText } from './page.js'
import { resolveContentId } from './resolve-content-id.js'

function columns (lines) {
  const rows = lines.filter((line) => line !== '').map((line) => line.split('\t'))
  const widths = []
  for (const row of rows) {
    row.forEach((cell, index) => {
      widths[index] = Math.max(widths[index] || 0, cell.length)
    })
  }
  return rows.map((row) => row.map((cell, index) => {
    if (index === row.length - 1) return cell
    return cell.padEnd(widths[index])
  }).join('  ')).join('\n')
}

/**
 * Write a Confluence folder and the pages inside it.
 * Writes `mcp/.out/confluence-folders/<id>/`.
 * @param {string} folderInput
 */
export async function folderContents (folderInput) {
  if (!folderInput) throw new Error('Usage: node folder-contents.js FOLDER_ID_OR_URL')
  requireAtlassianEnv()
  const base = confluenceBaseUrl()
  const maxPages = 50
  const folderId = resolveContentId(folderInput)
  const outputDir = confluenceFolderDir(folderId)
  const pagesDir = join(outputDir, 'pages')
  mkdirSync(pagesDir, { recursive: true })
  const folder = await atlassianJson(`${base}/rest/api/content/${folderId}?expand=space,version,ancestors`)
  if (folder?.statusCode) throw new Error(folder.message || 'Unknown error')
  if (folder.type !== 'folder' && folder.type !== 'page') {
    console.error(`Warning: content type is '${folder.type}' (expected folder or page)`)
  }
  const saved = [join(outputDir, 'folder.txt'), join(outputDir, 'folder.json')]
  writeFileSync(saved[1], JSON.stringify(folder, null, 2) + '\n')
  const folderLines = [
    `=== Folder ${folderId} ===`,
    `Title: ${folder.title}`,
    `Type: ${folder.type}`,
    `Space: ${folder.space.key}`,
    `URL: ${base}/spaces/${folder.space.key}/folder/${folder.id}`
  ]
  if (folder.ancestors?.length) {
    folderLines.push('', '=== Folder hierarchy ===', columns(folder.ancestors.map((item) => `${item.id}\t${item.title}`)))
  }
  writeFileSync(saved[0], folderLines.join('\n') + '\n')
  const pages = []
  let start = 0
  let lastBatch = 0
  while (pages.length < maxPages) {
    const limit = Math.min(50, maxPages - pages.length)
    const response = await atlassianJson(`${base}/rest/api/content/${folderId}/child/page?start=${start}&limit=${limit}&expand=page`)
    if (response?.statusCode) throw new Error(response.message || 'Unknown error')
    const batch = response.results || []
    pages.push(...batch)
    start += batch.length
    lastBatch = batch.length
    if (!batch.length) break
  }
  let truncated = false
  if (pages.length >= maxPages && lastBatch > 0) {
    const probe = await atlassianJson(`${base}/rest/api/content/${folderId}/child/page?start=${pages.length}&limit=1`)
    if ((probe.results || []).length) truncated = true
  }
  const fetchedAt = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z')
  const index = [
    `Pages in folder ${folderId}`,
    `Fetched: ${fetchedAt}`,
    `Total fetched: ${pages.length} (max ${maxPages})`,
    truncated ? 'WARNING: Folder has more pages than fetched.' : '',
    ''
  ].filter((line, item, all) => line !== '' || item === all.length - 1)
  if (!pages.length) index.push('  (no pages in folder)')
  const listed = []
  for (const page of pages) {
    const pageDir = join(pagesDir, page.id)
    mkdirSync(pageDir, { recursive: true })
    const textPath = join(pageDir, 'page.txt')
    const jsonPath = join(pageDir, 'page.json')
    writeFileSync(textPath, (await pageText(page.id, 'full')) + '\n')
    writeFileSync(jsonPath, (await pageText(page.id, 'json')) + '\n')
    saved.push(textPath, jsonPath)
    listed.push({ id: page.id, title: page.title })
    index.push(`  ${page.id} — ${page.title}`)
  }
  const indexText = join(pagesDir, 'index.txt')
  const indexJson = join(pagesDir, 'index.json')
  writeFileSync(indexText, index.join('\n') + '\n')
  writeFileSync(indexJson, JSON.stringify({ folderId, fetchedAt, truncated, pages: listed }, null, 2) + '\n')
  saved.push(indexText, indexJson)
  console.log(fetchReceipt('folder', outputDir, saved))
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  Promise.resolve((async (argv) => {
  rejectOutputArg(argv[1] || '')
  await folderContents(argv[0] || '')
})(process.argv.slice(2))).catch((error) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  })
}
