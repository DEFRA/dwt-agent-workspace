# AI revision log

What changed locally, in the order it happened, so a later change can be unpicked. `changes/todo/` is open work. This log is the record of a change.

This workspace is the git repository `dwt-agent-workspace`. It orchestrates work across the service repositories in `repos/`. This log records local changes made in this workspace. It does not record changes other people make in the repositories.

Append the next numbered section when a local decision moves or how a repository in this workspace runs changes. Leave older sections as they were. Each section names the local user and the UTC time from `date -u`. Do not record a commit. Then say what changed, concretely enough to unpick, and which rule or note it covers.

## 1. Revision log

Lewis Magri, 2026-11-11 13:26 UTC, workspace root, no base commit

Created `changes/` at the workspace root, with `todo/`, `done/`, and this log, so later changes are appended here. Added `.cursor/rules/todo-done-log.mdc`.

A repository that already keeps its own `changes/` records work inside that repository there. This folder is for work that spans repositories, and for repositories that do not keep their own.

Covers: `.cursor/rules/todo-done-log.mdc`.

## 2. Local log, no git

Lewis Magri, 2026-11-11 13:29 UTC

This workspace is for personal use. It orchestrates work across the repositories. It is not a git project, so a log entry does not record a commit and git commands are not part of writing one.

The log records local changes made in this workspace. It does not record changes other people make in the repositories.

Covers: `.cursor/rules/todo-done-log.mdc`, `.cursor/rules/git-branches.mdc`.

## 3. Jira, Confluence, and GitHub skills

Lewis Magri, 2026-11-11 13:34 UTC

Copied the Jira, Confluence, and GitHub skills from `digital-waste-tracking-uat` into `.cursor/skills/`: `get-jira-ticket`, `get-jira-release`, `get-pr-service-version`, `get-confluence-page`, `create-jira-release`, `create-release-note-in-confluence`, and `create-confluence-page`. Copied `docs/ai/atlassian-credentials.md` with them. `.tmp/` is scratch output and is listed in `.gitignore`.

`create-uat-tests-from-jira` and the UAT test rules stay in `digital-waste-tracking-uat`. They write tests for that repository.

Covers: `.cursor/rules/atlassian-skills.mdc`, `.cursor/skills/README.md`.

## 4. No test plans in pull request descriptions

Lewis Magri, 2026-11-17 21:19 UTC

Added `.cursor/rules/pull-request-descriptions.mdc`. PR bodies stay a short summary of what changed and why. Do not add a Test plan section or verification checklist — this workspace is QA-led, and the suite/CI cover verification.

Covers: `.cursor/rules/pull-request-descriptions.mdc`.

## 5. Internal names to Jira boards

Lewis Magri, 2026-11-23 14:01 UTC

Added `.cursor/rules/jira-project-names.mdc`. NWM is Jira project DWTC. SPI is DWTSPI, board 03 Delivery (14179). WOE is DR, board WOE board (16635). Releases for these three teams are Jira fix versions on that project, not Confluence pages.

Pointed `.cursor/rules/atlassian-skills.mdc` at that mapping.

Covers: `.cursor/rules/jira-project-names.mdc`, `.cursor/rules/atlassian-skills.mdc`.

## 6. NWM board

Lewis Magri, 2026-11-23 14:02 UTC

Set the NWM board in `.cursor/rules/jira-project-names.mdc` to DWT Collections Kanban, board 15782 on project DWTC. The Jira board title is still DWT Collections Kanban. National Waste Movements is the internal name for that board.

Covers: `.cursor/rules/jira-project-names.mdc`.

## 7. Shared Jira release description

Lewis Magri, 2026-11-23 14:04 UTC

Added `.cursor/rules/jira-release-description.mdc` from DWTC release 48175, RoW enhancements v1. The description is one summary sentence, then a Services and versions list. The same shape is for NWM, SPI, and WOE. Each version links to its GitHub tag. The first version is what ext-test and prod are running. The second is the version this release deploys.

Pointed `.cursor/rules/atlassian-skills.mdc` at that rule.

Covers: `.cursor/rules/jira-release-description.mdc`, `.cursor/rules/atlassian-skills.mdc`.

## 8. Release Notes section title

Lewis Magri, 2026-11-23 14:30 UTC

The Release notes body is the rich text section on the Jira release, not the description. Name that section `Release Notes`. Read and write it with Jira GraphQL: `jira.versionById.richTextSection`, `jira.updateJiraVersionRichTextSectionTitle`, and `jira.updateJiraVersionRichTextSectionContent`. Do not put the version list in the description.

Covers: `.cursor/rules/jira-release-description.mdc`.

## 9. Release notes stay in Jira

Lewis Magri, 2026-11-23 14:35 UTC

Release notes are no longer Confluence pages. `create-jira-release` writes `--release-notes-file` to the Release Notes section and keeps the description to one sentence. `create-release-note-in-confluence` is retired. The skill map, related skill links, `docs/ai/atlassian-credentials.md`, and `.cursor/rules/atlassian-skills.mdc` point at that Jira section.

Covers: `.cursor/skills/create-jira-release/SKILL.md`, `.cursor/skills/create-jira-release/scripts/create-release.sh`, `.cursor/skills/create-jira-release/scripts/write-release-notes.py`, `.cursor/skills/create-release-note-in-confluence/SKILL.md`, `.cursor/skills/README.md`, `.cursor/rules/atlassian-skills.mdc`, `docs/ai/atlassian-credentials.md`.

## 10. Read the Release Notes section

Lewis Magri, 2026-11-23 14:37 UTC

`get-jira-release` now reads the custom rich text section as well as the description and work items. `release-sections.sh` writes `sections.txt` and `sections.json`. Jira has one section per fix version. Its title is the name set on the release page.

Covers: `.cursor/skills/get-jira-release/SKILL.md`, `.cursor/skills/get-jira-release/scripts/release-sections.sh`, `.cursor/skills/get-jira-release/scripts/release-sections.py`.

## 11. Release stages

Lewis Magri, 2026-11-23 14:55 UTC

`create-jira-release` sets release stages. Planned is first, Released is last, and the default middle stage is Ext-Test. Do not add Unreleased beside Planned, and do not rename Released to Production. A create uses that list unless `--stages` is passed. An update leaves the stages unchanged unless `--stages` is passed.

Covers: `.cursor/skills/create-jira-release/SKILL.md`, `.cursor/skills/create-jira-release/scripts/create-release.sh`, `.cursor/skills/create-jira-release/scripts/set-release-stages.py`.

## 12. Edit an existing release

Lewis Magri, 2026-11-23 15:00 UTC

Editing a Jira release is `edit-jira-release`. Creating one stays `create-jira-release`. An edit changes only the fields passed: description, Release Notes section, stages, date, name, or tickets. Stages still start with Planned and end with Released. Ext-Test is not applied on edit unless `--stages` includes it.

Covers: `.cursor/skills/edit-jira-release/SKILL.md`, `.cursor/skills/edit-jira-release/scripts/edit-release.sh`, `.cursor/skills/create-jira-release/SKILL.md`, `.cursor/skills/README.md`, `.cursor/rules/atlassian-skills.mdc`, `docs/ai/atlassian-credentials.md`.

## 13. Scheduled dates only

Lewis Magri, 2026-11-23 15:04 UTC

The Release Notes template keeps two dates: `Release to ext-test scheduled for` and `Release to Production scheduled for`. Each value is a day, such as `19 Nov 2026`, with no time. Leave a line empty when it is not scheduled. Do not add `Release note created`, `Release to ext-test`, or `Release to Production`.

Covers: `.cursor/rules/jira-release-description.mdc`, `.cursor/skills/create-jira-release/SKILL.md`, `.cursor/skills/edit-jira-release/SKILL.md`.

## 14. Config changes

Lewis Magri, 2026-11-23 15:34 UTC

The Release Notes template has a Config changes section. One bullet per environment variable the release adds, changes, or removes. A non-secret links to its file in cdp-app-config. A secret is named as a CDP secret, with the service and environments, and the value is not written in the note. Write None when there are no config changes.

Covers: `.cursor/rules/jira-release-description.mdc`, `.cursor/skills/create-jira-release/SKILL.md`, `.cursor/skills/edit-jira-release/SKILL.md`.

## 15. Relevant Test Reports

Lewis Magri, 2026-11-23 15:36 UTC

The Release Notes template has a Relevant Test Reports section. One bullet per CDP test suite report. The label is the kind of run, such as UAT, regression, compatibility, or perf-test. The link is `https://portal.cdp-int.defra.cloud/test-suites/report/<environment>/<test-suite>/<run-id>/index.html`. Leave off a kind that was not run. Write None when there are no reports.

Covers: `.cursor/rules/jira-release-description.mdc`, `.cursor/skills/create-jira-release/SKILL.md`, `.cursor/skills/edit-jira-release/SKILL.md`.

## 16. Ask for test reports

Lewis Magri, 2026-11-23 15:38 UTC

Creating a release asks for Relevant Test Reports before the note is written. Editing a release asks when that section has no reports. Each report is a CDP link and a type of test. The user can say they have not run them or do not have them yet, and only then is the section `None`. Do not invent a link.

Covers: `.cursor/rules/jira-release-description.mdc`, `.cursor/skills/create-jira-release/SKILL.md`, `.cursor/skills/edit-jira-release/SKILL.md`.

## 17. Phase 1 documentation

Lewis Magri, 2026-11-23 15:51 UTC

A Receipt of Waste (Phase 1) release note records whether the upcoming API changes page, the OpenAPI spec, and the other docs in `waste-tracking-service` need an update. The page is `docs/api-upcoming-changes.md`, published at `https://defra.github.io/waste-tracking-service/preview/api-upcoming-changes/`. The spec is `docs/apiSpecifications/ReceiptAPI.yml`. Creating a release asks. Editing a release asks when the note does not already say. Link each pull request. Write `No change` or `None` only when the user says so. Leave the section out of a Phase 2 release.

Covers: `.cursor/rules/waste-tracking-phases.mdc`, `.cursor/rules/jira-release-description.mdc`, `.cursor/skills/create-jira-release/SKILL.md`, `.cursor/skills/edit-jira-release/SKILL.md`.

## 18. Release note summary

Lewis Magri, 2026-11-23 15:52 UTC

The Release Notes section opens with Description. It is a few lines summarising what the tickets change. It is not the one-sentence description field, and it does not retell the tickets. A Description that is already written stays as it is.

Covers: `.cursor/rules/jira-release-description.mdc`, `.cursor/skills/create-jira-release/SKILL.md`, `.cursor/skills/edit-jira-release/SKILL.md`.

## 19. Description bullets

Lewis Magri, 2026-11-23 15:53 UTC

The Description at the top of the Release Notes section is short bullet sentences, one per change. It is not one sentence. A Description that is already written stays as it is. The description field on the fix version is still one sentence.

Covers: `.cursor/rules/jira-release-description.mdc`, `.cursor/skills/create-jira-release/SKILL.md`, `.cursor/skills/edit-jira-release/SKILL.md`.

## 20. Fetch the release before an edit

Lewis Magri, 2026-11-23 16:01 UTC

An edit starts by fetching the current release with get-jira-release, including when it was fetched earlier in the session. The draft uses that fetch: description, Release Notes section, and work items.

Covers: `.cursor/rules/jira-release-description.mdc`, `.cursor/rules/atlassian-skills.mdc`, `.cursor/skills/edit-jira-release/SKILL.md`, `.cursor/skills/README.md`.

## 21. External comms

Lewis Magri, 2026-11-23 16:01 UTC

The Release Notes template has an External comms section. Creating a release asks whether external comms need an update. Editing a release asks when the note does not already answer. A Receipt of Waste (Phase 1) release uses https://defra.github.io/waste-tracking-service. A National Waste Movements (Phase 2) release uses https://github.com/DEFRA/digital-waste-tracking-api-site. When the answer is yes, the note links that site and names the change. `No change` is written only when the user says there is nothing to update.

Covers: `.cursor/rules/jira-release-description.mdc`, `.cursor/rules/waste-tracking-phases.mdc`, `.cursor/skills/create-jira-release/SKILL.md`, `.cursor/skills/edit-jira-release/SKILL.md`.

## 22. Release date is the production day

Lewis Magri, 2026-11-23 16:18 UTC

The Jira release date and `Release to Production scheduled for` are the same day. Changing either sets both. `Release to ext-test scheduled for` stays its own day. RoW enhancements v1 uses 24 Nov 2026.

Covers: `.cursor/rules/jira-release-description.mdc`, `.cursor/rules/atlassian-skills.mdc`, `.cursor/skills/create-jira-release/SKILL.md`, `.cursor/skills/edit-jira-release/SKILL.md`, `.cursor/skills/edit-jira-release/scripts/edit-release.sh`.

## 23. Test results URL and separate versions

Lewis Magri, 2026-11-23 16:18 UTC

A CDP test link is `https://portal.cdp-int.defra.cloud/test-suites/test-results/<environment>/<version>/<test-suite>/<run-id>/index.html`. A run can come from any test repo executed in CDP. Keep the URL the user gave. A merge to `main` mints a version for that repo. Service repos and test repos each keep their own versions. The version in a test-results URL is the test repo's version, and it is not expected to match the service versions.

Covers: `.cursor/rules/jira-release-description.mdc`, `.cursor/skills/create-jira-release/SKILL.md`, `.cursor/skills/edit-jira-release/SKILL.md`, `.cursor/skills/get-pr-service-version/SKILL.md`, `.cursor/skills/get-pr-service-version/scripts/pr-version.sh`.

## 24. Docs can go out before release day

Lewis Magri, 2026-11-23 16:18 UTC

Phase 1 docs publish from `main`, so they can go out before the release date. When that has happened, the Receipt of Waste documentation section says `Already updated. Published early.`

Covers: `.cursor/rules/jira-release-description.mdc`, `.cursor/rules/waste-tracking-phases.mdc`, `.cursor/skills/create-jira-release/SKILL.md`, `.cursor/skills/edit-jira-release/SKILL.md`.

