# dwt-mcp

Jira, Confluence, GitHub, service-auth, and Docker tools for this workspace. [use-mcp](../.agents/skills/use-mcp/SKILL.md) says what each tool does. This is a project, not a skill. You start the container. The process speaks stdio and does not listen on a port. Stdio can hit a character limit. A fetch writes under `.out/`. A write reads a draft from `.in/`.

The image is Node 22.23.4, `gh` 2.105.0, `git`, Docker CLI 29.10.2, Compose 5.8.1, and Buildx 0.39.1. It does not run a daemon. There are no npm dependencies. `package.json` marks the project as ESM.

## Client

You start and stop the container. The client only connects.

| Script | What it does |
| --- | --- |
| [bin/up](bin/up) | Builds the image, then `docker compose up -d --wait`. The container is named `dwt-mcp`. It runs as the user who started it. |
| [bin/down](bin/down) | `docker compose down`. Removes the container. The GitHub login stays in the `dwt-mcp-gh` volume. |
| [bin/dwt-mcp](bin/dwt-mcp) | Connects to the running container with `docker exec` and runs the stdio server. This is what Cursor and Claude Code call. It does not start the container. |

Start the container before enabling the server. Docker Compose has to be installed. Grok Build uses `.cursor/mcp.json` and `${workspaceFolder}`. Claude Code uses `.mcp.json` and `${CLAUDE_PROJECT_DIR:-.}`. Enable the `dwt` server in that client before the agent calls it. The root [README](../README.md) says where each client turns the server on.

The workspace is mounted at the same path it has on this machine. The Docker socket is mounted so the Docker tools can start, pull, recreate, and rebuild a stack, run a test, and start the Selenium grid. Do not pass `GH_TOKEN`, `ATLASSIAN_USER`, or `ATLASSIAN_TOKEN`. Do not mount `~/.ssh`.

## GitHub login

The container keeps its own GitHub login in the `dwt-mcp-gh` volume, mounted at `/home/dwt/.config/gh`. There is no host `gh` config mount. The login survives a reconnect, a container restart, `mcp/bin/down`, and a rebuilt image. It ends when that volume is removed. Sign in again with `github_sign_in`.

`github_sign_in` returns a device URL and a one-time code. The agent shows both. Finish that step in a browser, then the agent calls `github_auth_status`, which reports the host and the account. When the account is already signed in, `github_sign_in` says so and stops. Neither tool returns a token. Do not read `hosts.yml`.

A fetch reply is `Fetched <kind> into <dir>` and one `Saved:` line for each file. The fetched text is in those files. `github_get_defra_team_repos` writes `mcp/.out/defra-team-repos/team.txt`, `team.json`, `repos.tsv`, and `repos.json`. One DEFRA team is the list. More than one team uses Digital Waste Tracking. `seed-repos` clones the list from `team.txt` and `repos.tsv`.

## Layout

| Path | What it holds |
| --- | --- |
| `bin/up`, `bin/down` | Start and stop the container |
| `bin/dwt-mcp` | The script Cursor and Claude Code call |
| `.env` | Atlassian credentials. Copy `.env.example`. Gitignored. |
| `.in/` | Drafts for a Jira or Confluence write. Gitignored. |
| `.out/` | Fetches, and files a Jira write stores. Gitignored. |
| `.dockercache/` | Compose cache. Gitignored. |
| `src/server.js` | stdio entry point. Reloads the worker when tool source changes. |
| `src/worker.js` | Holds the tool list and runs a call |
| `src/tools.js` | Tool names, argument checks, and process starts |
| `src/docker-tasks.js` | Docker tool argument checks and the Docker commands |
| `src/service-auth.js` | Basic auth password and `ACCESS_CRED` value |
| `src/jira/` | Jira fetch and publish scripts |
| `src/confluence/` | Confluence fetch and publish scripts |
| `src/github/` | Pull-request version scripts. `gh` itself is called from `src/tools.js` |
| `lib/` | Atlassian HTTP client, `.env` loading, and `.in`, `.out`, and `.dockercache` paths |

A change under `src/` or `lib/` is picked up on the next tool call, with no call in flight. A change to the Dockerfile needs `mcp/bin/up`. A change to `src/server.js` needs a reconnect of the `dwt` server.

A draft file argument has to be the standard file for that write: `mcp/.in/jira-releases/new/description.txt` or `release-notes.md` for a create, `mcp/.in/jira-releases/<id>/description.txt` or `release-notes.md` for an edit, and `mcp/.in/confluence-pages/<slug-or-id>/body.txt` for a page. The batch version tool reads `mcp/.out/jira-tickets/<KEY>/github.txt`. The organisation for a pull request is DEFRA.
