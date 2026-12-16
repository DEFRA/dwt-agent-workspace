import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { loadEnvFile } from 'node:process'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '../..')

/**
 * Workspace root, the directory that contains `mcp/`.
 * @returns {string}
 */
export function workspaceRoot () {
  return root
}

/**
 * The `mcp/` directory. The server's `.env`, `.in/`, `.out/`, and `.dockercache/` live here.
 * @returns {string}
 */
export function mcpRoot () {
  return join(root, 'mcp')
}

/**
 * Load `mcp/.env` into `process.env` when the file exists.
 * A variable already set in the environment is left as it is.
 * When the file is missing, the current environment is left as it is.
 */
export function loadWorkspaceEnv () {
  const envFile = join(mcpRoot(), '.env')
  if (!existsSync(envFile)) return
  loadEnvFile(envFile)
}

/**
 * Load `mcp/.env`, then stop when the Atlassian user or token is empty.
 * @param {number} [status]
 */
export function requireAtlassianEnv (status = 1) {
  loadWorkspaceEnv()
  if (!process.env.ATLASSIAN_USER || !process.env.ATLASSIAN_TOKEN) {
    console.error('Error: ATLASSIAN_USER and ATLASSIAN_TOKEN must be set in mcp/.env.')
    console.error('Copy mcp/.env.example to mcp/.env and fill in both values.')
    process.exit(status)
  }
}

/**
 * @returns {string}
 */
export function jiraBaseUrl () {
  return 'https://eaflood.atlassian.net'
}

/**
 * @returns {string}
 */
export function confluenceBaseUrl () {
  return 'https://eaflood.atlassian.net/wiki'
}

/**
 * The person's team inside Digital Waste Tracking, from `DWT_TEAM`.
 * GitHub does not hold these teams. Empty when the variable is unset.
 * @returns {string}
 */
export function dwtTeam () {
  loadWorkspaceEnv()
  return process.env.DWT_TEAM ?? ''
}

/**
 * @param {unknown} json
 * @returns {string | null}
 */
export function errorText (json) {
  if (!json || typeof json !== 'object') return null
  const body = /** @type {{ errorMessages?: string[], errors?: Record<string, string>, message?: string }} */ (json)
  if (Array.isArray(body.errorMessages) && body.errorMessages.length) return body.errorMessages.join('\n')
  if (body.errors && typeof body.errors === 'object') {
    const values = Object.values(body.errors).filter(Boolean)
    if (values.length) return values.join('\n')
  }
  return null
}

/**
 * @param {unknown} json
 */
export function failOnJiraError (json) {
  const message = errorText(json)
  if (message && /** @type {{ errorMessages?: unknown }} */ (json).errorMessages) throw new Error(message)
}

/**
 * Stop when a Confluence error body includes statusCode.
 * @param {unknown} json
 */
export function failOnConfluenceError (json) {
  if (json && typeof json === 'object' && 'statusCode' in json) {
    const body = /** @type {{ message?: string }} */ (json)
    throw new Error(body.message || 'Unknown error')
  }
}

