# Architecture

`@happydesigns/brand` is both the canonical happydesigns brand guide and a concrete brand layer built on the reusable authoring contracts from `@happydesigns/id`.

## Data Flow

The runtime follows one directional path:

1. `src/brand/brand.studio.json` owns identity data and the complete Nuxt UI theme.
2. `src/brand/brand.ts` and `src/brand/brand-theme.ts` validate and expose that document.
3. `scripts/brand-layer.ts` calls ID's `createStudioRuntimeFiles(document, { styles: 'fragment' })` for native app config and CSS, and emits the brand's class-scanning metadata.
4. The public layer applies those generated assets; the guide adds human-readable brand principles.
5. The optional `@happydesigns/id/studio` layer renders shared Components and Landing scenes, capability-owned templates, and the real Docus guide routes. Draft changes stay local until reviewed Apply. The local development writer updates only the configured JSON source after a revision check; the source watcher regenerates native outputs. Public builds support downloads only.

Tests reject drift between the neutral definition, adapter output, generated CSS, SSR variables, and app config.

## Ownership Boundary

`id` owns reusable contracts and mechanics:

- validated brand, theme, guide, and asset types
- adapters and app-config helpers
- SSR theme-variable injection
- reusable example frames, install surfaces, and coverage helpers

`brand` owns happydesigns decisions:

- palette meaning, typography, assets, logo doctrine, and voice
- semantic role choices and Nuxt UI component styling
- guide copy and brand-specific examples
- homepage composition and local demonstration state

A mechanism moves to `id` only after it is demonstrably brand-neutral. Visual taste, copy, tokens, and happydesigns examples stay here.

## Layer Composition

The public root layer registers `@nuxt/ui` and adds only happydesigns theme data, assets, metadata, and brand primitives. A product extends `@happydesigns/brand` for native app config and components and explicitly imports `@happydesigns/brand/styles.css` after Tailwind and Nuxt UI. The fragment owns no framework entry; the root does not auto-register CSS. ID is needed only when authoring or generating the layer.

Docus owns the guide's framework CSS entry. `docs/app/app.css` imports the same public brand fragment. Guide-specific layout CSS stays under `docs/`; it is not shipped as product layout behavior. Native root app config supplies the theme once; the docs app adds only its integration overrides and guide/Studio data.

The Studio host configuration is checked against ID's `StudioHostConfig`; its portable document is validated before use. The header consumes `IdStudioLink`, with only the host-specific preview-frame visibility rule kept locally. ID is pinned to a reviewed archive and prepared by its shared CLI; the guide does not implement a second package-copy or Studio-link mechanism.

The Docus application extends the public root layer, the optional `@happydesigns/id/studio` and `@happydesigns/id/guide` add-ons, and Docus. The guide add-on contributes neutral documentation components such as example frames and install surfaces; it is not part of the production brand layer.

```text
@nuxt/ui
  -> @happydesigns/brand
    -> docs + @happydesigns/id/studio + @happydesigns/id/guide + docus
```

Other brands depend directly on `@happydesigns/id`; they must not extend this package or inherit happydesigns tokens, assets, doctrine, or component styling.

## Guide Composition

The Colors, Typography, Icons, Styles and asset reference use `IdBrandReference`
from the optional ID guide layer. It derives values from `idStudio.document`,
the same source that generates the public Nuxt layer. Studio route previews
replace that document per frame, so documented values follow the draft too.
Brand-owned prose describes intent and usage; it must not duplicate palette
tables, font stacks, icon mappings or generated component settings.

`docs/app/pages/index.vue` pairs the interactive `BrandHomeHero` with three clear entry points: Studio, principles, and installation. `/studio?browse=true` presents the shared Components scene; Landing and Docs offer the same identity in page contexts. Customize opens the inspector without switching to another preview implementation.

Brand-owned documentation covers meaning, typography, logo usage, and voice. Component API documentation stays upstream in Nuxt UI. Historical component URLs redirect into Studio. The [Installation chapter](docs/content/docs/01.guide/09.installation.md) at `/docs/guide/installation` explains how to add the layer to a Nuxt UI project.

## Verification Boundary

Vitest covers deterministic brand data, adapters, generated CSS, SSR variables, contrast pairs, and app-config wiring.

Playwright covers the integration surface changed by this repository:

- representative guide pages load without unexpected accessibility-rule categories
- the custom theme-reveal slider supports keyboard interaction
- desktop and mobile homepage composition remain stable
- Studio isolates draft/original styles and dialogs, restores local work, rejects invalid imports, and exports source plus assets

The Studio suite includes contrast checks. Light-mode semantic colors use accessible steps within the existing palettes. Independent iframe notification regions share an upstream label, so the cross-frame landmark-unique rule is excluded explicitly. Existing guide-shell accessibility categories remain bounded by the guide tests; those are not a claim of full WCAG conformance.

## Build Boundary

Docus, Nuxt Content, and OG-image generation make this guide heavier than a normal consumer of the brand layer. Build-memory and bundle findings must therefore be attributed to a measured build phase before changing runtime brand code or raising resource limits further.

The earlier, larger guide was measured with Node's heap capped at 4 GB:

- the regular Node-server build exhausts the heap while Nitro initializes the prerenderer
- disabling `nuxt-og-image` allows all 69 routes to prerender, but the build then exhausts the heap while bundling the Nitro server
- the static `nuxt generate` path also exhausts the heap while initializing the prerenderer and would remove Docus' MCP server capability

OG-image generation therefore increases peak pressure but is not the root cause. The shared Docus, Nuxt Content, and Nitro build graph exceeds the 4 GB cap before brand-specific runtime code becomes relevant. The Studio integration was validated with an explicit 8 GB heap cap through NODE_OPTIONS; that successful run does not establish the minimum required heap, and it is not a requirement for projects that only consume this brand layer. Re-evaluate it when Docus, Nuxt Content, or Nitro changes rather than propagating the allowance to consumers.

The Docs preview is the same Docus route subtree as the real guide. No local AppHeader/AppFooter/docs-layout replica is maintained. Docus configuration and small CTA/copyright slots supply the brand-specific additions. Generated native app config allows consumer Nuxt overrides to retain their normal precedence.
