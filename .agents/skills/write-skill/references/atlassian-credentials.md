# Atlassian credentials

`ATLASSIAN_USER` and `ATLASSIAN_TOKEN` live in `.env` at the workspace root. `.env` is gitignored. Each person uses their own token. Do not commit it, and do not put a token in a skill, a doc, or chat.

```bash
cp .env.example .env
```

| Variable | Required | Value |
| --- | --- | --- |
| `ATLASSIAN_USER` | yes | Atlassian account email |
| `ATLASSIAN_TOKEN` | yes | API token from https://id.atlassian.com/manage-profile/security/api-tokens |
| `DWT_TEAM` | no | The person's team inside Digital Waste Tracking. GitHub does not hold these teams |

`ATLASSIAN_USER` and `ATLASSIAN_TOKEN` are sent only as an Authorization header. Scripts do not print them and do not write them to `.tmp`. GitHub calls use the logged-in `gh` command. There is no GitHub token in `.env`.

Create the Atlassian token with "Create API token", not a scoped token, so it covers Jira and Confluence.

Skill scripts load `.env` through `.agents/skills/lib/env.js`, which calls Node's `process.loadEnvFile`. When `.env` is missing, a script uses variables already in the environment, then stops if the Atlassian variables are still empty. A variable already set in the environment is left as it is. `dwtTeam()` returns `DWT_TEAM`. It is empty when that variable is unset. The GitHub team for repository lists is Digital Waste Tracking.

If a script says the variables are missing, tell the user to copy `.env.example` to `.env` and fill in both Atlassian values. Do not ask them to export those variables in a shell profile.
