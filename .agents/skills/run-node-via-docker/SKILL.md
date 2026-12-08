---
name: run-node-via-docker
description: "Runs skill scripts with the node:22.23.4 Docker image when node is not installed on the host. Use when a skill script needs node and the host has none."
---

# Node via Docker

Use the `node` installed on the host when it is there. Node is 22.23.4, the version `waste-movement-backend` uses. A newer Node 22 can run the skill scripts.

Use this skill only when the host has no `node`. It runs those same skill scripts. It is not a Node install for a service repository under `repos/`.

## Commands

`bin/node` is the `node` command when the host has no `node`. Put that `bin` directory first on `PATH`, then call `node` as a skill script already does. Run it from the workspace root. The image is `node:22.23.4-bookworm-slim`, the `engines.node` version in `.agents/skills/package.json`.

```bash
PATH="$PWD/.agents/skills/run-node-via-docker/bin:$PATH" node .agents/skills/<skill>/scripts/<script>.js
```

A shell alias is not visible inside a script. A script calls `node`. Do not write the `docker run` into another skill's script.

The wrapper mounts the directory it was called from, at the same path, and sets that directory as the working directory. `.agents/skills/node_modules` is gitignored.
