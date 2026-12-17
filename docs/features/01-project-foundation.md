# 01. Project foundation

Status: in progress (Wave 0)
Spec: QR-2, QR-3 (enables everything else)
Depends on: —
Docs: TECH §1, §4.1–4.3, §5 · DESIGN §2–§5

## What it is

The empty but runnable app skeleton that every other feature builds on:
- the Next.js project and dependencies;
- the FSD folders and path aliases;
- the global providers;
- the design tokens;
- a few shared helpers.

It has no product UI yet. It ends with a placeholder page that already uses the tokens and providers.

## Key details

- **Next.js 16 App Router, TypeScript strict, Tailwind v4.** Create the project with `create-next-app`, using TypeScript, Tailwind, ESLint and App Router, and **without** the `src/app` router.
  - Next.js routing lives in the **root `app/`** folder.
  - The FSD layers live in `src/` (TECH §4.2).
- **Dependencies:** `@base-ui/react`, `nuqs`, `@tanstack/react-query`, `server-only`. Pin the versions from TECH §1 or later.
- **Path aliases** in `tsconfig.json`: `@/app/*`, `@/views/*`, `@/widgets/*`, `@/features/*`, `@/entities/*`, `@/shared/*`, all pointing into `src/`.
  - Watch out: `@/app` must resolve to `src/app` (the FSD app layer), **not** the root `app/` routing folder.
- **Providers** (`src/app/providers/Providers.tsx`, `'use client'`):
  - `NuqsAdapter` from `nuqs/adapters/next/app`.
  - `QueryClientProvider` with `getQueryClient()` from `@/shared/api` (TECH §4.9: new client per request on the server, one singleton in the browser; not `useState`).
  - Defaults set in `getQueryClient`: `staleTime: 60_000`, `refetchOnWindowFocus: false`, `retry: 1`.
  - `LiveRegionProvider` from `@/shared/ui`.
- **Global styles** (`src/app/styles/globals.css`):
  - `@import "tailwindcss";`
  - An `@theme` block with **every colour token from DESIGN §3**, so they become utilities such as `bg-surface`, `text-fg-muted`, `border-border-strong`, `bg-primary` and `outline-focus`.
  - `:root { color-scheme: light; }`.
  - No dark variant anywhere.
- **Root layout** (`app/layout.tsx`):
  - `<html lang="en">` and `<meta name="color-scheme" content="light">`.
  - Imports the global CSS and wraps `children` in `<Providers>`.
  - Metadata: the title "Product Listing".
- **`next.config.ts`:** `images.remotePatterns` for `https://fakestoreapi.com/img/**`.
- **Shared helpers:**
  - `shared/lib/cn.ts`: joins class names, with no extra dependency.
  - `shared/config/env.ts`: `FAKE_STORE_BASE_URL` and `REVALIDATE_SECONDS = 3600`.
- **Public API files:** every slice created later gets an `index.ts`. This feature creates `src/app/index.ts` and `src/shared/*/index.ts`.

## Skeleton contracts

Wave 0 of the parallel plan (TECH §8). Besides the foundation, this feature creates **every module** below with its final path, exports and signatures, and a minimal working body. Later tracks replace only the bodies. The app must build and render the placeholder view with these skeletons.

Fully implemented in Wave 0 (not skeletons):
- `shared/config/env.ts`: `FAKE_STORE_BASE_URL = 'https://fakestoreapi.com'`, `REVALIDATE_SECONDS = 3600`.
- `shared/config/pagination.ts`: `PAGE_SIZE = 6`, `MAX_PAGE_SIZE = 24`.
- `shared/lib/cn.ts`: `cn(...values: Array<string | false | null | undefined>): string`.
- `shared/api/getQueryClient.ts`: `getQueryClient(): QueryClient` (TECH §4.9, check the TanStack "Advanced Server Rendering" guide).
- `features/filter-by-category/model/searchParams.ts` (imports from `nuqs/server`, no `'use client'`): `categoryParser = parseAsString.withOptions({ history: 'replace' })`, `loadCategoryParam = createLoader({ category: categoryParser })`.
- `features/filter-by-category/lib/resolveCategory.ts`: `resolveCategory(raw: string | null, categories: Category[]): string | null`; an unknown value returns `null`.
- `shared/ui` (DESIGN §7 States, §8 focus ring):
  - `Button`: `ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' }`; min height 44 px; focus ring.
  - `Skeleton`: `{ className?: string }`; `surface-muted`, `motion-safe:animate-pulse`, `aria-hidden`.
  - `Spinner`: `{ className?: string }`; SVG, `aria-hidden`.
  - `StateMessage`: `{ icon: ReactNode; title: string; description?: string; action?: ReactNode; tone?: 'neutral' | 'danger' }`; `tone: 'danger'` sets `role="alert"`.
  - `LiveRegionProvider` (`{ children: ReactNode }`) and `useAnnounce(): (message: string) => void`; one visually hidden `aria-live="polite"` region. Mounted in `Providers`.
