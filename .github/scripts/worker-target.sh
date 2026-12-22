#!/usr/bin/env bash
# Run from the trusted main checkout immediately before Worker upload.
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
    # Closed, moved, fork and bot PRs must not update the review Worker.
    number=$(gh api --paginate "$repo/pulls?state=open&base=main&per_page=100" |
      jq -sr --arg repo "$GITHUB_REPOSITORY" --arg sha "$SOURCE_SHA" --arg head "$head" '
        [ .[][] | select(.head.repo.full_name == $repo and .head.ref == $head and .head.sha == $sha)
          | select(.user.type == "User" and (.author_association | IN("OWNER","MEMBER","COLLABORATOR")))
          | .number ] | if length == 1 then .[0] else empty end')
    [[ "$number" =~ ^[1-9][0-9]*$ ]] || skip "No current trusted PR for this revision"
    # One shared review slot. A slower older CI run must not replace a newer one.
    run=$(jq -er '.workflow_run.run_number' "$GITHUB_EVENT_PATH")
    newest=$(gh api "$repo/actions/workflows/ci.yml/runs?event=pull_request&status=success&per_page=100" |
      jq -er --arg repo "$GITHUB_REPOSITORY" '
        [.workflow_runs[] | select(.head_repository.full_name == $repo and .actor.type == "User") | .run_number] | max')
    [[ "$run" == "$newest" ]] || skip "A different CI run owns the review slot"
    target=review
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
    # Require the main push check for this exact release commit, not just PR CI.
    gh api "$repo/actions/workflows/ci.yml/runs?event=push&branch=main&head_sha=$SOURCE_SHA&per_page=1" |
      jq -e --arg sha "$SOURCE_SHA" '.workflow_runs[0] | .head_sha == $sha and .conclusion == "success"' >/dev/null
    target=main
    ;;
  *) exit 1 ;;
esac

# Bind pre-provisioned databases only. Keep the fallback Pages database isolated.
uuid='^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
pages_db=0f53ae0d-68ea-46af-a87d-cd493ac38357
[[ "$PRODUCTION_DB" =~ $uuid && "$PRODUCTION_DB" != "$pages_db" ]]
if [[ "$target" == main ]]; then
  worker=happydesigns-brand
  database=happydesigns-brand-worker
  id=$PRODUCTION_DB
else
  [[ "$PREVIEW_DB" =~ $uuid && "$PREVIEW_DB" != "$PRODUCTION_DB" && "$PREVIEW_DB" != "$pages_db" ]]
  worker=happydesigns-brand-review
  database=happydesigns-brand-preview
  id=$PREVIEW_DB
fi

# Both targets are standalone Workers. Never inherit another D1 binding.
jq --arg worker "$worker" --arg db "$database" --arg id "$id" '
  .name = $worker
  | .d1_databases = [{binding:"DB", database_name:$db, database_id:$id}]
' wrangler.jsonc > "$RUNNER_TEMP/worker.json"
echo "target=$target" >> "$GITHUB_OUTPUT"
