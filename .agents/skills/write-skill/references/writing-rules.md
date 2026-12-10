# Writing skills

Write plain sentences that a person and an agent can follow. Finish each thought. Name the thing instead of leaving "it" or "one" unclear.

A skill states the decision, command, mapping, link, or template. Cut a sentence that repeats another skill or `AGENTS.md`.

An instruction that changes what the agent does on any turn goes in `AGENTS.md`. A long instruction for one task is a skill. Extra context for that task goes in the skill and in its `references/`. Do not add a rules file. `AGENTS.md` records that decision. `AGENTS.md` points at `.agents/skills/` and names a skill when the instruction applies on every turn.

## Names

The folder name and the `name` field are the same name. Use lowercase words joined by hyphens.

The name starts with the verb for what the agent does:

| Verb | The skill |
| --- | --- |
| `get` | Fetches something into `.tmp/` |
| `create` | Makes a new record, after confirmation |
| `edit` | Changes a record that already exists |
| `add` | Attaches something to an existing record |
| `generate` | Produces a credential value |
| `seed` | Clones missing repositories into `repos/` |
| `sign-in` | Asks the user to finish an interactive login |
| `run` | Supplies a command the host does not have |
| `check` | Evaluates evidence against stated criteria and reports the outcome |
| `write` | Adds or edits a skill |
| `use` | Says how to interact with a system, a repository, or a workflow while other work is going on |

Spell the subject out. Include the system when the same object exists in more than one place, as in `get-jira-ticket`.

A repository skill is `use-` plus the repository name. When the work is in `repos/<name>/`, the skill is `use-<name>` when that folder exists.

Instructions in `AGENTS.md` apply to `dwt-agent-workspace`. They do not apply to a directory under `repos/`, except the secret-file instruction and the `use-waste-tracking-phases` skill. When the work is in `repos/<name>/`, follow that repository and read `use-<name>`, when that folder exists.

Shared instructions are for the whole team. Write a shared skill in `.agents/skills/<name>/`. `AGENTS.md` points at that folder. Call a tool by its name. Something that is true only on one machine goes in `AGENTS.local.md`. [local-machine](local-machine.md) says how to write that file.

One skill owns a detail. When another skill needs that detail, it points at the skill that owns it.

Tightening the wording leaves the decision in place. When a decision changes, update the skill or `AGENTS.md` and read the `use-workspace-changes` skill.
