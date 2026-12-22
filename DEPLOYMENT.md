# Brand guide on Cloudflare Pages

The Pages project serves the guide and Studio with Nitro. The brand layer has
its own packaging flow. Building the site does not publish a package.

## Build and preview locally

Use a Linux shell, the repository's pnpm version, Node 24 and Wrangler 4.
From the repository root, run

```sh
pnpm install --frozen-lockfile
NUXT_SITE_URL=https://brand.happydesigns.de pnpm build:pages
wrangler pages dev
```

The Pages preset bundles the MCP transport from `agents` and its SDK peers.
The build compresses the generated Iconify modules to fit the Worker size
limit and checks every export against the original. If Nitro changes its
chunk format, inspect the output before changing the compressor.

Wrangler reads `wrangler.jsonc`. Nuxt Content uses the `DB` binding and
the Worker uses Node compatibility for gzip. Local development uses local D1
state. Keep credentials outside the repository.

## Automatic deployments

Keep the existing Direct Upload project `happydesigns-brand`. A merge to
`main` runs CI only. No Pages Git integration or DNS change is needed.

- A PR to main from a human member, owner or collaborator in this repository
  builds its exact head SHA without Cloudflare credentials. After CI succeeds,
  the Pages workflow on main checks that the PR is still open and current.
  Its preview alias is `https://pr-<number>.happydesigns-brand.pages.dev`.
  Forks and bot PRs get regular CI only. Previews are public.
- Publish a stable GitHub release from main with a protected `vX.Y.Z` tag
  and mark it Latest. The release event builds the tagged SHA. At upload,
  that SHA must still match the tag and belong to main. Both the highest
  stable version and GitHub's latest release must match. A draft, prerelease,
  tag push or rerun of a superseded release cannot promote it.
- The uploader uses a fresh runner, trusted controls from main and the
  build artifact. It never starts the artifact or runs PR install scripts.
  Uploads serialize per branch and recheck eligibility after downloading.
  The production branch must be `main`. A failed upload can be retried
  while the source is still current. Rebuild if the two-day artifact expired.

## One-time setup

1. A Cloudflare administrator or authorized operator creates an empty D1
   database named `happydesigns-brand-preview` in the happydesigns account.
   Previews share it. Keep production data and secrets out of preview bindings.
2. A repository admin creates two GitHub Environments. Limit `pages-preview`
   to the branch `main` (the trusted workflow_run ref) and `pages-production`
   to tags matching `v*.*.*`. Restrict release tag creation and changes to
   trusted maintainers. Set `PAGES_PREVIEW_D1_ID` as a variable on
   `pages-preview` only. The upload rejects the production database ID.
3. Store a separate `CLOUDFLARE_API_TOKEN` secret in each environment.
   Use **Account → Cloudflare Pages → Edit**, scoped only to the happydesigns
   account. These tokens can edit other Pages projects in that account.
   No DNS, zone or D1 administration permission is needed for upload.
   Do not put the tokens in repository secrets or pass them to build jobs.
4. Set the repository variable `BRAND_PAGES_ENABLED` to `true` last.
   This enables subsequent events without replaying old releases.
   Check the next preview before publishing a new stable release from GitHub.
   A release created with Actions' built-in GITHUB_TOKEN does not trigger
   another workflow.

See [Cloudflare Direct Upload](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/)
and [GitHub workflow events](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows).
