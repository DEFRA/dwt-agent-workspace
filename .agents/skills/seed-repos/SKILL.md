---
name: seed-repos
description: Clones the repository list from get-defra-team-repos into repos/, plus extra-repos.tsv (cdp-documentation and cdp-platform-documentation). Leaves a team repository that is already there. Pulls an extra repository that is already there. Use when the user asks to seed, clone, or fill the repos folder.
---
# Seed repos

Clone the repositories saved by [get-defra-team-repos](../get-defra-team-repos/SKILL.md) into `repos/` at the workspace root. Also clone [extra-repos.tsv](extra-repos.tsv). `repos/` is gitignored. The script is `.agents/skills/seed-repos/scripts/seed-repos.sh`. The workspace root is four directories above that file.

A team repository that already exists under `repos/` stays as it is. Do not pull, fetch, reset, or delete it.

`extra-repos.tsv` lists repositories outside the DEFRA team. Each line is a name, then the SSH URL, separated by a tab. A line that starts with `#` is a comment.

When an extra repository is missing under `repos/`, the script clones it. When that checkout is already there, the script runs `git pull --ff-only`.

`cdp-documentation` is documentation on how to use CDP: https://github.com/DEFRA/cdp-documentation. [use-cdp-documentation](../use-cdp-documentation/SKILL.md) says that checkout is pull-only.

`cdp-platform-documentation` is documentation for the CDP Platform team: how the platform is built, plus runbooks and alerts. https://github.com/DEFRA/cdp-platform-documentation. For how to use CDP, use `cdp-documentation`. [use-cdp-platform-documentation](../use-cdp-platform-documentation/SKILL.md) says that checkout is pull-only.

## Steps

1. Run [get-defra-team-repos](../get-defra-team-repos/SKILL.md). Read `.tmp/defra-team-repos/team.txt` and `.tmp/defra-team-repos/repos.tsv`. If that skill fails, stop.

2. From the workspace root:

```bash
bash .agents/skills/seed-repos/scripts/seed-repos.sh
```

The script reads `.tmp/defra-team-repos/repos.tsv`, then `extra-repos.tsv`. It does not call `gh`. It clones each SSH URL into `repos/<name>`. A name on the extra list is taken from that list, including when the team list has the same name. The workspace repository is skipped. `git clone` and `git pull` need the user's GitHub SSH key.

3. Report the cloned names, the names left in place, and the extra repositories that were pulled.
