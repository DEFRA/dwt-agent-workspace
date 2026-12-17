import { pathToFileURL } from 'node:url'
import { readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { jira } from '../../lib/atlassian.js'
import { errorText, jiraBaseUrl, requireAtlassianEnv } from '../../lib/env.js'
import { jiraCommentDraft, jiraTicketDir, rejectOutputArg } from '../../lib/tmp.js'

/**
 * Post the drafted comment on a Jira issue.
 * @param {string} ticket
 * @returns {Promise<{ id: string, url: string }>}
 */
export async function addComment (ticket) {
  if (!ticket) throw new Error('Usage: node add-comment.js DWTC-354')
  const dir = jiraTicketDir(ticket)
  const key = basename(dir)
  const draftPath = jiraCommentDraft(ticket)
  let body
  try { body = readFileSync(draftPath, 'utf8') } catch { throw new Error(`Error: comment draft not found: ${draftPath}`) }
  if (!body.trim()) throw new Error(`Error: comment draft is empty: ${draftPath}`)
  requireAtlassianEnv()
  const response = await jira('POST', `${jiraBaseUrl()}/rest/api/2/issue/${key}/comment`, { body })
  const message = errorText(response)
  if (message) throw new Error(`Error: ${message}`)
  if (!response?.id) throw new Error('Error: Jira did not return a comment id')
  const url = `${jiraBaseUrl()}/browse/${key}?focusedCommentId=${response.id}`
  console.log(`Posted comment ${response.id} on ${key}`)
  console.log(`URL: ${url}`)
  return { id: String(response.id), url }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  Promise.resolve((async (argv) => {
    rejectOutputArg(argv[1] || '')
    await addComment(argv[0] || '')
  })(process.argv.slice(2))).catch((error) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  })
}
