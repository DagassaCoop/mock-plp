# Technical Notes

How the PLP is built: stack, data source quirks, architecture and key decisions.
Requirements live in [SPEC.md](./SPEC.md); visual and accessibility rules in [DESIGN.md](./DESIGN.md). Update this file when a decision changes.

## 1. Stack

| Concern | Choice | Version (npm, 2026-12-17) | Notes |
|---|---|---|---|
| Framework | Next.js, App Router | 16.5.3 | |
| UI | React | 19.3.1 | |
| Language | TypeScript, `strict: true` | latest | No `any`; API models typed in one place |
| Styling | Tailwind CSS v4 | 4.3.5 | CSS-first config (`@import "tailwindcss"` + `@tailwindcss/postcss`). Design tokens go in `@theme` |
| Headless UI | Base UI (`@base-ui/react`) | 1.9.0 | Unstyled, accessible primitives styled with Tailwind. The old package `@base-ui-components/react` is deprecated |
| URL state | nuqs | 2.10.3 | Type-safe search params (`useQueryState`) |
| Client data | TanStack Query v5 | 5.108.8 | `useInfiniteQuery` for pagination, caching and cancellation. First page prefetched on the server and hydrated (§4.9) |
| API layer | Custom Next.js Route Handler (BFF) | — | Light payload + cursor pagination over Fake Store |
| Images | `next/image` | — | `remotePatterns` for `fakestoreapi.com` |
| Architecture | Feature-Sliced Design (FSD) | — | See §4 |
| Runtime | Node 22 | v22.21.1 local | |

Library APIs: check current docs (Context7) before writing code that uses them. Do not rely on memory.

### Library usage notes (checked in docs)
- **Base UI:** the shared `Button` (`@/shared/ui`) wraps Base UI `Button` (`@base-ui/react/button`), and the category filter uses `ToggleGroup` / `Toggle`. Import per component, for example `import { ToggleGroup } from '@base-ui/react/toggle-group'` and `import { Toggle } from '@base-ui/react/toggle'`. Style states with data attributes, for example Tailwind `data-pressed:bg-neutral-950` and `data-disabled:`.
- **nuqs:**
  - Wrap the root layout in `<NuqsAdapter>` from `nuqs/adapters/next/app`.
  - Updates are **shallow by default**: the URL changes with no server round-trip, which is what we want because data is fetched on the client.
  - For server-side parsing, use `createLoader` (or `createSearchParamsCache`) from `nuqs/server`. In Next.js 15+ the page gets `searchParams` as a `Promise`: `await loadSearchParams(searchParams)`.
  - Declare parsers in a module that imports from `nuqs/server` (no `"use client"`), so the same parsers serve the server loader and `useQueryState` on the client.
- **TanStack Query (SSR, checked in the "Advanced Server Rendering" guide):**
  - `getQueryClient()`: a **new** `QueryClient` per request on the server (`environmentManager.isServer()`), **one** shared client in the browser. Do not create the browser client in `useState` without a Suspense boundary above it.
  - Server Component: `await queryClient.infiniteQuery(options).catch(() => {})`, then `<HydrationBoundary state={dehydrate(queryClient)}>` around the client component.
  - `infiniteQueryOptions({ queryKey, queryFn, initialPageParam, getNextPageParam })` builds one options object reused by `useInfiniteQuery` and the server prefetch.
  - Default `staleTime` above 0 (60 s), so the client does not refetch hydrated data right after mount.
- **Next.js 16:**
  - `GET` Route Handlers are not cached by default.
  - Cache upstream calls with `fetch(url, { next: { revalidate: 3600 } })`.
  - Read query params with `request.nextUrl.searchParams`.

## 2. Data source: Fake Store API

Base URL: `https://fakestoreapi.com`. Checked on 2026-12-17:

| Endpoint | Returns |
|---|---|
| `GET /products` | All products (**20 in total**) |
| `GET /products?limit=N` | First N products. **No offset or page parameter** |
| `GET /products/categories` | `["electronics","jewelery","men's clothing","women's clothing"]` |
| `GET /products/category/:name` | All products in that category |

Upstream product shape:
```ts
type FakeStoreProduct = {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;               // https://fakestoreapi.com/img/...
  rating: { rate: number; count: number };
};
```

