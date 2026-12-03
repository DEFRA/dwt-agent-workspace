---
name: add-jira-comment
description: Add a comment to a Jira ticket. Drafts the comment locally and posts it after confirmation. Use when the user asks to comment on a Jira ticket.
targets:
  - '*'
---
# Add Jira comment

Posts one comment on a Jira issue. The comment is drafted first. Post only after the user confirms that draft.

## Parameters

`args` is the Jira ticket key, for example `DWTC-354`.

## Steps

1. Fetch the ticket with [get-jira-ticket](../get-jira-ticket/SKILL.md). Read `comments.txt`. Do not post a comment that is already there.

2. Write the comment to `.tmp/jira-tickets/<KEY>/comment-draft.txt`. The generated artifacts rule names that file. The body is Jira wiki markup. Put a command in a `{code:bash}` block. Do not put a secret value in the comment. The CDP secrets rule says where the value goes. Which key a service-to-service credential uses is the service-to-service auth rule.

3. Show the draft to the user and stop until they confirm.

4. Post the confirmed draft. The script reads `comment-draft.txt` from the ticket folder. It does not take an output path.

   ```bash
   node .cursor/skills/add-jira-comment/scripts/add-comment.js <KEY>
   ```

5. Fetch the comments again with `comments.js` and report the comment URL from the script.

## Scripts

| Script            | Purpose                                      |
| ----------------- | -------------------------------------------- |
| `add-comment.js`  | Post `comment-draft.txt` on the ticket       |

## Related skills

- [get-jira-ticket](../get-jira-ticket/SKILL.md) — read the ticket and its comments before drafting
