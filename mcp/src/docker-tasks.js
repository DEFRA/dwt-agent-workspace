import { spawn } from 'node:child_process'
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { join, relative, isAbsolute } from 'node:path'

const reposRoot = '/workspace/repos'
const outputLimit = 80_000
const upTimeoutMs = 30 * 60 * 1000

const composeFiles = new Set(['compose.yaml', 'compose.yml', 'docker-compose.yml'])
const gridRepo = 'digital-waste-tracking-fe-uat'
const gridFile = 'compose.yml'
const gridService = 'selenium-chrome'

/** Repositories whose image entrypoint is ./entrypoint.sh. Other repos have no test task. */
const testRepos = new Set([
  'digital-waste-tracking-uat',
  'digital-waste-tracking-fe-uat',
  'dwt-perf-tests'
])

/** Source .env, then env.sh, when each file exists. env.sh wins when both set a name. */
const entryCommand = 'if [ -f .env ]; then set -a; . ./.env; set +a; fi; if [ -f env.sh ]; then set -a; . ./env.sh; set +a; fi; exec ./entrypoint.sh'

/**
 * @param {Record<string, unknown>} args
 * @returns {Promise<string>}
 */
export function dockerServiceStart (args) {
  return runService(args, ['up', '-d', '--wait', ...upFlags(args)], upTimeoutMs)
}

/**
 * @param {Record<string, unknown>} args
 * @returns {Promise<string>}
 */
export function dockerServicePull (args) {
  return runService(args, ['pull', ...serviceNames(args.services)], upTimeoutMs)
}

/**
 * @param {Record<string, unknown>} args
 * @returns {Promise<string>}
 */
export function dockerServiceStop (args) {
  return runService(args, ['down'], upTimeoutMs)
}

/**
 * @param {Record<string, unknown>} args
 * @returns {Promise<string>}
 */
export function dockerServiceStatus (args) {
  return runService(args, ['ps'], 120_000)
}

/**
 * @param {Record<string, unknown>} args
 * @returns {Promise<string>}
 */
export function dockerServiceLogs (args) {
  return runService(args, ['logs', '--tail', '200'], 120_000)
}

/**
 * @param {Record<string, unknown>} args
 * @returns {Promise<string>}
 */
export async function dockerTestStart (args) {
  const repo = testRepo(args.repo)
  const name = testContainerName(repo)
  if (await containerExists(name)) {
    throw new Error(`Error: ${name} already exists. Stop it before starting again.`)
  }
  const repoDir = repoPath(repo)
  if (!existsSync(join(repoDir, 'Dockerfile'))) throw new Error(`Error: ${repo} has no Dockerfile`)
  if (!existsSync(join(repoDir, 'entrypoint.sh'))) throw new Error(`Error: ${repo} has no entrypoint.sh`)
  const hostRepos = await hostReposPath()
  const hostDir = join(hostRepos, repo)
  const commands = []
  const built = await runTracked(commands, sibling(hostRepos, hostDir, ['build', '-q', '.']), upTimeoutMs, true)
  const image = built.trim().split('\n').pop()
  if (!image) throw new Error(shown(commands, `Error: docker build did not print an image id for ${repo}`))
  const workdir = await imageWorkdir(commands, hostRepos, hostDir, image)
  const output = await runTracked(commands, sibling(hostRepos, hostDir, [
    'run', '-d',
    '--name', name,
    '--network', 'host',
    ...envMounts(repoDir, hostDir, workdir),
    '--entrypoint', 'sh',
    image,
    '-c',
    entryCommand
  ]), upTimeoutMs)
  return shown(commands, output)
}

/**
 * @param {Record<string, unknown>} args
 * @returns {Promise<string>}
 */
export function dockerTestStop (args) {
  const repo = testRepo(args.repo)
  return runTest(repo, ['rm', '-f', testContainerName(repo)])
}

/**
 * @param {Record<string, unknown>} args
 * @returns {Promise<string>}
 */
export function dockerTestStatus (args) {
  const repo = testRepo(args.repo)
  const name = testContainerName(repo)
  return runTest(repo, ['ps', '-a', '--filter', `name=^/${name}$`])
}

/**
 * @param {Record<string, unknown>} args
 * @returns {Promise<string>}
 */
