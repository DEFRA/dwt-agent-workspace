# Git

This workspace root is the git repository `dwt-agent-workspace`. Service repositories live in `repos/`, which is gitignored. The GitHub organisation is DEFRA. `get-defra-team-repos` saves the logged-in user's DEFRA team repositories. `seed-repos` clones that list into `repos/` and leaves a team repository that is already there. It also clones the repositories in its extra list, and pulls an extra repository that is already there. Any other clone is `git clone` of a full SSH or HTTPS URL. Do not build a clone URL from a repository name.

[writing-rules](../../write-skill/references/writing-rules.md) says the workspace instructions do not apply to a directory under `repos/`. A command for one of those repositories runs inside `repos/<name>`. Follow that repository.

Do not run git in this workspace unless the user asks in the current request. That includes status, fetch, checkout, branch, commit, rebase, and push. The sections below are for this workspace.

When they ask, run it at the `dwt-agent-workspace` root.

## Push

Push only when the user explicitly says to push in the current request. Creating a branch, making a commit, or preparing work is not permission to push. That includes `git push`, `git push -u`, and a force-push after a rebase.

## Commit

Commit only when the user explicitly says to commit in the current request. Finishing the work is not permission to commit. You may tell the user the work is ready to commit and offer a commit message. Write that message with [commit-messages](commit-messages.md). Run the commit only after the user asks for it.

## Dirty tree

Before any checkout, including `git checkout main`, `git checkout -b`, or switching to another branch, run `git status`. If there are uncommitted changes, stop and ask what to do with them. Do not stash, commit, discard, or carry them onto another branch.

## New branch

Start from the updated default branch (`main`, unless the repo uses another). Name it with [branch-names](branch-names.md).

```bash
git fetch origin
git checkout main
git pull --ff-only origin main
git checkout -b DWTC-364_short-description
```

## Update a branch

Rebase onto the updated main. Do not merge main into the feature branch.

```bash
git fetch origin
git checkout main
git pull --ff-only origin main
git checkout my-feature
git rebase main
```

If that rebase needs a force-push, stop and ask. Do not push it.
