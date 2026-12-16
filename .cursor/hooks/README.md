# Why this hook exists

Cursor has no settings file that keeps every shell command inside the sandbox, and no deny list for files.

`sandbox.json` only says what a sandboxed command may reach: network hosts, extra paths, and temp files. It does not choose the run mode. Under **Settings → Agents → Approvals & Execution**:

- **Auto-review** runs an allowlisted command outside the sandbox. A command that fails a sandbox limit can be sent back out for review and then run outside the sandbox.
- **Allowlist** can do the same for allowlisted commands.
- **Run Everything** never uses the sandbox.

`.cursorignore` hides matching files from the agent's own file tools. A sandboxed command also misses those paths when the patterns are plain. A `!` exception in that file does not reliably keep a later line blocked for a sandboxed command. `sandbox.json` cannot add its own list of denied paths.

Claude Code can refuse a command that would leave the sandbox, and can hide files from sandboxed commands, from its own settings. Cursor cannot. The Grok terminal UI reads `.grok/config.toml` itself. Grok Build does not, so the same deny rules have to be applied from a hook.

`.cursor/hooks.json` runs `permissions.sh` before a shell command, before a file read, and before a write or a delete. `failClosed` is true, so a hook that crashes, times out, or prints nothing also blocks the call.

`permissions.mjs` denies a read, an edit, a delete, or a shell command when it matches a rule in `.grok/config.toml`. A write, a string replace, an edit, or a delete uses the edit rules. The path is `file_path` or `path` on the tool input. Those rules cover `.env`, `.env.sh`, and `env.sh`, edits and deletes under `.grok/`, `.cursor/`, and `.claude/`, and shell commands that name those files or directories. `.env.example` and `env.sh.template` stay readable. A shell command that matches no rule is allowed, including a command that runs outside the sandbox.

`permissions.sh` runs that script in Docker with no network. The container only sees `permissions.mjs` and `.grok/config.toml`. File reads, edits, and deletes are not themselves sandboxed. Those hooks are what stop those tools. A command that does run in the sandbox still has to pass the deny rules.
