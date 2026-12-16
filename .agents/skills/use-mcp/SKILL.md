---
name: use-mcp
description: "Use before a jira_, confluence_, github_, or cdp_ tool. Says what each tool does, where it writes, and which calls need a confirmed draft."
---

# Use the MCP server

The Jira, Confluence, GitHub, and service-auth tools are the MCP server in [mcp](../../../mcp/README.md). The client starts that server. Do not start the container. When a `jira_`, `confluence_`, `github_`, or `cdp_` tool is missing, tell the user to connect the server.

Jira and Confluence are on https://eaflood.atlassian.net. The GitHub organisation is DEFRA.

A fetch writes under `.tmp/`. Read every file it wrote. The tool writes the fetch. Do not redirect it, and do not pass another output directory.

| Path | What it holds |
| --- | --- |
| `.tmp/jira-tickets/<KEY>/` | One Jira ticket. `<KEY>` is the ticket key. |
| `.tmp/jira-releases/<id>/` | One Jira fix version. `<id>` is the numeric version id. |
| `.tmp/jira-releases/new/` | The draft for a release that does not exist yet. |
| `.tmp/confluence-pages/<id>/` | One Confluence page and its child pages. |
| `.tmp/confluence-folders/<id>/` | One Confluence folder and the pages inside it. |
| `.tmp/confluence-searches/<slug>.txt` | One Confluence search. |
| `.tmp/confluence-drafts/<slug>/` | A Confluence page draft before it is published. |
| `.tmp/defra-team-repos/` | The DEFRA team repository list. |
| `.tmp/generated/<name>/` | A file for someone to open or share. Keep the filename and tell the user the path. |

A ticket fetched for a release stays in `.tmp/jira-tickets/<KEY>/`. Do not copy it under the release. A comment that has not been posted is `comment-draft.txt` in that ticket folder. A saved record uses the same basename for the text file and the JSON file, such as `ticket.txt` and `ticket.json`. Service versions for a ticket are `service-versions.txt` and `service-versions.json` in that ticket folder.

Show a draft and wait for the user to confirm before `jira_add_comment`, `jira_create_release`, `jira_edit_release`, `confluence_create_page`, or `confluence_update_page`.

The project key, project name, and board for NWM, SPI, and WOE are in the Teams section of the [README](../../../README.md). There is no default project. Ask when the project is unknown.

Read [jira-release-description](references/jira-release-description.md) before creating or editing a release. Read [use-waste-tracking-phases](../use-waste-tracking-phases/SKILL.md) before a release note for the waste movement services.

## Jira

| Tool | What it does |
| --- | --- |
| `jira_get_ticket` | Fetch one ticket into `.tmp/jira-tickets/<KEY>/`. |
| `jira_get_release` | Fetch one fix version into `.tmp/jira-releases/<id>/`. Pass a version id, a release URL, or a project key plus a version name. Call this immediately before editing a release, and again after writing. |
| `jira_add_comment` | Post `.tmp/jira-tickets/<KEY>/comment-draft.txt`. Confirm the draft first. |
| `jira_create_release` | Create a fix version from draft files under `.tmp/jira-releases/`. Confirm the draft first. |
| `jira_edit_release` | Change an existing fix version. File arguments stay under `.tmp/jira-releases/`. Confirm the draft first. |

## Confluence

| Tool | What it does |
| --- | --- |
| `confluence_get_page` | Fetch one page into `.tmp/confluence-pages/<id>/`. |
| `confluence_get_folder` | Fetch one folder into `.tmp/confluence-folders/<id>/`. |
| `confluence_get_search` | Search and write `.tmp/confluence-searches/`. |
| `confluence_create_page` | Create a page from a draft under `.tmp/confluence-drafts/`. Confirm the draft first. |
| `confluence_update_page` | Update a page from a draft under `.tmp/confluence-drafts/`. Confirm the draft first. |

## GitHub

| Tool | What it does |
| --- | --- |
| `github_sign_in` | Start device login for the `gh` config in the container. |
| `github_auth_status` | Report the host and account. |
| `github_get_defra_team_repos` | Write the logged-in user's DEFRA team repositories to `.tmp/defra-team-repos/`. |
| `github_get_pull_request_service_version` | Read the CDP service version minted by one merged DEFRA pull request. |
| `github_get_pull_request_service_versions` | Read those versions for every pull request URL in `.tmp/jira-tickets/<KEY>/github.txt`. |

`github_sign_in` returns a URL and a one-time code. Show both. The user finishes that step in a browser. Then call `github_auth_status`. Neither tool returns a token. Do not read `hosts.yml`.

[seed-repos](../seed-repos/SKILL.md) clones the list from `github_get_defra_team_repos`.

`waste-movement-backend`, `waste-movement-external-api`, and `waste-tracking-id-backend` mint a service version on merge to `main`. A test-repo version is not a service version.

## Service auth

| Tool | What it does |
| --- | --- |
| `cdp_generate_service_auth` | Generate one Basic auth password and the base64 `ACCESS_CRED` value. The `service` argument is the username the caller sends, usually the service name. The value is base64 of `<username>=<password>`. |

The tool returns `Password` and `Base64Credential`. Show both to the user. Do not write them into git, Jira, a release note, or `.tmp`. The tool does not write a file.

Which variable gets each value is [service-to-service-auth](../use-cdp-secrets/references/service-to-service-auth.md). Where the value is stored in CDP is [use-cdp-secrets](../use-cdp-secrets/SKILL.md).

Do not call `cdp_generate_service_auth` for a `WASTE_CLIENT_AUTH_*` pre-shared key. [service-to-service-auth](../use-cdp-secrets/references/service-to-service-auth.md) says how that key works.