export function dockerTestLogs (args) {
  const repo = testRepo(args.repo)
  return runTest(repo, ['logs', '--tail', '200', testContainerName(repo)])
}

/**
 * @param {Record<string, unknown>} args
 * @returns {Promise<string>}
 */
export async function dockerGridStart (args) {
  const network = gridNetwork(args.network)
  const repoDir = repoPath(gridRepo)
  if (!existsSync(join(repoDir, gridFile))) throw new Error(`Error: ${gridRepo} has no ${gridFile}`)
  const hostRepos = await hostReposPath()
  const hostDir = join(hostRepos, gridRepo)
  if (await gridRunning(hostRepos, hostDir)) {
    throw new Error(`Error: ${gridService} is already running. Stop it before starting again.`)
  }
  const commands = []
  await runTracked(commands, gridArgs(hostRepos, hostDir, ['up', '-d', '--wait', gridService]), upTimeoutMs)
  if (!network) return shown(commands, '')
  const container = await gridContainer(hostRepos, hostDir)
  if (!container) throw new Error(shown(commands, `Error: ${gridService} did not start`))
  try {
    await runTracked(commands, sibling(hostRepos, hostDir, ['network', 'connect', network, container]), 120_000)
  } catch (error) {
    await run(gridArgs(hostRepos, hostDir, ['rm', '-sf', gridService]), upTimeoutMs).catch(() => {})
    throw error
  }
  return shown(commands, '')
}

/**
 * @returns {Promise<string>}
 */
export function dockerGridStop () {
  return gridShown(['rm', '-sf', gridService])
}

/**
 * @returns {Promise<string>}
 */
export function dockerGridStatus () {
  return gridShown(['ps', '-a', gridService])
}

/**
 * @returns {Promise<string>}
 */
export function dockerGridLogs () {
  return gridShown(['logs', '--tail', '200', gridService])
}

/**
 * @param {string[][]} commands
 * @param {string} hostRepos
 * @param {string} hostDir
 * @param {string} image
 */
async function imageWorkdir (commands, hostRepos, hostDir, image) {
  const raw = await runTracked(commands, sibling(hostRepos, hostDir, [
    'image', 'inspect', '--format', '{{.Config.WorkingDir}}', image
  ]), 120_000, true)
  const workdir = raw.trim().split('\n').pop()
  if (!workdir || !workdir.startsWith('/')) return '/'
  return workdir
}

/**
 * Mount .env and env.sh into the image working directory when each file exists.
 * @param {string} repoDir
 * @param {string} hostDir
 * @param {string} workdir
 */
function envMounts (repoDir, hostDir, workdir) {
  const mounts = []
  for (const name of ['.env', 'env.sh']) {
    if (!existsSync(join(repoDir, name))) continue
    mounts.push('-v', `${join(hostDir, name)}:${join(workdir, name)}:ro`)
  }
  return mounts
}

/**
 * @param {string} repo
 * @param {string[]} dockerArgs
 */
async function runTest (repo, dockerArgs) {
  const hostRepos = await hostReposPath()
  return runShown(sibling(hostRepos, join(hostRepos, repo), dockerArgs), 120_000)
}

/**
 * @param {Record<string, unknown>} args
 * @param {string[]} composeTask
 * @param {number} timeoutMs
 */
async function runService (args, composeTask, timeoutMs) {
  const repo = repoName(args.repo)
  const repoDir = repoPath(repo)
  const fileArgs = composeFileArgs(repoDir, repo, args.file, args.overrides)
  const hostRepos = await hostReposPath()
  const argv = sibling(hostRepos, join(hostRepos, repo), [
    'compose',
    ...fileArgs,
    ...composeTask
  ])
  return runShown(argv, timeoutMs)
}

/**
 * @param {string} repo
 */
function testContainerName (repo) {
  return `dwt-test-${repo}`
}

/**
 * @param {unknown} value
 */
function gridNetwork (value) {
  if (value == null || value === '') return ''
  if (typeof value !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9_.-]{0,127}$/.test(value)) {
    throw new Error('Error: network must be a Docker network name')
  }
  return value
}

/**
 * @param {string} hostRepos
 * @param {string} hostDir
 * @param {string[]} composeTask
 */
