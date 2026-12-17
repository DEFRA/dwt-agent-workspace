import { pathToFileURL } from 'node:url'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { jira } from '../../lib/atlassian.js'
import { jiraBaseUrl, requireAtlassianEnv } from '../../lib/env.js'
import { fetchReceipt, jiraTicketDir, rejectOutputArg } from '../../lib/tmp.js'
import { commentsText } from './comments.js'
import { epicIssuesText } from './epic-issues.js'
import { ticketText } from './ticket.js'

/**
 * Write parent, linked issues, subtasks, and epic context.
 * Requires ticket.json from fetch-ticket.js.
 * Writes `mcp/.out/jira-tickets/<KEY>/related` and `epic`.
 * @param {string} ticket
 */
export async function relatedTickets (ticket) {
  if (!ticket) throw new Error('Usage: node related-tickets.js DWT-XXXX')
  const outputDir = jiraTicketDir(ticket)
  const ticketJsonPath = join(outputDir, 'ticket.json')
  let ticketJson
  try {
    ticketJson = JSON.parse(readFileSync(ticketJsonPath, 'utf8'))
  } catch {
    throw new Error(`Error: ${ticketJsonPath} not found — run fetch-ticket.js first`)
  }
  requireAtlassianEnv()
  const maxRelated = 10
  const relatedDir = join(outputDir, 'related')
  const epicDir = join(outputDir, 'epic')
  mkdirSync(relatedDir, { recursive: true })
  mkdirSync(epicDir, { recursive: true })
  const saved = []
  const related = []
  const reasons = new Map()
  const addKey = (key, reason) => {
    if (!key || key === 'null' || key === ticket) return
    reasons.set(key, reasons.has(key) ? `${reasons.get(key)}; ${reason}` : reason)
  }
  addKey(ticketJson.fields?.parent?.key, 'parent')
  for (const subtask of ticketJson.fields?.subtasks || []) addKey(subtask.key, 'subtask')
  for (const link of ticketJson.fields?.issuelinks || []) {
    if (link.outwardIssue) addKey(link.outwardIssue.key, `linked (${link.type.outward})`)
    else if (link.inwardIssue) addKey(link.inwardIssue.key, `linked (${link.type.inward})`)
  }
  const agile = await jira('GET', `${jiraBaseUrl()}/rest/agile/1.0/issue/${ticket}`)
  let epicKey = agile?.fields?.epic?.key || ''
  const parentKey = ticketJson.fields?.parent?.key || ''
  if (!epicKey && parentKey) {
    const parent = await jira('GET', `${jiraBaseUrl()}/rest/api/2/issue/${parentKey}?fields=issuetype`)
    if (parent?.fields?.issuetype?.name === 'Epic') epicKey = parentKey
  }
  const fetchedAt = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z')
  const lines = [
    `Related context for ${ticket}`,
    `Fetched: ${fetchedAt}`,
    '',
    epicKey ? `Epic: ${epicKey} (saved under epic/)` : 'Epic: none detected',
    '',
    `Related tickets (full ticket + comments, max ${maxRelated}):`
  ]
  let count = 0
  for (const [key, reason] of reasons) {
    if (count >= maxRelated) {
      lines.push(`  (skipped — max ${maxRelated} reached)`)
      break
    }
    const keyDir = join(relatedDir, key)
    mkdirSync(keyDir, { recursive: true })
    writeFileSync(join(keyDir, 'ticket.txt'), (await ticketText(key, 'full')) + '\n')
    writeFileSync(join(keyDir, 'ticket.json'), (await ticketText(key, 'json')) + '\n')
    writeFileSync(join(keyDir, 'comments.txt'), (await commentsText(key, 'list')) + '\n')
    writeFileSync(join(keyDir, 'comments.json'), (await commentsText(key, 'json')) + '\n')
    saved.push(
      join(keyDir, 'ticket.txt'),
      join(keyDir, 'ticket.json'),
      join(keyDir, 'comments.txt'),
      join(keyDir, 'comments.json')
    )
    related.push({ key, reason })
    lines.push(`  ${key} — ${reason}`)
    count += 1
  }
  if (!count) lines.push('  (none)')
  if (epicKey && epicKey !== ticket) {
    writeFileSync(join(epicDir, 'ticket.txt'), (await ticketText(epicKey, 'full')) + '\n')
    writeFileSync(join(epicDir, 'ticket.json'), (await ticketText(epicKey, 'json')) + '\n')
    writeFileSync(join(epicDir, 'comments.txt'), (await commentsText(epicKey, 'list')) + '\n')
    writeFileSync(join(epicDir, 'comments.json'), (await commentsText(epicKey, 'json')) + '\n')
    saved.push(
      join(epicDir, 'ticket.txt'),
      join(epicDir, 'ticket.json'),
      join(epicDir, 'comments.txt'),
      join(epicDir, 'comments.json')
    )
    try {
      writeFileSync(join(epicDir, 'issues.txt'), (await epicIssuesText(epicKey, 'list')) + '\n')
      writeFileSync(join(epicDir, 'issues.json'), (await epicIssuesText(epicKey, 'json')) + '\n')
    } catch {
      writeFileSync(join(epicDir, 'issues.txt'), 'Could not list epic issues (ticket may not be registered as an epic in Agile API)\n')
      writeFileSync(join(epicDir, 'issues.json'), JSON.stringify({ epic: epicKey, issues: [], total: 0, error: 'Could not list epic issues' }, null, 2) + '\n')
    }
    saved.push(join(epicDir, 'issues.txt'), join(epicDir, 'issues.json'))
    lines.push('', `Epic ${epicKey} saved under epic/ (description, comments, sibling issue list)`)
  }
  const text = lines.join('\n') + '\n'
  const indexText = join(relatedDir, 'index.txt')
  const indexJson = join(relatedDir, 'index.json')
  writeFileSync(indexText, text)
  writeFileSync(indexJson, JSON.stringify({
    ticket,
    fetchedAt,
    epic: epicKey || null,
    related
  }, null, 2) + '\n')
  saved.push(indexText, indexJson)
  return saved
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  Promise.resolve((async (argv) => {
  rejectOutputArg(argv[1] || '')
  const ticket = argv[0] || ''
  const saved = await relatedTickets(ticket)
  console.log(fetchReceipt('related tickets', jiraTicketDir(ticket), saved))
})(process.argv.slice(2))).catch((error) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  })
}
