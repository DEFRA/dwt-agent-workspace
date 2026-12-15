# Digital Waste Tracking agent workspace

This repository is the local workspace for developers and QAs. Clone it, set up the tools below, and ask an agent for work across Jira, Confluence, GitHub, and the service repositories.

The agent follows [AGENTS.md](AGENTS.md). Skills live in `.agents/skills/` and follow [Agent Skills](https://agentskills.io/home). Service repositories are cloned into `repos/`. A fetch or a draft is written under `.tmp/`. A change that publishes to Jira or Confluence is shown to you first.

GitHub renders the diagrams in this file.

## Tested with

- [Grok Build](https://docs.grok.com/build)

Add an agent to this list after it has been used with this workspace.

## What you need

- Git, and an SSH key that can clone repositories in the DEFRA GitHub organisation.
- Node.js 22.23.4 or any newer Node 22, or Docker. Skill scripts use that Node line. When `node` is missing, the agent runs them with Docker.
- The GitHub CLI (`gh`), signed in to github.com, or Docker so the agent can run `gh` for you.
- An Atlassian account on https://eaflood.atlassian.net, and an API token that covers Jira and Confluence.

## Set up

Work from the root of this clone. Set the Atlassian token and sign in to GitHub at the same time. GitHub sign-in comes first on that side: the agent uses `gh` to list your team repositories, then clones them. The Atlassian token is for Jira and Confluence. Seeding does not read it. Cloning uses the SSH key from [What you need](#what-you-need).

```mermaid
flowchart TD
  clone[Clone this repository]
  env[Copy .env.example to .env]
  token[Add your Atlassian email and API token]
  gh[Ask the agent to run the sign-in-github skill]
  seed[Ask the agent to run the seed-repos skill]
  ready[Repository is set up]
  clone --> env --> token --> ready
  clone --> gh --> seed --> ready
```

### Atlassian

Copy the env template and fill in your own Atlassian values. `.env`, `.env.sh`, and `env.sh` are gitignored.

```bash
cp .env.example .env
```

| Variable | Value |
| --- | --- |
| `ATLASSIAN_USER` | Your Atlassian account email |
| `ATLASSIAN_TOKEN` | An API token from https://id.atlassian.com/manage-profile/security/api-tokens |
| `DWT_TEAM` | Your team inside Digital Waste Tracking. GitHub does not hold these teams |

Create the token with "Create API token", not a scoped token, so it covers Jira and Confluence.

`AGENTS.md` tells an agent to leave `.env`, `.env.sh`, and `env.sh` unread. `.claude/settings.json` and `.grok/config.toml` deny the reads, edits, and shell commands that name those files, for Claude, the Grok terminal UI, and Grok Build. Grok Build applies the `.grok/config.toml` rules through `.cursor/hooks.json`. Those rules block those named forms. They do not block every way of opening a file. `.gitignore` keeps `.env`, `.env.sh`, and `env.sh` out of Git. `.env.example` stays in Git.

### GitHub, then the team repositories

Ask the agent to run the [sign-in-github](.agents/skills/sign-in-github/SKILL.md) skill. You finish the login in your own terminal. There is no GitHub token in `.env`. When `gh` is not installed, that skill uses Docker.

After `gh` is signed in, ask the agent to run the [seed-repos](.agents/skills/seed-repos/SKILL.md) skill. The agent asks GitHub for your teams, saves the list, then clones each SSH URL into `repos/`. Cloning uses your SSH key. A repository already in `repos/` is left as it is. With one GitHub team, that team is the list. With more than one, the list is the team named Digital Waste Tracking.

If your agent does not load `AGENTS.md` on its own, ask it to read that file before it reads or searches the workspace.

## Layout

```mermaid
flowchart TB
  root[Workspace root]
  root --> agents[AGENTS.md]
  root --> skills[.agents/skills]
  root --> secrets[.env]
  root --> output[.tmp]
  root --> clones[repos]
  root --> notes[changes]
```

| Path | What it holds |
| --- | --- |
| `AGENTS.md` | Instructions that apply across tasks. |
| `.agents/skills/` | The skills. Each skill is a folder with a `SKILL.md`. |
| `.env` | Your Atlassian email and token. Gitignored. |
| `.tmp/` | Fetches and drafts. Gitignored. |
| `repos/` | Cloned DEFRA team repositories. Gitignored. |
| `changes/` | Notes for work that spans repositories, and for a repository that does not keep its own `changes/` folder. |
| `AGENTS.local.md` | Notes that are true only on this machine. Gitignored. |

Service work happens inside `repos/<name>`. Git for a service runs in that directory and follows that repository. Git for this workspace covers `AGENTS.md`, the skills, and `changes/`.

## Teams

Jira and Confluence are on https://eaflood.atlassian.net. GitHub is the DEFRA organisation. There is no default Jira project. Use the project key from the ticket, the release, or the team name.

| Team | Jira project | Board |
| --- | --- | --- |
| NWM (National Waste Movements) | DWTC | [DWT Collections Kanban](https://eaflood.atlassian.net/jira/software/projects/DWTC/boards/21676) |
| SPI (Software Providers & Insights) | DWTSPI | [03 Delivery](https://eaflood.atlassian.net/jira/software/c/projects/DWTSPI/boards/14179) |
| WOE (Waste Operator Enablement) | DR | [WOE board](https://eaflood.atlassian.net/jira/software/c/projects/DR/boards/16635) |

Releases for these three teams are Jira fix versions. The description is one sentence. The release note is the Release Notes section on that fix version.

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

Read the files under `.tmp/` when you want the raw ticket, release, or page.

## Instructions you can edit

`AGENTS.md` is the source for instructions that apply across tasks. `.agents/skills/` is the source for skills. Edit them there. A new skill is a folder under `.agents/skills/`. Extra context for a task goes in that skill and in its `references/` folder.

This workspace does not use rules. Rules could be limited to files that matched a glob. Most of them applied on every turn, so that limit is not used.

Something that is true only on your machine, such as a missing tool, goes in `AGENTS.local.md`.

## An existing clone that used Rulesync

If `git config --get core.hooksPath` prints `bin/rulesync/hooks`, unset that local setting:

```bash
git config --unset core.hooksPath
```

Then delete leftover Rulesync files: a root `.cursor/rules/` directory, `CLAUDE.md`, or `.cursorignore`. Leave `.cursor/hooks.json`, `.cursor/hooks/`, `.cursor/permissions.json`, `.claude/settings.json`, and `.grok/config.toml`. Those are the permission files. If `.cursor/rules/local-machine.mdc` has notes, move them into `AGENTS.local.md` first. Leave Git settings outside this clone alone, and leave `repos/` alone. A fresh clone has nothing to unset.
