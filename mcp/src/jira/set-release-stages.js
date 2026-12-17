import { pathToFileURL } from 'node:url'
import { graphql, jira, versionAri } from '../../lib/atlassian.js'
import { errorText, requireAtlassianEnv } from '../../lib/env.js'

const READ_STAGES = `
  query ReadStages($id: ID!) {
    jira {
      versionById(id: $id) {
        stageInfo @optIn(to: "JiraVersionStageInfoByIds") {
          stages
          currentStage
        }
        driverData @optIn(to: "JiraVersionDriverResult") {
          driver { accountId }
        }
      }
    }
  }
`

const MOVE_STAGE = `
  mutation MoveStage($input: JiraUpdateVersionCurrentStageInput!) {
    jira {
      updateJiraVersionCurrentStage(input: $input)
        @optIn(to: "JiraVersionUpdateCurrentStage") {
        success
        errors { message }
      }
    }
  }
`

const SET_STAGES = `
  mutation SetStages($input: JiraVersionUpdateMutationInput!) {
    jira {
      updateJiraVersion(input: $input) @optIn(to: "JiraUpdateVersion") {
        success
        errors { message }
        version {
          stageInfo @optIn(to: "JiraVersionStageInfoByIds") {
            stages
            currentStage
          }
        }
      }
    }
  }
`

/** The stages every new release gets. The list is fixed. */
export const releaseStageNames = ['Planned', 'Released to Ext-Test', 'Released']

function failResult (result, fallback) {
  if (!result.success || result.errors?.length) {
    const messages = (result.errors || []).map((error) => error.message).join('; ') || fallback
    throw new Error(`Error: ${messages}`)
  }
}

/**
 * Set the release stages to Planned, Released to Ext-Test, Released.
 * @param {{ project: string, versionId: string }} input
 */
export async function setReleaseStages (input) {
  requireAtlassianEnv()
  const stages = releaseStageNames
  const version = await jira('GET', `/rest/api/2/version/${input.versionId}`)
  const versionError = errorText(version)
  if (version?.errorMessages) throw new Error(`Error: ${versionError}`)
  const ari = await versionAri(input.project, input.versionId, version.name)
  const read = await graphql('ReadStages', READ_STAGES, { id: ari })
  const versionNode = read.jira.versionById
  const current = versionNode.stageInfo?.currentStage || null
  const driver = versionNode.driverData?.driver?.accountId || null
  if (current && !stages.includes(current)) {
    const moved = await graphql('MoveStage', MOVE_STAGE, { input: { id: ari, currentStage: 'Planned' } })
    failResult(moved.jira.updateJiraVersionCurrentStage, 'move failed')
  }
  const payload = {
    id: ari,
    name: version.name,
    description: version.description || '',
    stages,
    approvalsRequired: false
  }
  if (version.startDate) payload.startDate = `${version.startDate}T00:00:00.000Z`
  if (version.releaseDate) payload.releaseDate = `${version.releaseDate}T00:00:00.000Z`
  if (driver) payload.driver = driver
  const written = await graphql('SetStages', SET_STAGES, { input: payload })
  failResult(written.jira.updateJiraVersion, 'update failed')
  const info = written.jira.updateJiraVersion.version.stageInfo
  if (current && stages.includes(current) && info.currentStage !== current) {
    const moved = await graphql('MoveStage', MOVE_STAGE, { input: { id: ari, currentStage: current } })
    failResult(moved.jira.updateJiraVersionCurrentStage, 'move failed')
    info.currentStage = current
  }
  console.log(`Release stages: ${info.stages.join(', ')}`)
  console.log(`Current stage: ${info.currentStage}`)
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  Promise.resolve((async (argv) => {
  const project = argv[argv.indexOf('--project') + 1]
  const versionId = argv[argv.indexOf('--version-id') + 1]
  if (!argv.includes('--project') || !argv.includes('--version-id') || !project || !versionId) {
    throw new Error('Usage: node set-release-stages.js --project KEY --version-id ID')
  }
  await setReleaseStages({ project, versionId })
})(process.argv.slice(2))).catch((error) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  })
}
