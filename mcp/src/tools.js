import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, realpathSync, writeFileSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  dockerServiceLogs,
  dockerServicePull,
  dockerServiceStart,
  dockerServiceStatus,
  dockerServiceStop,
  dockerGridLogs,
  dockerGridStart,
  dockerGridStatus,
  dockerGridStop,
  dockerTestLogs,
  dockerTestStart,
  dockerTestStatus,
  dockerTestStop
} from './docker-tasks.js'
import { serviceAuth } from './service-auth.js'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '../..')
const ghBin = '/usr/local/bin/gh'
const outputLimit = 80_000

/** @type {{ child: import('node:child_process').ChildProcess, code: string, url: string } | null} */
let login = null

/**
 * @param {string} name
 * @param {string} description
 * @param {Record<string, unknown>} properties
 * @param {string[]} [required]
 */
function tool (name, description, properties, required = []) {
  return {
    name,
    description,
    inputSchema: {
      type: 'object',
      properties,
      required,
      additionalProperties: false
    }
  }
}

const stringProp = { type: 'string' }
const boolProp = { type: 'boolean' }
const serviceProps = {
  repo: stringProp,
  file: { type: 'string', enum: ['compose.yaml', 'compose.yml', 'docker-compose.yml'] },
  overrides: { type: 'array', items: stringProp }
}
const serviceStartProps = {
  ...serviceProps,
  recreate: boolProp,
  rebuild: boolProp
}
const servicePullProps = {
  ...serviceProps,
  services: { type: 'array', items: stringProp }
}
const testProps = { repo: stringProp }
const gridProps = { network: stringProp }

