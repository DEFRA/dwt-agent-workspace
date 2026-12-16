import { pathToFileURL } from 'node:url'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { jira } from '../../lib/atlassian.js'
import { jiraBaseUrl, requireAtlassianEnv } from '../../lib/env.js'
import { fetchReceipt, jiraReleaseDir, rejectOutputArg } from '../../lib/tmp.js'
import { resolveVersion } from './release-sections.js'

/**
 * Write Related work links for a fix version.
 * @param {string} input
 * @param {string} [versionName]
 */
export async function releaseRelatedWork (input, versionName = '') {
  if (!input) throw new Error('Usage: node release-related-work.js <version_id_or_url> [version_name]')
  requireAtlassianEnv()
  const versionId = await resolveVersion(input, versionName)
  const outputDir = jiraReleaseDir(versionId)
  mkdirSync(outputDir, { recursive: true })
  const version = await jira('GET', `${jiraBaseUrl()}/rest/api/2/version/${versionId}`)
  if (version?.errorMessages) throw new Error(`Error: ${version.errorMessages.join('\n')}`)
  const related = await jira('GET', `${jiraBaseUrl()}/rest/api/3/version/${versionId}/relatedwork`)
  if (related?.statusCode) throw new Error(`Error: ${related.message || 'Failed to fetch related work'}`)
  if (!Array.isArray(related)) throw new Error('Error: related work response was not a list')
  const lines = related.map((item) => `- ${item.title || '(untitled)'} [${item.category || 'Uncategorised'}]\n  ${item.url || item.issueId || ''}`)
  const text = [
    '=== Related work ===',
    `Version: ${version.name} (${versionId})`,
    `Count: ${related.length}`,
    '',
    related.length ? lines.join('\n') : 'No related work.',
    ''
  ].join('\n')
  const textPath = join(outputDir, 'related-work.txt')
  const jsonPath = join(outputDir, 'related-work.json')
  writeFileSync(textPath, text)
  writeFileSync(jsonPath, JSON.stringify({
    versionId: String(versionId),
    versionName: version.name,
    total: related.length,
    relatedWork: related
  }, null, 2) + '\n')
  return [textPath, jsonPath]
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  Promise.resolve((async (argv) => {
  if (!argv[0] || argv.length > 2) throw new Error('Usage: node release-related-work.js <version_id_or_url> [version_name]')
  rejectOutputArg(argv[1] || '')
  const saved = await releaseRelatedWork(argv[0], argv[1] || '')
  console.log(fetchReceipt('release', dirname(saved[0]), saved))
})(process.argv.slice(2))).catch((error) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  })
}
