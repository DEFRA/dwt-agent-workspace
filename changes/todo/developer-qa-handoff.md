# Developer QA before handoff

Developers need independent feedback against the business requirements before handing changes to QA. Provide a shared workflow they can run from their local coding agent, using the workspace's existing Jira and repository skills.

## Done when

- A developer can invoke one shared skill from this workspace using its explicit path.
- The skill uses Jira and agreed requirements for expected results and checks the developer's local checkout or Compose stack by default. A developer can select another authorised environment.
- The skill gives a concise handoff decision, evidence, minimal reproduction steps for confirmed failures and a retest loop. The normal QA process stays in place.
- A developer pilots the skill on an active ticket in Cursor or Claude Code. Try discovery with a plain request first and use the explicit skill path if needed. Confirm Jira retrieval and where the ticket holds its acceptance criteria. Check access to the working checkout, including a sibling checkout if that is how the developer works.
- Start a fresh session after the initial run and confirm it can read the saved report, run a focused retest and append the new result.