export const tools = [
  tool('jira_get_ticket', 'Fetch one Jira ticket into .tmp/jira-tickets/<KEY>/.', { ticket: stringProp }, ['ticket']),
  tool('jira_get_release', 'Fetch one Jira fix version into .tmp/jira-releases/<id>/. Pass a version id, a release URL, or a project key plus a version name.', {
    version: stringProp,
    versionName: stringProp
  }, ['version']),
  tool('jira_add_comment', 'Post .tmp/jira-tickets/<KEY>/comment-draft.txt on the ticket. Confirm the draft with the user before this tool is called.', { ticket: stringProp }, ['ticket']),
  tool('jira_create_release', 'Create a Jira fix version from draft files under .tmp/jira-releases/. Confirm the draft with the user before this tool is called.', {
    project: stringProp,
    releaseName: stringProp,
    releaseDate: stringProp,
    tickets: stringProp,
    descriptionFile: stringProp,
    descriptionText: stringProp,
    descriptionFormat: stringProp,
    releaseNotesFile: stringProp,
    stages: stringProp,
    released: boolProp,
    dryRun: boolProp,
    relatedWorkUrl: stringProp,
    relatedWorkTitle: stringProp,
    relatedWorkCategory: stringProp
  }, ['project', 'releaseName', 'releaseDate', 'tickets']),
  tool('jira_edit_release', 'Change an existing Jira fix version. File arguments stay under .tmp/jira-releases/. Confirm the draft with the user before this tool is called.', {
    project: stringProp,
    version: stringProp,
    releaseName: stringProp,
    releaseDate: stringProp,
    tickets: stringProp,
    descriptionFile: stringProp,
    descriptionText: stringProp,
    descriptionFormat: stringProp,
    releaseNotesFile: stringProp,
    stages: stringProp,
    released: boolProp,
    dryRun: boolProp
  }, ['project', 'version']),
  tool('confluence_get_page', 'Fetch one Confluence page into .tmp/confluence-pages/<id>/.', { page: stringProp }, ['page']),
  tool('confluence_get_folder', 'Fetch one Confluence folder into .tmp/confluence-folders/<id>/.', { folder: stringProp }, ['folder']),
  tool('confluence_get_search', 'Search Confluence and write .tmp/confluence-searches/.', {
    query: stringProp,
    spaceKey: stringProp
  }, ['query']),
  tool('confluence_create_page', 'Create a Confluence page from a draft file under .tmp/confluence-drafts/. Confirm the draft with the user before this tool is called.', {
    parent: stringProp,
    title: stringProp,
    bodyFile: stringProp
  }, ['parent', 'title', 'bodyFile']),
  tool('confluence_update_page', 'Update a Confluence page from a draft file under .tmp/confluence-drafts/. Confirm the draft with the user before this tool is called.', {
    page: stringProp,
    bodyFile: stringProp,
    title: stringProp
  }, ['page', 'bodyFile']),
  tool('github_sign_in', 'Start GitHub device login for the gh config mounted at /root/.config/gh. Returns the URL and one-time code. Does not return a token.', {}),
  tool('github_auth_status', 'Report the GitHub host and account for the mounted gh config. Does not return a token.', {}),
  tool('github_get_defra_team_repos', 'List the DEFRA team repositories for the logged-in user and write .tmp/defra-team-repos/.', {}),
  tool('github_get_pull_request_service_version', 'Read the CDP service version minted by one merged DEFRA pull request.', {
    pullRequest: stringProp,
    number: stringProp
  }, ['pullRequest']),
  tool('github_get_pull_request_service_versions', 'Read CDP service versions for the pull request URLs in .tmp/jira-tickets/<KEY>/github.txt.', {
    githubFile: stringProp
  }, ['githubFile']),
  tool('cdp_generate_service_auth', 'Generate a Basic auth password and the base64 ACCESS_CRED value for one caller. The service argument is the username the caller sends. Returns Password and Base64Credential. Does not write a file. Show the values to the user. Do not write them to git, Jira, a release note, or .tmp. Does not generate a WASTE_CLIENT_AUTH pre-shared key.', {
    service: stringProp
  }, ['service']),
  tool('docker_service_start', 'Start Compose files under repos/ with docker compose up -d --wait. file is the base file. overrides is an optional list of extra -f files, in order. recreate adds --force-recreate. rebuild adds --build. Set both to build images and recreate containers. Omit both to reuse containers whose configuration has not changed. Returns when every container is running, and when every container that has a healthcheck is healthy. A failed healthcheck fails the tool. The reply starts with the docker command that ran.', serviceStartProps, ['repo', 'file']),
  tool('docker_service_pull', 'Pull images for Compose files under repos/ with docker compose pull. file is the base file. overrides is an optional list of extra -f files, in order, the same list used to start. services is an optional list of Compose service names. Each name pulls that service image. Omit services to pull every image in the merged files. The reply starts with the docker command that ran.', servicePullProps, ['repo', 'file']),
  tool('docker_service_stop', 'Stop one Compose project under repos/ with docker compose down. Pass the same file and overrides used to start it. The reply starts with the docker command that ran.', serviceProps, ['repo', 'file']),
  tool('docker_service_status', 'Show docker compose ps for one Compose project under repos/. Pass the same file and overrides used to start it. The reply starts with the docker command that ran.', serviceProps, ['repo', 'file']),
  tool('docker_service_logs', 'Show the last 200 log lines for one Compose project under repos/. Does not follow. Pass the same file and overrides used to start it. The reply starts with the docker command that ran.', serviceProps, ['repo', 'file']),
  tool('docker_test_start', 'Build the repository Dockerfile and start that image with docker run -d. The image working directory is unchanged. .env and env.sh are mounted read-only into that directory when they exist. The entrypoint is sh -c, which sources those files and then runs ./entrypoint.sh. Returns when the container has started. Refuses when dwt-test-<repo> already exists. The reply starts with the docker command that ran. Do not print env.sh or .env.', testProps, ['repo']),
  tool('docker_test_stop', 'Stop and remove the dwt-test-<repo> container with docker rm -f. The reply starts with the docker command that ran.', testProps, ['repo']),
  tool('docker_test_status', 'Show docker ps for the dwt-test-<repo> container, including a finished run. The reply starts with the docker command that ran.', testProps, ['repo']),
  tool('docker_test_logs', 'Show the last 200 log lines for the dwt-test-<repo> container. Does not follow. A finished run keeps its logs until stop. The reply starts with the docker command that ran.', testProps, ['repo']),
  tool('docker_grid_start', 'Start selenium-chrome from digital-waste-tracking-fe-uat/compose.yml with docker compose up -d --wait. Returns when that container is running, and healthy when it has a healthcheck. When network is set, connect the container to that Docker network. When network is omitted, leave it on the Compose network. Refuses when selenium-chrome is already running. The reply starts with the docker command that ran.', gridProps, []),
  tool('docker_grid_stop', 'Stop and remove the selenium-chrome service with docker compose rm -sf. The reply starts with the docker command that ran.', {}, []),
  tool('docker_grid_status', 'Show docker compose ps -a for selenium-chrome, including a stopped container. The reply starts with the docker command that ran.', {}, []),
  tool('docker_grid_logs', 'Show the last 200 log lines for selenium-chrome. Does not follow. The reply starts with the docker command that ran.', {}, [])
]