Constraints that follow:
- The upstream API has **no real pagination**, so our own Route Handler provides it (§3).
- The category name contains a space and an apostrophe (`men's clothing`), so always `encodeURIComponent` it.
- The upstream API may be slow or rate-limited, so cache upstream responses on the server.
- Cloudflare in front of the API answers requests from cloud hosts (seen on Vercel) with a bot challenge: a non-JSON response with a `cf-mitigated` header. The client then serves a bundled snapshot (`src/shared/api/snapshot/`, taken 2026-12-17) instead of failing. Only that header triggers it; we never try to bypass the challenge (feature 09, D20).

## 3. API layer: custom Route Handler (BFF)

`GET /api/products?category=<c>&cursor=<offset>&limit=<n>`

Response (light: only the fields the tile needs, no `description`):
```ts
type ProductCard = {
  id: number;
  title: string;
  price: number;
  image: string;
  rating: { rate: number; count: number };
};

type ProductsPage = {
  items: ProductCard[];
  total: number;              // total matching the filter
  nextCursor: number | null;  // null = end of results
};
```

Behaviour:
- **Validation:**
  - `limit` is clamped to `1..24` (default from config).
  - `cursor` must be an integer `>= 0`.
  - An unknown `category` returns `400` with a typed error body.
- **Upstream calls:**
  - `/products` or `/products/category/:name`, via a typed client with `next: { revalidate: 3600 }`, so most requests are served from cache.
  - Slicing happens in memory: `items = list.slice(cursor, cursor + limit)`.
- **Stable order:** sort by `id`, so the pages of one filter never overlap (FR-3.2).
- **Errors:** upstream failure returns `502 { error }`, and the client shows the error state with Retry. A Cloudflare block (`cf-mitigated`) is not a failure: the snapshot is served (§2). Every upstream failure and fallback is logged on the server with the path and status.
- **Thin route file:** `app/api/products/route.ts` only parses the request and returns the response. The logic is a pure server function in the `product` entity (§4).

Categories come from the same typed client. They are fetched on the server in the page and passed down as props, so no extra endpoint is needed.

## 4. Architecture: Feature-Sliced Design

### 4.1 Layers and rules

Layers, from top to bottom: `app → views → widgets → features → entities → shared`.

- A module imports only from **lower** layers. Slices on the same layer do not import each other.
- Each slice exposes a **public API** (`index.ts`). Other code imports only through it, for example `@/entities/product`, never `@/entities/product/ui/ProductTile`.
- Segments inside a slice: `ui/`, `model/`, `api/`, `lib/`, `config/`.
- The FSD `pages` layer is named **`views`**, so it does not clash with the Next.js `pages/` router convention.

### 4.2 Next.js integration

- Next.js routing lives in the **root `app/`** folder. Its files are thin: they only re-export or compose FSD code.
- The FSD layers live in **`src/`**.
- Next.js ignores `src/app` when a root `app/` exists, so `src/app` can safely be the FSD `app` layer (providers, global styles).

### 4.3 Folder structure

```
app/                                  # Next.js routing only (thin)
  layout.tsx                          # html/body + <Providers> from @/app
  page.tsx                            # renders <ProductListingView> from @/views/product-listing
  api/products/route.ts               # parses request → getProductsPage() → Response.json

src/
  app/                                # FSD app layer
    providers/Providers.tsx           # NuqsAdapter + QueryClientProvider(getQueryClient())
    styles/globals.css                # @import "tailwindcss"; @theme tokens
    index.ts

  views/
    product-listing/
      ui/ProductListingView.tsx       # Server Component: categories + first-page prefetch + HydrationBoundary
      config/richContent.ts           # WHERE and WHAT to insert into the grid
      index.ts

  widgets/
    product-catalog/
      ui/ProductCatalog.tsx           # client: filter param + infinite query + scroll + states
      ui/ProductGrid.tsx              # renders GridItem[]; knows nothing about banners
      lib/buildGridItems.ts           # pure: products + slots + columns → GridItem[]
      model/useColumnCount.ts         # matchMedia over the breakpoint table
      model/types.ts                  # GridItem union
      config/grid.ts                  # breakpoints → columns
      index.ts

  features/
    filter-by-category/
      model/searchParams.ts           # category parser + loadCategoryParam (from nuqs/server, shared)
      model/useCategoryParam.ts       # nuqs useQueryState('category', categoryParser)
      lib/resolveCategory.ts          # pure: raw value + categories → category | null ("All")
      ui/CategoryFilter.tsx           # Base UI ToggleGroup + "All" / Clear
      index.ts
    add-to-cart/
      ui/AddToCartButton.tsx          # visual only, no cart logic
      index.ts

  entities/
    product/
      model/types.ts                  # ProductCard, ProductsPage
      api/productsQuery.ts            # productsKeys, productsInfiniteOptions (client fetch), useProductsInfiniteQuery
      server/getProductsPage.ts       # pagination logic used by the Route Handler and the prefetch (server-only)
      server/prefetchProducts.ts      # first page into a QueryClient, same key as the client (server-only)
      ui/ProductTile.tsx              # image, title, price, rating + `actions` slot
      ui/Rating.tsx
      index.ts                        # client-safe public API
      server.ts                       # server-only public API
    category/
      model/types.ts                  # Category { value, label }
      lib/toCategoryLabel.ts          # raw value → Title Case label
      api/getCategories.ts            # server-only
      index.ts                        # client-safe public API (types, toCategoryLabel)
      server.ts                       # server-only public API (getCategories)
    rich-content/
      model/types.ts                  # RichBlock union, RichContentSlot
      ui/blocks/PromoBanner.tsx
      ui/RichBlockRenderer.tsx        # type → component via the registry
      model/registry.ts
      index.ts

  shared/
    api/fakeStore.ts                  # typed upstream client (server-only)
    api/getQueryClient.ts             # QueryClient factory: per request on server, singleton in browser
    api/index.ts                      # client-safe: getQueryClient
    api/server.ts                     # server-only: fakeStore exports
    ui/                               # Skeleton, Spinner, Button, StateMessage (Tailwind + Base UI)
    lib/useInfiniteScroll.ts          # IntersectionObserver sentinel hook
    lib/cn.ts                         # className helper
    config/env.ts                     # API base URL, revalidate seconds
    config/pagination.ts              # PAGE_SIZE, MAX_PAGE_SIZE (used by the API and the query)
```

