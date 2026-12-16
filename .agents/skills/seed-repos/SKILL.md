---
name: seed-repos
description: Clones the DEFRA team repository list into repos/ after github_get_defra_team_repos has written it. Leaves a repository that is already there. Use when the user asks to seed, clone, or fill the repos folder.
---

# Seed repos

Call `github_get_defra_team_repos` before anything else. That tool is on the MCP server. What the tool does is in [use-mcp](../use-mcp/SKILL.md). The call is required. The script only reads the file that tool writes, and the script exits when the file is missing. When the tool is missing, stop and tell the user to connect the server. When `gh` is not signed in, follow `use-mcp` and stop until the user has signed in.

Read `mcp/.out/defra-team-repos/team.txt` and `mcp/.out/defra-team-repos/repos.tsv`. Then, from the workspace root:

```bash
bash .agents/skills/seed-repos/scripts/seed-repos.sh
```

The script is `.agents/skills/seed-repos/scripts/seed-repos.sh`. The workspace root is four directories above that file. `repos/` is gitignored. The script clones each SSH URL into `repos/<name>`. The workspace repository is skipped. `git clone` needs the user's GitHub SSH key. A directory that already exists under `repos/` stays as it is. Do not pull, fetch, reset, or delete it.

Report the cloned names and the names left in place.