/**
 * @param {string} name
 * @param {Record<string, unknown>} args
 * @returns {Promise<string>}
 */
export async function callTool (name, args) {
  if (name === 'jira_get_ticket') return node('jira/fetch-ticket.js', [ticketKey(args.ticket)])
  if (name === 'jira_get_release') return node('jira/fetch-release.js', releaseArgs(args))
  if (name === 'jira_add_comment') return node('jira/add-comment.js', [ticketKey(args.ticket)])
  if (name === 'jira_create_release') return node('jira/create-release.js', createReleaseArgs(args))
  if (name === 'jira_edit_release') return node('jira/edit-release.js', editReleaseArgs(args))
  if (name === 'confluence_get_page') return node('confluence/fetch-page.js', [plain(args.page, 'page')])
  if (name === 'confluence_get_folder') return node('confluence/folder-contents.js', [plain(args.folder, 'folder')])
  if (name === 'confluence_get_search') return node('confluence/search.js', searchArgs(args))
  if (name === 'confluence_create_page') {
    return node('confluence/create-page.js', [
      plain(args.parent, 'parent'),
      plain(args.title, 'title'),
      draftFile(args.bodyFile, '.tmp/confluence-drafts')
    ])
  }
  if (name === 'confluence_update_page') {
    const argv = [plain(args.page, 'page'), draftFile(args.bodyFile, '.tmp/confluence-drafts')]
    if (args.title != null) argv.push(plain(args.title, 'title'))
    return node('confluence/update-page.js', argv)
  }
  if (name === 'github_sign_in') return signIn()
  if (name === 'github_auth_status') return authStatus()
  if (name === 'github_get_defra_team_repos') return defraTeamRepos()
  if (name === 'github_get_pull_request_service_version') {
    return bash('github/pr-version.sh', pullRequestArgs(args))
  }
  if (name === 'github_get_pull_request_service_versions') {
    return bash('github/pr-versions-from-file.sh', [githubTxt(args.githubFile)])
  }
  if (name === 'cdp_generate_service_auth') return formatServiceAuth(args.service)
  if (name === 'docker_service_start') return dockerServiceStart(args)
  if (name === 'docker_service_pull') return dockerServicePull(args)
  if (name === 'docker_service_stop') return dockerServiceStop(args)
  if (name === 'docker_service_status') return dockerServiceStatus(args)
  if (name === 'docker_service_logs') return dockerServiceLogs(args)
  if (name === 'docker_test_start') return dockerTestStart(args)
  if (name === 'docker_test_stop') return dockerTestStop(args)
  if (name === 'docker_test_status') return dockerTestStatus(args)
  if (name === 'docker_test_logs') return dockerTestLogs(args)
  if (name === 'docker_grid_start') return dockerGridStart(args)
  if (name === 'docker_grid_stop') return dockerGridStop()
  if (name === 'docker_grid_status') return dockerGridStatus()
  if (name === 'docker_grid_logs') return dockerGridLogs()
  throw new Error(`Error: unknown tool ${name}`)
}

/**
 * @param {unknown} service
 * @returns {string}
 */
function formatServiceAuth (service) {
  const { password, credential } = serviceAuth(typeof service === 'string' ? service : '')
  return `Password=${password}\nBase64Credential=${credential}`
}

/**
 * @param {string} script
 * @param {string[]} args
 */
function node (script, args) {
  return run(process.execPath, [join(here, script), ...args])
}

/**
 * @param {string} script
 * @param {string[]} args
 */
function bash (script, args) {
  return run('bash', [join(here, script), ...args])
}

/**
 * @param {string} command
 * @param {string[]} args
 * @param {{ allowFail?: boolean, timeout?: number }} [options]
 */