- All types: `ProductCard`, `ProductsPage`, `ApiError = { error: string }` (TECH §3); `Category = { value: string; label: string }`; `PromoBannerProps`, `RichBlock`, `RichContentSlot` (feature 06); `GridItem` (TECH §4.7).
- `widgets/product-catalog/config/grid.ts`: `GRID_BREAKPOINTS: ReadonlyArray<{ minWidth: number; columns: number }>` = `[{ 1024, 4 }, { 640, 3 }, { 0, 2 }]`, `DEFAULT_COLUMNS = 2`.
- `views/product-listing/config/richContent.ts`: one `promoBanner` slot, `afterRow: 2` (feature 06 values).
- Every `index.ts` / `server.ts` listed below, with its final exports.

Skeletons (final signature, minimal body; owner track in brackets):

| Module | Signature | Skeleton body |
|---|---|---|
| `shared/api/fakeStore.ts` [A] | `FakeStoreProduct` type; `class UpstreamError extends Error { status: number }`; `fetchAllProducts(): Promise<FakeStoreProduct[]>`; `fetchProductsByCategory(name: string): Promise<FakeStoreProduct[]>`; `fetchCategories(): Promise<string[]>` | return `[]` |
| `entities/product/server/getProductsPage.ts` [A] | `getProductsPage(params: { category: string \| null; cursor: number; limit: number }): Promise<ProductsPage>` | empty page |
| `entities/product/api/productsQuery.ts` [A] | `productsKeys.list(params: { category: string \| null; limit: number })` → `['products', 'list', { category, limit }]`; `fetchProductsPage(params: { category: string \| null; cursor: number; limit: number; signal?: AbortSignal }): Promise<ProductsPage>`; `productsInfiniteOptions(params: { category: string \| null; limit: number })` built with `infiniteQueryOptions` (`initialPageParam: 0`, `getNextPageParam: (last) => last.nextCursor ?? undefined`, client `queryFn` → `fetchProductsPage`); `useProductsInfiniteQuery(category: string \| null)` = `useInfiniteQuery(productsInfiniteOptions({ category, limit: PAGE_SIZE }))` | fetch returns an empty page; options and hook wired |
| `entities/product/server/prefetchProducts.ts` [A] | `prefetchProducts(queryClient: QueryClient, params: { category: string \| null; limit: number }): Promise<void>`; same options with a server `queryFn` → `getProductsPage`; errors swallowed | resolves with no prefetch |
| `entities/category/lib/toCategoryLabel.ts` [A] | `toCategoryLabel(value: string): string` | return `value` |
| `entities/category/api/getCategories.ts` [A] | `getCategories(): Promise<Category[]>` | return `[]` |
| `app/api/products/route.ts` [A] | `GET(request: NextRequest): Promise<Response>` | returns `getProductsPage` for cursor 0 |
| `entities/product/ui/ProductTile.tsx` [B] | `{ product: ProductCard; actions?: ReactNode; priority?: boolean }` | `<article>` with the `h3` title and `actions` |
| `entities/product/ui/Rating.tsx` [B] | `{ rate: number; count: number }` | plain text |
| `features/add-to-cart/ui/AddToCartButton.tsx` [B] | `{ productTitle: string }` | `Button` "Add to cart" |
| `entities/rich-content/ui/blocks/PromoBanner.tsx` [B] | `PromoBannerProps` | `<section>` with the `h2` title |
| `entities/rich-content/ui/RichBlockRenderer.tsx` [B] | `{ block: RichBlock }` | renders via the registry |
| `entities/rich-content/model/registry.ts` [B] | `richBlockRegistry` with the mapped type (feature 06) | `{ promoBanner: PromoBanner }` |
| `widgets/product-catalog/lib/buildGridItems.ts` [C] | `buildGridItems(params: { products: ProductCard[]; slots: RichContentSlot[]; columns: number; isComplete: boolean }): GridItem[]` | products only |
| `widgets/product-catalog/model/useColumnCount.ts` [C] | `useColumnCount(): number` | return `DEFAULT_COLUMNS` |
| `widgets/product-catalog/ui/ProductGrid.tsx` [C] | `{ items: GridItem[]; columns: number; busy?: boolean }`; composes `ProductTile` + `AddToCartButton` and `RichBlockRenderer` | `<ul role="list">` grid with `--columns` |
| `shared/lib/useInfiniteScroll.ts` [C] | `useInfiniteScroll(options: { onLoadMore: () => void; enabled: boolean; rootMargin?: string }): RefCallback<Element>` | no-op ref callback |
| `features/filter-by-category/model/useCategoryParam.ts` [C] | `useCategoryParam(categories: Category[]): { category: string \| null; setCategory: (value: string \| null) => void; clear: () => void }`; uses `categoryParser` and `resolveCategory` | `null` and no-op setters |
| `features/filter-by-category/ui/CategoryFilter.tsx` [C] | `{ categories: Category[] }` | `<nav aria-label="Product filters">` with an "All" label |
| `widgets/product-catalog/ui/ProductCatalog.tsx` [Wave 2] | `{ categories: Category[]; slots: RichContentSlot[] }`, `'use client'` | first page through `ProductGrid` |
| `views/product-listing/ui/ProductListingView.tsx` [Wave 2] | async Server Component, `{ searchParams: Promise<Record<string, string \| string[] \| undefined>> }`; `app/page.tsx` passes its `searchParams` | `getCategories()`, `header` + `h1` "Products", `CategoryFilter`, `main` + `ProductCatalog`; prefetch + `HydrationBoundary` come in Wave 2 |

