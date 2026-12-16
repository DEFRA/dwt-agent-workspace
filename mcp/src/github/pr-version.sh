#!/bin/bash
# Resolve the CDP service version minted by a merged pull request. Uses gh, which is logged in for the DEFRA org.

set -euo pipefail

if [[ $# -lt 1 || -z "${1:-}" ]]; then
  echo 'Usage: bash pr-version.sh <pr_url> OR bash pr-version.sh <owner/repo> <pr_number>' >&2
  exit 1
fi

org=DEFRA

input=$1
number=${2:-}
repo=
if [[ "$input" =~ ^https?://github.com/ ]]; then
  if [[ ! "$input" =~ github\.com/([^/]+)/([^/]+)/pull/([0-9]+) ]]; then
    echo "Error: unable to parse PR URL: $input" >&2
    exit 1
  fi
  org=${BASH_REMATCH[1]}
  repo=${BASH_REMATCH[2]}
  number=${BASH_REMATCH[3]}
elif [[ -n "$number" ]]; then
  if [[ "$input" == */* ]]; then
    org=${input%%/*}
    repo=${input#*/}
  else
    repo=$input
  fi
else
  echo 'Error: provide PR URL or owner/repo and PR number' >&2
  exit 1
fi

if ! row=$(gh api "repos/${org}/${repo}/pulls/${number}" \
  --jq '[.title, .html_url, (.merged|tostring), (.merged_at // ""), (.merge_commit_sha // "")] | @tsv'); then
  echo "Error: could not read ${org}/${repo}#${number}" >&2
  exit 1
fi

IFS=$'\t' read -r title url merged merged_at sha <<< "$row"
if [[ "$merged" != "true" ]]; then
  echo "Error: PR ${org}/${repo}#${number} is not merged" >&2
  exit 1
fi

service=false
case "$repo" in
  waste-movement-backend|waste-movement-external-api|waste-tracking-id-backend) service=true ;;
esac

tag=
if [[ "$service" == "true" && -n "$sha" ]]; then
  tag=$(gh api --paginate "repos/${org}/${repo}/tags?per_page=100" \
    --jq ".[] | select(.commit.sha==\"${sha}\") | .name")
  tag=${tag%%$'\n'*}
fi

version="(own version on merge to main — not a service version)"
note="${repo} mints its own version on merge to main. That version is not a service version."
if [[ -n "$tag" ]]; then
  version=$tag
  note=
elif [[ "$service" == "true" ]]; then
  version="(not found on merge commit)"
  note=$'CDP service repos should tag the merge commit when Publish workflow runs.\nCheck the Publish workflow run on main for this merge.'
fi

text=$(cat <<EOF
=== PR ${org}/${repo}#${number} ===
Title: ${title}
URL: ${url}
Merged: ${merged_at}
Merge commit: ${sha}
Service repo: ${service}
Version: ${version}
EOF
)
if [[ -n "$note" ]]; then
  text+=$'\n'"Note: ${note}"
fi

script_dir=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$script_dir/../../.." && pwd)
dir="$root/mcp/.out/pr-versions/${repo}-${number}"
mkdir -p "$dir"
printf '%s\n' "$text" > "$dir/version.txt"
node --input-type=module -e '
import { writeFileSync } from "node:fs"
const [dir, org, repo, number, title, url, mergedAt, sha, service, tag, version] = process.argv.slice(1)
const note = process.argv[12] || ""
writeFileSync(dir + "/version.json", JSON.stringify({
  org,
  repo,
  number,
  title,
  url,
  mergedAt,
  sha,
  service: service === "true",
  tag: tag || null,
  version: version.startsWith("(") ? null : version,
  note: note || null
}, null, 2) + "\n")
' "$dir" "$org" "$repo" "$number" "$title" "$url" "$merged_at" "$sha" "$service" "$tag" "$version" "$note"

printf '%s\n' "$text"