## 25. Check the release after a write

Lewis Magri, 2026-11-23 16:18 UTC

An edit is built from a fresh get-jira-release fetch. After the write, get-jira-release runs again. The fetched release date, production scheduled day, and Release Notes section must match the edit, and unchanged content must still be there.

Covers: `.cursor/rules/jira-release-description.mdc`, `.cursor/rules/atlassian-skills.mdc`, `.cursor/skills/edit-jira-release/SKILL.md`, `.cursor/skills/README.md`.

## 26. Get release includes related work, stage, and status

Lewis Magri, 2026-11-23 16:28 UTC

`get-jira-release` fetches status, start date, release date, the stage list and current stage, the tickets, Related work, and the Release Notes section. `fetch-release.sh` runs that whole read. Status is Unreleased, Released, or Archived. Stage is separate from status.

Covers: `.cursor/skills/get-jira-release/SKILL.md`, `.cursor/skills/get-jira-release/scripts/fetch-release.sh`, `.cursor/skills/get-jira-release/scripts/release.sh`, `.cursor/skills/get-jira-release/scripts/release-stages.sh`, `.cursor/skills/get-jira-release/scripts/release-related-work.sh`, `.cursor/skills/edit-jira-release/SKILL.md`, `.cursor/rules/jira-release-description.mdc`, `.cursor/rules/atlassian-skills.mdc`.

## 27. External comms lists phases

Lewis Magri, 2026-11-23 16:33 UTC

External comms is one section. It has an optional Phase 1 (RoW) line linking https://github.com/DEFRA/waste-tracking-service, and an optional Phase 2 (NWM) line linking https://github.com/DEFRA/digital-waste-tracking-api-site. The bullets under a phase say what was updated or what still needs an update. For Phase 1 those bullets are the Receipt of Waste documentation. Include a phase only when this release updates it. There is no separate Receipt of Waste documentation heading.

Covers: `.cursor/rules/jira-release-description.mdc`, `.cursor/rules/waste-tracking-phases.mdc`, `.cursor/skills/create-jira-release/SKILL.md`, `.cursor/skills/edit-jira-release/SKILL.md`.

## 28. Release note block is a template

Lewis Magri, 2026-11-23 16:37 UTC

The Release Notes example is a template. Comments mark optional parts: a service line, a config line, a test report, and a phase under External comms. Include an optional part only when this release has something to record there. Do not copy a comment, a placeholder, or an optional part that does not apply. Under a phase, write a bullet only for what the user says was updated or still needs an update. One answer can cover more than one doc.

Covers: `.cursor/rules/jira-release-description.mdc`, `.cursor/skills/create-jira-release/SKILL.md`, `.cursor/skills/edit-jira-release/SKILL.md`.

## 29. External comms bullets link the page

Lewis Magri, 2026-11-23 16:39 UTC

A bullet under Phase 1 (RoW) or Phase 2 (NWM) includes a link to the page when one exists. Leave the link off when it does not. Do not invent a page URL.

Covers: `.cursor/rules/jira-release-description.mdc`, `.cursor/skills/create-jira-release/SKILL.md`, `.cursor/skills/edit-jira-release/SKILL.md`.

## 30. Post a release in Slack

Lewis Magri, 2026-11-23 16:49 UTC

After creating or editing a release, remind the user to post it in the private Slack channel defra-dwt-releases: https://equalexperts.slack.com/archives/C0CHZR18GCF. Include the Jira release link.

Covers: `.cursor/rules/jira-release-description.mdc`, `.cursor/rules/atlassian-skills.mdc`, `.cursor/skills/create-jira-release/SKILL.md`, `.cursor/skills/edit-jira-release/SKILL.md`, `.cursor/skills/README.md`.

## 31. Workspace is the dwt-agent-workspace repository

Lewis Magri, 2026-11-24 16:29 UTC

This workspace was set up as the git repository `dwt-agent-workspace`. Cursor rules and skills are in `.cursor`. `changes/` and `docs/` are part of that repository. Service repositories are cloned into `repos/`.

`.gitignore` ignores `repos/` and `.tmp/`.

Git for a service repository runs inside `repos/<name>`. Git for this workspace runs at the repository root, and only when asked. A log entry still does not record a commit.

Covers: `.cursor/rules/git-branches.mdc`, `.cursor/rules/todo-done-log.mdc`, `changes/README.md`, `.gitignore`.

## 32. Atlassian credentials in .env

Lewis Magri, 2026-11-24 16:52 UTC

`docs/ai/atlassian-credentials.md` told people to export `ATLASSIAN_USER` and `ATLASSIAN_TOKEN` from the shell profile. That file is removed. Credentials for this shared repository live in a gitignored `.env` at the workspace root, copied from `.env.example`.

`.cursor/rules/atlassian-credentials.mdc` is the setup rule. Skill scripts load that file through `.cursor/skills/lib/load-env.sh` and `load_env.py`. When `.env` exists, its values replace the environment, including a blank value. When `.env` is missing, scripts still use variables already in the environment.

Covers: `.cursor/rules/atlassian-credentials.mdc`, `.cursor/rules/atlassian-skills.mdc`, `.cursor/skills/lib/load-env.sh`, `.cursor/skills/lib/load_env.py`, `.env.example`, `.gitignore`, `.cursor/skills/`.

## 33. GitHub CLI runs through the github-cli-via-docker skill

Lewis Magri, 2026-11-25 10:43 UTC

This machine has no `gh` on the host. `github-cli-via-docker` is a repository skill that runs the GitHub CLI in the local `dwt-gh` image. `.cursor/rules/local-machine.mdc` tells this machine to use that skill for every `gh` command. The rule stays uncommitted.

Covers: `.cursor/skills/github-cli-via-docker/SKILL.md`, `.cursor/rules/local-machine.mdc`, `.cursor/skills/README.md`.

## 34. Workspace is for developers and QAs

Lewis Magri, 2026-11-25 10:45 UTC

The pull request rule said this workspace is QA-led and that pull requests are for test packs, fixtures, and tooling. Developers and QAs use this workspace. Other roles may use it later. Pull requests cover product changes, test packs, fixtures, and tooling. The short description stays. There is still no Test plan section, checklist, or runbook in the pull request body.

Covers: `.cursor/rules/pull-request-descriptions.mdc`.

## 35. A pull request can change anything in the repository

Lewis Magri, 2026-11-25 10:47 UTC

The pull request rule listed product changes, test packs, fixtures, and tooling. A pull request can change anything in the repository. The short description stays. There is still no Test plan section, checklist, or runbook in the pull request body.

Covers: `.cursor/rules/pull-request-descriptions.mdc`.

## 36. Shareable generated files go in .tmp/generated

Lewis Magri, 2026-11-25 10:51 UTC

`docs/Phase-1-create-vs-Phase-2-undocumented-receipt.pdf` moved to `.tmp/generated/Phase-1-create-vs-Phase-2-undocumented-receipt.pdf`. `docs/` is removed. A file generated for someone to open or share goes in `.tmp/generated/`. Fetched Jira, Confluence, and GitHub output stays in its own folder under `.tmp/`.

Covers: `.cursor/rules/generated-artifacts.mdc`, `.gitignore`, `.cursor/skills/README.md`.

## 37. seed-repos clones the user's DEFRA team into repos/

Lewis Magri, 2026-11-25 10:55 UTC

`seed-repos` uses `gh` to read the DEFRA team the logged-in user belongs to, then clones that team's repositories into `repos/`. One team is the source. When the user is in more than one DEFRA team, the source is Digital Waste Tracking. A directory already in `repos/` is left as it is. The workspace repository is not cloned into `repos/`. On this machine `gh` is the `dwt-gh` image.

Covers: `.cursor/skills/seed-repos/SKILL.md`, `.cursor/skills/seed-repos/scripts/seed-repos.sh`, `.cursor/rules/git-branches.mdc`, `.cursor/skills/README.md`.

## 38. Skills stay generic

Lewis Magri, 2026-11-25 10:59 UTC

Skills are for the whole team. They call `gh` and do not describe this machine. `seed-repos` no longer tells the reader to use the `dwt-gh` image, and its script calls `gh`. `github-cli-via-docker` no longer points at the local machine rule. Machine-specific context stays in `.cursor/rules/local-machine.mdc`: this machine has no `gh` on the host, so those `gh` commands run through `github-cli-via-docker`.

Covers: `.cursor/skills/seed-repos/SKILL.md`, `.cursor/skills/seed-repos/scripts/seed-repos.sh`, `.cursor/skills/github-cli-via-docker/SKILL.md`, `.cursor/rules/local-machine.mdc`.

## 39. A template for the local machine file

Lewis Magri, 2026-11-25 11:01 UTC

`.cursor/rules/local-machine.mdc` is gitignored, so the team cannot see what it is for. `.cursor/rules/local-machine-file.mdc` explains it and holds the template to copy. The file is for a missing tool, the command that replaces it, or how Docker runs on that machine. Shared rules and skills stay the same for the whole team.

Covers: `.cursor/rules/local-machine-file.mdc`, `.cursor/rules/.gitignore`.

## 40. Rules tightened, decisions unchanged

Lewis Magri, 2026-11-25 11:04 UTC

The Cursor rules were shortened so they stay in the agent context. Repeated sentences were cut. The decisions, commands, mappings, links, and the Jira release note template are unchanged. `.cursor/rules/jira-release-description.mdc` is no longer applied on every turn. Read it before creating or editing a release. The Jira and Confluence rule says to do that.

Covers: `.cursor/rules/`.

## 41. A rule for writing rules

Lewis Magri, 2026-11-25 16:07 UTC

`.cursor/rules/writing-rules.mdc` records how a rule is added or edited. State the decision, command, mapping, link, or template, and cut a repeated sentence. A rule that changes any turn stays `alwaysApply`. A long rule for one task does not, and a short always-on rule names when to read it. Shared rules are for the whole team and call a tool by its name. Machine-only facts stay in `local-machine.mdc`. One rule owns a detail. Tightening wording leaves the decision in place.

Covers: `.cursor/rules/writing-rules.mdc`.

## 42. Plain sentences in the rules

Lewis Magri, 2026-11-25 16:09 UTC

The rules now ask for plain sentences a person and an agent can follow. Unfinished sentences were completed. A pronoun that did not name its subject was replaced with the subject. The decisions are unchanged.

Covers: `.cursor/rules/writing-rules.mdc`, `.cursor/rules/atlassian-skills.mdc`, `.cursor/rules/jira-release-description.mdc`, `.cursor/rules/waste-tracking-phases.mdc`, `.cursor/rules/todo-done-log.mdc`, `.cursor/rules/git-branches.mdc`, `.cursor/rules/pull-request-descriptions.mdc`, `.cursor/rules/commit-messages.mdc`, `.cursor/rules/atlassian-credentials.mdc`.

## 43. One rule owns each release-note decision

Lewis Magri, 2026-11-25 16:15 UTC

Unclear "one" and unfinished sentences in the Jira, release notes, and commit rules now name the release, the page, or the message. "Do not create a Confluence release note" and `Already updated. Published early.` stay in the release notes rule. The waste tracking phases rule points there instead of stating those decisions again. Phase 2 external comms is included when the release updates that phase or still needs an update, which is the release notes rule.

Covers: `.cursor/rules/atlassian-skills.mdc`, `.cursor/rules/jira-release-description.mdc`, `.cursor/rules/waste-tracking-phases.mdc`, `.cursor/rules/commit-messages.mdc`.

## 44. One bash loader for .env

Lewis Magri, 2026-11-25 16:25 UTC

Skill scripts source `.cursor/skills/lib/load-env.sh`. `load_env.py` is removed. Python scripts inherit the environment from the shell that sourced that file. A shell that starts Python calls `require_atlassian_env` first.

Covers: `.cursor/skills/lib/load-env.sh`, `.cursor/rules/atlassian-credentials.mdc`, `.cursor/skills/create-jira-release/scripts/write-release-notes.py`, `.cursor/skills/create-jira-release/scripts/set-release-stages.py`, `.cursor/skills/get-jira-release/scripts/release-sections.py`, `.cursor/skills/get-jira-release/scripts/release-stages.py`, `.cursor/skills/get-jira-release/scripts/release-sections.sh`, `.cursor/skills/get-jira-release/scripts/release-stages.sh`.

## 45. load-env.sh sources .env

Lewis Magri, 2026-11-25 16:32 UTC

`.cursor/skills/lib/load-env.sh` sources the workspace `.env`. The directory walk and the line parser are gone. When `.env` exists, its values still replace the environment, including a blank value. When `.env` is missing, the script still uses variables already in the environment, then stops if the Atlassian variables are empty.

Covers: `.cursor/skills/lib/load-env.sh`.

## 46. Skill scripts are vanilla JavaScript

Lewis Magri, 2026-11-25 17:01 UTC

Skill scripts are vanilla ESM JavaScript with JSDoc. Node is 22.23.4, the version `waste-movement-backend` uses. `.cursor/skills/package.json` sets `"type": "module"` and lists no dependencies. Scripts use Node built-ins and run with `node`. `.env` is loaded by `.cursor/skills/lib/env.js`. The shell and Python scripts are removed. The retired Confluence release-note scripts are removed with them. On this machine there is no host `node` or `npm`, and this workspace has no Dockerfile, so those commands use the `node:22.23.4` image. The `dwtnpm` alias is not used here.

Covers: `.cursor/rules/skill-scripts.mdc`, `.cursor/rules/atlassian-credentials.mdc`, `.cursor/rules/atlassian-skills.mdc`, `.cursor/rules/local-machine.mdc`, `.cursor/skills/`.

## 47. This machine does not run npm for skills

Lewis Magri, 2026-11-25 17:04 UTC

`.cursor/rules/local-machine.mdc` no longer tells this machine to run `npm` in the Node image. Skill scripts have no dependencies. The `node:22.23.4` image is only the way to run `node`.

