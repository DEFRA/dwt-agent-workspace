import { readFileSync } from 'node:fs'
import outmatch from 'outmatch'
import toml from 'toml'

const configPath = '/app/config.toml'

/**
 * @param {'allow' | 'deny'} permission
 * @param {string} [agentMessage]
 * @returns {void}
 */
function reply(permission, agentMessage) {
  const body = { permission }
  if (agentMessage) body.agent_message = agentMessage
  process.stdout.write(JSON.stringify(body))
}

/**
 * @param {Error & { location?: { start: { line: number, column: number } } }} error
 * @returns {string}
 */
function failure(error) {
  const at = error.location?.start
  if (at) return `line ${at.line}, column ${at.column}: ${error.message}`
  return error.message
}

/**
 * @param {string} pattern
 * @param {string} value
 * @param {boolean} file
 * @returns {boolean}
 */
function matches(pattern, value, file) {
  const separator = file ? '/' : false
  return outmatch(pattern, { separator, excludeDot: false })(value)
}

/**
 * @param {object} event
 * @returns {{ tool: string, value: string } | undefined}
 */
function subject(event) {
  const name = event.tool_name
  if (name === 'Write' || name === 'StrReplace' || name === 'Edit') {
    const input = event.tool_input
    return { tool: 'edit', value: input.file_path ?? input.path }
  }
  if (event.file_path) return { tool: 'read', value: event.file_path }
  if (event.command) return { tool: 'bash', value: event.command }
}

/**
 * @param {{ action: string, tool: string, pattern: string }[]} rules
 * @param {string} tool
 * @param {string} value
 * @returns {string | undefined}
 */
function deniedBy(rules, tool, value) {
  const file = tool !== 'bash'
  for (const rule of rules) {
    if (rule.action !== 'deny' || rule.tool !== tool) continue
    if (matches(rule.pattern, value, file)) return `${rule.tool} ${rule.pattern}`
  }
}

const event = JSON.parse(readFileSync(0, 'utf8'))

let rules
try {
  rules = toml.parse(readFileSync(configPath, 'utf8')).permission.rules
} catch (error) {
  reply('deny', failure(error))
  process.exit(0)
}

const call = subject(event)
if (call && call.tool === 'bash' && event.sandbox !== true) {
  reply('deny', 'Blocked: this command would run outside the sandbox.')
  process.exit(0)
}
const rule = call && deniedBy(rules, call.tool, call.value)
reply(rule ? 'deny' : 'allow', rule)
