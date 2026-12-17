import { pathToFileURL } from 'node:url'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fetchReceipt, jiraTicketDir } from '../../lib/tmp.js'
import { downloadAttachments } from './attachments.js'
import { commentsText } from './comments.js'
import { githubDev } from './github-dev.js'
import { relatedTickets } from './related-tickets.js'
import { ticketText } from './ticket.js'

/**
 * Fetch one Jira ticket into `mcp/.out/jira-tickets/<KEY>/`.
 * @param {string} ticket
 */
export async function fetchTicket (ticket) {
  if (!ticket) throw new Error('Usage: node fetch-ticket.js DWT-XXXX')
  const dir = jiraTicketDir(ticket)
  mkdirSync(dir, { recursive: true })
  const saved = []
  const write = (name, text) => {
    const path = join(dir, name)
    writeFileSync(path, text.endsWith('\n') ? text : `${text}\n`)
    saved.push(path)
  }
  write('ticket.txt', await ticketText(ticket, 'full'))
  write('ticket.json', await ticketText(ticket, 'json'))
  write('comments.txt', await commentsText(ticket, 'list'))
  write('comments.json', await commentsText(ticket, 'json'))
  saved.push(...await downloadAttachments(ticket))
  saved.push(...await githubDev(ticket))
  saved.push(...await relatedTickets(ticket))
  console.log(fetchReceipt('ticket', dir, saved))
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  Promise.resolve(fetchTicket(process.argv[2] || '')).catch((error) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  })
}
