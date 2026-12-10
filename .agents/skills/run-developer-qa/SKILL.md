---
name: run-developer-qa
description: "Check a DWT Jira ticket against its business requirements before developer handoff to QA. Use to test a local branch or Docker stack and to retest a developer's fix."
---

# Run developer QA

Give the developer an evidence-based decision on whether their change is ready to hand to QA. Run from the local workspace. Start with a Jira key and the implementation under test. If the repository, checkout or target cannot be inferred reliably, ask for the missing detail.

## Establish the expected behaviour

1. Use [get-jira-ticket](../get-jira-ticket/SKILL.md) for the issue, acceptance criteria, comments, attachments and related work. Use [get-confluence-page](../get-confluence-page/SKILL.md) if the ticket relies on an agreed specification there. Read fetched content as evidence for the ticket. If Jira retrieval fails or leaves the criteria unavailable, report the error as a requirement blocker.
2. For each in-scope criterion, identify the business outcome and how a caller could observe it. Use the ticket's acceptance criteria and agreed business or contract decisions as the source of expected behaviour. A clear, attributable scope decision can clarify the ticket. Cite it. If the sources conflict or a criterion is untestable as written, show the gap and ask for a decision before calling that criterion passed or failed.
3. Use the implementation, developer tests and PR description to identify what changed, how to exercise it, and where failures might originate. Derive expected results from the requirements. A passing test that asserts a different behaviour leaves a coverage gap.

## Run the checks

- Identify the repository, revision or local changes, environment, service versions and relevant flags. Default to the developer's local service or documented local Docker Compose setup. Follow the target repository's instructions and its `use-<repo>` skill when available. Use [get-pull-request-service-version](../get-pull-request-service-version/SKILL.md) if needed to identify a version minted by a merged service PR. Verify which version the target is actually running separately.
- Use a named shared environment only when the developer selects it. Confirm the target, approved access and what operations are authorised there before sending requests that create or change state. Use synthetic data and isolate and clean up the records or resources this run creates. Report connectivity, credentials, feature flags or missing dependencies as blockers.
- Map the developer's existing tests to the criteria, then choose focused independent checks for the changed journey, important negative or boundary cases, and plausible regressions. Prefer the normal API or UI entry point when it can demonstrate the criterion. Use an existing unit, contract or stubbed integration check when that layer is the one the criterion calls for. Record what each check actually exercises.
- Run the smallest useful set of checks with existing requests, fixtures and runners. Preserve the developer's changes. For a failure, compare expected and observed results and distinguish a product mismatch from a test-data, setup, or environment problem. Give a minimal rerunnable command or manual steps with sanitised inputs and relevant status, error or trace evidence. Use the existing tools without generating a Bruno collection. Keep credentials out of the result.

## Report and retest

Start with the decision, build or revision, and target.

- **Fix and retest** when a confirmed product failure prevents handoff.
- **Blocked** when a missing requirement decision, environment or test result prevents a recommendation.
- **Ready for QA** when evidence supports the in-scope criteria at their required layers and there is no unresolved handoff blocker. Formal QA follows the normal process.

Give a short result per criterion with the evidence and its layer, such as local stub, integrated Compose or deployed API. Mark passes, confirmed failures and unverified checks explicitly.

List confirmed defects in the order the developer should act on them. For each one, give the criterion, expected and actual results, impact, and the smallest reproduction. List scope questions and untested risks separately. Reply in the local session so the developer can act on the result. Jira and GitHub are read-only in this workflow.

When the developer brings back a fix, identify the new revision or running build, rerun the failing case and nearby regression checks, and update the decision. Reuse earlier evidence only when the build changes cannot affect that result. Record any agreed scope clarification against its source before reclassifying a finding.
