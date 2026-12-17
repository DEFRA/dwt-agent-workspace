import { pathToFileURL } from 'node:url'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { atlassianBytes, jira } from '../../lib/atlassian.js'
import { jiraBaseUrl, requireAtlassianEnv } from '../../lib/env.js'
import { fetchReceipt, jiraTicketDir, rejectOutputArg } from '../../lib/tmp.js'

/**
 * Download the attachments on a Jira issue into `mcp/.out/jira-tickets/<KEY>/attachments`.
 * @param {string} ticket
 */
export async function downloadAttachments (ticket) {
  if (!ticket) throw new Error('Usage: node attachments.js DWT-XXXX')
  requireAtlassianEnv()
  const dir = join(jiraTicketDir(ticket), 'attachments')
  const issue = await jira('GET', `${jiraBaseUrl()}/rest/api/2/issue/${ticket}?fields=attachment`)
  if (issue?.errorMessages) throw new Error(issue.errorMessages.join('\n'))
  const attachments = issue.fields?.attachment || []
  mkdirSync(dir, { recursive: true })
  const saved = []
  const files = []
  for (const attachment of attachments) {
    const outputPath = join(dir, attachment.filename)
    writeFileSync(outputPath, await atlassianBytes(attachment.content))
    saved.push(outputPath)
    files.push({ filename: attachment.filename, path: outputPath })
  }
  const textPath = join(dir, 'index.txt')
  const jsonPath = join(dir, 'index.json')
  const lines = [
    `Attachments for ${ticket}`,
    `Fetched: ${new Date().toISOString().replace(/\.\d{3}Z$/, 'Z')}`,
    `Count: ${files.length}`,
    '',
    files.length ? files.map((file) => file.filename).join('\n') : '(none)'
  ]
  writeFileSync(textPath, `${lines.join('\n')}\n`)
  writeFileSync(jsonPath, JSON.stringify({ ticket, attachments: files }, null, 2) + '\n')
  saved.push(textPath, jsonPath)
  return saved
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  Promise.resolve((async (argv) => {
  rejectOutputArg(argv[1] || '')
  const ticket = argv[0] || ''
  const saved = await downloadAttachments(ticket)
  console.log(fetchReceipt('attachments', join(jiraTicketDir(ticket), 'attachments'), saved))
})(process.argv.slice(2))).catch((error) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  })
}
