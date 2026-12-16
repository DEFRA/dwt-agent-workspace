import { join } from 'node:path'
import { mcpRoot } from './env.js'

/**
 * `mcp/.out/`, where fetches are written.
 * @returns {string}
 */
export function outRoot () {
  return join(mcpRoot(), '.out')
}

/**
 * `mcp/.in/`, where drafts for a write are kept.
 * @returns {string}
 */
export function inRoot () {
  return join(mcpRoot(), '.in')
}

/**
 * The unposted comment draft for a ticket.
 * @param {string} ticket
 * @returns {string}
 */
export function jiraCommentDraft (ticket) {
  return join(inRoot(), 'jira-tickets', jiraTicketKey(ticket), 'comment-draft.txt')
}

/**
 * Draft folder for a release. `new` is a release that does not exist yet.
 * @param {string | number} versionId
 * @returns {string}
 */
export function jiraReleaseDraftDir (versionId) {
  const id = String(versionId || '').trim()
  if (id !== 'new' && !/^\d+$/.test(id)) throw new Error(`Error: expected a Jira version id, got '${versionId}'`)
  return join(inRoot(), 'jira-releases', id)
}

/**
 * The one-sentence description draft for a release.
 * @param {string | number} versionId
 * @returns {string}
 */
export function jiraDescriptionDraft (versionId) {
  return join(jiraReleaseDraftDir(versionId), 'description.txt')
}

/**
 * The Release Notes draft for a release.
 * @param {string | number} versionId
 * @returns {string}
 */
export function jiraReleaseNotesDraft (versionId) {
  return join(jiraReleaseDraftDir(versionId), 'release-notes.md')
}

/**
 * The Confluence page body draft. A new page uses the title slug. An update uses the page id.
 * @param {string} pageOrSlug
 * @returns {string}
 */
export function confluenceBodyDraft (pageOrSlug) {
  const name = String(pageOrSlug || '').trim()
  if (!/^\d+$/.test(name) && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) {
    throw new Error(`Error: expected a Confluence page id or title slug, got '${pageOrSlug}'`)
  }
  return join(inRoot(), 'confluence-pages', name, 'body.txt')
}

/**
 * Folder name from a title or query.
 * @param {string} value
 * @returns {string}
 */
export function folderSlug (value) {
  return slug(value)
}

/**
 * `mcp/.dockercache/`, where Compose keeps its cache.
 * @returns {string}
 */
export function dockerCacheRoot () {
  return join(mcpRoot(), '.dockercache')
}

/**
 * Stop when a caller passes a path where a name or id belongs.
 * @param {string} [value]
 */
export function rejectOutputArg (value) {
  if (value && (value.includes('/') || value.startsWith('.'))) {
    throw new Error('Error: this script chooses its folder under mcp/.out/. Do not pass an output directory.')
  }
}

/**
 * @param {string} ticket
 * @returns {string}
 */
export function jiraTicketDir (ticket) {
  return join(outRoot(), 'jira-tickets', jiraTicketKey(ticket))
}

/**
 * @param {string} ticket
 * @returns {string}
 */
function jiraTicketKey (ticket) {
  const key = String(ticket || '').trim().toUpperCase()
  if (!/^[A-Z][A-Z0-9]+-\d+$/.test(key)) throw new Error(`Error: expected a Jira ticket key, got '${ticket}'`)
  return key
}

/**
 * @param {string | number} versionId
 * @returns {string}
 */
export function jiraReleaseDir (versionId) {
  const id = String(versionId || '').trim()
  if (id !== 'new' && !/^\d+$/.test(id)) throw new Error(`Error: expected a Jira version id, got '${versionId}'`)
  return join(outRoot(), 'jira-releases', id)
}

/**
 * @param {string} pageId
 * @returns {string}
 */
export function confluencePageDir (pageId) {
  return join(outRoot(), 'confluence-pages', numericId(pageId, 'Confluence page'))
}

/**
 * @param {string} folderId
 * @returns {string}
 */
export function confluenceFolderDir (folderId) {
  return join(outRoot(), 'confluence-folders', numericId(folderId, 'Confluence folder'))
}

/**
 * @param {string} query
 * @param {string} [spaceKey]
 * @returns {string}
 */
export function confluenceSearchDir (query, spaceKey = '') {
  const name = [slug(query), slug(spaceKey)].filter(Boolean).join('-')
  if (!name) throw new Error('Error: search query is empty')
  return join(outRoot(), 'confluence-searches', name)
}

/**
 * Text for one Confluence search.
 * @param {string} query
 * @param {string} [spaceKey]
 * @returns {string}
 */
export function confluenceSearchFile (query, spaceKey = '') {
  return join(confluenceSearchDir(query, spaceKey), 'search.txt')
}

/**
 * JSON beside the Confluence search text file.
 * @param {string} query
 * @param {string} [spaceKey]
 * @returns {string}
 */
export function confluenceSearchJson (query, spaceKey = '') {
  return join(confluenceSearchDir(query, spaceKey), 'search.json')
}

/**
 * One pull-request version fetch.
 * @param {string} repo
 * @param {string} number
 * @returns {string}
 */
export function pullRequestVersionDir (repo, number) {
  const name = String(repo || '').trim()
  const id = String(number || '').trim()
  if (!/^[A-Za-z0-9._-]+$/.test(name)) throw new Error(`Error: repository name is not valid`)
  if (!/^\d+$/.test(id)) throw new Error(`Error: pull request number must be digits`)
  return join(outRoot(), 'pr-versions', `${name}-${id}`)
}

/**
 * @param {string} kind
 * @param {string} dir
 * @returns {string}
 */
export function fetchedInto (kind, dir) {
  return `Fetched ${kind} into ${dir}`
}

/**
 * @param {string} path
 * @returns {string}
 */
export function savedLine (path) {
  return `Saved: ${path}`
}

/**
 * @param {string} kind
 * @param {string} dir
 * @param {string[]} saved
 * @returns {string}
 */
export function fetchReceipt (kind, dir, saved) {
  return [fetchedInto(kind, dir), ...saved.map(savedLine)].join('\n')
}

/**
 * @param {string} value
 * @param {string} label
 * @returns {string}
 */
function numericId (value, label) {
  const id = String(value || '').trim()
  if (!/^\d+$/.test(id)) throw new Error(`Error: expected a ${label} id, got '${value}'`)
  return id
}

/**
 * @param {string} value
 * @returns {string}
 */
function slug (value) {
  return String(value || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}
