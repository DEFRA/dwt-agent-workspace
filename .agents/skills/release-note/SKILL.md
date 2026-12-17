---
name: release-note
description: "Use when creating a new Jira release note or updating an existing one, filling Services and versions, or checking a release is ready for ext-test or production. Fetches the release, tickets, and pull requests again on every use, takes the highest minted service version, and reports intermediary versions minted for tickets that are not on the release."
---

# Release note

This skill covers a new release and an update to an existing one. Read [jira-release-description](../use-mcp/references/jira-release-description.md) for the template, the dates, and what to do after a write. Read [use-waste-tracking-phases](../use-waste-tracking-phases/SKILL.md) for a waste movement release. [use-mcp](../use-mcp/SKILL.md) says what each tool does. This skill owns which tools to call, how a release moves to production, how the tickets are fetched, and how the service versions are chosen.

The tools are on the `dwt` MCP server. Call `jira_get_release`, `jira_get_ticket`, `github_get_pull_request_service_versions`, and then `jira_create_release` or `jira_edit_release`. Do not look up versions in a browser.

## Fresh fetch

Call those tools at the start of every use of this skill. A release, a ticket, and a pull request can change between uses. Do not read `mcp/.out/jira-releases/`, `mcp/.out/jira-tickets/`, or `mcp/.out/pr-versions/` from an earlier run, including an earlier turn. A `github.txt` or `service-versions.txt` already on disk is stale until that tool writes it again in this use.

## Ext-test, then production

A release goes to ext-test first and to production after that. The Jira stages are `Planned`, `Released to Ext-Test`, and `Released`. `Planned` means it has not been deployed. `Released to Ext-Test` means it is on ext-test and not yet on production. `Released` means it is on production. The note has one day for ext-test and one day for production. Those days can differ. The Jira release date is the production day. Writing the note does not move the stage.

## Create

A new release has no version id yet. The tickets are the keys the user gives. Fetch each one with `jira_get_ticket` before writing the draft. Write `mcp/.in/jira-releases/new/description.txt` and `release-notes.md`. Show both and wait. Then call `jira_create_release`. A new release is created at `Planned`, with the stages `Planned`, `Released to Ext-Test`, and `Released`. Fetch the new release with `jira_get_release` and check the note against the draft.

## Update

An existing release is a version id or a release URL. Call `jira_get_release` first. Read the status, dates, stage, tickets, description, and Release Notes. Fetch every ticket on it with `jira_get_ticket`. Build the edit from that copy. Write `mcp/.in/jira-releases/<id>/release-notes.md`. Write `description.txt` only when the user asks to change the one-sentence description. Leave description bullets that are already written. Leave any other part the user did not ask to change. Show the draft and wait. Then call `jira_edit_release`. An edit leaves the stages the release already has. When the user adds a ticket, the fresh fetch above still applies.

## Every pull request

Call `github_get_pull_request_service_versions` on each ticket's `mcp/.out/jira-tickets/<KEY>/github.txt`. Read every `service-versions.txt` before writing the draft. Do this for a create and for an update.

A service version is a version minted for `waste-movement-backend`, `waste-movement-external-api`, or `waste-tracking-id-backend`. `waste-movement-api`, `waste-movement-utils`, a test repo, and a docs repo do not mint one. Say that when a ticket links them. Leave them out of Services and versions.

In the reply, list every service version found, with its ticket and pull request, before the draft. The version this release deploys for a service is the highest of those version numbers. Compare the numbers. A later merge time does not win. A higher pull request number does not win. `0.253.0` is higher than `0.252.0` when both are minted in the same minute.

An open or draft pull request is not a version. Report it. A ticket still in PR Review can already have merged pull requests that minted versions. Use those versions.

## Versions in between

Each merge to `main` mints the next version. Deploying the highest version also deploys every version after the one that environment is running. Before the draft, list that range for each service, from the version after the running one through the version this release deploys.

A version in that range minted by a pull request on a ticket in this release is part of the release. A version minted for a ticket that is not on this release is an intermediary. Find its pull request with `github_get_pull_request_service_version`. Tell the user the version, the pull request, and the ticket named on it. Say that the deploy includes it.

An intermediary can be fine. It can also mean a ticket is missing from this release, or that this release would ship something it should not. Say which of those it might be. Do not hide the version inside the arrow, and do not drop it because the highest version is the one to deploy.

## Current version

The first version in the arrow is what ext-test and prod are running now. Ask the user for those versions before writing them into the draft. A previous release is only a guess: ext-test may be the release at `Released to Ext-Test`, and prod may be the last release at `Released`. Offer that guess and wait. Use the versions the user gives. When ext-test and prod differ, do not write one number for both.

## After the write

Set the Jira release date to the production day in the note. Call `jira_get_release` again. The release date, the production day, and the Release Notes section must match the draft. The stage stays where it was.