function gridArgs (hostRepos, hostDir, composeTask) {
  return sibling(hostRepos, hostDir, ['compose', '-f', gridFile, ...composeTask])
}

/**
 * @param {string[]} composeTask
 */
async function gridShown (composeTask) {
  const hostRepos = await hostReposPath()
  return runShown(gridArgs(hostRepos, join(hostRepos, gridRepo), composeTask), 120_000)
}

/**
 * @param {string} hostRepos
 * @param {string} hostDir
 */
async function gridRunning (hostRepos, hostDir) {
  const output = await run(gridArgs(hostRepos, hostDir, ['ps', '-q', gridService]), 120_000, true)
  return output.trim() !== ''
}

/**
 * @param {string} hostRepos
 * @param {string} hostDir
 */
async function gridContainer (hostRepos, hostDir) {
  const output = await run(gridArgs(hostRepos, hostDir, ['ps', '-q', gridService]), 120_000, true)
  return output.trim().split('\n').pop() ?? ''
}

/**
 * @param {string} name
 */
async function containerExists (name) {
  try {
    await run(['docker', 'inspect', '--format', '{{.Id}}', name], 30_000, true)
    return true
  } catch {
    return false
  }
}

/**
 * @param {string} hostRepos
 * @param {string} hostDir
 * @param {string[]} composeArgs
 */
function sibling (hostRepos, hostDir, composeArgs) {
  const home = hostHome(hostRepos)
  return [
    'docker', 'run', '--rm',
    '-e', `HOME=${home}`,
    '-v', '/var/run/docker.sock:/var/run/docker.sock',
    '-v', `${home}:${home}`,
    '-w', hostDir,
    '--entrypoint', 'docker',
    'dwt-mcp',
    ...composeArgs
  ]
}

/**
 * @param {string} hostRepos
 */
function hostHome (hostRepos) {
  const match = hostRepos.match(/^(\/home\/[^/]+|\/Users\/[^/]+)/)
  if (!match) throw new Error('Error: the repository path is not under a host home directory')
  return match[1]
}

/**
 * @returns {Promise<string>}
 */
async function hostReposPath () {
  const id = readFileSync('/etc/hostname', 'utf8').trim()
  const raw = await run(['docker', 'inspect', '--format', '{{json .Mounts}}', id], 30_000, true)
  /** @type {{ Destination?: string, Source?: string }[]} */
  const mounts = JSON.parse(raw.trim())
  const mount = mounts.find((item) => item.Destination === reposRoot)
  if (!mount?.Source || !mount.Source.startsWith('/')) {
    throw new Error('Error: /workspace/repos is not mounted from an absolute host path')
  }
  return mount.Source.replace(/\/$/, '')
}

/**
 * @param {unknown} value
 */
function repoName (value) {
  if (typeof value !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(value)) {
    throw new Error('Error: repo must be a single directory name under repos/')
  }
  return value
}

/**
 * @param {unknown} value
 */
function testRepo (value) {
  const repo = repoName(value)
  if (!testRepos.has(repo)) throw new Error(`Error: test is not defined for ${repo}`)
  return repo
}

/**
 * @param {Record<string, unknown>} args
 */
function upFlags (args) {
  const flags = []
  if (flag(args.rebuild, 'rebuild')) flags.push('--build')
  if (flag(args.recreate, 'recreate')) flags.push('--force-recreate')
  return flags
}

/**
 * @param {unknown} value
 * @param {string} name
 */
function flag (value, name) {
  if (value == null || value === false) return false
  if (value === true) return true
  throw new Error(`Error: ${name} must be true or false`)
}

/**
 * Compose service names. An empty list pulls every image in the merged files.
 * @param {unknown} value
 */
function serviceNames (value) {
  if (value == null) return []
  if (!Array.isArray(value)) throw new Error('Error: services must be a list of Compose service names')
  return value.map((item, index) => {
    if (typeof item !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(item)) {
      throw new Error(`Error: services[${index}] must be a Compose service name`)
    }
    return item
  })
}

/**
 * @param {unknown} value
 */
function composeFileName (value) {
  if (typeof value !== 'string' || !composeFiles.has(value)) {
    throw new Error('Error: file must be compose.yaml, compose.yml, or docker-compose.yml')
  }
  return value
}

