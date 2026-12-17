import { callTool, tools } from './tools.js'

/**
 * @param {{ id?: unknown, method?: string, params?: Record<string, unknown> }} message
 */
async function handle (message) {
  if (message.method === 'tools/list') return { tools }
  if (message.method === 'tools/call') {
    const params = message.params || {}
    const name = typeof params.name === 'string' ? params.name : ''
    const args = params.arguments && typeof params.arguments === 'object'
      ? /** @type {Record<string, unknown>} */ (params.arguments)
      : {}
    try {
      const text = await callTool(name, args)
      return { content: [{ type: 'text', text }] }
    } catch (error) {
      const text = error instanceof Error ? error.message : String(error)
      return { content: [{ type: 'text', text }], isError: true }
    }
  }
  throw new Error(`Error: unknown worker method ${message.method || ''}`)
}

process.on('message', (message) => {
  if (!message || typeof message !== 'object') return
  const request = /** @type {{ id?: unknown, method?: string, params?: Record<string, unknown> }} */ (message)
  handle(request).then((result) => {
    process.send?.({ id: request.id, result })
  }).catch((error) => {
    const text = error instanceof Error ? error.message : String(error)
    process.send?.({ id: request.id, error: text })
  })
})
