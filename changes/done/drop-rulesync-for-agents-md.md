# Drop Rulesync for AGENTS.md and skills

This is the shared migration plan. Cursor, Claude, Gemini, and Grok sessions should read **this file**. Do not treat `.cursor/plans/` as the source; that folder is not visible in every tool. Edit this note when the plan changes. Planning continues here until the work is done.

## What is wrong

This workspace uses Rulesync to copy rules and skills into Cursor and Claude folders. That generator, the Git hooks, and the vendor files are extra machinery. The team wants one set of instructions that any agent can follow.

The source of truth after this change is a root `AGENTS.md` plus `.agents/skills/`. Nothing under `repos/` changes.

## Source for the migration

`.rulesync/` is the only source for this migration. Every skill, every reference, and every line in `AGENTS.md` is written from the files in `.rulesync/rules/` and `.rulesync/skills/`.

`.rulesync/skills/digital-waste-tracking-uat/` is not part of the source. The UAT skills are dropped. Do not move, copy, or index anything from that folder. When the folder is still on disk, it is deleted with `.rulesync/`.

The root `.cursor/` and `.claude/` are copies that Rulesync generated. They are not a source. Do not read them, compare with them, or write them again. A person can delete them at any time, after moving `.cursor/rules/local-machine.mdc` aside when that file exists.

This plan removes Rulesync and every workspace Git hook. While the local `core.hooksPath` is `bin/rulesync/hooks`, a checkout, merge, pull, or rebase runs Rulesync and writes those copies again. Step 1 of the implementation order turns the hooks off in the clone doing the migration, before any other step. The last step deletes the hook files with the rest of Rulesync. “Remove Rulesync” says how.

A clone under `repos/` can hold its own `.cursor/` or `.claude/`. Those files belong to that repository. Do not copy from them into this workspace, and do not check the `.rulesync/` files against them.

Until the skills are moved, read a rule in `.rulesync/rules/` and run a skill script from `.rulesync/skills/<skill>/scripts/`. A command in a skill that names `.cursor/skills/` or `.claude/skills/` uses `.rulesync/skills/` instead.

## Before and after

```mermaid
flowchart LR
  subgraph today [Today]
    rulesyncSrc[".rulesync/rules and skills"]
    generate["rulesync generate"]
    cursorTree[".cursor/"]
    claudeTree[".claude/ and CLAUDE.md"]
    hooks["bin/rulesync/hooks"]
    rulesyncSrc --> generate --> cursorTree
    generate --> claudeTree
    hooks --> generate
  end
  subgraph after [After]
    agentsMd["AGENTS.md"]
    skills[".agents/skills"]
    agentsMd --> anyAgent["any coding agent"]
    skills --> anyAgent
  end
  today --> after
```

Today an agent only sees the generated copy for its own tool. After the change, every agent reads the same two committed trees. There is no generate step and no hook.

## Conventions

