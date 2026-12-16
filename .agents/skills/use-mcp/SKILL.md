---
name: use-mcp
description: "Use before a jira_, confluence_, github_, cdp_, or docker_ tool. Says what each tool does, where it writes, which calls need a confirmed draft, and how the container scripts start and connect the server."
---

# Use the MCP server

The Jira, Confluence, GitHub, service-auth, and Docker tools are the MCP server in [mcp](../../../mcp/README.md). The container scripts are below. Do not run them unless the user asks. When a `jira_`, `confluence_`, `github_`, `cdp_`, or `docker_` tool is missing, tell the user to start the container and connect the server.

## Container

The container is named `dwt-mcp`. The user starts and stops it. Cursor and Claude Code only connect. `.cursor/mcp.json` and `.mcp.json` call `mcp/bin/dwt-mcp`.

| Script | What it does |
| --- | --- |
| `mcp/bin/up` | `docker compose up -d --wait --build` from `mcp/`. Builds the image and starts the container. |
| `mcp/bin/down` | `docker compose down` from `mcp/`. Stops the container and removes it. |
| `mcp/bin/dwt-mcp` | Connects to the running container and runs the stdio server. It does not start the container. If the container is stopped, the script exits and says to run `mcp/bin/up`. |

Start the container before enabling `dwt` in the client. Enabling `dwt` does not build or recreate the container. A tool call does not run these scripts.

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

## Docker

Do not run `docker` or `docker compose` from the shell. These tools build the command. The reply starts with the command that ran. `repo` is one directory name directly under `repos/`. No slash. The directory must exist.

### Microservices

`file` is `compose.yaml`, `compose.yml`, or `docker-compose.yml` in that repository's root. `overrides` is an optional list of Compose file names in that same root. Each name is another `-f`, after `file`, in the order given. Stop, status, and logs use the same `file` and `overrides` as start. The command is `docker compose -f <file>` with that repository as the working directory and the host home directory, the same as a terminal there. For the organisation frontend CI stack, `file` is `compose.yml` and `overrides` is `compose-github.override.yml`, then `compose-github.override-zap.yml`.

| Tool | What it does |
| --- | --- |
| `docker_service_start` | `docker compose up -d --wait`. `recreate` adds `--force-recreate`. `rebuild` adds `--build`. Set both to build images and recreate containers. Omit both to reuse containers whose configuration has not changed. Returns when every container is running. A container with a healthcheck must be healthy. A failed healthcheck fails the tool. |
| `docker_service_pull` | `docker compose pull`. Pass the same `file` and `overrides` as start. `services` is an optional list of Compose service names. Each name pulls that service's image. Omit `services` to pull every image in the merged files. |
| `docker_service_stop` | `docker compose down`. |
| `docker_service_status` | `docker compose ps`. |
| `docker_service_logs` | The last 200 log lines. Does not follow. |

### Tests

Only `digital-waste-tracking-uat`, `digital-waste-tracking-fe-uat`, and `dwt-perf-tests`. Any other repository is refused. `docker_test_start` builds that repository's Dockerfile and runs the image on the host network. The image working directory stays as the Dockerfile left it. When `.env` or `env.sh` exists in the repository, that file is mounted read-only into the working directory. The entrypoint is `sh -c`. The shell sources `.env` when that file exists, then `env.sh` when that file exists, then executes `./entrypoint.sh`. A name set in both files keeps the `env.sh` value. The container is named `dwt-test-<repo>`. The tool does not print `env.sh` or `.env`. The report stays in the container until stop. [test-repo-dotenv](../../../changes/todo/test-repo-dotenv.md) is the work for the repositories to read a passed-in `.env` themselves.

The UAT and frontend entrypoints then run `npm run report:publish`. That exits when `RESULTS_OUTPUT_S3_PATH` is unset. [optional-test-publish](../../../changes/todo/optional-test-publish.md) is the work to make that publish optional. The k6 entrypoint publishes only when that variable is set.

| Tool | What it does |
| --- | --- |
| `docker_test_start` | `docker build -q .`, then `docker run -d` on that image. Mounts `.env` and `env.sh` read-only when present. Entrypoint `sh -c` sources them and executes `./entrypoint.sh`. Returns when the container has started. Refuses when that name already exists. |
| `docker_test_stop` | `docker rm -f` for that container. |
| `docker_test_status` | `docker ps -a` for that container, including a finished run. |
| `docker_test_logs` | The last 200 log lines. Does not follow. A finished run keeps its logs until stop. |

Call `docker_service_start` on the service repository before `docker_test_start` when the tests need that stack. The tool keeps the last 80,000 characters and drops a line that assigns a password, token, or secret.

### Grid

`docker_grid_start` runs `docker compose -f compose.yml up -d --wait selenium-chrome` in `digital-waste-tracking-fe-uat`. The image and published port `4444` come from that file. `network` is a Docker network name. When it is set, `docker network connect` adds the container to that network. When it is omitted, the container stays on the Compose network. Start refuses when `selenium-chrome` is already running.

| Tool | What it does |
| --- | --- |
| `docker_grid_start` | `docker compose up -d --wait selenium-chrome`, then `docker network connect` when `network` is set. |
| `docker_grid_stop` | `docker compose rm -sf selenium-chrome`. |
| `docker_grid_status` | `docker compose ps -a selenium-chrome`. |
| `docker_grid_logs` | The last 200 log lines. Does not follow. |
