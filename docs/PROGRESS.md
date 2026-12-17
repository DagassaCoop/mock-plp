# Progress

Status tracker. Update after each meaningful step: check items, add a log line, record decisions.
Timebox: 45 min target / 60 min max (including demo).

## Milestones

- [x] M0. Project context docs (SPEC, TECH, DESIGN, PROGRESS, features/)
- [x] M1. [01 Project foundation](./features/01-project-foundation.md)
- [x] M2. [02 Products API (Route Handler)](./features/02-products-api.md)
- [x] M3. [03 Product grid and tiles](./features/03-product-grid-and-tiles.md)
- [x] M4. [04 Category filter](./features/04-category-filter.md)
- [x] M5. [05 Infinite scroll](./features/05-infinite-scroll.md)
- [x] M6. [06 Rich grid content](./features/06-rich-grid-content.md)
- [x] M7. [07 UI states and accessibility](./features/07-ui-states-and-accessibility.md)
- [ ] M8. README (setup, architecture, decisions, AI workflow) + demo walk-through of the SPEC checklist (README done; browser demo pending)

## Execution plan (session `session/2026-12-17-plp`)

| Wave | Who | Branch | Content |
|---|---|---|---|
| 0 | 1 executor | `session/2026-12-17-plp` | M1 + skeletons of all modules + `shared/ui` (features/01 "Skeleton contracts") |
| 1 | 3 executors, parallel worktrees | `-data`, `-ui`, `-grid` | A: 02 + query; B: tile, rating, add-to-cart, rich-content UI; C: buildGridItems, columns, ProductGrid, useInfiniteScroll, filter |
| merge | tech lead | session branch | `git merge --no-ff` of A, B, C |
| 2 | 1 executor + 1 parallel | session branch, `-readme` | Integration: ProductCatalog, view, states, a11y (03–07); README (M8) |
| 3 | tech lead + user | — | Review, docs, demo |

## Decisions log

| # | Decision | Reason |
|---|---|---|
| D1 | Category is the filter | Required minimum; the API supports it natively |
| D2 | Custom Route Handler (BFF) for pagination with a light payload | Fake Store has no offset param; the tile needs only some fields |
| D3 | TanStack Query `useInfiniteQuery` | Caching, cancellation and pagination state for free |
| D4 | Filter state in the URL via nuqs | Type-safe, shallow updates (no reload), shareable, survives refresh |
| D5 | Rich blocks inserted via a pure `buildGridItems` + registry | Config-only position changes; new types = union member + component + registry entry |
| D6 | Columns from a TS breakpoint table → CSS variable (layout part superseded by D19) | One source of truth for layout and insert math |
| D7 | Tailwind CSS v4 + Base UI | Fast styling; accessible unstyled primitives (ToggleGroup for the filter) |
| D8 | Feature-Sliced Design; FSD `pages` layer named `views`; Next routing in root `app/` | Clear layer boundaries and public APIs; no clash with Next.js conventions |
| D9 | Design system in DESIGN.md: light theme only, WCAG 2.2 AA, mobile first, 2/3/4 columns | One place for UI rules; columns match the grid config |
| D10 | Two Claude Code agents: `tech-lead` (Opus, plans/reviews, no code) and `executor` (Sonnet, codes and commits) | Separate planning and review from implementation; cheaper model for code; git history per logical block |
| D11 | `entities/category` gets a `server.ts` for `getCategories`; its `index.ts` stays client-safe | A client feature imports the `Category` type; the public API must not pull in server-only code |
| D12 | Parallel waves with git worktrees and track branches; only the tech lead merges tracks into the session branch (`--no-ff`) | Cuts wall-clock time; disjoint file ownership means no conflicts (TECH §8) |
| D13 | Wave 0 builds a working skeleton of every module with final signatures | Tracks compile and run against fixed contracts; the app renders end to end from the start |
| D14 | `PAGE_SIZE` / `MAX_PAGE_SIZE` live in `shared/config/pagination.ts` | Used by both the Route Handler and the entity query; an entity must not import a widget |
| D15 | `@/shared/api` exports only `getQueryClient` (client-safe); the upstream client is in `@/shared/api/server` | `Providers` imports `getQueryClient` in the browser; it must not pull in `server-only` code (follows TECH §4.9) |
| D17 | The shared UI kit is built on Base UI where a primitive exists (`Button` wraps Base UI `Button`; the filter uses `ToggleGroup`) | Consistent accessible behaviour; Base UI has no skeleton, spinner or message primitives, so those stay plain |
| D18 | Add to cart name = visible text + visually hidden ": {title}" instead of `aria-label="Add {title} to cart"` | WCAG 2.5.3 Label in Name; DESIGN §7 updated |
| D19 | Grid columns come from Tailwind breakpoint classes; the TS breakpoint table is used only for the insert math, and rich items wait for the client column count (replaces the `--columns` part of D6) | The server cannot know the viewport width; CSS classes give the right layout in the first HTML, so there is no column or banner jump after hydration |
| D20 | When the upstream response has a `cf-mitigated` header, serve a bundled snapshot of `/products` and `/products/categories`; other failures still return 502 | Cloudflare challenges server requests from Vercel, so the deployed page had no products; Fake Store data is static, and bypassing the challenge is not acceptable |
| D16 | First page prefetched in the Server Component and hydrated into TanStack Query; afterwards only the client fetches (TECH §4.9) | Products in the first HTML with no client request; filter and scroll stay client-side and shallow |