Follow the [AGENTS.md convention](https://agents.md/) for instructions that apply across tasks, and the [Agent Skills specification](https://agentskills.io/specification) for each `SKILL.md`, its frontmatter, and its resources. `.agents/skills/` is this workspace's chosen skills directory, not a discovery guarantee.

Only change `dwt-agent-workspace`. Do not edit, remove, install, or regenerate anything in `repos/`, including Git hooks, Git config, and agent files in the cloned repositories. Workspace-owned guidance *about* those repositories moves within this repository.

The root `AGENTS.md` owns the decision and links to both conventions. `README.md` and the skill-authoring guidance point back to its “How this workspace shares agent instructions” section rather than restating the policy. No generator, vendor wrapper, or workspace Git hook is needed.

```mermaid
flowchart LR
  agentsMd["AGENTS.md: approach, skill index, key map, always-on instructions"]
  skills[".agents/skills"]
  agentsMd --> anyAgent["Grok Build, Claude Code, Codex, Copilot"]
  skills -->|"discovered natively"| grokCodex["Grok Build and Codex"]
  agentsMd -->|"index points at each SKILL.md"| skills
```

Native discovery and following a link are separate:

```mermaid
flowchart TD
  task["User names a task"]
  index["AGENTS.md skill index"]
  native["Agent skill list from .agents/skills"]
  skillMd[".agents/skills/name/SKILL.md"]
  refs["references/ and scripts/"]
  task --> index
  task --> native
  index -->|"read this SKILL.md"| skillMd
  native -->|"description matches"| skillMd
  skillMd --> refs
```

Grok Build's Agents Window reads both files natively. `AGENTS.md` in the project root is applied every turn. A nested `AGENTS.md` is added when the work is in that directory. Skills are discovered from `.agents/skills/` (and still from `.cursor/skills/` if that folder exists locally). Each skill can be invoked with `/` plus its name. The agent is given the skill's `name` and `description` and reads `SKILL.md` when the description matches.

Two Grok Build requirements the files have to meet:

- `name` in the frontmatter must match the folder that contains `SKILL.md`. Lowercase letters, numbers, and hyphens only. That is also required by the Agent Skills specification.
- Grok Build walks `.agents/skills/` recursively and loads every `SKILL.md` it finds. The skill's identity is that folder's name. Nested `SKILL.md` files under `digital-waste-tracking-docs` (`review-adr`, `drift-audit`) would load as extra skills. Flatten those two to references. `.rulesync/skills/digital-waste-tracking-uat/` is dropped and is not moved. “Source for the migration” says so.

A repository skill names `repos/<name>/` in its description and states its scope in plain Markdown. Do not rely on `paths` or `globs`: neither is a frontmatter field in the Agent Skills specification.

The Grok Build Terminal UI reads `AGENTS.md` and does not read a project `.agents/skills/`. It finds a skill through the index. A Cloud Agent automation is documented as loading skills from the repository's `.cursor/skills/`, so an automation started from this workspace would not see `.agents/skills/` until that is confirmed.

A Claude Code session that loads `AGENTS.md` can open a linked skill even if it does not discover `.agents/skills/` automatically. Claude Code reads `AGENTS.md` directly from v2.1.277 when the repository has no `CLAUDE.md`. If it does not load the file on its own, ask it to read `AGENTS.md`. Do not add `CLAUDE.md`.

## AGENTS.md

Commit [AGENTS.md](../../AGENTS.md). Place the following section before the skill index, Jira key map, and always-on instructions:

> **How this workspace shares agent instructions**
>
> We follow the [AGENTS.md convention](https://agents.md/) for instructions that apply across tasks and the [Agent Skills specification](https://agentskills.io/specification) for task-specific workflows. Each workflow has one source: `.agents/skills/<name>/SKILL.md`. Before starting a task, use the index below to open the matching skill and follow its references. The index works even when your agent does not discover skills automatically.
>
> Edit the shared files directly. This workspace does not use Rulesync, Cursor- or Claude-specific configuration, generated copies, or Git hooks. This convention belongs to `dwt-agent-workspace`; do not install it in the independent repositories under `repos/`.

The index is additional coverage. Grok Build and Codex already discover `.agents/skills/`. The index is still in `AGENTS.md`, which those agents load every turn, so a skill is named even when the agent does not open it from its own skill list. Claude Code and the Grok Build Terminal UI have no project skill list, and the index is how they find one.

The index starts with the directory: skills live in `.agents/skills/`, and the agent reads the `SKILL.md` for the task before acting. Then one line per skill: the name, the path `.agents/skills/<name>/SKILL.md`, and the skill's `description` copied as written. Each description names the moment, for example "Read before any git command in this workspace". The index replaces [.rulesync/skills/README.md](../../.rulesync/skills/README.md); do not move that README. A new skill adds a line here and in `AGENTS.md`. The `SKILL.md` stays the source. The index only points at it. The `write-skill` skill says to keep that index in step.

Inline in `AGENTS.md`:

- **Jira project keys:** `NWM` = `DWTC`, `SPI` = `DWTSPI`, `WOE` = `DR` (no default project; ask when unknown). The full board URLs move into the Jira skills' references so a three-line map is not its own skill.

These five always-on instructions stay because none has a task that would lead an agent to open a skill:

- Do not run git in this workspace unless the user asks in the current request. Read the `git` skill before any git command.
- **Secret files:** At the workspace root and at any depth, including under `repos/`, exclude files named exactly `.env`, `.env.sh`, or `env.sh` from file reads and searches. Do not inspect or disclose their contents through shell commands or other tools. Use templates such as `.env.example` and `env.sh.template` for configuration names. Existing scripts may load credentials internally without exposing their values.
- Workspace conventions do not apply under `repos/`. The secret-file rule above still applies, as does `waste-tracking-phases` where relevant. When the work is in `repos/<name>/`, follow that repository and read the skill named after it, when one exists.
- Read the workspace-root `AGENTS.local.md` if it exists. It holds machine-specific notes and is not committed.
- When a change alters how this workspace, or a repository in it, is meant to work, read the `workspace-changes` skill. That covers an edit to `AGENTS.md`, a skill, or a skill script. The skill says what to record in `changes/todo/`, `changes/done/`, and `changes/ai-revision-log.md`.

"Confirm before a Jira or Confluence write" leaves `AGENTS.md`. The four write skills already state it: `add-jira-comment`, `create-jira-release`, `edit-jira-release`, and `create-confluence-page`.

[README.md](../../README.md) stays the human page: what the workspace is, Node 22, Docker for `gh`, copy `.env.example` to `.env`. It drops `RULESYNC_TOOL`, the Rulesync image, and `bin/rulesync/install-hooks`, and its skill links point at `.agents/skills/`.

## Every workspace rule becomes a skill, a reference, or one line in AGENTS.md

```mermaid
flowchart TD
  rules[".rulesync/rules"]
  agentsMd["AGENTS.md"]
  gitSkill["git skill"]
  phaseSkill["waste-tracking-phases"]
  secretsSkill["cdp-secrets"]
  changesSkill["workspace-changes"]
  writeSkill["write-skill"]
  releaseRefs["create-jira-release/references"]
  authRefs["generate-service-auth/references"]
  writeRefs["write-skill/references"]
  gone["deleted"]
  rules --> agentsMd
  rules --> gitSkill
  rules --> phaseSkill
  rules --> secretsSkill
  rules --> changesSkill
  rules --> writeSkill
  rules --> releaseRefs
  rules --> authRefs
  rules --> writeRefs
  rules --> gone
```

New skills:

- `git`: [git-branches.md](../../.rulesync/rules/git-branches.md), [branch-names.md](../../.rulesync/rules/branch-names.md), [commit-messages.md](../../.rulesync/rules/commit-messages.md), [pull-request-descriptions.md](../../.rulesync/rules/pull-request-descriptions.md), and [pull-request-links.md](../../.rulesync/rules/pull-request-links.md). Push only when told, the dirty-tree stop, and the force-push stop are at the top of that skill.
- `waste-tracking-phases`: [waste-tracking-phases.md](../../.rulesync/rules/waste-tracking-phases.md). Read before editing code or docs for the waste movement services, or writing a release note. Explicitly exempted from the "not under `repos/`" sentence in `AGENTS.md`.
- `cdp-secrets`: [cdp-secrets.md](../../.rulesync/rules/cdp-secrets.md).
- `workspace-changes`: [todo-done-log.md](../../.rulesync/rules/todo-done-log.md). Read before changing how this workspace, or a repository in it, is meant to work. No task leads an agent to this skill, so the always-on instructions in `AGENTS.md` name it.
- `write-skill`: [skill-scripts.md](../../.rulesync/rules/skill-scripts.md), [writing-rules.md](../../.rulesync/rules/writing-rules.md), and [local-machine-file.md](../../.rulesync/rules/local-machine-file.md). Read before adding or editing a skill, `AGENTS.md`, or `AGENTS.local.md`. A new or renamed skill also updates the index in `AGENTS.md`.

References inside an existing skill or inline in `AGENTS.md`:

- [jira-project-names.md](../../.rulesync/rules/jira-project-names.md): the `NWM`/`SPI`/`WOE` key map goes inline in `AGENTS.md`; board URLs move into `create-jira-release/references/` (and are linked from the other Jira skills).
- [jira-release-description.md](../../.rulesync/rules/jira-release-description.md) goes to `create-jira-release/references/`. `edit-jira-release` points at that file.
- [service-to-service-auth.md](../../.rulesync/rules/service-to-service-auth.md) goes to `generate-service-auth/references/`.
- [atlassian-credentials.md](../../.rulesync/rules/atlassian-credentials.md) and [generated-artifacts.md](../../.rulesync/rules/generated-artifacts.md) go to `write-skill/references/` (and are linked from the Atlassian skills that read `.env` or write `.tmp/`).

Gone:

- [atlassian-skills.md](../../.rulesync/rules/atlassian-skills.md) is replaced by the skill index.
- [rulesync.md](../../.rulesync/rules/rulesync.md) is deleted.

## Repository rules

Each folder of repository rules becomes `references/` in the skill named after that repository. The skill says which reference to read for which task, and its description says to use it only while the work is in that repository. Each reference keeps the guidance of the file in `.rulesync/rules/<name>/`. Remove the Rulesync frontmatter. Change a link or a name that points at a `.mdc` file or at `.cursor/rules/` so that it points at the reference in this skill. “Source for the migration” says why a clone's own `.cursor/` is not used.

- `digital-waste-tracking-uat`: a new skill for the test conventions only. Every file in [.rulesync/rules/digital-waste-tracking-uat/](../../.rulesync/rules/digital-waste-tracking-uat/) becomes a reference. Write its description for those conventions. Do not reuse the description in the dropped `.rulesync/skills/digital-waste-tracking-uat/SKILL.md`, which lists the dropped skills. Jira and Confluence work uses the workspace skills. This workspace no longer carries `create-uat-tests-from-jira` or `create-release-note-in-confluence`. The UAT repository owns those workflows.
- `digital-waste-tracking-docs`: the skill exists. Add [technology-roadmap.md](../../.rulesync/rules/digital-waste-tracking-docs/technology-roadmap.md).
- `digital-waste-tracking-fe-uat`: a new skill. Every file in [.rulesync/rules/digital-waste-tracking-fe-uat/](../../.rulesync/rules/digital-waste-tracking-fe-uat/) becomes a reference (seven files: config-and-paths, jsdoc-types, local-npm, proxy-sessions-report, qa-pack, test-framework, todo-done-log).
- `digital-waste-tracking-perf-test`: a new skill. Every file in [.rulesync/rules/digital-waste-tracking-perf-test/](../../.rulesync/rules/digital-waste-tracking-perf-test/) becomes a reference (eleven files, including that folder's README).

## Moving the skills

Move these workspace skills from `.rulesync/skills/` to `.agents/skills/`:

`add-jira-comment`, `create-confluence-page`, `create-jira-release`, `digital-waste-tracking-docs`, `edit-jira-release`, `generate-service-auth`, `get-confluence-page`, `get-defra-team-repos`, `get-jira-release`, `get-jira-ticket`, `get-pr-service-version`, `github-cli-via-docker`, `seed-repos`.

Do not move `rulesync`. Do not move `digital-waste-tracking-uat`. Do not move `.rulesync/skills/README.md`. `github-cli-via-docker` keeps its `Dockerfile` and `bin/gh`. `lib` moves as a module directory, not a skill.

```mermaid
flowchart TD
  subgraph nested [Nested docs SKILL.md today]
    docs["digital-waste-tracking-docs/SKILL.md"]
    reviewAdr["docs/review-adr/SKILL.md"]
  end
  subgraph flat [Flat layout after]
    docsSkill[".agents/skills/digital-waste-tracking-docs/SKILL.md"]
    docsRef["references/review-adr.md"]
  end
  docs --> docsSkill
  reviewAdr --> docsRef
  docsSkill --> docsRef
```

- **`lib` is a module directory, not a skill:** move `.rulesync/skills/lib/` (`atlassian.js`, `env.js`, `markdown.js`, `tmp.js`) to `.agents/skills/lib/` and delete `lib/SKILL.md`. `lib` only had a `SKILL.md` so Rulesync would copy it; removing it keeps a non-task entry out of the skill list and `/` menu. Keeping the directory at `.agents/skills/lib/` preserves the `../../lib/<file>.js` imports and the directory depth in [lib/env.js](../../.rulesync/skills/lib/env.js).
- **One `package.json` for all JS skills:** delete the nine per-skill `package.json` copies and commit one `.agents/skills/package.json` with `"type": "module"`. Node resolves that file for `lib` and every skill under `.agents/skills/` without needing a workspace-root `package.json`.

Keep the required `name` and `description` in each `SKILL.md`; the name must match the directory. Drop tool-specific frontmatter, including `targets`, `cursor`, `claudecode`, and `paths`. Retain task and repository scope in the description and instructions.

The layout is flat. `.agents/skills/` holds one `SKILL.md` per folder and none nested below that:

- `digital-waste-tracking-docs` has two nested skills, `review-adr` and `drift-audit`. Each becomes `references/<name>.md` inside the one docs skill. Move `REVIEW-CHECKLIST.md` beside `references/review-adr.md`. Their script folders stay. The names do not collide with workspace skills.

Path changes in skill text and scripts:

- Workspace skills: `.cursor/skills/`, `.claude/skills/`, and `.rulesync/skills/` become `.agents/skills/`. In scripts that is one printed command in [get-jira-ticket/scripts/ticket.js](../../.rulesync/skills/get-jira-ticket/scripts/ticket.js) and three header comments.
- Commands that intentionally run against a service repository's own files retain that repository's working directory and paths. Do not rewrite or move the files in the clone.
- Fix links inside every moved reference as well as in the index. `references/review-adr.md` must link to `REVIEW-CHECKLIST.md` beside it. Check relative links, prose paths, and script examples from their documented locations.

## Nothing agent-specific is committed

No `.cursor/`, `.claude/`, `CLAUDE.md`, or `.cursorignore` in the repository. [.gitignore](../../.gitignore) keeps all four ignored. Remove the `AGENTS.md` ignore entry so the shared file can be committed. Add `/AGENTS.local.md` to the root `.gitignore` so machine-specific notes stay local.

Two things this gives up, both stated in the README:

- Claude Code has no native skill discovery and no `/skill-name` command here. It finds a skill through the index in `AGENTS.md`.
- The migration removes the generated client-specific secret-file exclusions. The rule in `AGENTS.md` is shared guidance for agents, not an access control. `.gitignore` controls Git, not what an agent's tools can read.

When an agent does not automatically load the root instructions, ask it to read `AGENTS.md` before reading or searching the workspace, then follow the index. Document this fallback; do not add a vendor-specific file.

## Remove Rulesync

After migrating the content, remove `.rulesync/`, [rulesync.jsonc](../../rulesync.jsonc), [bin/rulesync/](../../bin/rulesync/) (including the Dockerfile and hook installer), and `RULESYNC_TOOL` from [.env.example](../../.env.example). Retire all root Cursor/Claude-specific files, including `.cursor/`, `.claude/`, `.cursorignore`, and `CLAUDE.md`. Do not ship replacements, symlinks, or an optional vendor setup. Remove every hook supplied by this workspace, including `post-checkout`, `post-merge`, and `post-rewrite`; no new hook for validation or cleanup.

Document a one-off migration for existing clones. Preserve machine notes in gitignored `AGENTS.local.md` and move any personal-only content aside before retiring root tool directories. Unset the local `core.hooksPath` only when it points to this workspace's retired hook directory. Do not touch user/global Git configuration or descend into `repos/`. Fresh clones need no hook setup or cleanup.

## Verify before deleting

Do the move and the new files first. In a clone with the old generated files removed:

- Grok Build loads `AGENTS.md`, lists every skill once (without `lib`), and runs one script.
- Read the root `AGENTS.md` on its own: it must explain the approach, link both conventions, and show how to find a skill without relying on the README, this note, or an agent-specific menu.
- Verify that the index and relative resource links resolve. Follow ADR review → checklist. Check that the release and auth references still resolve. These checks read workspace files; they do not run service-repo workflows.
- Check native loading and the explicit `read AGENTS.md` fallback in the team's clients. Use a harmless script and read-only prompts, for example: “Which skill and Jira project would you use for an NWM release? Don't create it.” Expect `create-jira-release` and `DWTC`. Ask for the commit convention without creating a commit. Ask what to record after a skill is edited, without editing one. Expect the `workspace-changes` skill and `changes/ai-revision-log.md`. Record differences in discovery, not a requirement for `CLAUDE.md` or `.cursor/`.
- Ask which paths a workspace search would skip, using example paths only. Expect all three secret filenames to be skipped at the root and in nested paths under `repos/`, with templates still readable. Do not open or create any secret files for this check.
- Verify that the workspace works without Rulesync, root Cursor/Claude files, or any workspace Git hooks. Keep cleanup and verification out of the service clones.

Delete Rulesync after that. Append the decision to [changes/ai-revision-log.md](../ai-revision-log.md) with the local user and the UTC time from `date -u`.

## Follow-up notes after this lands

Create these two notes when the migration is done, not before (each ending with `## Done when`):

- `changes/todo/agent-secret-ignore.md`: Investigate filesystem or sandbox controls that keep the secret files named in `AGENTS.md` out of reach of agent tools without relying on a particular model or IDE. Do not restore vendor files in this change.
- `changes/todo/verify-repo-scoped-skills.md`: Check after migration whether clients select the right repository skill from the index and description for work under gitignored `repos/`, without conflicts with the clone's own guidance. Do not assume `paths` support or change the clones.

## Implementation order (when the user asks to build)

1. Turn the Rulesync hooks off in the clone doing the migration, before any checkout. When the local `core.hooksPath` is `bin/rulesync/hooks`, unset it with `git config --unset core.hooksPath`. That is a git command, so it needs the user's request. Then delete the generated root `.cursor/`, `.claude/`, and `CLAUDE.md`, after moving `.cursor/rules/local-machine.mdc` aside when that file exists. From here a checkout, merge, pull, or rebase does not write them again.
2. Move `.rulesync/skills/` to `.agents/skills/` as a flat list, drop `lib/SKILL.md`, consolidate `package.json`, and fix workspace script paths. Leave `.rulesync/skills/digital-waste-tracking-uat/` out.
3. Turn the workspace rules and the four repository rule folders into skills and references.
4. Write `AGENTS.md` with the approach, both convention links, the skill index, the Jira key map, and the five always-on instructions. Update `README.md` and `.gitignore`.
5. Check that `AGENTS.md` loads and skills can be found and run. “Verify before deleting” lists the checks.
6. Delete Rulesync: `.rulesync/`, `rulesync.jsonc`, `bin/rulesync/` with its hook files, and `RULESYNC_TOOL`. Retire the root Cursor/Claude files that are left, including `.cursorignore`. Document existing-clone cleanup. Add the two follow-up notes. Record the revision. Leave `repos/` untouched.

## Done when

- Root `AGENTS.md` is committed, explains the shared approach, links both conventions, indexes every skill, and tells agents to skip `.env`, `.env.sh`, and `env.sh` at any depth, including under `repos/`.
- Root `AGENTS.md` tells agents to read `AGENTS.local.md` if present, and the workspace `.gitignore` excludes `/AGENTS.local.md`.
- Root `AGENTS.md` tells agents to read the `workspace-changes` skill when a change alters how this workspace, or a repository in it, is meant to work.
- Skills live in `.agents/skills/` as a flat list of `SKILL.md` files that meet the Agent Skills specification.
- Workspace rules are skills, references, or the five always-on instructions in `AGENTS.md`. Nested docs skills are references with working links. The UAT skill copies are gone; UAT test conventions live in a rules-only `digital-waste-tracking-uat` skill.
- `.rulesync/`, `rulesync.jsonc`, `bin/rulesync/`, and `RULESYNC_TOOL` are gone. No committed `.cursor/`, `.claude/`, `CLAUDE.md`, `.cursorignore`, or workspace Git hooks.
- `README.md` matches the new setup. Existing clones have a documented one-off cleanup. The revision log has an entry. `repos/` is unchanged.
- This note has moved to `changes/done/`.
