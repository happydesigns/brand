# happydesigns brand layer

Nuxt UI brand layer for happydesigns: thoughtful design for the modern web.

This package uses native Nuxt UI configuration with happydesigns Tailwind CSS theme tokens, Nuxt UI semantic color mappings, warm brand CSS variables, typography defaults, logos, and brand primitives. The repository also contains the brand guide as a separate consumer of the public layer and the optional `@happydesigns/id/studio` and `@happydesigns/id/guide` helpers.

## Brand sources and adapters

The editable source is `src/brand/brand.studio.json`: identity, named palettes, typography, asset roles and the complete Nuxt UI theme. `src/brand/brand.ts` and `src/brand/brand-theme.ts` validate and expose its values. The guide reuses those sources and adds explanatory usage text without becoming a runtime dependency.

The explicit Nuxt UI integration stays in `src/brand/brand-theme.ts`. It preserves the explicit mapping from named brand colors to Nuxt UI roles; Nuxt UI keeps its normal color-mode behavior, while the brand supplies targeted CSS-variable overrides for the surfaces it owns.

The runtime data flow is deliberately one-way:

```text
brand.studio.json → validation → native app config, asset metadata and CSS
```

`app/app.config.ts`, `app/brand.generated.json`, and `app/assets/css/brand.generated.css` are generated from these sources using ID's native runtime generator. Development, builds, type checks and packing also generate the standalone logo files, icons and guide ZIP. Only changed files are written. Commit the generated changes with the source. Run `pnpm generate:layer` for a standalone refresh or `pnpm test` to check for drift. See `ARCHITECTURE.md` for the ownership boundary between this package and `@happydesigns/id`.

## Usage

The guide includes the built-in Landing template and registers Docs via
`docs/app/app.config.ts`. Course and Booking require their own preview layers
and are covered separately in the compatibility suite.

Run `pnpm test:e2e:production` after `pnpm build` to check the built server
and both configured templates on desktop and mobile.
`pnpm verify` includes these checks and the isolated package consumer.
See CONTRIBUTING.md for the test strategy and separate upstream compatibility suite.

`pnpm prepare:docs` generates the isolated `.nuxt-check` types referenced by
`docs/tsconfig.json`. Lint and application typechecking prepare that directory
automatically, without reusing a running dev server's generated types.

CI installs the locked registry dependencies and applies the patches in
`pnpm-workspace.yaml`. The guide needs no sibling checkouts or private Booking token.

The repository and package root is the guide-free Nuxt layer. It registers `@nuxt/ui` and native generated app config, while the Docus application in `docs/` extends the root plus `@happydesigns/id/studio` and `@happydesigns/id/guide` and acts as its reference consumer. Downstream applications extend only `@happydesigns/brand`; they do not need id or Docus at runtime.

Install a reviewed package archive until the package is published. Extend the package and register your application's CSS entry:

```ts
export default defineNuxtConfig({
  extends: ['@happydesigns/brand'],
  css: ['~/assets/css/main.css']
})
```

In `app/assets/css/main.css`, import the brand fragment after the framework:

```css
@import "tailwindcss";
@import "@nuxt/ui";
@import "@happydesigns/brand/styles.css";
```

Docus already owns the framework entry. A Docus host imports only `@happydesigns/brand/styles.css` through `app/app.css`. This repository's docs use the equivalent relative import. Local workspace consumers can extend `../brand` and import its `app/assets/css/main.css` fragment by a relative path.

The layer no longer registers CSS automatically. Existing consumers must add this explicit import when upgrading. Nuxt UI is installed in the consuming project; ID is an authoring dependency only. Consumer app-config overrides retain Nuxt's normal precedence.

## Color Roles

- `coral` is the signature accent and logo dot.
- `graphite` is the premium text and filled-control color.
- `warm-white` is the light ink on Graphite.
- `peach` is atmosphere and logo-field color.
- `plum` is the secondary accent for supporting actions and labels.
- `butter` is a soft warning color.
- `azure` is the informational color.
- `meadow` is the success color.
- `sand` is the warm neutral scale for borders, muted surfaces, and secondary UI.
- `rose` is restrained destructive and error color.

Peach is intentionally not mapped as a Nuxt UI semantic color. It is available as raw Tailwind tokens and should appear in controlled canvas areas, logo fields, and atmospheric accents.

