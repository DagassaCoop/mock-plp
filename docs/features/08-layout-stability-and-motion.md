# 08. Layout stability, paging pace and tile motion

Status: done (browser demo pending)
Spec: FR-1.1, FR-2.2, FR-3.1, FR-4.4, QR-1
Depends on: 03–07
Docs: TECH §4.6, §4.7 · DESIGN §7 (States), §8 (Motion)

## What it is

Follow-ups from the verification against the challenge brief:
1. No jump when a category is selected.
2. Products arrive 6 at a time, and the next 6 load only when the user scrolls to the end of the grid.
3. New product tiles fade in over 150 ms.
4. Remove the unused `busy` prop from `ProductGrid`.

## Key details

**Category change without a jump** (`widgets/product-catalog`):
- `useScrollToTopOnChange` scrolled the grid to the top of the viewport on every category change. Chips sit above the grid, so the page always slid down and hid the header and filters.
  - Now it scrolls only when the top of the grid is above the viewport. Selecting a chip at the top of the page leaves the scroll position alone.
- While a new category loads, the skeleton keeps the result-count line as a skeleton bar of the same height (`h-5 mb-4`), so the grid does not move up and back down.
- The skeleton shows `PAGE_SIZE` tiles, the same number as the page that is about to arrive, so the height stays the same when products replace it.

**No column jump on first paint:**
- The grid's columns come from Tailwind breakpoint classes (`grid-cols-2 sm:grid-cols-3 lg:grid-cols-4`), so the server HTML already has the right column count.
- `useColumnCount()` returns `null` on the server and during hydration. `buildGridItems` adds no rich items while `columns` is `null`, so the banner is never placed with a guessed column count and then moved. The breakpoint table in `config/grid.ts` uses the same Tailwind breakpoints (640 / 1024 px).

**Paging pace:**
- `useInfiniteScroll` default `rootMargin` goes from `400px` to `100px`. A first page of 6 tiles no longer reaches the sentinel on a normal laptop or desktop screen, so the second page waits for the user to scroll.
- The viewport-fill safety net stays: if 6 tiles do not fill a very tall screen, the next page still loads on its own, so the list never gets stuck.

**Tile motion:**
- `--animate-tile-in: tile-in 150ms ease-out both` in `globals.css` `@theme`: opacity 0 → 1 and `translateY(8px)` → 0.
- Applied as `motion-safe:animate-tile-in` on product `<li>` items. Each `<li>` is keyed by product id, so only newly added tiles animate. Under reduced motion, tiles appear with no animation.

## Done when

- [ ] At the top of the page, choosing any category keeps the header and filters in place; the grid does not move up and down while it loads.
- [ ] At 1440 × 900, the first load shows 6 products; the next 6 load only after scrolling to the end of the grid.
- [ ] Newly added tiles fade in over 150 ms; with reduced motion they appear without animation.
- [ ] At 1440 px wide the server HTML is already 4 columns; the banner never jumps after hydration.
- [ ] tsc, lint and build pass.
