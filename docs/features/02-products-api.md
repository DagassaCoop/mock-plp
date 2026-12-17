# 02. Products API (Route Handler with pagination)

Status: planned
Spec: FR-3.2, FR-3.3, QR-3, QR-4
Depends on: 01
Docs: TECH §2, §3, §4.3

## What it is

Our own backend-for-frontend (BFF) endpoint, `GET /api/products`. It:
- turns Fake Store's "give me everything" API into a **light, paginated, filterable** API for the grid;
- is backed by a typed upstream client and a server function for categories.

Everything later (grid, filter, infinite scroll) reads from it.

## Key details

**Upstream client** (`shared/api/fakeStore.ts`, imports `server-only`):
- `fetchAllProducts()` calls `GET /products`.
- `fetchProductsByCategory(name)` calls `GET /products/category/${encodeURIComponent(name)}`.
- `fetchCategories()` calls `GET /products/categories`.
- All calls use `fetch(url, { next: { revalidate: REVALIDATE_SECONDS } })`, so upstream is hit at most once an hour per URL.
- A non-2xx response throws a typed `UpstreamError`.

**Server logic** (`entities/product/server/getProductsPage.ts`), a pure function with this contract:
```ts
getProductsPage(params: { category: string | null; cursor: number; limit: number }): Promise<ProductsPage>
```
1. Load the list: everything, or one category.
2. Sort by `id`, ascending. This gives a stable order, so pages never overlap.
3. Map each product to `ProductCard` (drop `description` and `category`), which makes the payload lighter.
4. Slice with `list.slice(cursor, cursor + limit)`.
5. Return `{ items, total: list.length, nextCursor: cursor + limit < total ? cursor + limit : null }`.

**Route Handler** (`app/api/products/route.ts`) is thin:
- **Parse** `request.nextUrl.searchParams`:
  - `cursor`: an integer `>= 0`; default 0. Invalid → `400`.
  - `limit`: an integer clamped to `1..24`; default `PAGE_SIZE`.
  - `category`: optional; it must be one of `fetchCategories()`. Unknown → `400 { error: 'Unknown category' }`.
- **Call** `getProductsPage` and return `Response.json(page)`.
- **Errors:**
  - `UpstreamError` → `502 { error: 'Upstream unavailable' }`.
  - Anything else → `500`.
  - Never leak stack traces.

**Types** (`entities/product/model/types.ts`): `ProductCard`, `ProductsPage` and `ApiError`. The client and the server share these types.

**Categories** (`entities/category/api/getCategories.ts`, server-only, exported from `@/entities/category/server`):
- Returns `Category[]`, each `{ value: string; label: string }`.
- The label is Title Case (`men's clothing` → "Men's Clothing") via `toCategoryLabel` (`entities/category/lib`, client-safe); the value stays raw.

**Client query** (`entities/product/api/productsQuery.ts`):
- `productsKeys.list({ category, limit })` returns `['products', 'list', { category, limit }]` (TECH §4.9: the same key on the server prefetch and the client).
- `fetchProductsPage({ category, cursor, signal })` passes the `AbortSignal` to `fetch`, so a cancelled query aborts its request.
- The infinite query hook itself is used in 03 and 05.

**Exports:**
- `entities/product/index.ts` exports only client-safe code: types, keys, the query hook and later the UI.
- `entities/product/server.ts` exports `getProductsPage`.

## Technologies

| Need | Tool |
|---|---|
| Endpoint | Next.js 16 Route Handler (`GET`, `NextRequest`) |
| Upstream cache | `fetch` with `next.revalidate` |
| Server-only guard | `server-only` package |
| Types | Shared TS types; discriminated error shape |

## User scenario (verification)

Run these in the browser or with `curl`, with `npm run dev` running.

1. `GET /api/products?limit=6`
   - **Expect:** 6 items with ids 1–6; `total: 20`; `nextCursor: 6`.
   - Each item has only `id, title, price, image, rating`.
2. `GET /api/products?cursor=18&limit=6`
   - **Expect:** 2 items (ids 19, 20); `nextCursor: null`.
3. `GET /api/products?cursor=0&limit=6`, then `cursor=6`, `cursor=12`, `cursor=18`; collect the ids.
   - **Expect:** exactly 20 unique ids with no repeats.
4. `GET /api/products?category=electronics&limit=6`
   - **Expect:** 6 items; `total: 6`; `nextCursor: null`.
5. `GET /api/products?category=men's%20clothing`
   - **Expect:** `total: 4`.
6. `GET /api/products?category=shoes`
   - **Expect:** `400` with `{ error: 'Unknown category' }`.
7. `GET /api/products?cursor=-1` and `?cursor=abc`
   - **Expect:** `400`.
8. `GET /api/products?limit=999`
   - **Expect:** at most 24 items.
9. Temporarily set a wrong upstream URL in `env.ts`.
   - **Expect:** `502` with `{ error: 'Upstream unavailable' }` and no stack trace.
10. Call scenario 1 twice in a row.
    - **Expect:** the second response is fast, because the upstream response is cached.

## Done when

- [ ] Scenarios 1–10 pass.
- [ ] No `description` in the response.
- [ ] Server-only modules cannot be imported from client code: the build fails if someone tries.
- [ ] The Route Handler is under ~30 lines; all logic lives in `getProductsPage`.
