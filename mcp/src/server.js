import { createInterface } from 'node:readline'
import { callTool, tools } from './tools.js'

const protocolFallback = '2024-11-05'

/**
 * @param {unknown} id
 * @param {unknown} result
 */
function ok (id, result) {
  return { jsonrpc: '2.0', id, result }
}

/**
 * @param {unknown} id
 * @param {number} code
 * @param {string} message
 */
function fail (id, code, message) {
  return { jsonrpc: '2.0', id, error: { code, message } }
}

/**
 * @param {{ id?: unknown, method?: string, params?: Record<string, unknown> }} message
 */
async function dispatch (message) {
  const id = message.id
  const method = message.method
  const params = message.params || {}
  if (method === 'initialize') {
    const requested = typeof params.protocolVersion === 'string' ? params.protocolVersion : protocolFallback
    return ok(id, {
      protocolVersion: requested,
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: 'dwt-mcp', version: '1.0.0' }
    })
  }
  if (method === 'ping') return ok(id, {})
  if (method === 'tools/list') return ok(id, { tools })
  if (method === 'tools/call') {
    const name = typeof params.name === 'string' ? params.name : ''
    const args = params.arguments && typeof params.arguments === 'object' ? /** @type {Record<string, unknown>} */ (params.arguments) : {}
    try {
      const text = await callTool(name, args)
      return ok(id, { content: [{ type: 'text', text }] })
    } catch (error) {
      const text = error instanceof Error ? error.message : String(error)
      return ok(id, { content: [{ type: 'text', text }], isError: true })
    }
  }
  return fail(id, -32601, `Method not found: ${method || ''}`)
}

/**
 * @param {string} line
 */
function handleStdioLine (line) {
  const trimmed = line.trim()
  if (!trimmed) return
  /** @type {unknown} */
  let message
  try {
    message = JSON.parse(trimmed)
  } catch {
    process.stdout.write(JSON.stringify(fail(null, -32700, 'Parse error')) + '\n')
    return
  }
  if (Array.isArray(message) || !message || typeof message !== 'object') {
    process.stdout.write(JSON.stringify(fail(null, -32600, 'Expected one JSON-RPC object')) + '\n')
    return
  }
  const request = /** @type {{ id?: unknown, method?: string, params?: Record<string, unknown> }} */ (message)
  if (request.id === undefined) return
  dispatch(request).then((response) => {
    process.stdout.write(JSON.stringify(response) + '\n')
  }).catch((error) => {
    const text = error instanceof Error ? error.message : String(error)
    process.stderr.write(text + '\n')
    process.stdout.write(JSON.stringify(fail(request.id, -32603, 'Internal error')) + '\n')
  })
}

const input = createInterface({ input: process.stdin })
input.on('line', handleStdioLine)
input.on('close', () => process.exit(0))