Covers: `.cursor/rules/local-machine.mdc`.

## 48. github-cli-via-docker stays bash

Lewis Magri, 2026-11-25 17:06 UTC

`github-cli-via-docker` is bash. It builds and runs the `dwt-gh` image. `build-image.js` is removed. Run `.cursor/skills/github-cli-via-docker/scripts/build-image.sh` with `bash`. The other skill scripts stay vanilla JavaScript.

Covers: `.cursor/skills/github-cli-via-docker/`, `.cursor/rules/skill-scripts.mdc`, `.cursor/skills/README.md`.

## 49. dwt-gh is a Dockerfile and Compose file

Lewis Magri, 2026-11-25 17:08 UTC

`github-cli-via-docker` no longer has a build script. `Dockerfile` installs GitHub CLI `2.105.0`. `compose.yaml` builds the `dwt-gh` image. Run `docker compose -f .cursor/skills/github-cli-via-docker/compose.yaml build`. `gh` commands stay `docker run` so the shell expands `$HOME` for the config mount.

Covers: `.cursor/skills/github-cli-via-docker/`, `.cursor/rules/skill-scripts.mdc`, `.cursor/skills/README.md`.

## 50. dwt-gh has no Compose file

Lewis Magri, 2026-11-25 17:11 UTC

`github-cli-via-docker` is a Dockerfile only. `compose.yaml` is removed. Build with `docker build -t dwt-gh .cursor/skills/github-cli-via-docker`. `gh` commands stay `docker run`.

Covers: `.cursor/skills/github-cli-via-docker/`, `.cursor/rules/skill-scripts.mdc`.

## 51. Skills may use JavaScript, Bash, or Docker

Lewis Magri, 2026-11-25 17:19 UTC

`.cursor/rules/skill-scripts.mdc` names three approved tools. JavaScript is for complex work and API requests. Bash is for a simple command sequence. A Dockerfile or Compose file runs a program a person may want to leave uninstalled. When that program uses workspace files, mount `$PWD` and set the working directory to `$PWD`.

Covers: `.cursor/rules/skill-scripts.mdc`.

## 52. A missing gh command runs through Docker

Lewis Magri, 2026-11-25 18:23 UTC

A skill calls `gh` by that name. When the command is installed, use it. When it is missing, run `gh` through the github-cli-via-docker skill. On this machine the node image has no `gh` or `docker` command, so the node container mounts the Docker socket and `HOST_HOME` and starts the `dwt-gh` image.

Covers: `.cursor/rules/skill-scripts.mdc`, `.cursor/rules/local-machine.mdc`, `.cursor/skills/lib/gh.js`, `.cursor/skills/seed-repos/`.

## 53. seed-repos is a shell script

Lewis Magri, 2026-11-25 18:35 UTC

`seed-repos` is bash. It calls `gh` for the team repositories, then `git clone` for each repository that is not already under `repos/`. The JavaScript script and `.cursor/skills/lib/gh.js` are removed. On this machine `node` no longer mounts the Docker socket. A missing `gh` still runs through the `dwt-gh` image.

Covers: `.cursor/skills/seed-repos/`, `.cursor/rules/local-machine.mdc`.

## 54. seed-repos clones into the workspace repos directory

Lewis Magri, 2026-11-25 18:37 UTC

`seed-repos.sh` resolves the workspace root four directories above the script. Clones go in `repos/`. A directory that is already there is still skipped.

Covers: `.cursor/skills/seed-repos/scripts/seed-repos.sh`.

## 55. seed-repos finds repos next to .env.example

Lewis Magri, 2026-11-25 18:39 UTC

`seed-repos` walks up from the script until it finds `.env.example`. Clones go in the `repos/` directory next to that file. A directory that is already there is skipped.

Covers: `.cursor/skills/seed-repos/`.

## 56. No default Jira project

Lewis Magri, 2026-11-26 09:25 UTC

A release has no default project. `create-release.js` requires `--project` and no longer falls back to `JIRA_PROJECT_KEY` or `DWTA`. The project key comes from the ticket, the release, or the name the user gave. Ask when none of those is known.

Covers: `.cursor/rules/jira-project-names.mdc`, `.cursor/skills/create-jira-release/`, `.cursor/skills/edit-jira-release/SKILL.md`.

## 57. This workspace does not name create-uat-tests-from-jira

Lewis Magri, 2026-11-26 09:25 UTC

Removed the `create-uat-tests-from-jira` link from `get-jira-ticket` and the skill index. Planning or writing API tests from a ticket stays in `digital-waste-tracking-uat`. This workspace does not name that skill.

Covers: `.cursor/skills/README.md`, `.cursor/skills/get-jira-ticket/SKILL.md`.

## 58. seed-repos uses the workspace root

Lewis Magri, 2026-11-26 09:27 UTC

`seed-repos` does not search for `.env.example`. The script is `.cursor/skills/seed-repos/scripts/seed-repos.sh`. The workspace root is four directories above that file. Clones go in `repos/` there. A directory that is already there is skipped.

Covers: `.cursor/skills/seed-repos/`.

## 59. Create and edit are separate release skills

Lewis Magri, 2026-11-26 09:32 UTC

`create-jira-release` only creates a fix version. It rejects `--version` and no longer sends a PUT. A duplicate name stops and names `edit-jira-release`. `edit-jira-release` is the only skill that changes a release that already exists. It does not create one.

Covers: `.cursor/skills/create-jira-release/`, `.cursor/skills/edit-jira-release/SKILL.md`.

## 60. DEFRA team repositories are fetched, then cloned

Lewis Magri, 2026-11-26 09:40 UTC

`get-defra-team-repos` calls `gh` and saves the logged-in user's DEFRA team repositories to `.tmp/defra-team-repos/`. `seed-repos` reads that list and clones a repository that is not already under `repos/`. The seed script does not call `gh` or Docker.

`github-cli-via-docker/bin/gh` is the `gh` command when the host has no `gh`. Put that `bin` directory on `PATH`. A shell alias is not visible inside a script.

Covers: `.cursor/skills/get-defra-team-repos/`, `.cursor/skills/seed-repos/`, `.cursor/skills/github-cli-via-docker/`, `.cursor/rules/skill-scripts.mdc`, `.cursor/rules/local-machine.mdc`, `.cursor/rules/git-branches.mdc`.

## 61. .env.example lists every variable a skill reads

Lewis Magri, 2026-11-26 09:52 UTC

`.env.example` lists every variable a skill reads, including the ones with a default. A commented line leaves that default in the script.

`create-release.js`, `edit-release.js`, and `link-related-work.js` now load `.env` before reading `JIRA_RELEASE_DESCRIPTION_FORMAT` and `JIRA_RELATED_WORK_CATEGORY`. Those two were read before the file was loaded, so a value in `.env` did not reach the script.

`ATLASSIAN_USER`, `ATLASSIAN_TOKEN`, and `GITHUB_TOKEN` are sent only as an Authorization header. Scripts do not print them and do not write them to `.tmp`.

Covers: `.env.example`, `.cursor/rules/atlassian-credentials.mdc`, `.cursor/skills/create-jira-release/scripts/create-release.js`, `.cursor/skills/create-jira-release/scripts/link-related-work.js`, `.cursor/skills/edit-jira-release/scripts/edit-release.js`.

## 62. No GitHub token in .env

Lewis Magri, 2026-11-26 10:05 UTC

`GITHUB_TOKEN` is removed from `.env.example` and from the credentials rule. A token in `.env` cannot read the DEFRA organisation the way this workspace uses GitHub. `get-pr-service-version` calls `gh`, which uses the logged-in DEFRA session. The JavaScript scripts are replaced by `pr-version.sh` and `pr-versions-from-file.sh`.

Covers: `.env.example`, `.cursor/rules/atlassian-credentials.mdc`, `.cursor/skills/get-pr-service-version/`.

## 63. Shared rules are generated by rulesync

Lewis Magri, 2026-11-26 11:20 UTC

Shared rules are authored in `.rulesync/rules/`. `rulesync generate` writes Cursor rules to `.cursor/rules/` and Claude Code rules to `.claude/rules/`. The rulesync rule is `root: true`, so that rule is written to `CLAUDE.md`.

`rulesync` runs from the `dwt-rulesync` image (rulesync 43.15.0) with the workspace mounted. `.githooks/pre-commit` runs generate and stages the generated files. Install that hook with `.cursor/skills/rulesync/scripts/install-hook.sh`.

The source was imported from Cursor (`rulesync import --targets cursor --features rules`). Generate targets are `cursor` and `claudecode`. The feature is `rules`. `delete: true` removes a generated file when its source rule is gone. `.cursor/rules/local-machine.mdc` stays gitignored and is not in the source.

Covers: `.rulesync/rules/`, `rulesync.jsonc`, `.cursor/skills/rulesync/`, `.githooks/pre-commit`, `.cursor/rules/rulesync.mdc`, `.cursor/rules/writing-rules.mdc`, `.cursor/rules/skill-scripts.mdc`, `CLAUDE.md`, `.claude/rules/`.

## 64. Skills are generated by rulesync

Lewis Magri, 2026-11-26 11:24 UTC

Skills are authored in `.rulesync/skills/`. `rulesync generate` writes them to `.cursor/skills/` and `.claude/skills/`. The features in `rulesync.jsonc` are `rules` and `skills`. The source was imported from Cursor (`rulesync import --targets cursor --features skills`).

`.cursor/skills/lib/`, `.cursor/skills/package.json`, and `.cursor/skills/README.md` are not generated. Scripts import `lib` from `.cursor/skills/lib/` and are run from `.cursor/skills/`. The commit hook also stages `.cursor/skills/`.

Covers: `rulesync.jsonc`, `.rulesync/skills/`, `.rulesync/rules/rulesync.md`, `.rulesync/rules/skill-scripts.md`, `.githooks/pre-commit`, `.cursor/skills/`, `.claude/skills/`.

## 65. Generated Cursor and Claude files are gitignored

Lewis Magri, 2026-11-26 11:30 UTC

Generated Cursor and Claude Code files are deleted from the tree and listed in `.gitignore`. That covers `.cursor/rules/`, the generated skill directories under `.cursor/skills/`, `CLAUDE.md`, `.claude/rules/`, and `.claude/skills/`. `.cursor/skills/lib/`, `.cursor/skills/package.json`, and `.cursor/skills/README.md` stay tracked.

The commit hook still runs `rulesync generate`. It does not stage the generated files. The `rulesync` and `gh` commands are the copies under `.rulesync/skills/`.

Covers: `.gitignore`, `.githooks/pre-commit`, `.rulesync/rules/rulesync.md`, `.rulesync/rules/skill-scripts.md`, `.rulesync/rules/local-machine-file.md`, `.cursor/rules/`, `.cursor/skills/`, `.claude/`, `CLAUDE.md`.

## 66. The shared skill library is generated for Cursor and Claude Code

Lewis Magri, 2026-11-26 11:34 UTC

`lib` is a skill in `.rulesync/skills/lib/`. Generate writes it to `.cursor/skills/lib/` and `.claude/skills/lib/`. Scripts import those modules with `../../lib/<file>.js` from either tree.

The workspace `package.json` sets `"type": "module"`. `.cursor/skills/package.json`, `.cursor/skills/README.md`, and the hand-kept `lib` are no longer tracked. The skill map is `.rulesync/skills/README.md`.

Covers: `.rulesync/skills/lib/`, `package.json`, `.gitignore`, `.rulesync/rules/rulesync.md`, `.rulesync/rules/skill-scripts.md`, `.rulesync/skills/README.md`.

## 67. package.json belongs to the JavaScript skills

Lewis Magri, 2026-11-26 11:40 UTC

The workspace `package.json` is removed. Each JavaScript skill has its own `package.json` that sets `"type": "module"`. `lib` has one too, because those modules use `import`. Generate copies that file with the skill into `.cursor/skills/` and `.claude/skills/`.

Covers: `.rulesync/skills/lib/package.json`, `.rulesync/skills/get-jira-ticket/package.json`, `.rulesync/skills/get-jira-release/package.json`, `.rulesync/skills/get-confluence-page/package.json`, `.rulesync/skills/create-jira-release/package.json`, `.rulesync/skills/edit-jira-release/package.json`, `.rulesync/skills/create-confluence-page/package.json`, `.rulesync/rules/skill-scripts.md`, `.rulesync/rules/rulesync.md`.

## 68. JavaScript skills link package.json to lib

Lewis Magri, 2026-11-26 11:42 UTC

The JavaScript skills no longer keep their own `package.json` text. Each one links `package.json` to `../lib/package.json`. That file sets `"type": "module"`. Generate copies the file into each skill for Cursor and Claude Code, because Node reads the `package.json` in the skill directory.

Covers: `.rulesync/skills/lib/package.json`, `.rulesync/skills/*/package.json`, `.rulesync/rules/skill-scripts.md`, `.rulesync/rules/rulesync.md`.

## 69. Commits do not generate Cursor or Claude files

Lewis Magri, 2026-11-26 11:51 UTC

`.githooks/` is gone. `.gitignore` ignores `.cursor/`, `.claude/`, `CLAUDE.md`, and `AGENTS.md`. A commit does not run `rulesync generate`. Run that command when the Cursor or Claude Code copies are needed.

The installed `.git/hooks/pre-commit` and `.rulesync/skills/rulesync/scripts/install-hook.sh` are removed.

Covers: `.gitignore`, `.rulesync/rules/rulesync.md`, `.rulesync/rules/local-machine-file.md`, `.rulesync/skills/rulesync/SKILL.md`.

## 70. The rulesync image is built from .rulesync

Lewis Magri, 2026-11-26 11:53 UTC

The `dwt-rulesync` image is built from `.rulesync/Dockerfile`. The old file was `.rulesync/skills/rulesync/Dockerfile`. From the workspace root, run `docker build -t dwt-rulesync .rulesync`. `.rulesync/.dockerignore` keeps the build context to that Dockerfile. The wrapper stays at `.rulesync/skills/rulesync/bin/rulesync`.

