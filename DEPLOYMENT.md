# Brand guide on Cloudflare Workers

The guide, MCP endpoint and Studio share one Worker with static assets.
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
- One shared [Worker Preview](https://developers.cloudflare.com/workers/previews/)
  uses `wrangler preview --name review` with an explicit preview DB and
  no dashboard base config. The public URL is
  `https://review-happydesigns-brand.<subdomain>.workers.dev`.
  The newest successful internal human PR run replaces this single review
  slot. Do not use historical deployment URLs for comparisons. Nuxt Content
  [shares tables across deployments](https://github.com/nuxt/content/issues/3926)
  on one D1. Concurrent PR sites require separate databases.
  Enable Preview URLs on workers.dev. Share the review URL only.
  Production version URLs use production resources. Separate Workers per PR would require
  extra lifecycle management.
- Production requires a newly published stable GitHub release from main with
  a protected `vX.Y.Z` tag. Both the highest stable version and GitHub's Latest
  release must match. CI builds the tagged SHA. Uploads serialize per target
  and recheck eligibility after downloading the artifact. Rebuild expired
  artifacts after two days. Publishing with Actions' built-in GITHUB_TOKEN
  does not trigger a release workflow.

## One-time setup before activation

1. A Cloudflare administrator enables workers.dev in the happydesigns account.
   Reserve the name `happydesigns-brand` and check it has no existing routes,
   secrets or unrelated bindings. A first preview can create the parent Worker.
   For an existing Worker, verify Preview URLs are enabled.
   Create empty D1 databases named
   `happydesigns-brand-worker` and `happydesigns-brand-preview`. Only the
   review slot uses the latter. Keep production data out of previews. The workflow
   rejects the fallback Pages database and matching Worker database IDs.
2. A GitHub repository admin sets repository variable `WORKER_PRODUCTION_D1_ID`
   and creates two protected environments. Limit `worker-preview` to branch
   `main` (the trusted workflow_run ref), with environment variable
   `WORKER_PREVIEW_D1_ID`. Limit `worker-production` to tags matching
   `v*.*.*`. Restrict tag creation and changes to trusted maintainers.
3. Use separate account-scoped tokens for the two environments. Store each
   as an environment secret named `CLOUDFLARE_API_TOKEN`. Start with Workers
   Scripts Edit on happydesigns only. This permission can change production
   Workers too. The workflow binds existing D1 IDs and runs no D1 management,
   DNS, zone, route or Pages commands. Verify resource access on first use.
   See [Cloudflare's preview example](https://developers.cloudflare.com/workers/previews/examples/).
4. Set repository variable `BRAND_WORKER_ENABLED=true` last. Check a new PR
   preview before publishing a new stable release via GitHub. Verify a cold
   guide route, search, Studio icons and ZIP export, and MCP tools on workers.dev.

A [Worker Custom Domain](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
requires an active Cloudflare zone. DNS remains at IONOS. Connecting
`brand.happydesigns.de` is a separate decision.