Composition example (FSD-friendly):
- `ProductTile` (entity) does not know about the cart. It has an `actions` slot.
- The widget passes `<AddToCartButton />` (feature) into that slot.

### 4.4 Data flow

First load (server, once per hard load): see §4.9. After that, everything below runs on the client.

```
URL ?category=… ──nuqs──▶ useCategoryParam (feature)
                              │
                              ▼
ProductCatalog (widget) ──▶ useProductsInfiniteQuery(category) (entity)
                              │   key: ['products', category]
                              ▼
                 GET /api/products?category&cursor&limit  (Route Handler)
                              │   getProductsPage(): cached upstream → filter → sort → slice
                              ▼
       pages → flatten + dedupe by id → buildGridItems(…, slots, columns) → ProductGrid
```

- **Filter change:** the query key changes, so the old request is cancelled. Cached pages are kept for an instant switch back.
- **Dedupe:** flatten the pages, then dedupe by `id` with a `Map` (FR-3.2). This is a safety net in case pages ever overlap.

### 4.5 Filter state (nuqs)

```ts
const [category, setCategory] = useQueryState('category', parseAsString.withOptions({ history: 'replace' }));
```
- Shallow update: no reload and no server round-trip (FR-2.2).
- `setCategory(null)` clears the filter and removes the param from the URL.
- A value not in the categories list is treated as "All".

### 4.6 Infinite scroll
- `useInfiniteScroll` watches a sentinel element below the grid with an `IntersectionObserver`, using a small `rootMargin` (`100px`), so the next 6 load only when the user scrolls to the end of the grid (feature 08).
- It calls `fetchNextPage()` only when `hasNextPage && !isFetchingNextPage && !isError`.
- It keeps `isIntersecting` in state and loads again while the sentinel stays visible, so a tall screen does not get stuck after the first page (feature 05).
- `getNextPageParam: (last) => last.nextCursor ?? undefined`, so loading stops when `nextCursor` is `null` (FR-3.3).
- `PAGE_SIZE = 6` (in `shared/config/pagination.ts`, so both the Route Handler and the entity query can use it), so scrolling is visible with only 20 products.

### 4.7 Rich grid (configuration-driven inserts)

The grid renders a flat list of **`GridItem`s** and does not know about banners:
```ts
type GridItem =
  | { kind: 'product'; key: string; product: ProductCard }
  | { kind: 'rich'; key: string; block: RichBlock };   // spans the full width
```

1. **Config** (`views/product-listing/config/richContent.ts`), passed to the widget as a prop:
   ```ts
   export const richContentSlots: RichContentSlot[] = [
     { id: 'holiday-promo', afterRow: 2, block: { type: 'promoBanner', props: { title: '...', text: '...', ctaLabel: '...' } } },
   ];
   ```
