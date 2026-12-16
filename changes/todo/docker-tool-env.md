# Docker tools have no way to pass Compose variables

The `docker_service_*` tools run `docker compose` in `repos/<repo>`. They set `XDG_CACHE_HOME` to `mcp/.dockercache` and `PWD` to that repository. They do not take environment variables.

Service `compose.yml` files include the shared stack with `${SHARED_COMPOSE:-https://github.com/DEFRA/digital-waste-tracking-uat.git#main:shared-compose/compose.yml}`. Unset, Compose clones that GitHub file into the cache so the daemon can mount scripts from it. The local checkout already has `repos/digital-waste-tracking-uat/shared-compose/compose.yml`. Other names those files read include image versions and `API_VERSIONS_ENABLED`.

Auto-setting `SHARED_COMPOSE` to the local checkout was removed so a default start matches the compose file. A passed-in value would be a different decision. A general `env` argument on start, pull, stop, status, and logs may be worth more than a one-off `SHARED_COMPOSE` argument. Stop, status, and logs would need the same `env` as start.

Look into whether that argument is worth adding. Keep the GitHub include as the default unless this note decides otherwise. Do not print secret values. Do not let a caller replace `PATH`, `DOCKER_HOST`, or the cache and `PWD` values the tools already set.

## Done when

This note is deleted after a decision: either the service tools take a documented `env` argument, or the current tools stay as they are and `use-mcp` still describes that.
