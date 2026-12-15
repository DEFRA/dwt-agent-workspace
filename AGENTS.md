# Digital Waste Tracking agent workspace

This workspace is the place to work across Digital Waste Tracking: Jira, Confluence, GitHub, and the service repositories under `./repos/`. These instructions apply on every turn in `dwt-agent-workspace`, for every agent.

## Instructions

Follow the [AGENTS.md convention](https://agents.md/) for instructions that apply across tasks. Follow [Agent Skills](https://agentskills.io/home) for a single workflow. The format is the [Agent Skills specification](https://agentskills.io/specification).

A skill is a folder under `./.agents/skills/`. `./.agents/skills/<name>/SKILL.md` holds the `name`, the `description`, and the instructions. The folder may also hold `./.agents/skills/<name>/scripts/` and `./.agents/skills/<name>/references/`. Load a skill in the three stages from Agent Skills:

```mermaid
flowchart LR
  discover[Match the task to a skill description]
  activate["Read ./.agents/skills/name/SKILL.md"]
  execute["Follow that skill's scripts and references"]
  discover --> activate --> execute
```

`./.agents/skills/lib` is a module directory, not a skill. `./AGENTS.md` is how every agent finds the skills. Open `./.agents/skills/` from here, including when the tool does not list that folder on its own. `./AGENTS.md` does not name each skill. A new or renamed skill is a new folder there.

Edit the shared files directly. This workspace does not use rules. Extra context for a task lives in that skill's `SKILL.md` and in `./.agents/skills/<name>/references/`. Rules could be limited to files that matched a glob. Most rules applied on every turn, so that limit is not used. An instruction that applies on every turn stays in `./AGENTS.md`.

This workspace does not use Rulesync, editor-specific instruction copies, generated copies, or Git hooks to carry instructions. This convention belongs to `dwt-agent-workspace`. Leave it out of the repositories under `./repos/`.

Read `./AGENTS.local.md` when it exists. It holds notes that are true only on this machine. It is not committed.

When a change alters how this workspace, or a repository in it, is meant to work, read the `use-workspace-changes` skill. That covers an edit to `./AGENTS.md`, a skill, or a skill script. The skill says what to record in `./changes/todo/`, `./changes/done/`, and `./changes/ai-revision-log.md`.

## Where work goes

Service repositories are cloned into `./repos/`. That directory is gitignored. When the work is in `./repos/<name>/`, follow that repository and read the skill `use-<name>`, when that folder exists. The secret-file rule below still applies there. Read `use-waste-tracking-phases` before editing code or docs for the waste movement services, or writing a release note.

A skill that reads Jira, Confluence, or GitHub writes the result under `./.tmp/`. `./.tmp/` is gitignored. Read the files the skill wrote. The skill names the path.

A skill that writes to Jira or Confluence writes a draft under `./.tmp/` and waits for the user to confirm before it publishes. The skill owns the draft path and the publish step.

`./changes/` in this workspace records work that spans repositories, and work for a repository that does not keep its own `./repos/<name>/changes/` folder. The `use-workspace-changes` skill owns that rule.

## Jira, Confluence, and GitHub

Jira and Confluence are on https://eaflood.atlassian.net. The GitHub organisation is DEFRA.

`NWM` = `DWTC`, `SPI` = `DWTSPI`, `WOE` = `DR`. There is no default project. Ask when the project is unknown. Board URLs are in `./.agents/skills/create-jira-release/references/jira-project-names.md`.

`ATLASSIAN_USER`, `ATLASSIAN_TOKEN`, and `DWT_TEAM` live in `./.env`. Scripts load that file. The GitHub team for this workspace is Digital Waste Tracking. `DWT_TEAM` is the person's team inside Digital Waste Tracking. GitHub does not hold those teams. Scripts read it with `dwtTeam()` from `./.agents/skills/lib/env.js`. When a script says the Atlassian variables are missing, tell the user to copy `./.env.example` to `./.env` and fill in both values. `./.agents/skills/write-skill/references/atlassian-credentials.md` owns the detail.

## Permissions

Deny rules for secret files and the agent config directories are in `./.grok/config.toml` and `./.claude/settings.json`. They deny reads and edits of `.env`, `.env.sh`, and `env.sh`, edits under `.grok/`, `.cursor/`, and `.claude/`, and shell commands that name those files or directories. `.env.example` and `env.sh.template` stay readable.

These files apply for Claude, the Grok terminal UI, and Grok Build. That is the current set. They block the reads, edits, and shell commands named above. They do not block every way of opening one of those files. Both files set an empty allow list. Claude’s permission mode is `manual`. The Grok terminal UI’s permission mode is `ask`. Both prompt before edits, shell commands, and network calls. Claude reads `./.claude/settings.json`. The Grok terminal UI reads `./.grok/config.toml` and `./.claude/settings.json`. Grok Build applies the deny rules in `./.grok/config.toml` through `./.cursor/hooks.json`. The hook denies a read, an edit, a delete, or a shell command when that call matches one of those rules. A delete uses the edit rules. `./.cursor/permissions.json` sets `terminalAllowlist` to `docker`. Cursor runs a command that is `docker`, or starts with `docker `, outside the sandbox. The secret-file instruction under Always still applies to every agent.

## Always

- Do not run git in this workspace unless the user asks in the current request. Read the `use-git` skill before any git command.
- **Secret files:** At the workspace root and at any depth, including under `./repos/`, exclude `./.env`, `./.env.sh`, `./env.sh`, and any file with those same names. Do not inspect or disclose their contents through shell commands or other tools. Use templates such as `./.env.example` and `./repos/<name>/env.sh.template` for configuration names. Existing scripts may load credentials internally without exposing their values.
