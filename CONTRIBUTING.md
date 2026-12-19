# Contributing

Read `README.md` before making changes.

This document defines contribution standards for human contributors and automated coding agents.

## Repository Hygiene

Keep the repository conventional and tool-neutral.

Do not add tool-specific files or folders unless they are part of the agreed project setup. Avoid adding files only to support a specific editor, assistant, or automation tool.

Project context should live in normal project documentation such as `README.md`, `ARCHITECTURE.md`, `DESIGN.md`, `SECURITY.md`, `API.md`, `DEPLOYMENT.md`, or `CONTRIBUTING.md`.

Prefer documentation that is useful to all contributors.

Use `@happydesigns/brand` as the root package identity unless a later naming decision changes it. Keep related package names under the `@happydesigns` scope when package names are needed.

## Project Knowledge Files

Use these files for their intended purpose:

- `README.md` - project purpose, setup, usage, and current MVP scope
- `ARCHITECTURE.md` - system structure, module boundaries, data flow, and major technical decisions
- `DESIGN.md` - product UX, Nuxt UI usage, branding, and Nuxt Layer expectations
- `SECURITY.md` - privacy rules, sensitive boundaries, secrets, uploads, and external-provider handling
- `API.md` - HTTP API, MCP, OAuth, automation, and integration contracts
- `DEPLOYMENT.md` - local setup, deployment targets, runtime configuration, and hosting notes

Prefer updating one of these files over introducing new documentation files. Add new root-level documentation only when the topic has a durable purpose that does not fit the existing files.

## Scope and Change Size

Keep changes focused on the agreed scope.

Prefer small, reviewable changes over large rewrites. Roadmap items, opportunistic improvements, and unrelated refactors should be handled separately.

Preserve existing behavior unless the change intentionally modifies it.

## Implementation Standards

Follow the existing project structure, naming conventions, and coding style.

Prefer precise types, explicit data shapes, and clear interfaces. Validate external inputs at system boundaries.

Do not silently swallow errors. Return or throw meaningful errors appropriate to the layer.

Avoid bypassing type, lint, formatting, or static-analysis rules. Suppressions should be local, justified, and used only when the alternative would make the code worse.

Prefer straightforward implementation over cleverness.

## Architecture

Favor simple, readable architecture.

Keep brand data, theme configuration, visual assets, and page-specific documentation clearly separated. Durable brand values belong in typed data, app config, CSS tokens, assets, or content files rather than being repeated as one-off component markup.

Use Nuxt for the guide experience, app composition, and layer behavior. Use plain TypeScript utilities for deterministic brand data, mapping, and reusable helpers when Nuxt is not needed.

Use abstractions when they make the brand layer easier to understand, test, or reuse. Avoid abstractions that only add indirection.

Document important architectural decisions when they affect future contributors or the boundary between the brand layer and future shared guide infrastructure.

## Branding and Nuxt Layers

This repository is the happydesigns Nuxt UI brand layer and brand guide. It should prove how the happydesigns identity behaves through Nuxt UI components without creating a parallel component system.

Prefer `app.config.ts`, semantic Nuxt UI utilities, and shared CSS tokens for repeated theme behavior. Use local component wrappers only for happydesigns brand primitives, such as logos, section labels, color fields, and structural guide helpers.

Public documentation should speak as the happydesigns brand guide. Do not describe the guide as a generic template, even when a pattern may later move into shared guide infrastructure.

When a pattern is meant to become reusable beyond this brand, keep the happydesigns-specific identity, copy, assets, and tokens separate from the reusable guide structure.

## Security and Privacy

Never hardcode secrets, tokens, credentials, or environment-specific endpoints.

Do not commit generated local data, uploads, logs, private artifacts, or secrets.

Use environment variables or runtime configuration for deployment-specific values.

Do not send private or sensitive user data to external services unless the project explicitly allows it.

Avoid logging sensitive payloads, credentials, personal data, or internal-only information.

## Dependencies

Do not add new dependencies unless they are necessary for the current change.

Prefer well-maintained, widely used packages. Before adding a dependency, consider whether the existing stack already solves the problem.

If a dependency is added, ensure it is justified by the implementation and reflected in the appropriate lockfile.

## Testing

Add or update tests when changing logic.

Prioritize tests for:

- token and theme mappings
- brand data transformations
- reusable utilities
- component behavior with interactive state
- accessibility-sensitive interactions
- public layer contracts and exports

If tests are not practical for a change, note the reason in the pull request or final summary.


### Test strategy and ownership

