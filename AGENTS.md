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

`./AGENTS.md` is how every agent finds the skills. Open `./.agents/skills/` from here, including when the tool does not list that folder on its own. `./AGENTS.md` does not name each skill. A new or renamed skill is a new folder there. `./mcp` is the Jira, Confluence, GitHub, service-auth, and Docker server. It is not a skill. `./mcp/lib` holds the Atlassian modules.

Edit the shared files directly. This workspace does not use rules. Extra context for a task lives in that skill's `SKILL.md` and in `./.agents/skills/<name>/references/`. Rules could be limited to files that matched a glob. Most rules applied on every turn, so that limit is not used. An instruction that applies on every turn stays in `./AGENTS.md`. A long instruction for one task is a skill. Do not add a rules file.

A skill name is lowercase words joined by hyphens and starts with `use` or `seed`. `use-` plus a repository name is the skill for `repos/<name>/`. Spell the subject out. One skill owns a detail. Another skill points at it instead of repeating it. Write plain sentences. State the decision, command, mapping, link, or template. Cut a sentence that repeats this file or another skill.

A skill script is Bash for a short sequence. JavaScript for these tools lives in `./mcp`, and `mcp/package.json` marks that project as ESM. Node is 22.23.4. Use Node built-ins only. Do not add a dependency. Do not write a machine's Docker command into a skill. When a skill runs a program in Docker and that program uses files in the workspace, mount `$PWD` and set the working directory to `$PWD`.

This workspace does not use Rulesync, editor-specific instruction copies, generated copies, or Git hooks to carry instructions. This convention belongs to `dwt-agent-workspace`. Leave it out of the repositories under `./repos/`.

Read `./AGENTS.local.md` when it exists. It holds a missing tool, the command that replaces it, or how Docker runs on this machine. It is not committed. A skill calls the command by its name.

When a change alters how this workspace, or a repository in it, is meant to work, read the `use-workspace-changes` skill. That covers an edit to `./AGENTS.md`, a skill, or a skill script. The skill says to append `./changes/ai-revision-log.md`. When a note in `./changes/todo/` is finished, delete it. There is no `./changes/done/`.

## Where work goes

Service repositories are cloned into `./repos/`. That directory is gitignored. When the work is in `./repos/<name>/`, follow that repository and read the skill `use-<name>`, when that folder exists. The secret-file rule below still applies there. Read `use-waste-tracking-phases` before editing code or docs for the waste movement services, or writing a release note.

The `jira_`, `confluence_`, and `github_` tools write a fetch under `./.tmp/`. `./.tmp/` is gitignored. Read the files the tool wrote. `use-mcp` names the paths.

A write to Jira or Confluence is a draft under `./.tmp/` first. Show that draft and wait for the user to confirm before calling the publish tool.

`./changes/` in this workspace records work that spans repositories, and work for a repository that does not keep its own `./repos/<name>/changes/` folder. The `use-workspace-changes` skill owns that rule.

## MCP

Read `use-mcp` before calling a `jira_`, `confluence_`, `github_`, `cdp_`, or `docker_` tool. That skill says what each tool does. The server is `./mcp`. The user starts the container with `mcp/bin/up` and stops it with `mcp/bin/down`. The MCP client only connects. Do not start the container. When those tools are missing, tell the user to start the container and connect the server.

`ATLASSIAN_USER`, `ATLASSIAN_TOKEN`, and `DWT_TEAM` live in `./.env`. Scripts load that file. The GitHub team for this workspace is Digital Waste Tracking. `DWT_TEAM` is the person's team inside Digital Waste Tracking. GitHub does not hold those teams. Scripts read it with `dwtTeam()` from `./mcp/lib/env.js`. When a script says the Atlassian variables are missing, tell the user to copy `./.env.example` to `./.env` and fill in both values. Do not print those values. Do not write them to `.tmp`, a skill, or chat. Do not ask the user to export them in a shell profile.

## Permissions

`.cursorignore` keeps files named `.env`, `.env.sh`, `env.sh`, and `env` out of Cursor, at any depth. `.env.example` and `env.sh.template` stay visible. It also lists files under `repos/` whose text carries an Official-Sensitive marking.

Deny rules for secret files and the agent config directories are in `./.grok/config.toml` and `./.claude/settings.json`. They deny reads and edits of `.env`, `.env.sh`, and `env.sh`, edits under `.grok/`, `.cursor/`, and `.claude/`, and shell commands that name those files or directories. `./.claude/settings.json` lists those paths as `Read` denies. A `Read` deny also blocks `Edit` and `Write` on the same path. The paths are a file named `env`, each Official-Sensitive path listed in `.cursorignore`, and `.grok/`, `.cursor/`, and `.claude/`. `.env.example` and `env.sh.template` stay readable.

These files apply for Claude, the Grok terminal UI, and Grok Build. That is the current set. They block the reads, edits, and shell commands named above. They do not block every way of opening one of those files. Both files set an empty allow list. Claude’s permission mode is `manual`. The Grok terminal UI’s permission mode is `ask`. Both prompt before edits, shell commands, and network calls. Claude reads `./.claude/settings.json`. The Grok terminal UI reads `./.grok/config.toml` and `./.claude/settings.json`. Grok Build applies the deny rules in `./.grok/config.toml` through `./.cursor/hooks.json`. The hook denies a read, an edit, a delete, or a shell command when that call matches one of those rules. A delete uses the edit rules. `./.cursor/permissions.json` tells Auto-review to block any shell command, MCP call, or fetch that would read, write, or send material marked Official-Sensitive, Internal-Sensitive, Secret, or Top Secret. It also blocks any call that would read a file named `env`, `.env`, `env.sh`, or `.env.sh` at any depth. `.env.example` and `env.sh.template` stay allowed. It also blocks a shell command that runs docker or docker compose. A stack uses the `docker_service` tools, a test uses the `docker_test` tools, and the Selenium grid uses the `docker_grid` tools. The secret-file instruction under Always still applies to every agent.

## Always

- Do not run git in this workspace unless the user asks in the current request. Read the `use-git` skill before any git command.
- **Secret files:** At the workspace root and at any depth, including under `./repos/`, exclude `./.env`, `./.env.sh`, `./env.sh`, and `./env`, and any file with those same names. Do not inspect or disclose their contents through shell commands or other tools. Use templates such as `./.env.example` and `./repos/<name>/env.sh.template` for configuration names. Existing scripts may load credentials internally without exposing their values.
