#!/bin/bash
# Run the permission hook in Node. The hook JSON arrives on stdin.

root=$(cd "$(dirname "$0")/../.." && pwd)
hooks="$root/.cursor/hooks"
image=dwt-permissions-hook

docker build -q -t "$image" "$hooks" >/dev/null

exec docker run --rm -i --network none --log-driver=none \
  -v "$hooks/permissions.mjs:/app/permissions.mjs:ro" \
  -v "$root/.grok/config.toml:/app/config.toml:ro" \
  -w /app \
  "$image" \
  node permissions.mjs
