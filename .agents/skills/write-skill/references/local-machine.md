# Local machine file

`AGENTS.local.md` at the workspace root is optional. It records what is true only on this machine, such as a missing tool, the command that replaces it, or how Docker runs here. `/AGENTS.local.md` is in `.gitignore`, so this file is not committed.

`AGENTS.md` tells the agent to read `AGENTS.local.md` when it exists.

Shared skills stay the same for the whole team. A skill calls a tool by its name. The local file says how this machine runs that command. Follow the file when it is present. When it is absent, follow the shared skills.

```markdown
# Local machine

# Tool name

This machine has no `<tool>` on the host. Skills call `<tool>`. Run those commands with `<the command this machine uses>`.
```