function run (command, args, options = {}) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(command, args, {
      shell: false,
      cwd: root,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: process.env
    })
    let stdout = ''
    let stderr = ''
    const timer = setTimeout(() => {
      child.kill('SIGTERM')
      reject(new Error('Error: command timed out'))
    }, options.timeout ?? 120_000)
    child.stdout.on('data', (chunk) => { stdout += chunk })
    child.stderr.on('data', (chunk) => { stderr += chunk })
    child.on('error', (error) => {
      clearTimeout(timer)
      reject(error)
    })
    child.on('close', (code) => {
      clearTimeout(timer)
      const out = cap(redact(stdout))
      const err = cap(redact(stderr))
      if (code !== 0 && !options.allowFail) reject(new Error(err || out || `Error: exit ${code}`))
      else resolvePromise(options.allowFail ? `${out}\n${err}`.trim() : out)
    })
  })
}

/**
 * @param {string[]} args
 * @param {{ allowFail?: boolean }} [options]
 */
function gh (args, options) {
  return run(ghBin, args, options)
}

/**
 * @returns {Promise<string>}
 */
async function authStatus () {
  const text = await gh(['auth', 'status'], { allowFail: true })
  const account = parseAccount(text)
  if (!account) throw new Error('Error: gh is not signed in. Call github_sign_in.')
  return `Host: ${account.host}\nAccount: ${account.account}`
}

/**
 * @returns {Promise<string>}
 */
async function signIn () {
  const text = await gh(['auth', 'status'], { allowFail: true })
  const account = parseAccount(text)
  if (account) return `Already signed in.\nHost: ${account.host}\nAccount: ${account.account}`
  if (login && login.child.exitCode == null) {
    return `Sign-in is already in progress.\nURL: ${login.url}\nCode: ${login.code}\nFinish that step in the browser, then call github_auth_status.`
  }
  const child = spawn(ghBin, ['auth', 'login', '--hostname', 'github.com', '--git-protocol', 'https', '--web'], {
    shell: false,
    cwd: root,
    stdio: ['pipe', 'pipe', 'pipe'],
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', BROWSER: 'echo' }
  })
  let buffer = ''
  let started = false
  const found = await new Promise((resolvePromise, reject) => {
    const timer = setTimeout(() => {
      child.kill('SIGTERM')
      reject(new Error('Error: gh auth login did not print a device code.'))
    }, 30_000)
    const take = (chunk) => {
      buffer += chunk
      const code = buffer.match(/one-time code:\s*(\S+)/i)
      const url = buffer.match(/https:\/\/github\.com\/login\/device\S*/i)
      if (!code || !url || started) return
      started = true
      clearTimeout(timer)
      resolvePromise({ code: code[1], url: url[0] })
    }
    child.stdout.on('data', take)
    child.stderr.on('data', take)
    child.on('error', (error) => {
      clearTimeout(timer)
      if (!started) reject(error)
    })
    child.on('close', () => {
      clearTimeout(timer)
      if (!started) reject(new Error(redact(buffer) || 'Error: gh auth login exited before printing a device code.'))
    })
  })
  login = { child, code: found.code, url: found.url }
  if (child.stdin.writable) child.stdin.write('\n')
  const expire = setTimeout(() => {
    if (login && login.child === child) child.kill('SIGTERM')
  }, 15 * 60_000)
  child.on('close', () => {
    clearTimeout(expire)
    if (login && login.child === child) login = null
  })
  return `URL: ${found.url}\nCode: ${found.code}\nFinish sign-in in the browser, then call github_auth_status.`
}

/**
 * @param {string} text
 * @returns {{ host: string, account: string } | null}
 */
function parseAccount (text) {
  const match = text.match(/Logged in to (\S+) account (\S+)/)
  if (!match) return null
  return { host: match[1], account: match[2].replace(/[()]/g, '') }
}

/**
 * @returns {Promise<string>}
 */