## Session log

- 2026-12-17: Session start. Created context docs. Checked Fake Store API shape (20 products, 4 categories, no offset pagination) and latest package versions (Next 16.5.3, React 19.3.1, TS 7.0.2).
- 2026-12-17: Stack update: Tailwind v4 + Base UI (`@base-ui/react` 1.9.0), nuqs 2.10.3 for URL params, custom Route Handler as BFF, FSD architecture. TECH.md rewritten.
- 2026-12-17: Added DESIGN.md (tokens with checked contrast ratios, typography, layout, components, a11y checklist, UI definition of done).
- 2026-12-17: Wrote detailed feature specs 01–07 in build order (details, technologies, user test scenarios, done criteria). Milestones now link to them.
- 2026-12-17: Added `.claude/agents/tech-lead.md` and `.claude/agents/executor.md` (orchestrator + executor workflow).
- 2026-12-17: TECH §4.9: TanStack Query SSR rules (server prefetch of the first page + HydrationBoundary, client takes over). Checked TanStack Query and nuqs docs.
- 2026-12-17: Session 1 (`session/2026-12-17-plp`). Planned parallel waves (TECH §8); D11–D15 (the SSR prefetch decision renumbered to D16). Merging tracks is the tech lead's job; Wave 0 builds working skeletons instead of throwing stubs.

- 2026-12-17: Wave 0 done (base `331866d`): scaffold, shared/ui, query client, typed skeletons and public APIs for all slices; tsc, lint, build pass. Wave 1 tracks A/B/C started in parallel worktrees.
- 2026-12-17: Wave 1: tracks A (data) and C (grid, filter) reviewed and merged (`a719610`, `68c7a7d`); track B sent back for two fixes (Next 16 image loading, label in name). Shared `Button` moved onto Base UI (`d4182c3`).
- 2026-12-17: Track B merged after fixes. Wave 2: integration (server prefetch + HydrationBoundary, catalog states, announcements, skip link) and README merged. Smoke test on `next start`: API pagination (20 unique ids, 400s), SSR HTML has the first page, the banner and the filtered list. tsc, lint, build pass.
- 2026-12-17: Verified the project against the challenge brief (all requirements met). Feature 08: no jump on category change (scroll only when the grid top is above the viewport; skeleton keeps the count line), Tailwind column classes so the first HTML has the right columns (D19), `rootMargin` 100px so pages of 6 load on scroll, 150 ms tile fade-in, unused `busy` prop removed. Checked in headless Chrome at 1440 × 900 and 375 × 812: scroll position and grid top stay fixed during a category switch, 6 tiles on first load with no client request, 20 unique ids after scrolling, banner after row 2. tsc, lint, build pass.
- 2026-12-17: Session `session/2026-12-17-vercel-fallback`. The Vercel deployment returned 502 from `/api/products`: Cloudflare in front of fakestoreapi.com challenges server requests from Vercel. Feature 09 (D20): snapshot fallback on `cf-mitigated`, server log lines for every upstream failure. Checked with a local mock upstream (403 + `cf-mitigated` → snapshot, 20 products and the jewelery filter; 500 → 502 as before) and against the live API. tsc, lint, build pass. Pending: check on Vercel after deploy.

## Known issues / follow-ups

- Browser checks not yet run (feature scenarios 03–07, DESIGN §10: VoiceOver, Lighthouse/axe, 320–1440 px, reduced motion). To be done in the demo.
- The "All N products shown" announcement fires only when more than one page was loaded; single-page categories announce the filter result only.
- `next dev` generates an untracked `AGENTS.md` in the repo root; it is not committed. Consider adding it to `.gitignore`.
