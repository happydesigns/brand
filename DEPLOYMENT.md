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

## Check a preview

Only upload a reviewed build with an authorized Wrangler session in the
happydesigns account. From that checkout, use a non-production branch

```sh
wrangler pages deploy .output --branch preview-brand --commit-hash "$(git rev-parse HEAD)"
```

Open the returned deployment URL on mobile and desktop. Load
`/docs/guide/colors` directly, check for one GitHub link in the header
and use search to open Installation. From the homepage, open Brand Studio,
switch icon packs and unzip a fresh export.

The production branch is `main`. A production upload requires separate
approval. Do not change DNS for routine builds.