/**
 * @param {string} repoDir
 * @param {string} repo
 * @param {unknown} file
 * @param {unknown} overrides
 */
function composeFileArgs (repoDir, repo, file, overrides) {
  const names = [composeFileName(file), ...overrideFileNames(overrides)]
  for (const name of names) {
    if (!existsSync(join(repoDir, name))) throw new Error(`Error: ${repo} has no ${name}`)
  }
  return names.flatMap((name) => ['-f', name])
}

/**
 * @param {unknown} value
 */
function overrideFileNames (value) {
  if (value == null) return []
  if (!Array.isArray(value)) throw new Error('Error: overrides must be a list of Compose file names')
  return value.map((item, index) => {
    if (typeof item !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._-]*\.ya?ml$/.test(item)) {
      throw new Error(`Error: overrides[${index}] must be a Compose file name in the repository root`)
    }
    return item
  })
}

/**
 * @param {string} repo
 */
function repoPath (repo) {
  const abs = join(reposRoot, repo)
  if (!existsSync(abs)) throw new Error(`Error: repos/${repo} does not exist`)
  const real = realpathSync(abs)
  const rel = relative(reposRoot, real)
  if (!rel || rel.startsWith('..') || isAbsolute(rel) || rel.includes('/')) {
    throw new Error('Error: repo must stay inside repos/')
  }
  return real
}

/**
 * @param {string[]} argv
 * @param {number} timeoutMs
 * @returns {Promise<string>}
 */
function runShown (argv, timeoutMs) {
  return run(argv, timeoutMs).then(
    (output) => shown([argv], output),
    (error) => Promise.reject(new Error(shown([argv], error instanceof Error ? error.message : String(error))))
  )
}

/**
 * @param {string[][]} commands
 * @param {string[]} argv
 * @param {number} timeoutMs
 * @param {boolean} [stdoutOnly]
 * @returns {Promise<string>}
 */
function runTracked (commands, argv, timeoutMs, stdoutOnly = false) {
  commands.push(argv)
  return run(argv, timeoutMs, stdoutOnly).catch((error) => {
    const text = error instanceof Error ? error.message : String(error)
    throw new Error(shown(commands, text))
  })
}

/**
 * @param {string[][]} commands
 * @param {string} output
 */
function shown (commands, output) {
  const head = commands.map((argv) => `$ ${argv.map(shellArg).join(' ')}`).join('\n')
  return output ? `${head}\n\n${output}` : head
}

/**
 * @param {string} arg
 */
function shellArg (arg) {
  if (/^[\w./:@%+=,-]+$/.test(arg)) return arg
  return `'${arg.replaceAll("'", `'\\''`)}'`
}

/**
 * @param {string[]} argv
 * @param {number} timeoutMs
 * @returns {Promise<string>}
 */
function run (argv, timeoutMs, stdoutOnly = false) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(argv[0], argv.slice(1), {
      shell: false,
      stdio: ['ignore', 'pipe', 'pipe']
    })
    let stdout = ''
    let stderr = ''
    const timer = setTimeout(() => {
      child.kill('SIGTERM')
      reject(new Error(`Error: command timed out\n${present(`${stdout}\n${stderr}`)}`))
    }, timeoutMs)
    child.stdout.on('data', (chunk) => { stdout += chunk })
    child.stderr.on('data', (chunk) => { stderr += chunk })
    child.on('error', (error) => {
      clearTimeout(timer)
      reject(error)
    })
    child.on('close', (code) => {
      clearTimeout(timer)
      if (code !== 0) reject(new Error(present(`${stdout}\n${stderr}`) || `Error: exit ${code}`))
      else resolvePromise(stdoutOnly ? stdout : present(`${stdout}\n${stderr}`))
    })
  })
}

/**
 * @param {string} text
 */
function present (text) {
  const kept = text.split('\n').filter((line) => !secretLine(line)).join('\n').trim()
  if (kept.length <= outputLimit) return kept
  return `[truncated — showing the last ${outputLimit} characters]\n${kept.slice(-outputLimit)}`
}

/**
 * @param {string} line
 */
function secretLine (line) {
  const named = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/)
  if (named && /password|token|secret|api[_-]?key/i.test(named[1])) return true
  return /^\s*Token:/i.test(line)
}