2. **Types:** `RichBlock` is a discriminated union keyed by `type`, so each type's `props` are type-checked.
3. **Registry:** `{ [K in RichBlock['type']]: ComponentType<Extract<RichBlock, { type: K }>['props']> }`. A new type needs one union member, one component and one registry entry (FR-4.5).
4. **`buildGridItems(products, slots, columns, isComplete)`** is a pure function:
   - Insertion index = `afterRow * columns`.
   - Inserted only once at least `afterRow * columns` products are loaded, so the banner never lands in a half-filled row and never jumps while pages load.
   - **Short list rule:** if all results are loaded and fewer than `afterRow` full rows exist, the block goes at the end of the grid. This rule lives in one place.
   - Moving the banner is a config change only (FR-4.3).
5. **Responsive columns:**
   - One TS breakpoint table in `widgets/product-catalog/config/grid.ts`, using Tailwind's default breakpoints (`sm 40rem`, `md 48rem`, `lg 64rem`).
   - `useColumnCount()` reads the table with `matchMedia`.
   - The grid layout uses the matching Tailwind classes `grid-cols-2 sm:grid-cols-3 lg:grid-cols-4` (`GRID_COLUMNS_CLASS` in the same config file), so the server HTML already has the right column count (D19, FR-4.4).
   - Rich items use `col-span-full`.
   - `useColumnCount()` returns `null` on the server and during hydration; `buildGridItems` then adds no rich items, so a banner is never placed with a guessed column count and moved later.

### 4.8 UI states
| State | Where | Behaviour |
|---|---|---|
| Initial loading | Grid | Skeleton tiles |
| Loading more | Below grid | Spinner or a row of skeletons (`aria-live="polite"`) |
| Empty | Grid | "No products found" + Clear filter button |
| Error (initial) | Grid | Message + Retry (`refetch`) |
| Error (next page) | Below grid | Inline message + Retry (`fetchNextPage`) |
| End of results | Below grid | "You've seen all N products" |

### 4.9 TanStack Query in Next.js: server first load, client afterwards

**Principle:** the first HTML already contains the first page of products. After hydration, TanStack Query on the client owns the data: filter changes, next pages, retries and cache all go through the client and the BFF. The server never re-renders for a filter change.

**Flow**
1. `app/page.tsx` (thin) passes the `searchParams` promise to `ProductListingView`.
2. `ProductListingView` (Server Component, async):
   - `getCategories()` and `loadCategoryParam(searchParams)`;
   - `category = resolveCategory(raw, categories)`: an unknown value becomes `null` ("All"), same rule as the client (§4.5);
   - `queryClient = getQueryClient()` (new per request);
   - `await prefetchProducts(queryClient, { category, limit: PAGE_SIZE })`;
   - renders `<HydrationBoundary state={dehydrate(queryClient)}><ProductCatalog … /></HydrationBoundary>`.
3. In the browser, `ProductCatalog` calls `useProductsInfiniteQuery(category)` with the **same key**, finds the hydrated first page and renders it with no request and no skeleton.
4. From now on only the client fetches:
   - scroll → `fetchNextPage()` → `GET /api/products?cursor=…` (the hydrated page carries `pageParams`, so the next cursor is known);
   - filter change → nuqs shallow URL update (no server round-trip) → new key → client fetch through the BFF;
   - back to a cached filter → instant from cache.

**Rules**
- **One key, two fetchers.** The key factory (`productsKeys.list({ category, limit })`) and the pagination options (`initialPageParam: 0`, `getNextPageParam: (last) => last.nextCursor ?? undefined`) live once in the `product` entity. The client `queryFn` calls `/api/products`; the server `queryFn` calls `getProductsPage()` directly. Both return the same `ProductsPage`.
- **Never fetch our own Route Handler from a Server Component.** It is an extra HTTP hop and needs an absolute URL. Call the server function the route uses.
- **Same inputs on both sides.** `category` is normalised with the same `resolveCategory`, and `limit` is the same `PAGE_SIZE`. A different key means the client ignores the hydrated data and fetches again.
- **QueryClient lifetime.** Server: a new client per request, never a module-level singleton (data would leak between users). Browser: one client for the app via `getQueryClient()` in `Providers`.
- **`staleTime: 60_000`** as the default, so hydrated data is not refetched on mount.
- **Prefetch only the first page** of the current filter. Other filters and pages are fetched on demand by the client.
- **Prefetch failure does not break the page.** `.catch(() => {})` swallows the error; failed queries are not dehydrated, so the client fetches on mount and shows the normal loading and error states (§4.8).
- **Await, no streaming.** The first page is small and the upstream is cached (`revalidate: 3600`), so a plain `await` is enough. Keep `useInfiniteQuery`; `useSuspenseInfiniteQuery` and dehydrating pending queries are out of scope.
- **Keep nuqs shallow** (the default). `shallow: false` would re-run the Server Component and the prefetch on every filter change.
- **Serializable data only.** `ProductsPage` is plain JSON; do not put `Date`, `Map` or class instances in the cache.
- **FSD placement.** `prefetchProducts` is exported from `@/entities/product/server`; the client options and hook from `@/entities/product`. `getQueryClient` is in `@/shared/api` and is used by `Providers` (app layer) and `ProductListingView` (views layer).

