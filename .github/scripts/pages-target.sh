#!/usr/bin/env bash
# Run from the trusted main checkout immediately before Direct Upload.
set -euo pipefail
repo="repos/$GITHUB_REPOSITORY"
[[ "$GITHUB_REPOSITORY" == happydesigns/brand && "$SOURCE_SHA" =~ ^[0-9a-f]{40}$ ]]

skip() {
  echo "::notice::$1"
  exit 0
}

case "$GITHUB_EVENT_NAME" in
  workflow_run)
    head=$(jq -er '.workflow_run.head_branch' "$GITHUB_EVENT_PATH")
    # Closed, moved, fork and bot PRs must not update a preview alias.
    number=$(gh api --paginate "$repo/pulls?state=open&base=main&per_page=100" |
      jq -sr --arg repo "$GITHUB_REPOSITORY" --arg sha "$SOURCE_SHA" --arg head "$head" '
        [ .[][] | select(.head.repo.full_name == $repo and .head.ref == $head and .head.sha == $sha)
          | select(.user.type == "User" and (.author_association | IN("OWNER","MEMBER","COLLABORATOR")))
          | .number ] | if length == 1 then .[0] else empty end')
    [[ "$number" =~ ^[1-9][0-9]*$ ]] || skip "No current trusted PR for this revision"
    [[ "$PREVIEW_DB" =~ ^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$ ]]
    jq -e --arg db "$PREVIEW_DB" '
      select(.d1_databases[0].database_id != $db)
      | .d1_databases = [{binding:"DB",database_id:$db,database_name:"happydesigns-brand-preview"}]
    ' wrangler.jsonc > "$RUNNER_TEMP/preview.json"
    echo "branch=pr-$number" >> "$GITHUB_OUTPUT"
    ;;
  release)
    tag=$(jq -er '.release.tag_name' "$GITHUB_EVENT_PATH")
    [[ "$tag" =~ ^v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$ ]] || skip "Not a stable version"
    [[ "$(gh api "$repo/commits/$tag" --jq .sha)" == "$SOURCE_SHA" ]]
    gh api "$repo/compare/$SOURCE_SHA...main" --jq .status | grep -Eq '^(ahead|identical)$'
    # A manually promoted older release must never roll back production.
    newest=$(gh api --paginate "$repo/releases?per_page=100" |
      jq -r '.[] | select(.draft == false and .prerelease == false) | .tag_name' |
      grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$' | sort -V | tail -1)
    [[ "$tag" == "$newest" ]] || skip "Superseded release"
    id=$(jq -er '.release.id' "$GITHUB_EVENT_PATH")
    latest=$(gh api "$repo/releases/latest" --jq .id)
    [[ "$id" == "$latest" ]] || skip "Not the latest published release"
    echo "branch=main" >> "$GITHUB_OUTPUT"
    ;;
  *) exit 1 ;;
esac
