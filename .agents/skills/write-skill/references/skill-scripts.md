# Skill scripts

JavaScript, Bash, and Docker are the approved tools for a skill.

Use JavaScript for complex work and for API requests. Those scripts are vanilla JavaScript in `.agents/skills/`. Edit them there. They use ESM and JSDoc. Node is 22.23.4, the version `waste-movement-backend` uses. A newer Node 22 can run them. Scripts use Node built-ins only. Do not add a dependency for a script.

`.agents/skills/package.json` sets `"type": "module"`. Node finds that file for `lib` and every skill under `.agents/skills/`. Run a script with `node` from the workspace root. When the host has no `node`, the run-node-via-docker skill runs that same command. It mounts the directory it was called from. `.agents/skills/node_modules` is gitignored.

```bash
node .agents/skills/<skill>/scripts/<script>.js
```

Use Bash for a simple command sequence.

Use a Dockerfile or a Compose file to run a program a person may want to leave uninstalled. A person can have that program installed. A skill can still run it in Docker.

A skill calls a program by its command name. Use the installed command. When that command is missing, run the program with its Docker skill. `gh` uses the run-github-cli-via-docker skill. That skill's `bin/gh` is `.agents/skills/run-github-cli-via-docker/bin/gh`. Put that `bin` directory on `PATH` before a script that calls `gh`. `node` uses the run-node-via-docker skill when the host has no `node`. That skill's `bin/node` is `.agents/skills/run-node-via-docker/bin/node`. Put that `bin` directory on `PATH` before a script that calls `node`. A shell alias is not visible inside a script. Do not write the Docker command into another skill's script.

When that program reads or writes files in the workspace, mount the current directory and set the working directory there. The shell expands `$PWD`.

```bash
docker run --rm -v "$PWD:$PWD" -w "$PWD" <image> <command>
```

A Compose service uses the same mount:

```yaml
volumes:
  - ${PWD}:${PWD}
working_dir: ${PWD}
```