Covers: `.rulesync/Dockerfile`, `.rulesync/.dockerignore`, `.rulesync/rules/rulesync.md`, `.rulesync/rules/skill-scripts.md`, `.rulesync/skills/rulesync/SKILL.md`, `.rulesync/skills/rulesync/bin/rulesync`.

## 71. bin/rulesync/rulesync generates one tool

Lewis Magri, 2026-11-26 11:59 UTC

`bin/rulesync/rulesync` builds `dwt-rulesync` from `bin/rulesync/Dockerfile` and runs generate with the repository root mounted. The argument is `cursor` or `claude`. `claude` selects the `claudecode` target. The wrapper at `.rulesync/skills/rulesync/bin/rulesync` is removed.

Covers: `bin/rulesync/rulesync`, `bin/rulesync/Dockerfile`, `.rulesync/rules/rulesync.md`, `.rulesync/rules/skill-scripts.md`, `.rulesync/skills/rulesync/SKILL.md`.

## 72. Rulesync hooks follow RULESYNC_TOOL

Lewis Magri, 2026-11-26 12:19 UTC

`RULESYNC_TOOL` in `.env` is `cursor` or `claude`. `bin/rulesync/install-hooks` installs the git hooks. After a checkout, merge, pull, or rebase, the hook loads `.rulesync` from that commit into that person's tool files. A commit writes edits from those tool files back into `.rulesync` and stages them. When `.rulesync` and the tool files both changed since the last sync, the commit stops.

Covers: `.env.example`, `bin/rulesync/install-hooks`, `bin/rulesync/sync-worktree`, `bin/rulesync/import-ai-edits`, `bin/rulesync/hooks/`, `.rulesync/rules/rulesync.md`, `.rulesync/rules/skill-scripts.md`, `.rulesync/skills/rulesync/SKILL.md`.

## 73. Git runs the hooks in bin/rulesync/hooks

Lewis Magri, 2026-11-26 12:32 UTC

The hooks live in `bin/rulesync/hooks/`. `.git/hooks` is not in the repository. `bin/rulesync/install-hooks` sets `core.hooksPath` to `bin/rulesync/hooks` and loads the tool files. The copies under `.git/hooks` are removed.

Covers: `bin/rulesync/hooks/`, `bin/rulesync/install-hooks`, `.rulesync/rules/rulesync.md`, `.rulesync/skills/rulesync/SKILL.md`.

## 74. Agents leave .rulesync alone

Lewis Magri, 2026-11-26 13:16 UTC

An agent does not read or write `.rulesync` unless it is actively debugging or upgrading rulesync with the user. It edits the generated Cursor or Claude file. A commit still writes that edit back into `.rulesync`.

`.cursor/rules/writing-rules.mdc` no longer tells an agent to edit `.rulesync/rules/`. It points at the rulesync rule.

Covers: `.cursor/rules/rulesync.mdc`, `.cursor/rules/writing-rules.mdc`.

## 75. One .tmp layout for fetches and drafts

Lewis Magri, 2026-11-26 13:37 UTC

Fetched Jira, Confluence, and GitHub output, and drafts for a release or a Confluence page, use the folders in `.cursor/rules/generated-artifacts.mdc`. A script writes the fetch. It does not take an output directory, and the caller does not redirect it into another path. A ticket stays in `.tmp/jira-tickets/<KEY>/`, including when it was fetched for a release.

`.tmp/release-notes/` is not a fetch folder. `.tmp/rulesync-sync-base/` and `.tmp/rulesync-tool` stay with rulesync.

Covers: `.cursor/rules/generated-artifacts.mdc`, `.cursor/rules/atlassian-skills.mdc`, `.cursor/skills/lib/tmp.js`, `.cursor/skills/get-jira-ticket/`, `.cursor/skills/get-jira-release/`, `.cursor/skills/get-confluence-page/`, `.cursor/skills/get-pr-service-version/`, `.cursor/skills/create-jira-release/`, `.cursor/skills/edit-jira-release/`, `.cursor/skills/create-confluence-page/`.

## 76. Rulesync does not write under .tmp

Lewis Magri, 2026-11-26 13:43 UTC

`.tmp/rulesync-sync-base/` was a copy of `.rulesync` kept for the commit hook. `.tmp/rulesync-tool` recorded which tool that copy was for. `.tmp/skill-tests/` was a leftover release-description dry run. None of these are fetches.

The last sync now lives in the git directory, at `rulesync/sync-base` and `rulesync/tool` under that directory. The compare directory for a commit is a temporary directory, removed when the hook finishes. Rulesync does not write under `.tmp`.

Covers: `bin/rulesync/common.sh`, `bin/rulesync/import-ai-edits`, `.cursor/rules/rulesync.mdc`, `.cursor/rules/generated-artifacts.mdc`.

## 77. A commit does not generate in /tmp

Lewis Magri, 2026-11-26 13:48 UTC

The commit hook generated a second project under `/tmp` so it would not overwrite the tool files. That copy had no `.rulesync`, and the commit stopped.

A commit now generates inside the last-sync copy in the git directory, then compares that result with the tool files in the repository. It does not copy the project to `/tmp` or `.tmp`.

Covers: `bin/rulesync/import-ai-edits`, `.cursor/rules/rulesync.mdc`.

## 78. Commit imports, checkout generates

Lewis Magri, 2026-11-26 13:54 UTC

A commit writes the `RULESYNC_TOOL` files into `.rulesync` and stages them. It does not compare those files with an earlier copy, and it does not keep a sync snapshot.

After a checkout, merge, pull, or rebase, the hook generates the `RULESYNC_TOOL` files from `.rulesync`.

Covers: `bin/rulesync/import-ai-edits`, `bin/rulesync/sync-worktree`, `bin/rulesync/common.sh`, `.cursor/rules/rulesync.mdc`, `README.md`.

## 79. Hooks only call rulesync

Lewis Magri, 2026-11-26 14:00 UTC

The commit hook deletes `.rulesync`, runs `rulesync import` for `RULESYNC_TOOL`, and stages `.rulesync`. Import does not delete leftover source files, so the directory is removed first. If that import fails, the hook restores `.rulesync` from git.

After a checkout, merge, pull, or rebase, the hook runs `rulesync generate --delete` for that tool. Generate deletes the tool files, then writes them from `.rulesync`.

`bin/rulesync/common.sh`, `bin/rulesync/import-ai-edits`, and `bin/rulesync/sync-worktree` are gone. `bin/rulesync/rulesync` is the docker command the hooks call.

Covers: `bin/rulesync/rulesync`, `bin/rulesync/hooks/`, `bin/rulesync/install-hooks`, `.cursor/rules/rulesync.mdc`, `.cursor/skills/rulesync/SKILL.md`, `README.md`.

## 80. Agents edit .rulesync

Lewis Magri, 2026-11-26 14:24 UTC

Shared rules and skills are edited in `.rulesync/rules/` and `.rulesync/skills/`. After that edit, generate the Cursor or Claude files for `RULESYNC_TOOL`.

The commit hook is removed. A commit no longer deletes `.rulesync` or runs `rulesync import`. After a checkout, merge, pull, or rebase, the hook still runs `rulesync generate --delete` for that tool.

Covers: `.rulesync/rules/rulesync.md`, `.rulesync/rules/writing-rules.md`, `.rulesync/rules/skill-scripts.md`, `.rulesync/skills/rulesync/SKILL.md`, `bin/rulesync/hooks/pre-commit`, `README.md`.

## 81. Capital-letter reply for generated rule edits

Lewis Magri, 2026-11-26 14:28 UTC

When the user asks to change a generated Cursor or Claude rule or skill, the agent stops and replies in capital letters. The reply says to edit `.rulesync/rules/` and `.rulesync/skills/`, because a checkout, merge, pull, or rebase replaces the generated copies from `.rulesync`. `.cursor/rules/local-machine.mdc` stays editable.

Covers: `.rulesync/rules/rulesync.md`, `.rulesync/skills/rulesync/SKILL.md`.

## 82. Generated-file reply is mixed case

Lewis Magri, 2026-11-26 14:31 UTC

The reply for a request to edit a generated Cursor or Claude rule or skill is no longer all capital letters. The first sentence stays in capital letters. The sentences after it are normal sentences.

Covers: `.rulesync/rules/rulesync.md`, `.rulesync/skills/rulesync/SKILL.md`.

## 83. Workspace rules do not apply under repos/

Lewis Magri, 2026-11-26 15:02 UTC

Always-on workspace rules apply to `dwt-agent-workspace`. They do not apply to a directory under `repos/`. Work in `repos/<name>` follows that repository. A command for that repository still runs inside `repos/<name>`. Git steps in the git rule are for this workspace.

The waste tracking phases rule still applies under `repos/`, because it is about those services.

Branch names, commit messages, pull request descriptions, and pull request links each say they do not apply under `repos/`.

Covers: `.rulesync/rules/writing-rules.md`, `.rulesync/rules/git-branches.md`, `.rulesync/rules/branch-names.md`, `.rulesync/rules/commit-messages.md`, `.rulesync/rules/pull-request-descriptions.md`, `.rulesync/rules/pull-request-links.md`, `.rulesync/rules/waste-tracking-phases.md`.

## 84. rulesync takes named arguments

Lewis Magri, 2026-11-26 15:21 UTC

`bin/rulesync/rulesync` takes `--command=import` or `--command=generate`, and `--tool=cursor` or `--tool=claude`. `--delete` removes a generated file the source no longer has. When `--tool` is omitted, the script uses `RULESYNC_TOOL`. The positional forms `cursor`, `claude`, `generate`, and `import` are gone.

The hooks and `install-hooks` call `bin/rulesync/rulesync --command=generate --delete`.

Covers: `bin/rulesync/rulesync`, `bin/rulesync/hooks/`, `bin/rulesync/install-hooks`, `.rulesync/rules/rulesync.md`, `.rulesync/rules/skill-scripts.md`, `.rulesync/skills/rulesync/SKILL.md`, `README.md`.

## 85. Repository rules and skills apply only in that repository

Lewis Magri, 2026-11-26 16:35 UTC

Rules and skills copied from a repository live in `.rulesync/rules/<name>/` and `.rulesync/skills/<name>/`. A rule's globs are `repos/<name>/...`. A skill's `cursor.paths` and `claudecode.paths` are `repos/<name>/**`. They apply only while the work is in that repository.

The copies are from `digital-waste-tracking-fe-uat`, `digital-waste-tracking-perf-test`, `digital-waste-tracking-uat`, and `digital-waste-tracking-docs`. Planning or writing API tests from a ticket uses create-uat-tests-from-jira in the uat folder.

Covers: `.rulesync/rules/writing-rules.md`, `.rulesync/rules/atlassian-skills.md`, `.rulesync/skills/README.md`.

## 86. Beta-2 rejections assert the errors array

Lewis Magri, 2026-11-26 17:03 UTC

Beta-2 validation rejections assert each `errors` item (`message`, `pointer`, `errorType`) in response order. `detail` is `1 validation error occurred` or `N validation errors occurred`, matching that array's length. The helpers take that array: `expectMovementRejected`, `expectCollectionRejected`, `expectDeliveryRejected`, and `expectReceiptRejected`. A receipt with a delivery ID takes the delivery ID, then the array. A receipt without one takes the array as the second argument.

This replaces the decision to leave `detail` and `errors` unchecked until DWTC-221.

Covers: `.rulesync/rules/digital-waste-tracking-uat/collections-beta.md`. The same sentence is in `repos/digital-waste-tracking-uat/.cursor/rules/collections-beta.mdc` on `DWTC-365_beta-2-error-assertions`.

## 87. Test-pack env.sh is on the agent ignore list

Lewis Magri, 2026-11-26 18:16 UTC

`.rulesync/.aiignore` lists `env.sh` in `digital-waste-tracking-uat`, `digital-waste-tracking-fe-uat`, and `digital-waste-tracking-perf-test`. Generate writes that list to `.cursorignore` and to Claude Code `permissions.deny` in `.claude/settings.json`. `env.sh.template` stays readable. The generate features are `rules`, `skills`, and `ignore`. `.cursorignore` is gitignored.

Covers: `.rulesync/.aiignore`, `rulesync.jsonc`, `bin/rulesync/rulesync`, `.gitignore`, `.rulesync/rules/rulesync.md`, `.rulesync/skills/rulesync/SKILL.md`.

## 88. Any cloned repository env.sh is ignored

Lewis Magri, 2026-11-26 18:19 UTC

`.rulesync/.aiignore` lists `repos/*/env.sh` instead of the three named test packs. `env.sh` directly inside any cloned repository is ignored. `env.sh.template` stays readable.

Covers: `.rulesync/.aiignore`, `.rulesync/rules/rulesync.md`, `.rulesync/skills/rulesync/SKILL.md`.

## 89. CDP secrets and Jira comments

Lewis Magri, 2026-12-03 11:17 UTC

Secret setup now lives in the CDP secrets rule. A secret is copied from the service terminal where that terminal can read it, and rolled with `mkb64` where it cannot. Prod is a roll. Ext-test is the practice run for that roll. The Jira release description rule keeps the release-note line, which names the variable, the service, and the environments and does not write the value, and points at the CDP secrets rule for how the secret is set.

A Jira comment is drafted in `.tmp/jira-tickets/<KEY>/comment-draft.txt` and posted with add-jira-comment after confirmation.

Covers: `.rulesync/rules/cdp-secrets.md`, `.rulesync/rules/jira-release-description.md`, `.rulesync/rules/atlassian-skills.md`, `.rulesync/rules/generated-artifacts.md`, `.rulesync/skills/add-jira-comment/SKILL.md`.

## 90. Service-to-service auth is its own rule

Lewis Magri, 2026-12-03 11:35 UTC

The CDP secrets rule no longer says every service stores `SERVICE_AUTH_PASSWORD` and rolls it with `mkb64`. It keeps where a secret is stored, how a readable secret is copied, and that prod cannot read the current value.

