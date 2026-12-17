# 05. Infinite scroll

Status: done (browser demo pending)
Spec: FR-3.1, FR-3.2, FR-3.3, QR-4
Depends on: 02, 03, 04
Docs: TECH §4.4, §4.6 · DESIGN §7 (States), §8 (focus and announcements)

## What it is

Products load in small pages as the user scrolls, with no "Load more" click needed. Loading never shows a product twice, and it stops once every product matching the current filter is shown.

## Key details

**Query** (`entities/product/api/productsQuery.ts`):
```ts
useInfiniteQuery({
  queryKey: productsKeys.list({ category, limit: PAGE_SIZE }),
  queryFn: ({ pageParam, signal }) => fetchProductsPage({ category, cursor: pageParam, signal }),
  initialPageParam: 0,
  getNextPageParam: (last) => last.nextCursor ?? undefined,
})
```
- `PAGE_SIZE = 6`, kept in `shared/config/pagination.ts` and passed as `limit`. Small enough that scrolling is visible with 20 products.

**Dedupe** happens in the widget, memoised:
- `useMemo` over `data.pages` flattens the pages into a `Map<id, ProductCard>`, keeping insertion order.
- The server already guarantees no overlap (02). This is a safety net for FR-3.2.

**`useInfiniteScroll`** (`shared/lib/useInfiniteScroll.ts`), a generic hook:
```ts
useInfiniteScroll({ onLoadMore, enabled, rootMargin = '100px' }): RefCallback<Element>
```
- An `IntersectionObserver` watches a sentinel `<div>` placed after the grid.
- **Important edge case:** on a tall screen, the first page may not fill the viewport. The sentinel then stays visible and the observer never fires again.
  - Fix: store `isIntersecting` in state, and call `onLoadMore` in an effect whenever `isIntersecting && enabled` is true.
  - After each load, if the sentinel is still visible, the next page loads too, until the viewport is filled or the data runs out.
- `enabled = hasNextPage && !isFetchingNextPage && !isError`. This stops loading at the end (FR-3.3), prevents parallel requests for the same page, and prevents an error retry loop.
- Disconnect the observer on unmount.

**Status area below the grid** (styles finished in 07):
- **Loading more:** spinner + "Loading more products…".
- **End of results:** "You've seen all {n} products". The sentinel is not rendered once `hasNextPage` is false.
- **Next-page error:** inline message + **Try again**, which calls `fetchNextPage()`.

**Filter interaction:**
- A new category means a new query key, so it starts from page 0.
- On a category change, scroll to the top of the grid only if the grid top is above the viewport (instant when reduced motion is on). Chips at the top of the page do not move the page (feature 08).
- Switching back to a category restores its cached pages.

**Focus safety:** new items are only appended after the existing ones, so the focused element never moves.

## Technologies

| Need | Tool |
|---|---|
| Paginated cache | TanStack Query v5 `useInfiniteQuery` |
| Scroll trigger | `IntersectionObserver` in a reusable `shared` hook |
| Cursor pagination | `/api/products` `nextCursor` (02) |
| Dedupe | `Map` by `id` inside `useMemo` |

## User scenario (verification)

Desktop, 1440 × 900, filter "All" (20 products, page size 6).

1. Open `/`.
   - **Expect:** the first 6 products. If the viewport is not filled, more pages load automatically until it is.
2. Scroll down slowly.
   - **Expect:**
     - Before the last row is reached, a "Loading more products…" indicator appears and the next 6 products are added below.
     - The page does not jump, and products already shown do not move.
3. Keep scrolling to the bottom.
   - **Expect:**
     - Loads of 6 → 12 → 18 → 20 products, then "You've seen all 20 products".
     - Scrolling further sends no more `/api/products` requests (check the Network tab).
4. Count tiles and check ids (React DevTools or `document.querySelectorAll('[data-product-id]')`).
   - **Expect:** 20 tiles with 20 unique ids.
5. Select **Electronics** after scrolling to the bottom of "All".
   - **Expect:** the view resets to the top, 6 electronics products are shown with "You've seen all 6 products", and no further requests are made.
6. Select **All** again.
   - **Expect:** the cached pages come back instantly; no duplicates.
7. Zoom the browser to 33% (a very tall effective viewport) and reload.
   - **Expect:** pages keep loading automatically until all 20 are shown. Nothing gets stuck after the first page.
8. DevTools → Network → Offline, then scroll to trigger the next page.
   - **Expect:** an inline error with **Try again** below the grid; no endless retry loop.
   - Go back online and click **Try again**: loading resumes.
9. Scroll very fast to the bottom with throttling set to "Slow 3G".
   - **Expect:** only one request is in flight at a time, and pages arrive in order.
10. Tab to an Add to Cart button in the middle, then scroll with the mouse until more products load.
    - **Expect:** focus stays on the same button.

## Done when

- [ ] Scenarios 1–10 pass.
- [ ] No duplicate products in any scenario (FR-3.2).
- [ ] Loading stops at the end of results; no requests after `nextCursor: null` (FR-3.3).
- [ ] `useInfiniteScroll` has no knowledge of products. It can be reused for any list.
