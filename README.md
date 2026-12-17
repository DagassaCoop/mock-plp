# Mock PLP

A product listing page (PLP) built on the [Fake Store API](https://fakestoreapi.com) with Next.js 16, React 19 and TypeScript. It shows a responsive product grid with a category filter kept in the URL, infinite scroll, a config-driven promo banner inside the grid, and loading, empty and error states. The UI targets WCAG 2.2 AA and is light theme only. Add to cart is visual only; there is no cart logic.

## Quick start

Requires Node 22. No environment variables are needed.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run lint
```

## Features and where they live

| Requirement | What | Where |
|---|---|---|
| FR-1 | Responsive grid, reusable `ProductTile` (image, title, price, rating, Add to cart) | `src/widgets/product-catalog/ui/ProductGrid.tsx`, `src/entities/product/ui/ProductTile.tsx`, `src/features/add-to-cart` |
| FR-2 | Category filter, applied and cleared without a reload | `src/features/filter-by-category` (nuqs URL state, Base UI `ToggleGroup`) |
| FR-3 | Infinite scroll, no duplicates, stops at the end | `src/shared/lib/useInfiniteScroll.ts`, `ProductCatalog.tsx`, dedupe by `id` |
| FR-4 | Full-width rich block in the grid, position and type from config | `src/views/product-listing/config/richContent.ts`, `src/widgets/product-catalog/lib/buildGridItems.ts`, `src/entities/rich-content` |
| QR-1 | Loading, empty and error states (initial and load more) | `src/widgets/product-catalog/ui/ProductCatalog.tsx`, `src/shared/ui` |
| QR-2 | Reusable components, FSD slices with public APIs | `src/` layers (see below) |
| QR-3 | Typed API models, discriminated unions for grid items and rich blocks, no `any` | `src/entities/*/model/types.ts`, `src/widgets/product-catalog/model/types.ts` |
| QR-4 | One request per page, hydrated first page, upstream caching, stable keys, `next/image` | TanStack Query, `src/entities/product/server`, `product-${id}` / `rich-${slot.id}` keys |

The acceptance checklist is in [docs/SPEC.md](docs/SPEC.md) section 4.

## Architecture

### Stack

| Concern | Choice | Version |
|---|---|---|
| Framework | Next.js (App Router) | 16.5.3 |
| UI | React | 19.3.1 |
| Language | TypeScript, `strict: true` | latest |
| Styling | Tailwind CSS v4 (tokens in `@theme`) | 4.3.5 |
| Headless UI | Base UI (`@base-ui/react`) | 1.9.0 |
| URL state | nuqs | 2.10.3 |
| Client data | TanStack Query v5 | 5.108.8 |
| API layer | Next.js Route Handler (BFF) | |
| Runtime | Node 22 | |

### Feature-Sliced Design

Layers, top to bottom: `app -> views -> widgets -> features -> entities -> shared`.

- A module imports only from lower layers. Slices on the same layer do not import each other.
- Other code imports a slice only through its `index.ts` (or `server.ts` for server-only code), never from deep paths.
- The FSD `pages` layer is named `views` so it does not clash with the Next.js `pages/` convention.
- Next.js routing lives in the root `app/` and stays thin. The FSD `app` layer is `src/app`.

```
app/                              Next.js routing only
  layout.tsx, page.tsx
  api/products/route.ts           parses the request, calls getProductsPage()
src/
  app/                            providers (nuqs, QueryClient), global styles, tokens
  views/product-listing/          server component: categories, prefetch, HydrationBoundary; rich content config
  widgets/product-catalog/        ProductCatalog, ProductGrid, buildGridItems, useColumnCount, grid config
  features/
    filter-by-category/           URL param, resolveCategory, CategoryFilter
    add-to-cart/                  visual-only button
  entities/
    product/                      types, query options, server pagination and prefetch, ProductTile, Rating
    category/                     types, labels, server getCategories
    rich-content/                 RichBlock union, registry, PromoBanner
  shared/                         fakeStore client, getQueryClient, ui kit, useInfiniteScroll, config
```

### Data flow

1. On a hard load, `ProductListingView` (Server Component) reads the category from `searchParams`, resolves it against the real category list (unknown value means "All"), prefetches the first page into a per-request `QueryClient`, and renders `<HydrationBoundary>` around the client `ProductCatalog`. The first HTML already contains products.
2. After hydration, TanStack Query on the client owns the data. `useInfiniteQuery` uses the same query key as the prefetch, so it finds the hydrated page and makes no request.
3. Scrolling calls `fetchNextPage()`, and a filter change creates a new query key. Both go through the BFF: `GET /api/products?category&cursor&limit`.
4. The filter lives in the URL via nuqs with shallow updates, so a filter change does not re-run the server component.
5. The BFF calls Fake Store through a typed client with `next: { revalidate: 3600 }`, filters, sorts by `id`, slices in memory by cursor and returns only the fields a tile needs.
6. Pages are flattened and deduped by `id`, then `buildGridItems` produces the items the grid renders.

Fake Store has no offset parameter, which is why the BFF provides cursor pagination.

Cloudflare in front of Fake Store answers server requests from some cloud hosts, including Vercel, with a bot challenge (a response with a `cf-mitigated` header). In that case the client serves a bundled snapshot of the same data (`src/shared/api/snapshot/`) and logs a warning. Any other upstream failure still returns 502.

### Rich grid

```
RichContentSlot[] (config)  ->  buildGridItems(products, slots, columns, isComplete)  ->  GridItem[]  ->  ProductGrid
```

- `ProductGrid` renders a flat `GridItem[]` (`{ kind: 'product' }` or `{ kind: 'rich' }`) and knows nothing about banners. Rich items span the full width.
- `buildGridItems` is a pure function. It inserts a block at index `afterRow * columns`, and only once that many products are loaded, so the banner never lands in a half-filled row or jumps while pages load.
- Short-list rule: if all results are loaded and fewer than `afterRow` full rows exist, the block goes at the end of the grid. The rule lives in this one function.
- Move the banner: change `afterRow` in `src/views/product-listing/config/richContent.ts`.
- Add a new block type: add a member to the `RichBlock` union in `src/entities/rich-content/model/types.ts`, create the component, and add an entry to the registry in `model/registry.ts`. The registry is typed as `{ [K in RichBlock['type']]: ComponentType<...> }`, so a missing entry or wrong props fail type checking.

### Responsive columns

One breakpoint table, `GRID_BREAKPOINTS` in `src/widgets/product-catalog/config/grid.ts`, drives both sides:

| Viewport width | Columns |
|---|---|
| below 640 px | 2 |
| 640 px and up | 3 |
| 1024 px and up | 4 |

The grid layout uses the matching Tailwind classes (`grid-cols-2 sm:grid-cols-3 lg:grid-cols-4`), so the server HTML already has the right column count. `useColumnCount()` reads the same table with `matchMedia` for the insert math; until it is known in the browser, no rich blocks are inserted, so the banner never jumps after hydration.

## API

`GET /api/products?category=<value>&cursor=<offset>&limit=<n>`

| Param | Rules |
|---|---|
| `category` | Optional. Must be one of the upstream categories, otherwise 400 |
| `cursor` | Optional integer `>= 0`, default 0. Otherwise 400 |
| `limit` | Optional, clamped to 1..24 (`MAX_PAGE_SIZE`), default `PAGE_SIZE` (6) |

Response `200`:

```ts
type ProductsPage = {
  items: { id: number; title: string; price: number; image: string; rating: { rate: number; count: number } }[];
  total: number;              // total matching the filter
  nextCursor: number | null;  // null means end of results
};
```

Errors return `{ "error": string }`:

| Status | When |
|---|---|
| 400 | Invalid cursor or unknown category |
| 502 | Fake Store failed or was unreachable |
| 500 | Any other unexpected error |

## Key decisions

Full log with all entries: [docs/PROGRESS.md](docs/PROGRESS.md).

| Decision | Reason |
|---|---|
| Custom Route Handler (BFF) | Fake Store has no offset pagination, and tiles need only a few fields |
| URL state with nuqs (category) | Type-safe, shallow updates without a reload, shareable and survives refresh |
| TanStack Query `useInfiniteQuery` | Caching, cancellation and pagination state without custom code |
| Server prefetch of the first page and hydration | Products are in the first HTML with no client request; later fetching stays on the client |
| Pure `buildGridItems` plus a typed registry | Banner position and type change through config only; a new block type is one union member, one component, one registry entry |
| Feature-Sliced Design | Clear layer boundaries and public APIs, which makes parallel work possible |
| Base UI with Tailwind v4 tokens | Accessible unstyled primitives (`Button`, `ToggleGroup`); design tokens in one place |
| Light theme only, WCAG 2.2 AA | Smaller scope; contrast ratios are checked in [docs/DESIGN.md](docs/DESIGN.md) |
| `PAGE_SIZE` and `MAX_PAGE_SIZE` in `shared/config` | Shared by the Route Handler and the entity query without importing upward |

## Accessibility

- "Skip to products" link as the first focusable element.
- `header`, `nav` ("Product filters") and `main` landmarks; the chips are a Base UI `ToggleGroup` labelled "Filter by category" with arrow-key navigation.
- One polite live region announces the filter result ("6 products in Electronics"), loading more, the end of results and Add to cart; errors use `role="alert"`.
- Label in name (WCAG 2.5.3): the Add to cart button reads "Add to cart: {title}", with the title visually hidden.
- Visible focus ring on all interactive elements.
- Interactive targets are at least 44 px.
- Skeleton pulse and animations respect `prefers-reduced-motion`.

The full checklist is in [docs/DESIGN.md](docs/DESIGN.md) section 8.

## How AI tooling was used

- **Docs first.** `SPEC.md`, `TECH.md`, `DESIGN.md`, `PROGRESS.md` and one spec per feature in `docs/features/` were written before the code and served as the source of truth for every agent.
- **Two Claude Code agents** (definitions in `.claude/agents/`):
  - a tech lead (Opus) that plans, writes feature specs and briefs, reviews diffs, runs checks, merges branches and never writes code;
  - an executor (Sonnet) that implements a brief, commits each logical block and returns a structured report.
- **Parallel waves with git worktrees** (TECH section 8):
  - Wave 0 built the foundation and typed skeletons of every module with fixed contracts (file paths, exports, signatures).
  - Wave 1 ran three tracks (data, UI, grid and filter) on separate branches with disjoint file ownership, so the merges had no conflicts.
  - Wave 2 did the integration (catalog widget, server prefetch, UI states, announcements) on the session branch, and this README in parallel in its own worktree.
- **The review loop caught real issues:**
  - a deprecated `next/image` `priority` prop in Next 16 (first-row images now use eager loading);
  - WCAG 2.5.3 label in name on Add to cart (D18);
  - the shared UI kit was not built on Base UI, and was moved onto Base UI `Button` after user feedback (D17).
- **Context7** was used to check current library docs (Next.js 16, TanStack Query v5, nuqs, Base UI) before using their APIs.
- **Process is visible in git.** Each session has its own branch, and `git log --graph` shows the track branches and the `--no-ff` merges.

## Trade-offs and known limitations

- The breakpoints exist twice, as the TS table (insert math) and as Tailwind classes (layout); both live in `widgets/product-catalog/config/grid.ts`.
- On mobile the banner appears after hydration (below the fold), because its row depends on the browser's column count.
- There are no automated tests (out of scope in the spec); checks are `tsc`, lint and build plus the manual checklist.
- Fake Store has only 20 products, so `PAGE_SIZE` is 6 to make scrolling visible.
- On Vercel the data usually comes from the bundled snapshot, because Cloudflare challenges requests from Vercel's servers. Fake Store data is static, so the page looks the same; product images still load live.
- Add to cart is visual only.
- The empty state cannot be reached with real data, because every category has products. It can be checked only with a dev mock.

## Project docs

- [docs/SPEC.md](docs/SPEC.md): requirements and acceptance checklist
- [docs/TECH.md](docs/TECH.md): stack, API quirks, architecture, conventions, parallel workflow
- [docs/DESIGN.md](docs/DESIGN.md): tokens, layout, components, accessibility
- [docs/PROGRESS.md](docs/PROGRESS.md): milestones, decisions log, session log
- [docs/features/](docs/features/README.md): one design file per feature