The service-to-service auth rule names the keys. `waste-tracking-id-backend`, `waste-movement-api`, `waste-movement-backend`, and `dwt-client-sync` check `ACCESS_CRED_*`, which is `base64(<username>=<password>)`. `waste-movement-api` and `waste-movement-backend` store a suffixed `SERVICE_AUTH_PASSWORD_<SERVICE>`. `waste-movement-external-api` and `digital-waste-tracking-admin-ui` store `SERVICE_AUTH_PASSWORD`. `waste-organisation-backend` checks a raw `WASTE_CLIENT_AUTH_*` pre-shared key, and `waste-organisation-frontend` sends `BACKEND_API_PRESHARED_KEY`.

generate-service-auth prints the Basic auth pair. It does not write the values to a file.

Covers: `.rulesync/rules/cdp-secrets.md`, `.rulesync/rules/service-to-service-auth.md`, `.rulesync/rules/atlassian-skills.md`, `.rulesync/skills/generate-service-auth/SKILL.md`, `.rulesync/skills/add-jira-comment/SKILL.md`, `.rulesync/skills/README.md`.

## 91. External API password on the organisation backend

Lewis Magri, 2026-12-03 11:42 UTC

`waste-movement-external-api` sends `SERVICE_AUTH_PASSWORD` to `waste-organisation-backend` as well as to the services that check `ACCESS_CRED_*`. The organisation backend compares the raw password with a `WASTE_CLIENT_AUTH_*` value. The base64 form stays `ACCESS_CRED_WASTE_MOVEMENT_EXTERNAL_API` on `waste-tracking-id-backend`, `waste-movement-backend`, and `dwt-client-sync`.

Covers: `.rulesync/rules/service-to-service-auth.md`.

## 92. AGENTS.md and skills replace Rulesync

Lewis Magri, 2026-12-07 10:10 UTC

Shared agent instructions are the root `AGENTS.md` and `.agents/skills/`. Rulesync, its Docker image, its Git hooks, and the generated Cursor and Claude copies are removed. A skill is read when the task matches. `AGENTS.md` holds the skill index, the NWM/SPI/WOE key map, and the instructions that apply on every turn, including which secret filenames to skip and when to read `workspace-changes`.

`/AGENTS.local.md` is gitignored. `AGENTS.md` is not.

Covers: `AGENTS.md`, `.agents/skills/`, `.gitignore`, `.env.example`, `README.md`, `changes/done/drop-rulesync-for-agents-md.md`.

## 93. Skill scripts can run Node in Docker

Lewis Magri, 2026-12-07 11:49 UTC

When the host has no `node`, skill scripts run through the `node-via-docker` skill. `bin/node` builds the `dwt-node` image from `node:22.23.4`, mounts the workspace at the same path, and runs `node` from the workspace root. It installs `.agents/skills/package.json` into `.agents/skills/node_modules`. That directory is gitignored. A host `node` is still used when it is installed. Service repositories under `repos/` are unchanged.

Covers: `.agents/skills/node-via-docker/`, `.agents/skills/write-skill/references/skill-scripts.md`, `AGENTS.md`, `README.md`, `.gitignore`.

## 94. Node in Docker is one docker run

Lewis Magri, 2026-12-07 12:46 UTC

`bin/node` is one `docker run` of `node:22.23.4-bookworm-slim`. It mounts the directory it was called from and sets that directory as the working directory. There is no local Dockerfile, no image build step, and no `npm install`. `.agents/skills/node_modules` stays gitignored.

Covers: `.agents/skills/node-via-docker/bin/node`, `.agents/skills/node-via-docker/SKILL.md`, `.agents/skills/write-skill/references/skill-scripts.md`, `AGENTS.md`.

## 95. AGENTS.md points at the skills folder

Lewis Magri, 2026-12-07 13:02 UTC

`AGENTS.md` no longer lists each skill. It points every agent, including Claude Code, at `.agents/skills/`. A task opens the skill whose `SKILL.md` description matches. A new or renamed skill is a folder there. `AGENTS.md` does not gain a line for it.

Covers: `AGENTS.md`, `README.md`, `.agents/skills/write-skill/SKILL.md`, `.agents/skills/write-skill/references/writing-rules.md`.

## 96. The GitHub organisation is DEFRA

Lewis Magri, 2026-12-07 15:28 UTC

`GITHUB_ORG` is removed. The organisation is DEFRA. `pr-version.sh` uses DEFRA when a pull request is given as a repository name. A clone is `seed-repos`, or `git clone` of a full SSH or HTTPS URL. Do not build a clone URL from a repository name.

Covers: `.env.example`, `.agents/skills/get-pr-service-version/`, `.agents/skills/write-skill/references/atlassian-credentials.md`, `.agents/skills/git/`.

## 97. Skill scripts load .env with Node

Lewis Magri, 2026-12-07 15:35 UTC

`loadWorkspaceEnv` calls `process.loadEnvFile` on the workspace `.env`. A variable already set in the environment is left as it is. A missing file still leaves the environment unchanged.

The optional variables are removed. Jira is `https://eaflood.atlassian.net`. Confluence is `https://eaflood.atlassian.net/wiki`. Related tickets stop at 10. A release issue page is 100. A folder fetch stops at 50 pages. Search returns 25. Child pages stop at 10. A release description is markdown. Related work is Documentation. `--description-format` and `--related-work-category` still override those two on the command line.

Covers: `.agents/skills/lib/env.js`, `.agents/skills/write-skill/references/atlassian-credentials.md`, `.env.example`, `README.md`, `.agents/skills/get-jira-ticket/`, `.agents/skills/get-jira-release/`, `.agents/skills/get-confluence-page/`, `.agents/skills/create-jira-release/`, `.agents/skills/edit-jira-release/`.

## 98. README is the human guide and AGENTS.md follows Agent Skills

Lewis Magri, 2026-12-07 15:44 UTC

`README.md` is the setup guide for a person cloning this repository: prerequisites, `.env`, GitHub login, cloning team repositories, the team boards, and diagrams of setup, a request, and the workspace layout.

