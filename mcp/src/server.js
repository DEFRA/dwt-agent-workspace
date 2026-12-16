import { fork } from 'node:child_process'
import { readdirSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const libDir = join(here, '../lib')

/** Versions this server can speak. A known client version is echoed; anything else gets the newest. */
const protocolVersions = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']
const protocolNewest = protocolVersions[0]

/** @type {import('node:child_process').ChildProcess | null} */
let worker = null
let sourceStamp = 0
let inFlight = 0
let nextWorkerId = 1
/** @type {Map<number, { resolve: (value: unknown) => void, reject: (error: Error) => void }>} */
const pending = new Map()
/** Serialise writes to stdout so a reply and a notification cannot interleave. */
let writing = Promise.resolve()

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
 * @param {unknown} payload
 */
function writeStdout (payload) {
  writing = writing.then(() => new Promise((resolvePromise) => {
    process.stdout.write(JSON.stringify(payload) + '\n', () => resolvePromise())
  }))
  return writing
}

/**
 * Newest modified time under mcp/src and mcp/lib.
 * @returns {number}
 */
function newestSource () {
  let newest = 0
  for (const dir of [here, libDir]) {
    newest = Math.max(newest, walk(dir))
  }
  return newest
}

/**
 * @param {string} dir
 * @returns {number}
 */
function walk (dir) {
  let newest = 0
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) newest = Math.max(newest, walk(path))
    else newest = Math.max(newest, statSync(path).mtimeMs)
  }
  return newest
}

function startWorker () {
  const child = fork(join(here, 'worker.js'), [], {
    stdio: ['ignore', 'pipe', 'pipe', 'ipc']
  })
  child.stderr?.on('data', (chunk) => { process.stderr.write(chunk) })
  child.on('message', (message) => {
    if (!message || typeof message !== 'object') return
    const reply = /** @type {{ id?: unknown, result?: unknown, error?: string }} */ (message)
    if (typeof reply.id !== 'number') return
    const waiting = pending.get(reply.id)
    if (!waiting) return
    pending.delete(reply.id)
    if (reply.error) waiting.reject(new Error(reply.error))
    else waiting.resolve(reply.result)
  })
  child.on('exit', () => {
    if (worker !== child) return
    worker = null
    for (const [id, waiting] of pending) {
      pending.delete(id)
      waiting.reject(new Error('Error: the tool worker stopped'))
    }
  })
  worker = child
  sourceStamp = newestSource()
}

function stopWorker () {
  if (!worker) return
  worker.removeAllListeners('exit')
  worker.kill('SIGTERM')
  worker = null
  for (const [id, waiting] of pending) {
    pending.delete(id)
    waiting.reject(new Error('Error: the tool worker was replaced'))
  }
}

/**
 * Reload the worker when source changed and no tool call is running.
 * @param {boolean} notify
 */
function maybeReload (notify) {
  if (inFlight > 0) return
  const stamp = newestSource()
  if (worker && stamp === sourceStamp) return
  const hadWorker = Boolean(worker)
  stopWorker()
  startWorker()
  if (notify && hadWorker) {
    writeStdout({ jsonrpc: '2.0', method: 'notifications/tools/list_changed' })
  }
}

/**
 * @param {string} method
 * @param {Record<string, unknown>} params
 * @returns {Promise<unknown>}
 */
function workerCall (method, params) {
  if (!worker) startWorker()
  const id = nextWorkerId++
  return new Promise((resolvePromise, reject) => {
    pending.set(id, { resolve: resolvePromise, reject })
    worker?.send({ id, method, params })
  })
}

/**
 * @param {{ id?: unknown, method?: string, params?: Record<string, unknown> }} message
 */
async function dispatch (message) {
  const id = message.id
  const method = message.method
  const params = message.params || {}
  if (method === 'initialize') {
    const requested = typeof params.protocolVersion === 'string' ? params.protocolVersion : protocolNewest
    const protocolVersion = protocolVersions.includes(requested) ? requested : protocolNewest
    return ok(id, {
      protocolVersion,
      capabilities: { tools: { listChanged: true } },
      serverInfo: { name: 'dwt-mcp', version: '1.0.0' }
    })
  }
  if (method === 'ping') return ok(id, {})
  if (method === 'tools/list' || method === 'tools/call') {
    if (inFlight === 0) maybeReload(true)
    inFlight += 1
    try {
      const result = await workerCall(method, params)
      return ok(id, result)
    } catch (error) {
      const text = error instanceof Error ? error.message : String(error)
      if (method === 'tools/call') return ok(id, { content: [{ type: 'text', text }], isError: true })
      return fail(id, -32603, text)
    } finally {
      inFlight -= 1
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
    writeStdout(fail(null, -32700, 'Parse error'))
    return
  }
  if (Array.isArray(message) || !message || typeof message !== 'object') {
    writeStdout(fail(null, -32600, 'Expected one JSON-RPC object'))
    return
  }
  const request = /** @type {{ id?: unknown, method?: string, params?: Record<string, unknown> }} */ (message)
  if (request.id === undefined) return
  dispatch(request).then((response) => {
    writeStdout(response)
  }).catch((error) => {
    const text = error instanceof Error ? error.message : String(error)
    process.stderr.write(text + '\n')
    writeStdout(fail(request.id, -32603, 'Internal error'))
  })
}

startWorker()
const input = createInterface({ input: process.stdin })
input.on('line', handleStdioLine)
input.on('close', () => process.exit(0))
