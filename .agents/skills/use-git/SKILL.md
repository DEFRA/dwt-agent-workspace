---
name: use-git
description: "Use before any git command in this workspace. Covers when to commit, push, a dirty tree, branch names, commit messages, and pull request text."
---

# Git

Read this before any git command in this workspace.

Do not run git unless the user asks in the current request. Push only when the user explicitly says to push in the current request. Creating a branch, making a commit, or preparing work is not permission to push.

Commit only when the user explicitly says to commit in the current request. Finishing the work is not permission to commit. You may tell the user the work is ready to commit and offer a commit message. Write that message with [commit-messages](references/commit-messages.md). Run the commit only after the user asks for it.

Before any checkout, including `git checkout main`, `git checkout -b`, or switching to another branch, run `git status`. If there are uncommitted changes, stop and ask what to do with them. Do not stash, commit, discard, or carry them onto another branch.

Do not force-push unless the user asks. Do not force-push to main or master. If a rebase needs a force-push, stop and ask.

The GitHub organisation is DEFRA. Clone service repositories with `seed-repos`. That skill also clones the repositories in its extra list. Any other clone uses the full SSH or HTTPS URL. Do not build a clone URL from a repository name.

| Task | Read |
| --- | --- |
| Branch, checkout, rebase, push | [git-branches](references/git-branches.md) |
| Branch name | [branch-names](references/branch-names.md) |
| Commit message | [commit-messages](references/commit-messages.md) |
| Pull request description | [pull-request-descriptions](references/pull-request-descriptions.md) |
| Pull request links after a push | [pull-request-links](references/pull-request-links.md) |