`AGENTS.md` is the instruction file for every agent. It follows the AGENTS.md convention and [Agent Skills](https://agentskills.io/home), with the format at https://agentskills.io/specification. A task matches a skill `description`, then the agent reads that `SKILL.md` and follows its scripts and references. The sentence that named Claude Code as the agent that does not scan `.agents/skills/` is replaced by an instruction that every agent opens that folder from this file. `AGENTS.md` also states where work goes, that a Jira or Confluence write waits for confirmation, the Jira key map, the DEFRA organisation, and where the Atlassian credentials live.

Covers: `AGENTS.md`, `README.md`.

## 99. AGENTS.md cites files from the workspace root

Lewis Magri, 2026-12-07 15:52 UTC

`./AGENTS.md` cites each file and directory from the workspace root, including `./` for a file that sits at the root. Secret files stay excluded at the root and at any depth. The root copies are `./.env`, `./.env.sh`, and `./env.sh`. Templates cited there are `./.env.example` and `./repos/<name>/env.sh.template`.

Covers: `./AGENTS.md`.

## 100. GitHub sign-in is the github-auth skill

Lewis Magri, 2026-12-07 15:59 UTC

`./.agents/skills/github-auth/SKILL.md` owns signing in to GitHub with `gh`. The user runs the login in their own terminal. The agent does not start it. When `gh` is missing, that skill sends the user to `github-cli-via-docker`, which still holds the Docker login command. `get-defra-team-repos` stops for that sign-in before it calls `gh`. The README setup diagram asks the user to run this skill, then `seed-repos`.

Covers: `./.agents/skills/github-auth/SKILL.md`, `./.agents/skills/github-cli-via-docker/SKILL.md`, `./.agents/skills/get-defra-team-repos/SKILL.md`, `README.md`.

## 101. The README shows separate request paths for Grok and Claude Code

Lewis Magri, 2026-12-07 16:03 UTC

The single "how a request moves" diagram is replaced by two. Grok loads `AGENTS.md` every session and already has the skill names and descriptions from `.agents/skills/`. Claude Code loads `AGENTS.md` when the clone has no `CLAUDE.md`, from version 2.1.277. Claude Code loads skills from `.claude/skills/`, which this repository does not keep, so `AGENTS.md` sends Claude into `.agents/skills/`. Both still finish in the skill, then `.tmp/` or a draft the user confirms.

Covers: `README.md`.

## 102. The README lists tested agents and drops the request path

Lewis Magri, 2026-12-07 16:25 UTC

The "How a request moves" section, including the Grok and Claude Code diagrams, is removed from `README.md`. The README lists the agents this workspace has been used with. The list is Grok Build.

Covers: `README.md`.

## 103. The NWM board is 21676

Lewis Magri, 2026-12-07 16:29 UTC

The NWM board URL is https://eaflood.atlassian.net/jira/software/projects/DWTC/boards/21676. The previous URL was board 15782. The board name in the table stays DWT Collections Kanban.

Covers: `./.agents/skills/create-jira-release/references/jira-project-names.md`, `README.md`.

## 105. Interaction skills start with use-

Lewis Magri, 2026-12-08 09:28 UTC

A skill that says how to interact with a system, a repository, or a workflow is named `use-` plus the subject. `git` is `use-git`. `workspace-changes` is `use-workspace-changes`. `waste-tracking-phases` is `use-waste-tracking-phases`. `cdp-secrets` is `use-cdp-secrets`. The repository skills are `use-` plus the repository name. When the work is in `repos/<name>/`, the skill is `use-<name>`. `./.agents/skills/write-skill/references/writing-rules.md` lists the verbs a skill name starts with.

Covers: `./AGENTS.md`, `./.agents/skills/write-skill/`, `./.agents/skills/use-git/`, `./.agents/skills/use-workspace-changes/`, `./.agents/skills/use-waste-tracking-phases/`, `./.agents/skills/use-cdp-secrets/`, `./.agents/skills/use-digital-waste-tracking-uat/`, `./.agents/skills/use-digital-waste-tracking-fe-uat/`, `./.agents/skills/use-digital-waste-tracking-perf-test/`, `./.agents/skills/use-digital-waste-tracking-docs/`.

## 104. Skills and references replace rules

Lewis Magri, 2026-12-07 16:33 UTC

This workspace does not use rules. Extra context for a task lives in the skill and in `./.agents/skills/<name>/references/`. An instruction that applies on every turn stays in `./AGENTS.md`. Rules could be limited to files that matched a glob. Most rules applied on every turn, so that limit is not used.

Covers: `./AGENTS.md`, `./.agents/skills/write-skill/references/writing-rules.md`, `README.md`.

## 106. Remaining skills use the verb names

Lewis Magri, 2026-12-08 09:29 UTC

`github-auth` is `sign-in-github`. `github-cli-via-docker` is `run-github-cli-via-docker`. `node-via-docker` is `run-node-via-docker`. `get-pr-service-version` is `get-pull-request-service-version`. The README setup step asks for `sign-in-github`. Scripts that call `gh` or `node` through Docker use the new `bin` paths.

Covers: `./.agents/skills/sign-in-github/`, `./.agents/skills/run-github-cli-via-docker/`, `./.agents/skills/run-node-via-docker/`, `./.agents/skills/get-pull-request-service-version/`, `./.agents/skills/get-defra-team-repos/SKILL.md`, `./.agents/skills/get-jira-ticket/SKILL.md`, `./.agents/skills/get-jira-release/SKILL.md`, `./.agents/skills/create-jira-release/SKILL.md`, `./.agents/skills/edit-jira-release/SKILL.md`, `./.agents/skills/write-skill/references/skill-scripts.md`, `README.md`.

## 107. DEFRA_TEAM names the GitHub team

Lewis Magri, 2026-12-08 09:34 UTC

`DEFRA_TEAM` in `./.env` is the DEFRA GitHub team, as a name or a slug. `defraTeam()` in `./.agents/skills/lib/env.js` loads `.env` and returns it. It is empty when the variable is unset. `get-defra-team-repos` uses that value when it is set. When it is empty, one team is the source, and more than one team still uses Digital Waste Tracking.

Covers: `./.env.example`, `./AGENTS.md`, `README.md`, `./.agents/skills/lib/env.js`, `./.agents/skills/get-defra-team-repos/`, `./.agents/skills/write-skill/references/atlassian-credentials.md`.

## 108. DWT_TEAM is the team inside Digital Waste Tracking

Lewis Magri, 2026-12-08 09:53 UTC

`DEFRA_TEAM` is removed. The GitHub team for repository lists stays Digital Waste Tracking. `DWT_TEAM` in `./.env` is the person's team inside Digital Waste Tracking. GitHub does not hold those teams. `dwtTeam()` in `./.agents/skills/lib/env.js` returns it, and it is empty when the variable is unset. `get-defra-team-repos` does not read it.

Covers: `./.env.example`, `./AGENTS.md`, `README.md`, `./.agents/skills/lib/env.js`, `./.agents/skills/get-defra-team-repos/`, `./.agents/skills/write-skill/references/atlassian-credentials.md`.

## 109. A commit waits for an explicit ask

Lewis Magri, 2026-12-08 10:54 UTC

`use-git` commits only when the user explicitly says to commit in the current request. Finishing the work is not permission to commit. The agent may say the work is ready to commit and offer a message written with `commit-messages`. It runs the commit only after the user asks for it.

Covers: `./.agents/skills/use-git/SKILL.md`, `./.agents/skills/use-git/references/git-branches.md`.

## 110. This machine runs tools through Docker

Lewis Magri, 2026-12-08 10:57 UTC

`./AGENTS.local.md` says this machine avoids installing services. A tool runs through Docker when a skill provides that command. The host has no `node` and no `gh`. `node` uses `./.agents/skills/run-node-via-docker/bin/node`. `gh` uses `./.agents/skills/run-github-cli-via-docker/bin/gh`. The file is gitignored.

Covers: `./AGENTS.local.md`.

## 111. Repository skills leave out Jira, Confluence, and Git

Lewis Magri, 2026-12-08 11:06 UTC

`use-digital-waste-tracking-fe-uat`, `use-digital-waste-tracking-perf-test`, and `use-digital-waste-tracking-uat` keep how each repository is written and run. Jira, Confluence, and Git instructions are no longer in those skills.

`use-digital-waste-tracking-uat` no longer says Jira and Confluence work uses the workspace skills. `references/jira-integration.md` is `references/allure-reporting.md`. Jira tags, the prompt for a ticket number, and the Jira `addAllureLink` format are gone. The Allure import, test descriptions, and `npm run report:generate` / `npm run report:clean` stay. `references/code-quality.md` says to run `npm run format` and `npm run lint`, with no commit step.

`use-digital-waste-tracking-fe-uat` `references/todo-done-log.md` names the local user and the UTC time from `date -u`. It no longer names `git config --global user.name` or a commit from `git rev-parse`. `references/local-npm.md` and `references/config-and-paths.md` say do not print `env.sh`.

`use-digital-waste-tracking-perf-test` `references/workflow-guide.md` says to test locally. `references/rule-structure.md` says to check the references before finishing a change to them. `references/environment-config.md` keeps real credentials in `env.sh` on the machine and no longer mentions `.gitignore` or committing `env.sh`. Generated `reports/`, `logs/`, `results/`, and `temp/` are described as generated output in `workflow-guide.md` and `environment-config.md`.

Covers: `./.agents/skills/use-digital-waste-tracking-fe-uat/`, `./.agents/skills/use-digital-waste-tracking-perf-test/`, `./.agents/skills/use-digital-waste-tracking-uat/`.

## 112. Open config changes link to the pull request

Lewis Magri, 2026-12-10 11:31 UTC

A config change that is already on `main` still links the `cdp-app-config` file, `services/<service>/<environment>/<service>.env` or `defaults.env`. A change that is still an open pull request and needs to be merged links `https://github.com/DEFRA/cdp-app-config/pull/<number>`. It does not link a file view on the branch.

Covers: `./.agents/skills/create-jira-release/SKILL.md`, `./.agents/skills/create-jira-release/references/jira-release-description.md`, `./.agents/skills/edit-jira-release/SKILL.md`.

## 113. Permission files cover three agents

Lewis Magri, 2026-12-14 19:38 UTC

`AGENTS.md` has a Permissions section. Deny rules for secret files and the agent config directories are in `./.grok/config.toml` and `./.claude/settings.json`. They deny reads and edits of `.env`, `.env.sh`, and `env.sh`, edits under `.grok/`, `.cursor/`, and `.claude/`, and shell commands that name those files or directories. `.env.example` and `env.sh.template` stay readable.

Those files are enforced for Claude, the Grok terminal UI, and Grok Build. Claude reads `./.claude/settings.json`. The Grok terminal UI reads both files. Grok Build applies `./.grok/config.toml` through `./.cursor/hooks.json`. The secret-file instruction under Always still applies to every agent. Remove the Permissions section to undo this.

Covers: `./AGENTS.md`.

## 114. Permission files set an empty allow list and the default mode

Lewis Magri, 2026-12-14 19:41 UTC

`./.grok/config.toml` sets `[ui] permission_mode` to `default` and `[permission] allow` to an empty list. `./.claude/settings.json` sets `permissions.allow` to an empty list and `permissions.defaultMode` to `default`. The deny rules are unchanged. `AGENTS.md` Permissions says both files set that allow list and mode. Remove the allow list, the mode, and that sentence to undo this.

Covers: `./.grok/config.toml`, `./.claude/settings.json`, `./AGENTS.md`.

## 115. Permission modes name the prompt behavior

Lewis Magri, 2026-12-14 19:44 UTC

`./.claude/settings.json` sets `permissions.defaultMode` to `manual`. `./.grok/config.toml` sets `[ui] permission_mode` to `ask`. Both prompt before edits, shell commands, and network calls. `AGENTS.md` Permissions names those modes. Set both back to `default` to undo this.

Covers: `./.claude/settings.json`, `./.grok/config.toml`, `./AGENTS.md`.

## 116. Grok Build shell commands stay in the sandbox

Lewis Magri, 2026-12-15 08:48 UTC

`./.cursor/hooks.json` is active. Its `beforeShellExecution` hook runs `./.cursor/hooks/permissions.sh`. `./.cursor/hooks/permissions.mjs` denies that call unless the hook input has `sandbox` set to true. File reads and edits still follow the deny rules in `./.grok/config.toml`. `AGENTS.md` Permissions says a shell command is denied unless it will run in the sandbox. Remove the sandbox check in `permissions.mjs` and that sentence to allow a shell command outside the sandbox again.

Covers: `./.cursor/hooks.json`, `./.cursor/hooks/permissions.mjs`, `./AGENTS.md`.

## 117. Docker is the terminal allowlist

Lewis Magri, 2026-12-15 18:31 UTC

`./.cursor/permissions.json` sets `terminalAllowlist` to `docker` and nothing else. A command that is `docker`, or starts with `docker `, is the command Cursor runs outside the sandbox, so it can reach the Docker socket.

The hook from section 116 still denies a shell command unless `sandbox` is true, including that `docker` command. Empty `terminalAllowlist` to undo the allowlist.

Covers: `./.cursor/permissions.json`, `./AGENTS.md`.

## 118. Permission rules are a guardrail, and local credential files stay untracked

Lewis Magri, 2026-12-15 19:56 UTC

`.gitattributes` sets `*.sh text eol=lf`, so `permissions.sh` stays LF on a Windows checkout. Delete that file to undo it.

`.gitignore` ignores `.env.sh` and `env.sh`, and ignores everything under `.claude/` and `.cursor/` except `.claude/settings.json`, `.cursor/hooks.json`, `.cursor/hooks/`, and `.cursor/permissions.json`. The old `.claude/settings.local.json` line is covered by `.claude/*`. Remove those patterns to track the local files again.

`AGENTS.md` Permissions no longer says the files are enforced. They block the reads, edits, and shell commands named in that section, and they do not block every way of opening one of those files.

The working copy of `./.cursor/hooks/permissions.mjs` does not contain the sandbox check from section 116. `AGENTS.md` now matches that file: the hook denies a read, an edit, or a shell command when it matches a rule in `./.grok/config.toml`. `./.cursor/hooks/README.md` still describes the section 116 check. Put the sandbox sentence back, and put the check back in `permissions.mjs`, to undo this wording. `./.cursor/permissions.json` still allowlists `docker`.

`README.md` describes those same deny rules, and the Rulesync cleanup no longer says to delete the root `.cursor/` and `.claude/` trees. It says to delete leftover `.cursor/rules/`, `CLAUDE.md`, or `.cursorignore`, and to leave the permission files.

`Delete` is not in the hook. That remains `./changes/todo/permission-hook-delete.md`. Edits under `.cursor/` were denied, so `hooks.json`, `permissions.mjs`, and the hook README were not changed.

Covers: `./.gitattributes`, `./.gitignore`, `./AGENTS.md`, `./README.md`, `./changes/todo/permission-hook-delete.md`.

## 119. The Grok Build hook denies Delete

Lewis Magri, 2026-12-15 20:08 UTC

`.cursor/hooks.json` is active again. Its `preToolUse` matcher is `Write|StrReplace|Edit|Delete`. `./.cursor/hooks/permissions.mjs` treats `Delete` as an edit and checks `file_path` or `path` against the edit rules in `./.grok/config.toml`. Remove `Delete` from the matcher and from `subject()` to undo that.

`./.cursor/hooks/README.md` matches that script. It no longer says a shell command is denied unless `sandbox` is true. A read, an edit, a delete, or a shell command is denied when it matches a rule. A shell command that matches no rule is allowed, including one that runs outside the sandbox. `AGENTS.md` Permissions says a delete uses the edit rules. Put the section 116 sandbox wording back in both files only together with the check in `permissions.mjs`.

The note is `./changes/done/permission-hook-delete.md`.

Covers: `./.cursor/hooks.json`, `./.cursor/hooks/permissions.mjs`, `./.cursor/hooks/README.md`, `./AGENTS.md`, `./changes/done/permission-hook-delete.md`.

## 120. Jira, Confluence, and GitHub go through the mcp server

Lewis Magri, 2026-12-16 01:19 UTC

`./mcp` is the stdio server. It is not a skill. The client starts it with `docker compose run --rm -i -T`. It does not listen on a port. Compose mounts this project at `/workspace/mcp`, `.env` read-only at `/workspace/.env`, and `.tmp/` at `/workspace/.tmp`. GitHub credentials use the `dwt-mcp-gh` volume, or `GH_CONFIG` for a host `~/.config/gh`. `repos/` is not mounted. An HTTP listener, a bearer token, and a mount of the whole workspace were tried and removed.

Tool names lead with `jira_`, `confluence_`, `github_`, or `cdp_`. `use-mcp` says what each tool does, where a fetch is written, and which calls wait for a confirmed draft. `seed-repos` calls `github_get_defra_team_repos` before it clones. `cdp_generate_service_auth` returns the password and the base64 credential and does not write a file. The key map is `mcp/references/service-to-service-auth.md`.

Grok Build uses `.cursor/mcp.json` and `${workspaceFolder}`. Claude Code uses `.mcp.json` and `${CLAUDE_PROJECT_DIR:-.}`. The README requires Docker Compose and says to enable the `dwt` server in that client.

The skills that only called those tools are removed, along with `run-dwt-mcp`, `generate-service-auth`, `run-node-via-docker`, `write-skill`, and `.agents/skills/package.json`. On a machine with no host `node`, a skill script uses the `docker run` command in `AGENTS.local.md`. Put those skill folders back and remove `./mcp`, `.cursor/mcp.json`, and `.mcp.json` to undo this.

Covers: `./mcp/`, `./.cursor/mcp.json`, `./.mcp.json`, `./.agents/skills/use-mcp/`, `./.agents/skills/seed-repos/`, `./.agents/skills/use-cdp-secrets/`, `./AGENTS.md`, `./AGENTS.local.md`, `./README.md`, `./mcp/README.md`, `./.gitignore`.

## 121. Secret files and classified material stay out of Cursor and Git

Lewis Magri, 2026-12-16 01:21 UTC

`.cursorignore` ignores `env`, `.env`, `env.sh`, and `.env.sh` at any depth, and the Official-Sensitive paths under `repos/`. `.env.example` and `env.sh.template` stay visible. `.gitignore` ignores `.env`, `.env.sh`, and `env.sh` in any directory.

`.cursor/permissions.json` tells Auto-review to block a shell command, MCP call, or fetch that would read, write, or send material marked Official-Sensitive, Internal-Sensitive, Secret, or Top Secret, and any call that would read those env filenames at any depth. Remove those ignore entries and the `autoRun` block to undo this.

Covers: `./.cursorignore`, `./.cursor/permissions.json`, `./.gitignore`, `./AGENTS.md`, `./README.md`, `./changes/todo/agent-secret-ignore.md`.

## 122. The revision log is the record

Lewis Magri, 2026-12-16 01:24 UTC

`changes/done/` is deleted. A finished todo note is deleted. A change is appended to this log. Restore `changes/done/` and the move-the-note sentence in `AGENTS.md` to undo this.

Covers: `./.agents/skills/use-workspace-changes/SKILL.md`, `./AGENTS.md`, `./changes/README.md`, `./changes/todo/README.md`, `./changes/todo/agent-secret-ignore.md`.

## 123. Notes leave the mcp server

Lewis Magri, 2026-12-16 01:31 UTC

`mcp/references/` is removed. The server does not read those files. The NWM, SPI, and WOE project names are a column on the Teams table in `README.md`. The release-note template is `use-mcp/references/jira-release-description.md`. The service-auth variable map is `use-cdp-secrets/references/service-to-service-auth.md`. Put `mcp/references/` back to undo this.

Covers: `./README.md`, `./mcp/README.md`, `./.agents/skills/use-mcp/`, `./.agents/skills/use-cdp-secrets/`, `./.agents/skills/use-waste-tracking-phases/SKILL.md`.

## 124. The agent starts Compose, then tests

Lewis Magri, 2026-12-16 09:41 UTC

`docker_compose` on the `dwt` server starts one Compose file under `repos/` with `up -d`, and runs the documented test for `digital-waste-tracking-uat`, `digital-waste-tracking-fe-uat`, and `digital-waste-tracking-perf-test`. `repos/` is mounted read-only at `/workspace/repos`. The Docker socket is mounted. The image installs the Docker CLI and the Compose plugin, not a daemon. The tool reads the host path of that mount and uses it as the Compose project directory.

The test container sources that repository's `env.sh` and rewrites `localhost` to `host.docker.internal`. Remove both when `changes/todo/test-repo-dotenv.md` is done. A test stops after 15 minutes.

Claude Code has the sandbox on, does not auto-allow a sandboxed shell, and denies `Bash`. Auto-review is told to refuse a shell `docker` or `docker compose`. Docker stays off the terminal allowlist.

Remove `docker_compose`, the repos mount, the socket mount, and the CLI install to undo this. Turn the Claude sandbox off, remove the `Bash` deny, and remove the Auto-review docker instruction.

Covers: `./mcp/`, `./.agents/skills/use-mcp/SKILL.md`, `./AGENTS.md`, `./.claude/settings.json`, `./.cursor/permissions.json`, `./changes/todo/test-repo-dotenv.md`.

## 125. The dwt container stays up under one name

Lewis Magri, 2026-12-16 10:06 UTC

The client no longer uses `docker compose run`. That created a one-off container named `dwt-mcp-dwt-mcp-run-…`, and `docker compose up` exited because the server closes when stdin closes. `mcp/bin/dwt-mcp` runs `docker compose up -d` and then `docker compose exec` of the stdio server. The container is named `dwt-mcp` and stays up until `docker compose down`. Put the `compose run --rm -i -T` args back in `.cursor/mcp.json` and `.mcp.json`, and remove `container_name` and the `sleep infinity` entrypoint, to undo this.

Covers: `./mcp/docker-compose.yml`, `./mcp/bin/dwt-mcp`, `./mcp/README.md`, `./.cursor/mcp.json`, `./.mcp.json`, `./README.md`.

## 126. docker_compose replies with the command

Lewis Magri, 2026-12-16 10:13 UTC

`docker_compose` puts the docker command it ran at the top of the reply, including when the command fails. A test reply includes the build command and the run command. Stop prefixing the reply to undo this.

Covers: `./mcp/src/docker-tasks.js`, `./mcp/src/tools.js`, `./.agents/skills/use-mcp/SKILL.md`.

## 127. The client rebuilds dwt-mcp on connect

Lewis Magri, 2026-12-16 10:19 UTC

`mcp/bin/dwt-mcp` runs `docker compose up -d --wait --build --force-recreate` before it execs the stdio server. Each connection rebuilds the image and replaces the `dwt-mcp` container. Take `--build` and `--force-recreate` off that command to undo this.

Covers: `./mcp/bin/dwt-mcp`, `./mcp/README.md`.

## 128. UAT test runs source:clean:test:report

Lewis Magri, 2026-12-16 10:36 UTC

`docker_compose` test for `digital-waste-tracking-uat` runs `npm run source:clean:test:report`. That script sources `env.sh`, cleans the Allure directories, runs `npm test`, generates the report, and calls `report:open`. Set the command back to `npm test` to undo this.

Covers: `./mcp/src/docker-tasks.js`, `./.agents/skills/use-mcp/SKILL.md`.

## 129. The user starts the dwt container

Lewis Magri, 2026-12-16 10:41 UTC

`mcp/bin/up` builds and starts the container. `mcp/bin/down` stops it. `mcp/bin/dwt-mcp` only connects, and Cursor and Claude Code call that script. Put the `docker compose up` back into `mcp/bin/dwt-mcp` to undo this.

Covers: `./mcp/bin/`, `./mcp/README.md`, `./README.md`, `./AGENTS.md`, `./.agents/skills/use-mcp/SKILL.md`.

## 130. Tests use the host network

Lewis Magri, 2026-12-16 11:45 UTC

`docker_compose` test runs the image with `--network host`, the repository mounted at the same host path, and the image entrypoint cleared. It no longer sources `env.sh` or rewrites `localhost`. Put the bridge network, the `env.sh` mount, and the localhost rewrite back to undo this.

Covers: `./mcp/src/docker-tasks.js`, `./mcp/src/tools.js`, `./.agents/skills/use-mcp/SKILL.md`, `./changes/todo/test-repo-dotenv.md`.

## 131. Separate service and test tools

Lewis Magri, 2026-12-16 11:58 UTC

`docker_compose` is removed. Microservice tools are `docker_service_start`, `docker_service_stop`, `docker_service_status`, and `docker_service_logs`. Test tools are `docker_test_start`, `docker_test_stop`, `docker_test_status`, and `docker_test_logs`. A test container is named `dwt-test-<repo>`, starts in the background, and its process stops after 15 minutes. Put `docker_compose` back to undo this.

Covers: `./mcp/src/tools.js`, `./mcp/src/docker-tasks.js`, `./.agents/skills/use-mcp/SKILL.md`, `./mcp/README.md`, `./changes/todo/test-repo-dotenv.md`.

## 132. Compose files named compose.yml

Lewis Magri, 2026-12-16 12:01 UTC

The service tools also accept `compose.yml`. The waste movement repositories use that name. Remove `compose.yml` from the allowed file names to undo this.

Covers: `./mcp/src/docker-tasks.js`, `./mcp/src/tools.js`, `./.agents/skills/use-mcp/SKILL.md`.

## 133. Compose can include a file from GitHub

Lewis Magri, 2026-12-16 12:08 UTC

The service tools set `COMPOSE_EXPERIMENTAL_GIT_REMOTE` so a Compose file can include the shared stack from GitHub. Remove that variable to undo this.

Covers: `./mcp/src/docker-tasks.js`, `./.agents/skills/use-mcp/SKILL.md`.

## 134. Current Docker CLI and Compose

Lewis Magri, 2026-12-16 12:16 UTC

The image installs Docker CLI 29.10.2, Compose 5.8.1, and Buildx 0.39.1 from Docker's Debian repository. Compose 5 includes a GitHub file, so the service tools no longer set `COMPOSE_EXPERIMENTAL_GIT_REMOTE`. Put the static Docker CLI 27.5.1 and Compose plugin 2.32.4 back, and set that variable again, to undo this.

Covers: `./mcp/Dockerfile`, `./mcp/README.md`, `./mcp/src/docker-tasks.js`, `./.agents/skills/use-mcp/SKILL.md`.

## 135. Shared Compose comes from the local checkout

Lewis Magri, 2026-12-16 12:22 UTC

When `repos/digital-waste-tracking-uat/shared-compose/compose.yml` exists, the service tools set `SHARED_COMPOSE` to that file. A GitHub include checked out inside the helper container is not a path the daemon can mount, so a script mount becomes a directory. Remove `SHARED_COMPOSE` to undo this.

Covers: `./mcp/src/docker-tasks.js`, `./.agents/skills/use-mcp/SKILL.md`.

## 136. Git include stays the Compose default

Lewis Magri, 2026-12-16 12:25 UTC

The service tools no longer set `SHARED_COMPOSE`. Compose uses the GitHub include from the file. The checkout is stored under `.tmp/compose-cache`, mounted at the same host path, so the daemon can mount the included scripts. Set `SHARED_COMPOSE` again, and remove that cache mount, to undo this.

Covers: `./mcp/src/docker-tasks.js`, `./.agents/skills/use-mcp/SKILL.md`.

## 137. Service tools run Compose in the repository

Lewis Magri, 2026-12-16 12:28 UTC

A service tool runs `docker compose -f <file>` in that repository. The Compose cache mount is gone. Put the `.tmp/compose-cache` mount and `XDG_CACHE_HOME` back to undo this.

Covers: `./mcp/src/docker-tasks.js`, `./.agents/skills/use-mcp/SKILL.md`.

## 138. Compose runs with the host home directory

Lewis Magri, 2026-12-16 12:32 UTC

A service command runs in that repository with the host home directory mounted, so Compose uses the same cache a terminal on the host uses. Mount only `repos/` read-only, and drop `HOME`, to undo this.

Covers: `./mcp/src/docker-tasks.js`, `./.agents/skills/use-mcp/SKILL.md`.

## 139. Test commands run in the repository

Lewis Magri, 2026-12-16 13:30 UTC

`docker_test_start` is `docker build -q .` then `docker run -d` in that repository. `docker_test_stop` is `docker rm -f`, `docker_test_status` is `docker ps -a`, and `docker_test_logs` is `docker logs --tail 200`. The 15 minute `timeout` wrapper is gone. Put that wrapper back, and run the build from `/workspace/repos`, to undo this.

Covers: `./mcp/src/docker-tasks.js`, `./mcp/src/tools.js`, `./.agents/skills/use-mcp/SKILL.md`.

## 140. Test start runs entrypoint.sh

Lewis Magri, 2026-12-16 13:48 UTC

`docker_test_start` runs `./entrypoint.sh` for `digital-waste-tracking-uat`, `digital-waste-tracking-fe-uat`, and `dwt-perf-tests`. The k6 repository replaces `digital-waste-tracking-perf-test`. Put the npm commands back, and name `digital-waste-tracking-perf-test` again, to undo this.

Covers: `./mcp/src/docker-tasks.js`, `./mcp/src/tools.js`, `./.agents/skills/use-mcp/SKILL.md`, `./changes/todo/test-repo-dotenv.md`, `./changes/todo/optional-test-publish.md`.

## 141. Test start sources env.sh and .env

Lewis Magri, 2026-12-16 14:00 UTC

`docker_test_start` runs `sh -c` before `./entrypoint.sh`. The shell sources `.env` when that file exists, then `env.sh` when that file exists. A name set in both keeps the `env.sh` value. The tool does not print either file. Run `./entrypoint.sh` with no shell to undo this.

Covers: `./mcp/src/docker-tasks.js`, `./mcp/src/tools.js`, `./.agents/skills/use-mcp/SKILL.md`, `./changes/todo/test-repo-dotenv.md`.

## 142. Tests run the Dockerfile image

Lewis Magri, 2026-12-16 14:07 UTC

`docker_test_start` runs the image from that repository's Dockerfile. The working directory stays the image working directory. `.env` and `env.sh` are mounted read-only into that directory when they exist, then the shell sources them and executes `./entrypoint.sh`. Mount the repository at the host path and set the working directory there to undo this.

Covers: `./mcp/src/docker-tasks.js`, `./mcp/src/tools.js`, `./.agents/skills/use-mcp/SKILL.md`, `./changes/todo/test-repo-dotenv.md`.

## 143. Grid start, stop, status, and logs

Lewis Magri, 2026-12-16 14:33 UTC

`docker_grid_start` runs `docker compose -f compose.yml up -d selenium-chrome` in `digital-waste-tracking-fe-uat`. `network` connects that container to a Docker network. Omitting `network` leaves the container on the Compose network. `docker_grid_stop` is `docker compose rm -sf selenium-chrome`, `docker_grid_status` is `docker compose ps -a selenium-chrome`, and `docker_grid_logs` is `docker compose logs --tail 200 selenium-chrome`. Remove these four tools to undo this.

Covers: `./mcp/src/docker-tasks.js`, `./mcp/src/tools.js`, `./.agents/skills/use-mcp/SKILL.md`.

## 144. Service tools take Compose override files

Lewis Magri, 2026-12-16 15:10 UTC

`docker_service_start`, `docker_service_stop`, `docker_service_status`, and `docker_service_logs` take `overrides`, a list of Compose file names in the repository root. Each name is another `-f` after `file`, in that order. Omit `overrides` for a single file. Drop `overrides` to undo this.

Covers: `./mcp/src/docker-tasks.js`, `./mcp/src/tools.js`, `./.agents/skills/use-mcp/SKILL.md`.

## 145. Auto-review names the Docker tools

Lewis Magri, 2026-12-16 16:59 UTC

`.cursor/permissions.json` blocks a shell command that runs docker or docker compose. A stack uses the `docker_service` tools, a test uses the `docker_test` tools, and the Selenium grid uses the `docker_grid` tools. Name `docker_compose` again to undo this.

Covers: `./.cursor/permissions.json`, `./AGENTS.md`.

## 146. Service start waits until healthy

Lewis Magri, 2026-12-16 17:04 UTC

`docker_service_start` is `docker compose up -d --wait`. It returns when every container is running, and when every container that has a healthcheck is healthy. A failed healthcheck fails the tool. `docker_grid_start` uses the same `--wait` for `selenium-chrome`. `docker_service_status` stays `docker compose ps` and does not wait. Take `--wait` off both start commands to undo this.

Covers: `./mcp/src/docker-tasks.js`, `./mcp/src/tools.js`, `./.agents/skills/use-mcp/SKILL.md`.

## 147. Start can recreate or rebuild, and pull images

Lewis Magri, 2026-12-16 17:07 UTC

`docker_service_start` takes `recreate` and `rebuild`. `recreate` adds `--force-recreate`. `rebuild` adds `--build`. Set both to build images and recreate containers. Omit both to reuse containers whose configuration has not changed. `docker_service_pull` is `docker compose pull`, with the same `file` and `overrides` as start. `services` is an optional list of Compose service names. Omit `services` to pull every image in the merged files. Drop the two flags and `docker_service_pull` to undo this.

Covers: `./mcp/src/docker-tasks.js`, `./mcp/src/tools.js`, `./.agents/skills/use-mcp/SKILL.md`, `./.cursor/permissions.json`.

## 148. The server includes Docker and service auth

Lewis Magri, 2026-12-16 17:09 UTC

`./mcp` is the Jira, Confluence, GitHub, service-auth, and Docker server. `use-mcp` says what each tool does. The Docker socket is there so those tools can start, pull, recreate, and rebuild a stack, run a test, and start the Selenium grid. Call the server Jira, Confluence, and GitHub again, and limit that socket sentence to starting a stack and running a test, to undo this.

Covers: `./AGENTS.md`, `./README.md`, `./mcp/README.md`.

## 149. Claude denies the same paths as .cursorignore

Lewis Magri, 2026-12-16 17:12 UTC

`.claude/settings.json` denies reads and edits of a file named `env`, and of each Official-Sensitive path listed in `.cursorignore`. `.env.example` and `env.sh.template` stay readable. The commented path in `.cursorignore` stays allowed. Drop those deny rules to undo this.

Covers: `./.claude/settings.json`, `./AGENTS.md`, `./README.md`.

## 150. Claude file denies are Read rules

Lewis Magri, 2026-12-16 18:04 UTC

`.claude/settings.json` lists the secret filenames, the Official-Sensitive paths, and `.grok/`, `.cursor/`, and `.claude/` as `Read` denies. The paired `Edit` denies are removed. A `Read` deny also blocks `Edit` and `Write` on the same path. Put the `Edit` denies back to undo this.

Covers: `./.claude/settings.json`, `./AGENTS.md`.

## 151. The dwt container runs as the user who started it

Lewis Magri, 2026-12-16 19:25 UTC

The container runs as the uid and gid of the person who ran `mcp/bin/up`. `mcp/bin/up` also reads the Docker socket's group as a container sees it, and adds that group. The workspace is mounted at the path that clone has on this machine. `mcp/bin/dwt-mcp` connects with `docker exec`. The image no longer copies `mcp/` in. Put `user:`, the uid variables, and the whole-workspace mount back only together with the old `/workspace` mounts to undo this.

This reverses the path mapping in 120.

Covers: `./mcp/docker-compose.yml`, `./mcp/Dockerfile`, `./mcp/.dockerignore`, `./mcp/bin/up`, `./mcp/bin/dwt-mcp`, `./mcp/README.md`, `./README.md`, `./.agents/skills/use-mcp/SKILL.md`.

## 152. The container keeps its own GitHub login

Lewis Magri, 2026-12-16 19:25 UTC

The GitHub login lives in the container home, `/home/dwt/.config/gh`. There is no host `gh` config mount and no `dwt-mcp-gh` volume. The login ends when the container is removed. Sign in again with `github_sign_in`. Put the volume and the `GH_CONFIG` option back to undo this.

This reverses the GitHub volume in 120.

Covers: `./mcp/docker-compose.yml`, `./mcp/Dockerfile`, `./mcp/README.md`, `./README.md`.

## 153. mcp/.env and mcp/.tmp belong to the server

Lewis Magri, 2026-12-16 19:25 UTC

The Atlassian values live in `mcp/.env`, copied from `mcp/.env.example`. Fetches and drafts live under `mcp/.tmp/`. `.env.example` at the workspace root is gone. A path a tool prints is a path on this machine. Put `.env.example` back at the root, and point `mcp/lib/env.js` and `mcp/lib/tmp.js` at the workspace root, to undo this.

This reverses 32 and 75.

Covers: `./mcp/.env.example`, `./mcp/lib/env.js`, `./mcp/lib/tmp.js`, `./mcp/src/tools.js`, `./mcp/src/github/pr-versions-from-file.sh`, `./.agents/skills/seed-repos/`, `./AGENTS.md`, `./README.md`, `./mcp/README.md`, `./.agents/skills/use-mcp/SKILL.md`, `./.gitignore`.

## 154. Release stages are fixed

Lewis Magri, 2026-12-16 19:25 UTC

A new release gets `Planned`, `Released to Ext-Test`, `Released`. `jira_create_release` and `jira_edit_release` no longer take `stages`. An edit leaves the stages the release already has. Put `--stages` back, and the middle stage `Ext-Test`, to undo this.

This reverses 11.

Covers: `./mcp/src/jira/set-release-stages.js`, `./mcp/src/jira/create-release.js`, `./mcp/src/jira/edit-release.js`, `./mcp/src/tools.js`, `./.agents/skills/use-mcp/SKILL.md`, `./README.md`.

## 155. Tool schemas carry argument formats and annotations

Lewis Magri, 2026-12-16 19:25 UTC

Every tool argument has a description. Tools carry MCP annotations: read-only for a fetch, a status, or logs; destructive for an edit, an update, or a stop. `initialize` answers with a protocol version this server supports. `use-mcp` says argument formats are in the schema. Strip the descriptions and annotations to undo this.

Covers: `./mcp/src/tools.js`, `./mcp/src/server.js`, `./.agents/skills/use-mcp/SKILL.md`.

## 156. Docker tools run docker in the repository

Lewis Magri, 2026-12-16 19:25 UTC

A Docker tool runs `docker` in `repos/<repo>` itself. There is no helper container, no mount lookup, and no home-directory mount. Compose keeps its cache in `mcp/.tmp/compose-cache`, and `PWD` is the repository. Put the helper container and the host home mount back to undo this.

This reverses 138.

Covers: `./mcp/src/docker-tasks.js`, `./mcp/README.md`, `./.agents/skills/use-mcp/SKILL.md`.

## 157. A connected server reloads tool source

Lewis Magri, 2026-12-16 19:25 UTC

`mcp/src/server.js` is a parent. It forks `mcp/src/worker.js`, which holds the tool list. When source under `mcp/src/` or `mcp/lib/` changes and no call is in flight, the parent starts a new worker and sends `notifications/tools/list_changed`. Put the tool list back in `server.js` to undo this.

Covers: `./mcp/src/server.js`, `./mcp/src/worker.js`, `./mcp/README.md`.

## 158. Permissions describe the files that exist

Lewis Magri, 2026-12-16 19:25 UTC

`AGENTS.md` and the README describe `.cursorignore`, `.cursor/permissions.json`, and `.claude/settings.json`. They no longer name `.grok/config.toml` or `.cursor/hooks.json`. The MCP section says not to run `docker` or `docker compose` from the shell. `.claude/settings.json` denies `Bash(docker *)`. `.gitignore` no longer un-ignores the hook files. Put the old Permissions wording and the hook ignore lines back, and remove the Bash deny, to undo this.

Covers: `./AGENTS.md`, `./README.md`, `./.gitignore`, `./.claude/settings.json`, `./AGENTS.local.md`.

## 159. The GitHub login stays in a named volume

Lewis Magri, 2026-12-16 19:31 UTC

The `dwt-mcp-gh` volume is mounted at `/home/dwt/.config/gh`, where `gh` writes for this container. `mcp/bin/up` creates the volume and gives it to the user the container runs as. The login survives a rebuilt image and `mcp/bin/down`. There is still no host `gh` config mount. Remove the volume mount, and the chown in `mcp/bin/up`, to undo this.

This reverses the volume removal in 152.

Covers: `./mcp/docker-compose.yml`, `./mcp/Dockerfile`, `./mcp/bin/up`, `./mcp/README.md`, `./README.md`, `./.agents/skills/use-mcp/SKILL.md`.

## 160. A fetch reply names the folder and the files

Lewis Magri, 2026-12-16 20:06 UTC

A Jira, Confluence, or GitHub fetch writes a folder under `mcp/.tmp/` and replies with `Fetched <kind> into <dir>` and one `Saved:` line for each file. The fetched text stays in the files. A saved record has the same basename for the text file and the JSON file. Related tickets and the epic get that pair. A Confluence search writes `search.txt` and `search.json` in `mcp/.tmp/confluence-searches/<slug>/`. The DEFRA team list still writes `team.txt` and `repos.tsv` for `seed-repos`, and also writes `team.json` and `repos.json`. One pull-request version writes `version.txt` and `version.json` in `mcp/.tmp/pr-versions/<repo>-<number>/`. Put the old replies, the single search file, and the missing JSON files back to undo this.

Covers: `./mcp/lib/tmp.js`, `./mcp/src/`, `./mcp/README.md`, `./.agents/skills/use-mcp/SKILL.md`.

## 161. Fetches go in mcp/.out and Compose cache in mcp/.dockercache

Lewis Magri, 2026-12-16 20:12 UTC

`mcp/.tmp/` is split. Fetches, drafts, and generated files go in `mcp/.out/`. Compose keeps its cache in `mcp/.dockercache/`. Both directories are gitignored. Docker tools set `XDG_CACHE_HOME` to `mcp/.dockercache`. Put the fetches and the cache back under `mcp/.tmp/` to undo this.

This replaces the `mcp/.tmp/` store in 153 and the `mcp/.tmp/compose-cache` path in 156.

Covers: `./AGENTS.md`, `./README.md`, `./.gitignore`, `./mcp/`, `./.agents/skills/use-mcp/SKILL.md`, `./.agents/skills/seed-repos/`.

## 162. Agent scratch lives in a root .tmp

Lewis Magri, 2026-12-16 20:14 UTC

The workspace root has `./.tmp/` for agent scratch. A file generated for someone to open or share goes in `./.tmp/generated/`. `mcp/.out/` keeps only what the MCP server writes. Files and folders in `mcp/.out/` that the server did not write moved into `./.tmp/`. Both `./.tmp/` and `mcp/.out/` are gitignored. Put those files back under `mcp/.out/`, and put the generated path back in `use-mcp`, to undo this.

Covers: `./AGENTS.md`, `./README.md`, `./.gitignore`, `./.agents/skills/use-mcp/SKILL.md`.

## 163. Drafts go in mcp/.in

Lewis Magri, 2026-12-16 20:32 UTC

`mcp/.in/` holds drafts a Jira or Confluence write reads: comment drafts, release description and Release Notes files, and Confluence page bodies. `mcp/.out/` holds fetches, and the working files a create or edit stores. `github_get_pull_request_service_versions` still reads `github.txt` from the ticket fetch in `mcp/.out/`. Both `mcp/.in/` and `mcp/.out/` are gitignored. Put the drafts back under `mcp/.out/` to undo this.

Covers: `./AGENTS.md`, `./README.md`, `./.gitignore`, `./mcp/`, `./.agents/skills/use-mcp/SKILL.md`.

## 164. mcp/.in and mcp/.out share one layout

Lewis Magri, 2026-12-16 20:35 UTC

`mcp/.in/` and `mcp/.out/` use the same resource folders: `jira-tickets/<KEY>/`, `jira-releases/new/` or `<id>/`, and `confluence-pages/`. A create reads `description.txt` and `release-notes.md` under `mcp/.in/jira-releases/new/`. An edit reads those files under `mcp/.in/jira-releases/<id>/`. A Confluence write reads `body.txt`. A new page uses the title slug. An update uses the page id. Folders that were not in that layout moved to `./.tmp/mcp-nonstandard/`. Put `confluence-drafts`, the free draft filenames, and those leftover folders back to undo this.

Covers: `./mcp/`, `./.agents/skills/use-mcp/SKILL.md`.

## 165. Stdio character limits are why mcp/.in and mcp/.out exist

Lewis Magri, 2026-12-16 20:42 UTC

The MCP server speaks stdio. Stdio can hit a character limit. A fetch writes the payload under `mcp/.out/` and the reply names the files. A Jira or Confluence write reads the draft from `mcp/.in/`. Remove that reason from `AGENTS.md`, `README.md`, `mcp/README.md`, and `use-mcp` to undo this.

Covers: `./AGENTS.md`, `./README.md`, `./mcp/README.md`, `./.agents/skills/use-mcp/SKILL.md`.

## 166. The k6 suite has its own skill

Lewis Magri, 2026-12-17 12:51 UTC

`use-digital-waste-tracking-perf-test` described `repos/digital-waste-tracking-perf-test`, the JMeter suite. That skill is removed. `use-dwt-perf-tests` is the skill for `repos/dwt-perf-tests`. It has `references/cdp.md` and `references/running.md`. Pass marks stay in the k6 profile files. The 2 hour CDP stop and the shared MongoDB warning are in `cdp.md`. Put the JMeter skill folder back, and remove `use-dwt-perf-tests`, to undo this.

Covers: `./.agents/skills/use-dwt-perf-tests/`, `./.agents/skills/use-digital-waste-tracking-perf-test/`, `./changes/todo/verify-repo-scoped-skills.md`.

## 167. A release note fetches every ticket and takes the highest service version

Lewis Magri, 2026-12-17 17:06 UTC

`use-release-note` is the skill for creating or updating a Jira release note. It fetches every ticket on the release, resolves every linked pull request, and deploys the highest service version number. A later merge time does not win. `use-mcp` and `use-waste-tracking-phases` point at it. The note template stays in `use-mcp/references/jira-release-description.md`. Remove `use-release-note` and those two pointers to undo this.

Covers: `./.agents/skills/use-release-note/SKILL.md`, `./.agents/skills/use-mcp/SKILL.md`, `./.agents/skills/use-waste-tracking-phases/SKILL.md`.

## 168. The release note skill is named release-note

Lewis Magri, 2026-12-17 17:08 UTC

The skill folder is `./.agents/skills/release-note/`. Its name is `release-note`. It does not start with `use`. `AGENTS.md` says so, so the naming rule does not rename it. `use-mcp` and `use-waste-tracking-phases` point at `release-note`. Move the folder back to `use-release-note`, and take the exception out of `AGENTS.md`, to undo this.

Covers: `./AGENTS.md`, `./.agents/skills/release-note/SKILL.md`, `./.agents/skills/use-mcp/SKILL.md`, `./.agents/skills/use-waste-tracking-phases/SKILL.md`.

## 169. release-note covers a new release and an update

Lewis Magri, 2026-12-17 17:09 UTC

`release-note` now has a Create section and an Update section. A create fetches the ticket keys the user gives, writes `mcp/.in/jira-releases/new/description.txt` and `release-notes.md`, and calls `jira_create_release`. An update fetches the release first, writes `mcp/.in/jira-releases/<id>/release-notes.md`, and calls `jira_edit_release`. Both resolve every pull request and take the highest service version. Take those two sections out to undo this.

Covers: `./.agents/skills/release-note/SKILL.md`, `./.agents/skills/use-mcp/SKILL.md`.

## 170. A release note names its tools and goes to ext-test before production

Lewis Magri, 2026-12-17 17:14 UTC

`release-note` names the MCP tools it calls: `jira_get_release`, `jira_get_ticket`, `github_get_pull_request_service_versions`, `jira_create_release`, and `jira_edit_release`. A release goes to ext-test first and to production after that. The stages are `Planned`, `Released to Ext-Test`, and `Released`. The from-version for ext-test and the from-version for production can differ. Take that section out to undo this.

Covers: `./.agents/skills/release-note/SKILL.md`.

## 171. Ask what is running in ext-test and prod

Lewis Magri, 2026-12-17 17:16 UTC

`release-note` may guess the from-version from the previous release, and it asks the user what is running in ext-test and prod now. The draft uses the versions the user gives. Take that ask out, and put the stage-based from-version back, to undo this.

Covers: `./.agents/skills/release-note/SKILL.md`.

## 172. Report intermediary versions that are not on the release

Lewis Magri, 2026-12-17 17:18 UTC

`release-note` lists every service version between the running version and the version this release deploys. A version minted for a ticket that is not on this release is reported with its pull request. It can be fine, a missing ticket, or work that should not ship. Take the Versions in between section out to undo this.

Covers: `./.agents/skills/release-note/SKILL.md`.

## 173. A release note fetches again on every use

Lewis Magri, 2026-12-17 17:19 UTC

`release-note` calls `jira_get_release`, `jira_get_ticket`, and `github_get_pull_request_service_versions` at the start of every use. Files already under `mcp/.out/jira-releases/`, `mcp/.out/jira-tickets/`, and `mcp/.out/pr-versions/` are not read from an earlier run. Take the Fresh fetch section out to undo this.

Covers: `./.agents/skills/release-note/SKILL.md`.
