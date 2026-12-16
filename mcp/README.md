# dwt-mcp

Jira, Confluence, and GitHub tools for this workspace. This is a project, not a skill. The MCP client starts it. The process speaks stdio and does not listen on a port.

The image is Node 22.23.4, `gh` 2.105.0, and `git`. There are no npm dependencies. `package.json` marks the project as ESM.

## Client

The client runs `docker compose run` with stdin open. Docker Compose has to be installed. Grok Build uses `.cursor/mcp.json` and `${workspaceFolder}`. Claude Code uses `.mcp.json` and `${CLAUDE_PROJECT_DIR:-.}`. Enable the `dwt` server in that client before the agent calls it. The root [README](../README.md) says where each client turns the server on.

This folder is mounted at `/workspace/mcp`. `.env` and `.tmp/` are mounted on their own. `repos/` is not in the container. Do not pass `GH_TOKEN`, `ATLASSIAN_USER`, or `ATLASSIAN_TOKEN`. Do not mount the Docker socket or `~/.ssh`.

## GitHub login

The container reads and writes GitHub credentials at `/root/.config/gh`. The default mount is the named volume `dwt-mcp-gh`, which is this server's own login.

To use an existing `gh` login on the host instead:

```bash
GH_CONFIG="$HOME/.config/gh"
```

Set that in the environment of the process that starts the client.

Use one of those mounts, not both. Without a mount, a login ends when the container stops.

`github_sign_in` returns a device URL and a one-time code. The agent shows both. Finish that step in a browser, then the agent calls `github_auth_status`, which reports the host and the account. When the account is already signed in, `github_sign_in` says so and stops. Neither tool returns a token. Do not read `hosts.yml`.

`github_get_defra_team_repos` writes `.tmp/defra-team-repos/team.txt` and `.tmp/defra-team-repos/repos.tsv`. One DEFRA team is the list. More than one team uses Digital Waste Tracking. `seed-repos` clones that list.

## Layout

| Path | What it holds |
| --- | --- |
| `src/server.js` | stdio entry point |
| `src/tools.js` | Tool names, argument checks, and process starts |
| `src/service-auth.js` | Basic auth password and `ACCESS_CRED` value |
| `src/jira/` | Jira fetch and publish scripts |
| `src/confluence/` | Confluence fetch and publish scripts |
| `src/github/` | Pull-request version scripts. `gh` itself is called from `src/tools.js` |
| `lib/` | Atlassian HTTP client, `.env` loading, and `.tmp` paths |

This folder is mounted, so a script edit does not need a rebuild. A change to the Dockerfile does.

A file argument has to stay under the draft directory for that tool: `.tmp/jira-releases/`, `.tmp/confluence-drafts/`, or `.tmp/jira-tickets/<KEY>/github.txt`. The organisation for a pull request is DEFRA.