async function defraTeamRepos () {
  const teams = await gh(['api', '--paginate', 'user/teams', '--jq', '.[] | select(.organization.login=="DEFRA") | [.slug, .name] | @tsv'])
  const rows = teams.split('\n').map((line) => line.split('\t')).filter((row) => row[0])
  if (!rows.length) throw new Error('The logged-in user is not a member of a DEFRA team.')
  let slug = rows[0][0]
  let teamName = rows[0][1] || slug
  if (rows.length > 1) {
    const match = rows.find((row) => row[0] === 'digital-waste-tracking' || row[1] === 'Digital Waste Tracking')
    if (!match) throw new Error(`The logged-in user is in more than one DEFRA team. None is Digital Waste Tracking:\n${rows.map((row) => row.join('\t')).join('\n')}`)
    slug = match[0]
    teamName = match[1] || slug
  }
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error('Error: team slug is not a safe name')
  const repos = await gh(['api', '--paginate', `orgs/DEFRA/teams/${slug}/repos`, '--jq', '.[] | [.name, .ssh_url] | @tsv'])
  const out = join(root, '.tmp', 'defra-team-repos')
  mkdirSync(out, { recursive: true })
  writeFileSync(join(out, 'repos.tsv'), repos.endsWith('\n') || repos === '' ? repos : `${repos}\n`)
  writeFileSync(join(out, 'team.txt'), `${teamName}\n${slug}\n`)
  return `Team: ${teamName} (${slug})\nSaved: ${join(out, 'team.txt')}\nSaved: ${join(out, 'repos.tsv')}`
}

/**
 * @param {Record<string, unknown>} args
 * @returns {string[]}
 */
function pullRequestArgs (args) {
  const pullRequest = plain(args.pullRequest, 'pullRequest')
  const number = args.number == null ? '' : plain(args.number, 'number')
  if (number) {
    if (!/^\d+$/.test(number)) throw new Error('Error: pull request number must be digits')
    const repo = pullRequest.includes('/') ? pullRequest.split('/')[1] : pullRequest
    const org = pullRequest.includes('/') ? pullRequest.split('/')[0] : 'DEFRA'
    if (org !== 'DEFRA') throw new Error('Error: organisation must be DEFRA')
    if (!/^[A-Za-z0-9._-]+$/.test(repo)) throw new Error('Error: repository name is not valid')
    return [`DEFRA/${repo}`, number]
  }
  const match = pullRequest.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/)
  if (!match) throw new Error('Error: expected a GitHub pull request URL, or a repository and a number')
  if (match[1] !== 'DEFRA') throw new Error('Error: organisation must be DEFRA')
  return [pullRequest]
}

/**
 * @param {unknown} value
 * @returns {string}
 */
function githubTxt (value) {
  const file = draftFile(value, '.tmp/jira-tickets')
  if (!/\/\.tmp\/jira-tickets\/[A-Z][A-Z0-9]+-\d+\/github\.txt$/.test(file)) {
    throw new Error('Error: pass .tmp/jira-tickets/<KEY>/github.txt')
  }
  return file
}

/**
 * @param {Record<string, unknown>} args
 * @returns {string[]}
 */
function releaseArgs (args) {
  const version = plain(args.version, 'version')
  if (args.versionName == null) return [version]
  return [version, plain(args.versionName, 'versionName')]
}

/**
 * @param {Record<string, unknown>} args
 * @returns {string[]}
 */
function searchArgs (args) {
  const query = plain(args.query, 'query')
  if (args.spaceKey == null) return [query]
  return [query, plain(args.spaceKey, 'spaceKey')]
}

/**
 * @param {Record<string, unknown>} args
 * @returns {string[]}
 */
function createReleaseArgs (args) {
  const argv = [
    '--project', projectKey(args.project),
    '--release-name', plain(args.releaseName, 'releaseName'),
    '--release-date', plain(args.releaseDate, 'releaseDate'),
    '--tickets', plain(args.tickets, 'tickets')
  ]
  if (args.descriptionFile != null) argv.push('--description-file', draftFile(args.descriptionFile, '.tmp/jira-releases'))
  if (args.descriptionText != null) argv.push('--description-text', plain(args.descriptionText, 'descriptionText'))
  if (args.descriptionFormat != null) argv.push('--description-format', plain(args.descriptionFormat, 'descriptionFormat'))
  if (args.releaseNotesFile != null) argv.push('--release-notes-file', draftFile(args.releaseNotesFile, '.tmp/jira-releases'))
  if (args.stages != null) argv.push('--stages', plain(args.stages, 'stages'))
  if (args.relatedWorkUrl != null) argv.push('--related-work-url', plain(args.relatedWorkUrl, 'relatedWorkUrl'))
  if (args.relatedWorkTitle != null) argv.push('--related-work-title', plain(args.relatedWorkTitle, 'relatedWorkTitle'))
  if (args.relatedWorkCategory != null) argv.push('--related-work-category', plain(args.relatedWorkCategory, 'relatedWorkCategory'))
  if (args.released === true) argv.push('--released')
  if (args.dryRun === true) argv.push('--dry-run')
  rejectUnknown(args, ['project', 'releaseName', 'releaseDate', 'tickets', 'descriptionFile', 'descriptionText', 'descriptionFormat', 'releaseNotesFile', 'stages', 'released', 'dryRun', 'relatedWorkUrl', 'relatedWorkTitle', 'relatedWorkCategory'])
  return argv
}

