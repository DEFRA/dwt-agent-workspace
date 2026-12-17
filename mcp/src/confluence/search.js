import { pathToFileURL } from 'node:url'
import { mkdirSync, writeFileSync } from 'node:fs'
import { atlassianJson } from '../../lib/atlassian.js'
import { confluenceBaseUrl, requireAtlassianEnv } from '../../lib/env.js'
import { confluenceSearchDir, confluenceSearchFile, confluenceSearchJson, fetchReceipt } from '../../lib/tmp.js'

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
 * Search Confluence pages.
 * @param {string[]} argv
 * @returns {Promise<string>}
 */
export async function searchText (argv) {
  const query = argv[0]
  const spaceKey = argv[1] || ''
  const format = argv[2] || 'list'
  if (!query) throw new Error('Usage: node search.js "query" [space_key] [format]')
  const response = await searchResponse(query, spaceKey)
  if (format === 'json') return JSON.stringify(response, null, 2)
  return searchList(query, spaceKey, response)
}

/**
 * @param {string} query
 * @param {string} spaceKey
 * @returns {Promise<object>}
 */
async function searchResponse (query, spaceKey) {
  requireAtlassianEnv()
  const escaped = query.replaceAll('"', '\\"')
  const cql = spaceKey
    ? `type=page AND space="${spaceKey}" AND (title~"${escaped}" OR text~"${escaped}")`
    : `type=page AND (title~"${escaped}" OR text~"${escaped}")`
  const params = new URLSearchParams({
    cql,
    limit: '25',
    expand: 'space,version'
  })
  const response = await atlassianJson(`${confluenceBaseUrl()}/rest/api/content/search?${params}`)
  if (response?.statusCode) throw new Error(response.message || 'Unknown error')
  return response
}

/**
 * @param {string} query
 * @param {string} spaceKey
 * @param {object} response
 * @returns {string}
 */
function searchList (query, spaceKey, response) {
  const base = confluenceBaseUrl()
  const rows = (response.results || []).map((page) => `${page.id}\t${page.space.key}\t${page.title}\t${base}/spaces/${page.space.key}/pages/${page.id}`)
  const where = spaceKey ? ` in space ${spaceKey}` : ''
  return [`=== Confluence search: "${query}"${where} (${response.size} results) ===`, columns(rows)].join('\n')
}

/**
 * Write one Confluence search into `mcp/.out/confluence-searches/<slug>/`.
 * @param {string[]} argv
 */
export async function fetchSearch (argv) {
  const query = argv[0] || ''
  const spaceKey = argv[1] || ''
  const dir = confluenceSearchDir(query, spaceKey)
  mkdirSync(dir, { recursive: true })
  const textPath = confluenceSearchFile(query, spaceKey)
  const jsonPath = confluenceSearchJson(query, spaceKey)
  if (!query) throw new Error('Usage: node search.js "query" [space_key] [format]')
  const response = await searchResponse(query, spaceKey)
  const text = searchList(query, spaceKey, response)
  writeFileSync(textPath, text.endsWith('\n') ? text : `${text}\n`)
  writeFileSync(jsonPath, JSON.stringify(response, null, 2) + '\n')
  console.log(fetchReceipt('search', dir, [textPath, jsonPath]))
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  Promise.resolve(fetchSearch(process.argv.slice(2))).catch((error) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  })
}