## 5. Conventions

- Follow the FSD import rules (§4.1). Use path aliases: `@/app`, `@/views`, `@/widgets`, `@/features`, `@/entities`, `@/shared`.
- Server-only modules (upstream client, `getProductsPage`, `getCategories`) import `server-only` and are exported only through a slice's `server.ts` (`@/entities/product/server`, `@/entities/category/server`) or a segment's `server.ts` (`@/shared/api/server` for the upstream client). A slice's or segment's `index.ts` is always client-safe: `@/shared/api` exports only `getQueryClient`, which `Providers` uses in the browser.
- Components are presentational where possible; data hooks are separate from views.
- Named exports; one component per file; Tailwind utility classes. Use `cn()` for conditional classes.
- Keys: `product-${id}`, `rich-${slot.id}`.
- Accessibility basics: `alt` text, button labels, visible focus, `aria-live` for loading and end states. Base UI handles ARIA for its primitives.
- Code, comments and docs in English.

## 6. Commands

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run lint
```

## 7. Open questions / risks

- **Short-list placement of rich blocks:** "at the end" (current choice) or hide?
- **First-paint column mismatch:** solved by Tailwind column classes and deferring rich items until the client column count is known (D19).
- **Fake Store API availability during the demo:** server cache plus error state with Retry.
- **FSD import rules:** optionally enforce them with the `steiger` linter. Not required for the timebox.

## 8. Parallel development workflow

Work runs in waves. Inside a wave, executors work in parallel, each in its own git worktree on its own track branch, and each owns a fixed set of files.

1. **Wave 0, skeletons (one executor, session branch).** Foundation (feature 01) plus a **skeleton** of every module from §4.3: final file paths, final exported names, final prop and function signatures, and a minimal working body (components render simple markup or `shared/ui` `Skeleton` blocks; functions return typed empty values such as `{ items: [], total: 0, nextCursor: null }`). The app runs end to end from the start. Every slice's `index.ts` / `server.ts` is final. All dependencies are installed. The contract list is in [features/01](./features/01-project-foundation.md#skeleton-contracts).
2. **Wave 1, three parallel tracks.** Each track replaces the skeleton bodies of the files it owns. It does not change exported names or signatures, `index.ts` / `server.ts` files, `package.json`, configs, or any file it does not own.
3. **Merge (tech lead).** The tech lead merges the track branches into the session branch with `git merge --no-ff`. File sets are disjoint, so there are no conflicts.
4. **Wave 2, integration (one executor, session branch)** plus the README track in parallel in its own worktree.

| Track | Branch suffix | Owns |
|---|---|---|
| A data | `-data` | `shared/api/fakeStore.ts`, `entities/product/server/*` (`getProductsPage`, `prefetchProducts`), `entities/product/api/*`, `entities/category/{api,lib}/*`, `app/api/products/route.ts` |
| B ui | `-ui` | `entities/product/ui/*`, `features/add-to-cart/ui/*`, `entities/rich-content/ui/**`, `entities/rich-content/model/registry.ts` |
| C grid | `-grid` | `widgets/product-catalog/{lib,model/useColumnCount.ts,ui/ProductGrid.tsx}`, `shared/lib/useInfiniteScroll.ts`, `features/filter-by-category/{model,lib,ui}/*` |

`shared/api/getQueryClient.ts` is built in full in Wave 0, because `Providers` needs it.
| Integration (Wave 2) | session branch | `widgets/product-catalog/ui/ProductCatalog.tsx`, `views/product-listing/**`, `app/page.tsx`, `app/layout.tsx` |
| README (Wave 2) | `-readme` | `README.md` |

Rules:
- A contract change (a signature, a type, a new export) is not made inside a track. The executor reports it, and the tech lead decides.
- Worktrees live inside the repository folder, so the worktree directory (`.claude/worktrees/`) is ignored by git, TypeScript and ESLint.
- Each worktree installs its own dependencies (`npm ci`). A track that needs a dev server uses its own port (track A: `3001`).
- Only the tech lead edits `docs/**`, and only between waves.