/**
 * @param {Record<string, unknown>} args
 * @returns {string[]}
 */
function editReleaseArgs (args) {
  const argv = ['--project', projectKey(args.project), '--version', plain(args.version, 'version')]
  if (args.releaseName != null) argv.push('--release-name', plain(args.releaseName, 'releaseName'))
  if (args.releaseDate != null) argv.push('--release-date', plain(args.releaseDate, 'releaseDate'))
  if (args.tickets != null) argv.push('--tickets', plain(args.tickets, 'tickets'))
  if (args.descriptionFile != null) argv.push('--description-file', draftFile(args.descriptionFile, '.tmp/jira-releases'))
  if (args.descriptionText != null) argv.push('--description-text', plain(args.descriptionText, 'descriptionText'))
  if (args.releaseNotesFile != null) argv.push('--release-notes-file', draftFile(args.releaseNotesFile, '.tmp/jira-releases'))
  if (args.descriptionFormat != null) argv.push('--description-format', plain(args.descriptionFormat, 'descriptionFormat'))
  if (args.stages != null) argv.push('--stages', plain(args.stages, 'stages'))
  if (args.released === true) argv.push('--released')
  if (args.dryRun === true) argv.push('--dry-run')
  rejectUnknown(args, ['project', 'version', 'releaseName', 'releaseDate', 'tickets', 'descriptionFile', 'descriptionText', 'descriptionFormat', 'releaseNotesFile', 'stages', 'released', 'dryRun'])
  return argv
}

/**
 * @param {Record<string, unknown>} args
 * @param {string[]} allowed
 */
function rejectUnknown (args, allowed) {
  const extra = Object.keys(args).filter((key) => !allowed.includes(key))
  if (extra.length) throw new Error(`Error: unknown argument: ${extra[0]}`)
}

/**
 * @param {unknown} value
 * @returns {string}
 */
function ticketKey (value) {
  const key = plain(value, 'ticket').toUpperCase()
  if (!/^[A-Z][A-Z0-9]+-\d+$/.test(key)) throw new Error(`Error: expected a Jira ticket key, got '${value}'`)
  return key
}

/**
 * @param {unknown} value
 * @returns {string}
 */
function projectKey (value) {
  const key = plain(value, 'project').toUpperCase()
  if (!/^[A-Z][A-Z0-9]+$/.test(key)) throw new Error(`Error: expected a Jira project key, got '${value}'`)
  return key
}

/**
 * @param {unknown} value
 * @param {string} name
 * @returns {string}
 */
function plain (value, name) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`Error: ${name} is required`)
  if (value.startsWith('-') || value.includes('\0') || value.includes('\n')) throw new Error(`Error: ${name} is not a single value`)
  return value.trim()
}

/**
 * @param {unknown} value
 * @param {string} prefix
 * @returns {string}
 */
function draftFile (value, prefix) {
  const file = plain(value, 'file')
  const abs = resolve(root, file)
  const bounded = existsSync(abs) ? realpathSync(abs) : abs
  const base = resolve(root, prefix)
  const rel = relative(base, bounded)
  if (!rel || rel.startsWith('..') || isAbsolute(rel)) throw new Error(`Error: file must be under ${prefix}`)
  return bounded
}

/**
 * @param {string} text
 * @returns {string}
 */
function redact (text) {
  return text.split('\n').filter((line) => !/^\s*Token:/i.test(line) && !/\bgh[pousr]_|github_pat_/i.test(line)).join('\n').trim()
}

/**
 * @param {string} text
 * @returns {string}
 */
function cap (text) {
  if (text.length <= outputLimit) return text
  return `${text.slice(0, outputLimit)}\n\n[truncated — read the files written under .tmp/]`
}