Coral should not become the default large CTA surface everywhere. Use graphite for premium filled actions and coral for focus rings, dots, active states, and precise signature details.

## Nuxt UI Mapping

The layer configures Nuxt UI semantic colors:

```ts
primary: 'coral'
secondary: 'plum'
success: 'meadow'
info: 'azure'
warning: 'butter'
error: 'rose'
neutral: 'sand'
```

Buttons default to neutral and tabs default to the link variant.

## Typography

The brand font stack is:

```css
--font-sans: "Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif;
--font-mono: "Geist Mono", "SFMono-Regular", ui-monospace, monospace;
```

The layer does not bundle external font files. Add font loading in the consuming app if those fonts are not already available.

## Components

- `HDBrandMark` — the full happydesigns symbol, used for app icons, social avatars, square contexts, and brand moments
- `HDWordmark` — the default identity mark for headers, navigation, documentation, and slim horizontal layouts
- `HDLogo` — role-based logo renderer; use `variant="wordmark"`, `variant="symbol"`, `variant="lockup"`, or `variant="signature"`
- `HDSectionLabel` — eyebrow label with the brand dot, used to open sections
- `HDDot` — the coral oval from the logo, reused as a recurring visual motif in design elements
- `HDColorField` — atmospheric canvas panel for brand color moments
Logo components use the supplied final SVG assets in `app/assets/logos`. The wordmark is the everyday identity for website and documentation headers. The full symbol is the square mark for favicon, app icon, social/GitHub avatar, covers, and brand moments. Lockups are controlled compositions for introductions, covers, production contexts, and brand-owned sections; they should not replace the wordmark in cramped headers.

## Brand System Notes

The visual system should feel modern, warm, fresh, professional, design-led, technically excellent, approachable, clean, sustainable, and thoughtful without becoming sterile.

Structure comes first. Use visible frames, fine borders, quiet grids, and warm neutrals as the main system. Artistic gestures belong in controlled canvas areas such as `HDColorField` — not as global wallpaper.

## Development

```bash
pnpm install
pnpm generate:layer
pnpm test
pnpm build
pnpm test:e2e
pnpm verify:consumer
pnpm dev
pnpm verify
```

The owned browser suite checks the production guide on desktop and mobile: installation, navigation, the theme picker, color mode, long content and configured integrations. Accessibility checks reject new node-level findings; the expected violation list is empty. Run `pnpm test:visual` for review screenshots and `pnpm test:compatibility` before upstream upgrades. See CONTRIBUTING.md for ownership and limitations.

`pnpm verify:consumer` packs the public layer and installs it in a fresh temporary Nuxt UI application outside workspace overrides. It checks the production build, light/dark rendering, public assets and consumer app-config precedence without ID or Docus. Screenshots and the temporary application path are recorded under `.tmp/consumer/` for inspection.

## Explore and customize

Open `/studio?browse=true` for Components and Templates. Customize opens Brand, Palette, Typography and Appearance. Compare the draft with the applied brand, then use Changes to review it. In local development, Apply updates the connected `src/brand/brand.studio.json` after a revision check and regenerates the derived files. On the public site, download the source and run `pnpm generate:layer` after applying it in your checkout. New client brands start from New brand in the project menu.

In the embedded guide, **Download JSON** preserves the editable draft for reopening in Studio. The CSS preview and **Download ZIP** use the color roles shown in the guide. The project includes its own resolved `brand.studio.json` so regeneration keeps those roles without rewriting the saved draft.

The short guide keeps palette meaning, typography, logos and voice. Nuxt UI owns the component API documentation. Legacy component-family URLs redirect to the shared preview. The [Installation chapter](docs/content/docs/01.guide/08.installation.md) at `/docs/guide/installation` explains how to add the layer to a Nuxt UI project.

## Template previews

The default guide registers Landing and Docs. Course and Booking scenarios in
`tests/compatibility` require a separate host that registers those preview layers.
Checking out the repositories alone does not register them.

The Docs template renders the actual Docus guide routes. Its header, search, page layout and navigation come from Docus; only the logo config, Studio shortcut and copyright slot are brand-specific. The same content works in the guide and the isolated Studio frame.
