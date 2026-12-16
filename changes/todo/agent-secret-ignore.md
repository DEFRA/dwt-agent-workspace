# Keep secret files out of agent tools

`AGENTS.md` tells every agent to skip files named exactly `.env`, `.env.sh`, or `env.sh`, at the workspace root and at any depth, including under `repos/`. That is guidance. It does not stop a tool from reading the file. `.gitignore` only controls Git.

## No shared standard yet

As of 2026-12-07 there is no standard way to keep a file away from every agent.

- The [AGENTS.md convention](https://agents.md/) and the [Agent Skills specification](https://agentskills.io/specification) do not define file exclusion. The request to add it to AGENTS.md, [agents.md issue 33](https://github.com/openai/agents.md/issues/33), has been open since August 2025.
- Each tool has its own control, with its own filename and format. Cursor reads `.cursorignore`. Claude Code reads `Read` deny rules in `.claude/settings.json`. Gemini CLI reads `.geminiignore`. JetBrains AI Assistant reads `.aiignore`. Docker Agent reads `.agentsignore`.
- The proposed shared names do not agree: `.agentignore`, `.aiignore`, and `.agentsignore`. The [`.agentignore` RFC](https://github.com/garogarabed12/agentignore) is still a proposal. It says it is not a security boundary and must not be relied on to protect secrets.
- The controls that exist are partial. [Docker's `.agentsignore`](https://docs.docker.com/ai/docker-agent/configuration/agentsignore/) blocks the file tools, but a shell command such as `cat .env` still reads the file.

So no single committed file covers every agent used here. Covering them means one vendor file per tool, kept in step by hand or by a generator. That is what removing Rulesync took out.

Cursor is covered by the root `.cursorignore`. It ignores `.env`, `.env.sh`, `env.sh`, and `env`. The other agents are still open.

## Done when

A control that does not depend on one IDE or one model keeps those three filenames out of reach of agent tools. Vendor ignore files are not restored.