The structure follows [Nuxt's testing guidance](https://nuxt.com/docs/getting-started/testing): keep plain Node tests separate from application tests. Browser checks follow [Playwright's behavior-first guidance](https://playwright.dev/docs/best-practices). This is our application of those recommendations, not an official Nuxt test policy.

| Suite | Responsibility | When |
| --- | --- | --- |
| `pnpm test` | Brand adapters, generated-file drift, contrast pairs, public configuration and assets; Node/Vitest, no application startup | Every change |
| `pnpm typecheck:tests` | Typecheck the owned browser tests independently of Nuxt's app context | Every change |
| `pnpm test:e2e` | Built guide: installation, navigation, local reveal interaction, color mode, responsive tables, generated facts, host integrations, accessibility | After build; every CI run |
| `pnpm verify:consumer` | Install the actual archive in an independent Nuxt UI app, build, render both modes, load assets and verify consumer overrides without ID/Docus | Every CI run |
| `pnpm test:visual` | Desktop/mobile light/dark screenshots for human review | Visual changes; after build |
| `pnpm test:compatibility` | Detailed ID editor and Course/Booking preview regression coverage against the development host | Before accepting upstream upgrades |

`pnpm verify` runs the owned checks, including the consumer. Production selection uses files and named viewport projects, never prose test titles. Every owned browser test runs on both desktop and mobile with isolated contexts. Browser failures retain traces/screenshots; CI uploads them even on failure.

The compatibility suite is explicitly transitional: ID currently has core unit coverage but no equivalent full browser suite. Keep the existing editor scenarios until equivalent owner-side browser coverage is demonstrated. Do not duplicate new editor behavior tests here. Brand owns integration of the packages, not their entire UI. The suite retains development-only source-writer and lazy-loading checks which cannot simply be run against a production server. Its production-chunk scenario is selected by an explicit @production tag: set STUDIO_PRODUCTION=true and run pnpm test:compatibility after building when packaging changes. The normal development run reports that scenario as skipped.

Nuxt runtime component tests are not needed for the current data adapters. Add `@nuxt/test-utils` with a separate Nuxt/Vitest project when a new component or composable genuinely needs Nuxt runtime isolation. Do not introduce a simulated Nuxt environment for pure data tests or test Nuxt UI internals again.

#### Assertions that survive valid changes

- Assert public output and user behavior. Prefer roles, labels and explicit public routes. Avoid utility-class names, generated DOM IDs, DOM nesting and source formatting.
- Exact values are appropriate for input/output contracts and committed generated-file drift. Expected brand facts come from the source document, not copied hex literals.
- Do not freeze marketing copy, menu lengths or the exact number of tabs. Test required destinations/options and outcomes.
- Check overflow, scrolling and usable controls rather than exact component pixel dimensions. Pixel comparisons are not a universal quality gate.
- Prefer retrying web assertions to sleeps. Do not update expected output just to turn a failed check green: explain the actual behavioral change.
- Keep visual review artifacts out of Git. `test:visual` captures images; a passing capture is not a passed human visual review.
- No coverage-percentage target: add a test only when it catches a concrete contract failure. Avoid duplicate assertions of framework behavior.

Installation tabs use native Nuxt UI with SSR. ID preserves the Vue hook registration needed for stable hydration IDs. Keep the strict ARIA audit; do not suppress the rule. Syntax examples use GitHub light/dark highlighting for readable contrast.

#### Accessibility debt

The owned suite runs axe for WCAG 2 A/AA, 2.1 AA and 2.2 AA on the homepage, overview and colors in both themes and viewport projects. It also checks the local reveal keyboard behavior and responsive table reachability. This does not certify WCAG conformance; screen-reader, focus-order and broader interaction review remain manual.

Unit tests check normal text at 4.5:1 on Page, Section, Elevated and Raised,
plus the inverted text pair on solid neutral buttons. The semantic examples
use neutral text and colored icons on Page. Their icon target is 3:1.
A palette stop alone cannot tell us whether it will be used for small text,
a graphic, or a background. Test each additional pairing where it is used.
See [text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
and [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html).

The light homepage has two reviewed contrast findings. The Visitors (+10%)
and dashboard (+12.5%) badges preserve Nuxt UI's subtle treatment at 4.07:1
for 10px text. They fall short of WCAG AA. The accessibility artifact retains
the full axe results and marks these findings as reviewed without a recurring
warning. All other findings fail CI, including duplicates or a change to the
reviewed rendering that still fails axe. Remove a matching entry from
`tests/e2e/reviewed-contrast.ts` when the badge meets the target.
Check the full report when upgrading Docus and keep the mobile menu and page
actions keyboard accessible.

## Commits

Use Conventional Commits.

Examples:

- `feat: add logo usage showcase`
- `fix: correct inverse wordmark treatment`
- `test: add brand token mapping cases`
- `docs: update logo usage guidance`
- `refactor: extract component example data`

Avoid vague commit messages such as `update`, `fix stuff`, `changes`, or `wip`.

## Review Checklist

Before finishing a change, verify that it:

- matches the agreed scope
- follows repository conventions
- does not introduce unrelated changes
- does not add unnecessary files or dependencies
- preserves existing behavior unless intentionally changed
- includes relevant tests or has a clear reason why tests are not needed
- updates documentation when relevant
- avoids leaking secrets, private data, or environment-specific values
