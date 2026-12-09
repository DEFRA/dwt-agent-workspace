#!/bin/bash
# Clone repositories listed by get-defra-team-repos into repos/ when the directory is not already there.
# extra-repos.tsv is cloned as well. An existing extra checkout is pulled.

set -euo pipefail

# This file is .agents/skills/seed-repos/scripts/seed-repos.sh. The workspace root is four directories above it.
root=$(cd "$(dirname "$0")/../../../.." && pwd)
repos_dir="$root/repos"
workspace=$(basename "$root")
list="$root/.tmp/defra-team-repos/repos.tsv"
extra="$root/.agents/skills/seed-repos/extra-repos.tsv"

if [[ ! -f "$list" ]]; then
  echo 'No repository list at .tmp/defra-team-repos/repos.tsv. Run get-defra-team-repos first.' >&2
  exit 1
fi

if [[ ! -f "$extra" ]]; then
  echo 'No extra repository list at .agents/skills/seed-repos/extra-repos.tsv.' >&2
  exit 1
fi

echo "Repos: $repos_dir"
mkdir -p "$repos_dir"

declare -A extra_urls=()
while IFS=$'\t' read -r name url; do
  [[ -z "$name" || "$name" == \#* ]] && continue
  if [[ -z "$url" ]]; then
    echo "Missing clone URL for $name" >&2
    exit 1
  fi
  extra_urls["$name"]=$url
done < "$extra"

cloned=0
skipped=0
pulled=0

while IFS=$'\t' read -r name url; do
  [[ -z "$name" ]] && continue
  if [[ -n "${extra_urls[$name]+x}" ]]; then
    continue
  fi
  if [[ -z "$url" ]]; then
    echo "Missing clone URL for $name" >&2
    exit 1
  fi
  if [[ "$name" == "$workspace" ]]; then
    echo "skip $name (this workspace)"
    skipped=$((skipped + 1))
    continue
  fi
  if [[ -d "$repos_dir/$name" ]]; then
    echo "skip $name"
    skipped=$((skipped + 1))
    continue
  fi
  echo "clone $name"
  git clone "$url" "$repos_dir/$name"
  cloned=$((cloned + 1))
done < "$list"

if [[ ${#extra_urls[@]} -gt 0 ]]; then
  while IFS= read -r name; do
    url="${extra_urls[$name]}"
    if [[ "$name" == "$workspace" ]]; then
      echo "skip $name (this workspace)"
      skipped=$((skipped + 1))
      continue
    fi
    if [[ -d "$repos_dir/$name/.git" ]]; then
      echo "pull $name"
      git -C "$repos_dir/$name" pull --ff-only
      pulled=$((pulled + 1))
      continue
    fi
    if [[ -d "$repos_dir/$name" ]]; then
      echo "$repos_dir/$name is not a git checkout." >&2
      exit 1
    fi
    echo "clone $name"
    git clone "$url" "$repos_dir/$name"
    cloned=$((cloned + 1))
  done < <(printf '%s\n' "${!extra_urls[@]}" | sort)
fi

echo "Cloned ${cloned}. Left ${skipped} already present. Pulled ${pulled}."
