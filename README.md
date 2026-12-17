# Digital Waste Tracking agent workspace

This repository is the local workspace for developers and QAs. Clone it, set up the tools below, and ask an agent for work across Jira, Confluence, GitHub, and the service repositories.

The agent follows [AGENTS.md](AGENTS.md). Skills live in `.agents/skills/` and follow [Agent Skills](https://agentskills.io/home). Service repositories are cloned into `repos/`. The server speaks stdio. Stdio can hit a character limit, so a fetch is written under `mcp/.out/` and a draft for a write is kept under `mcp/.in/`. A change that publishes to Jira or Confluence is shown to you first.

GitHub renders the diagrams in this file.

## Tested with

- [Grok Build](https://docs.grok.com/build)

Add an agent to this list after it has been used with this workspace.

## What you need

- Git, and an SSH key that can clone repositories in the DEFRA GitHub organisation.
- Docker, with Docker Compose. You start the Jira, Confluence, GitHub, service-auth, and Docker server with `mcp/bin/up`. Without that, the server does not start.
- An Atlassian account on https://eaflood.atlassian.net, and an API token that covers Jira and Confluence.

## Set up

Work from the root of this clone. Set the Atlassian token, connect the server, and sign in to GitHub. The agent uses the server to list your team repositories, then clones them. The Atlassian token is for Jira and Confluence. Seeding does not read it. Cloning uses the SSH key from [What you need](#what-you-need).

```mermaid
flowchart TD
  clone[Clone this repository]
  env[Copy mcp/.env.example to mcp/.env]
  token[Add your Atlassian email and API token]
  server[Connect the MCP server in mcp]
  gh[Ask the agent to call github_sign_in]
  seed[Ask the agent to run the seed-repos skill]
  ready[Repository is set up]
  clone --> env --> token --> server --> ready
  server --> gh --> seed --> ready
```

### Atlassian

Copy the env template and fill in your own Atlassian values. `.env`, `.env.sh`, and `env.sh` are gitignored in any directory.

```bash
cp mcp/.env.example mcp/.env
```

| Variable | Value |
| --- | --- |
| `ATLASSIAN_USER` | Your Atlassian account email |
| `ATLASSIAN_TOKEN` | An API token from https://id.atlassian.com/manage-profile/security/api-tokens |
| `DWT_TEAM` | Your team inside Digital Waste Tracking. GitHub does not hold these teams |

Create the token with "Create API token", not a scoped token, so it covers Jira and Confluence.

`AGENTS.md` tells an agent to leave `.env`, `.env.sh`, `env.sh`, and `env` unread. `.claude/settings.json` denies those names and the Official-Sensitive paths listed in `.cursorignore`. `.cursor/permissions.json` tells Auto-review to block those same reads. Those rules block those named forms. They do not block every way of opening a file. `.gitignore` keeps `.env`, `.env.sh`, and `env.sh` out of Git at any directory depth. `mcp/.env.example` stays in Git.

### The server, then GitHub, then the team repositories

Docker Compose has to be installed. Check with `docker compose version`. Start the container with [mcp/bin/up](mcp/bin/up). Stop it with [mcp/bin/down](mcp/bin/down). The container is named `dwt-mcp`. It runs as you, with this clone mounted at the path it has on this machine.

Grok Build reads [.cursor/mcp.json](.cursor/mcp.json). Open Customize and enable the `dwt` server. The file is present in a clone. Enabling it connects to the container you started.

Claude Code reads [.mcp.json](.mcp.json). Open the project and approve the `dwt` server when Claude Code asks. A server you skipped is turned on from `/mcp`.

Both files run [mcp/bin/dwt-mcp](mcp/bin/dwt-mcp). That script only connects. The container has to be running already. The process speaks stdio and does not listen on a port. [mcp/README.md](mcp/README.md) says how the GitHub login is stored: this server keeps its own login in the `dwt-mcp-gh` volume.

Ask the agent to call `github_sign_in`. It shows you a device code. You finish that step in a browser. There is no GitHub token in `mcp/.env`. The login survives a rebuilt image. It ends when that volume is removed.

After `gh` is signed in, ask the agent to run the [seed-repos](.agents/skills/seed-repos/SKILL.md) skill. The agent asks GitHub for your teams, saves the list, then clones each SSH URL into `repos/`. Cloning uses your SSH key. A repository already in `repos/` is left as it is. With one GitHub team, that team is the list. With more than one, the list is the team named Digital Waste Tracking.

If your agent does not load `AGENTS.md` on its own, ask it to read that file before it reads or searches the workspace.

## Layout

```mermaid
flowchart TB
  root[Workspace root]
  root --> agents[AGENTS.md]
  root --> skills[.agents/skills]
  root --> mcp[mcp]
  root --> clones[repos]
  root --> notes[changes]
  root --> scratch[.tmp]
  mcp --> secrets[mcp/.env]
  mcp --> input[mcp/.in]
  mcp --> output[mcp/.out]
  mcp --> cache[mcp/.dockercache]
```

| Path | What it holds |
| --- | --- |
| `AGENTS.md` | Instructions that apply across tasks. |
| `.agents/skills/` | The skills. Each skill is a folder with a `SKILL.md`. The name is lowercase words joined by hyphens and starts with `use` or `seed`. [AGENTS.md](AGENTS.md) says how a skill is written. |
| `mcp/` | The Jira, Confluence, GitHub, service-auth, and Docker server. You start it with `mcp/bin/up`. [use-mcp](.agents/skills/use-mcp/SKILL.md) says what each tool does. |
| `mcp/.env` | Your Atlassian email and token. Gitignored. Copy `mcp/.env.example`. |
| `.tmp/` | Agent scratch and shareable generated files. Gitignored. |
| `mcp/.in/` | Drafts for a Jira or Confluence write. Gitignored. |
| `mcp/.out/` | Fetches, and files a Jira write stores. Gitignored. |
| `mcp/.dockercache/` | Compose cache. Gitignored. |
| `repos/` | Cloned DEFRA team repositories. Gitignored. |
| `changes/` | Notes for work that spans repositories, and for a repository that does not keep its own `changes/` folder. |
| `AGENTS.local.md` | Notes that are true only on this machine. Gitignored. |

Service work happens inside `repos/<name>`. Git for a service runs in that directory and follows that repository. Git for this workspace covers `AGENTS.md`, the skills, and `changes/`.

## Teams

Jira and Confluence are on https://eaflood.atlassian.net. GitHub is the DEFRA organisation. There is no default Jira project. Use the project key from the ticket, the release, or the team name.

| Team | Jira project | Project name | Board |
| --- | --- | --- | --- |
| NWM (National Waste Movements) | DWTC | DWT - National Waste Movements | [DWT Collections Kanban](https://eaflood.atlassian.net/jira/software/projects/DWTC/boards/21676) |
| SPI (Software Providers & Insights) | DWTSPI | DWT - Software Providers & Insights | [03 Delivery](https://eaflood.atlassian.net/jira/software/c/projects/DWTSPI/boards/14179) |
| WOE (Waste Operator Enablement) | DR | DWT - Waste Operator Enablement | [WOE board](https://eaflood.atlassian.net/jira/software/c/projects/DR/boards/16635) |

Releases for these three teams are Jira fix versions. The description is one sentence. The release note is the Release Notes section on that fix version. A new release gets the stages Planned, Released to Ext-Test, Released.

Phase 1 is Receipt of Waste. Its docs repository is `waste-tracking-service`. Phase 2 is National Waste Movements. Its docs repository is `digital-waste-tracking-api-docs`. Both phases run in `waste-movement-external-api` and `waste-movement-backend`. Name the phase before you ask for a change to that code or those docs.

A merged pull request in a service repository mints a CDP service version. Ask for that version from the pull request URL, or from the GitHub links on a fetched ticket.

## What you can ask

- Fetch a Jira ticket, including comments, attachments, linked pull requests, and related tickets. Example: `DWTC-364`.
- Fetch a Jira release: status, dates, stage, tickets, and the release note.
- Create or edit an NWM, SPI, or WOE release. You confirm before it is written to Jira.
- Comment on a Jira ticket. You confirm the draft before it is posted.
- Fetch a Confluence page or folder, or search the wiki. You confirm a draft before it is published.
- Resolve the CDP service version minted by a merged pull request.
- Run the [seed-repos](.agents/skills/seed-repos/SKILL.md) skill to list the DEFRA team repositories you can see and clone any that are missing into `repos/`.

Read the files under `mcp/.out/` when you want the raw ticket, release, or page.

## Instructions you can edit

`AGENTS.md` is the source for instructions that apply across tasks. `.agents/skills/` is the source for skills. Edit them there. A new skill is a folder under `.agents/skills/`. Extra context for a task goes in that skill and in its `references/` folder.

This workspace does not use rules. Rules could be limited to files that matched a glob. Most of them applied on every turn, so that limit is not used.

Something that is true only on your machine, such as a missing tool, goes in `AGENTS.local.md`.

## An existing clone that used Rulesync

If `git config --get core.hooksPath` prints `bin/rulesync/hooks`, unset that local setting:

```bash
git config --unset core.hooksPath
```

Then delete leftover Rulesync files: a root `.cursor/rules/` directory, or `CLAUDE.md`. Leave `.cursorignore`. It keeps `.env`, `.env.sh`, `env.sh`, and `env` out of Cursor, and files under `repos/` whose text carries an Official-Sensitive marking. Also leave `.cursor/permissions.json`, `.cursor/mcp.json`, and `.claude/settings.json`. Those are the permission and MCP files. If `.cursor/rules/local-machine.mdc` has notes, move them into `AGENTS.local.md` first. Leave Git settings outside this clone alone, and leave `repos/` alone. A fresh clone has nothing to unset.