Public APIs (final in Wave 0):
- `@/shared/ui`: `Button`, `Skeleton`, `Spinner`, `StateMessage`, `LiveRegionProvider`, `useAnnounce`.
- `@/shared/lib`: `cn`, `useInfiniteScroll`. `@/shared/config`: env and pagination constants. `@/shared/api`: `getQueryClient` (client-safe). `@/shared/api/server` (server-only): the fakeStore exports.
- `@/entities/product`: types, `productsKeys`, `fetchProductsPage`, `productsInfiniteOptions`, `useProductsInfiniteQuery`, `ProductTile`, `Rating`. `@/entities/product/server`: `getProductsPage`, `prefetchProducts`.
- `@/entities/category`: `Category`, `toCategoryLabel`. `@/entities/category/server`: `getCategories`.
- `@/entities/rich-content`: `PromoBannerProps`, `RichBlock`, `RichContentSlot`, `RichBlockRenderer`.
- `@/features/add-to-cart`: `AddToCartButton`. `@/features/filter-by-category`: `useCategoryParam`, `CategoryFilter`, `categoryParser`, `loadCategoryParam`, `resolveCategory`.
- `@/widgets/product-catalog`: `ProductCatalog`. `@/views/product-listing`: `ProductListingView`, `richContentSlots`.

Skeleton rules: no comments, no `any`, no `eslint-disable`; tsc, lint and build pass.

## Technologies

| Need | Tool |
|---|---|
| App, routing | Next.js 16 App Router |
| Types | TypeScript `strict` |
| Styles, tokens | Tailwind CSS v4 `@theme`, `@tailwindcss/postcss` |
| URL state provider | nuqs `NuqsAdapter` |
| Server-state provider | TanStack Query `QueryClientProvider` |

## Files

```
app/layout.tsx, app/page.tsx (placeholder)
next.config.ts, tsconfig.json (aliases), postcss.config.mjs
src/app/{providers/Providers.tsx, styles/globals.css, index.ts}
src/shared/{lib/cn.ts, config/env.ts, config/pagination.ts, ui/*, lib/index.ts, config/index.ts, ui/index.ts}
+ every skeleton module and public API file from "Skeleton contracts"
.gitignore (incl. .claude/worktrees/), tsconfig/eslint ignore .claude/worktrees
```

## User scenario (verification)

1. Run `npm install && npm run dev` and open `http://localhost:3000`.
   - **Expect:** the page loads with no console errors and shows a placeholder heading in `text-fg` on a white page.
2. Switch the OS to dark mode and reload.
   - **Expect:** the page, scrollbars and form controls stay light.
3. Run `npm run build` and `npm run lint`.
   - **Expect:** both pass with no type errors.
4. Inspect `<html>`.
   - **Expect:** `lang="en"`; computed `color-scheme: light`.
5. Add `className="bg-primary text-on-primary"` to the placeholder temporarily.
   - **Expect:** blue `#1D4ED8` with white text, which proves the tokens work.

## Done when

- [ ] Dev, build and lint are clean.
- [ ] The FSD folders exist, and the aliases resolve, including `@/app` → `src/app`.
- [ ] Providers are mounted; tokens from DESIGN §3 work as utilities; light theme only.
- [ ] `fakestoreapi.com` images are allowed in `next.config.ts`.
- [ ] Every module from "Skeleton contracts" exists with its final signature; `/` renders the skeleton view.
- [ ] `.claude/worktrees/` is ignored by git, tsc and ESLint.
