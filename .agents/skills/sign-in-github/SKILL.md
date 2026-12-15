---
name: sign-in-github
description: "Sign in to GitHub with gh. Use when the user asks to sign in or log in to GitHub, or before a skill calls gh and gh is not signed in."
---

# GitHub auth

Sign the user in to github.com with `gh`. There is no GitHub token in `.env`. Credentials stay in `~/.config/gh`.

Login needs the user's terminal and browser. Do not start `gh auth login` from the agent. Tell the user the command, then check status after they say it finished.

Do not print the token. Do not read `~/.config/gh/hosts.yml`.

## Host gh

When `gh` is installed, the user runs this in their own terminal:

```bash
gh auth login
```

They sign in to github.com. Then check:

```bash
gh auth status
```

## No host gh

When `gh` is not installed, [run-github-cli-via-docker](../run-github-cli-via-docker/SKILL.md) owns the Docker login command. Send the user there. `bin/gh` does not allocate a terminal, so do not use it for `auth login`.

That container has no `git`. `auth login` can exit 1 with `unable to find git executable` after the credentials are saved. Check with `auth status` before treating that as a failed login. The Docker skill gives that status command.

## After sign-in

[seed-repos](../seed-repos/SKILL.md) lists team repositories through `gh`, then clones with the user's GitHub SSH key. It also clones the extra repositories named in that skill. Sign-in has to be finished before that list.
