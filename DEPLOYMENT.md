# Brand guide on Cloudflare Workers

Each Worker serves the guide, MCP endpoint and Studio with static assets.
The existing Pages site remains a fallback. This workflow never updates it,
changes DNS or publishes the Nuxt layer.

## Local development

Use Node 24, the repository's pnpm version and the Wrangler version pinned in
[the workflow](.github/workflows/worker.yml). From the repository root run

```sh
pnpm install --frozen-lockfile
NUXT_SITE_URL=https://brand.happydesigns.de pnpm build:worker
wrangler deploy --dry-run --config wrangler.jsonc
wrangler dev --local --config wrangler.jsonc
```

With local Wrangler running, use `node scripts/verify-worker-indexing.mjs`
to check both Host headers on loopback. Only `brand.happydesigns.de`
should be indexed. The Worker handles prerendered HTML as well as SSR.
Preview crawlers can read the noindex directive. This is not access control.

Nitro's `cloudflare_module` preset generates the server in `.output/server`
and static files in `.output/public`. Wrangler uploads the prebuilt modules.
Node compatibility supports MCP and compressed Iconify collections. The
compressor verifies every export. Nuxt Content uses local D1 via `DB`.
The checked-in database ID is a local placeholder.

## Deployment policy

- A push to main runs CI only. Internal human PRs to main build a frozen-lockfile
  artifact at the exact head SHA without Cloudflare credentials. Forks and
  bots get ordinary CI. A separate runner uses trusted controls from main
  after successful CI. It accepts only current open PRs by members, owners
  and collaborators. It never runs the artifact or PR install scripts.
- The newest successful internal human PR run replaces one public review
  slot at `https://happydesigns-brand-review.happydesigns-web.workers.dev`.
  Review uploads are serialized. A slower, older run cannot reclaim the slot.
  Use only this URL for review. Nuxt Content [shares tables across deployments](https://github.com/nuxt/content/issues/3926)
  on one D1. Historical version URLs are disabled.
- Production requires a newly published stable GitHub release from main with
  a protected `vX.Y.Z` tag. Both the highest stable version and GitHub's Latest
  release must match. Wait for successful main push CI on the exact tagged
  SHA. Uploads serialize per target and recheck eligibility after downloading
  the artifact. Rebuild expired artifacts after two days. Publishing with
  Actions' built-in GITHUB_TOKEN does not trigger a release workflow.

## One-time setup before activation

| GitHub environment | Allowed ref | Worker | D1 binding `DB` |
| --- | --- | --- | --- |
| `worker-preview` | Branch `main` (trusted workflow_run) | `happydesigns-brand-review` | `happydesigns-brand-preview` |
| `worker-production` | Tags `v*.*.*` | `happydesigns-brand` | `happydesigns-brand-worker` |

1. In the happydesigns account, provision both Workers and databases above.
   Keep both Workers free of unrelated routes, secrets and bindings.
   The workflow rejects the fallback Pages database and matching D1 IDs.
2. Protect the GitHub environments as shown. Restrict release tag creation
   and changes to trusted maintainers. Set repository variable
   `WORKER_PRODUCTION_D1_ID` and environment variable `WORKER_PREVIEW_D1_ID`
   on `worker-preview` using the respective D1 IDs.
3. Create two account-owned API tokens. Grant each [Editor on its specified Worker](https://developers.cloudflare.com/workers/authorization/workers/)
   only. Store each as `CLOUDFLARE_API_TOKEN` in the matching GitHub environment.
   Keep account-wide permissions and repository secrets out of this setup.
   The workflow binds existing D1 IDs and runs no D1 management or DNS commands.
4. Set repository variable `BRAND_WORKER_ENABLED=true` last. Check a new PR
   preview before publishing a new stable release via GitHub. Verify a cold
   guide route, search, Studio icons and ZIP export, and MCP tools on workers.dev.

A [Worker Custom Domain](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
requires an active Cloudflare zone. Connecting
`brand.happydesigns.de` is a separate decision.
