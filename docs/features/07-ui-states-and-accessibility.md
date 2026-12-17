# 07. UI states and accessibility pass

Status: done (browser demo pending)
Spec: QR-1, QR-2 (plus the DESIGN §8 accessibility checklist)
Depends on: 03, 04, 05, 06
Docs: TECH §4.8 · DESIGN §7 (States), §8, §9, §10

## What it is

Finishes every async state of the PLP and does the final accessibility and responsive pass, so that:
- the user always knows what is happening (loading, nothing found, something failed, all shown);
- the page meets WCAG 2.2 AA on every screen size.

Earlier features used simple placeholders. This feature replaces them with shared, consistent components.

## Key details

**Shared state components** (`shared/ui/`, presentational; built in Wave 0 as part of 01, the states themselves are wired in Wave 2):
- `Skeleton`: a block on `surface-muted` that pulses only with `motion-safe:animate-pulse`.
- `Spinner`: an SVG with `aria-hidden`; its label is supplied by the caller.
- `StateMessage`: `{ icon, title, description?, action? }`. A centred layout used by the empty and error states.
- `Button`: the base style, with `primary` and `ghost` variants, a 44 px minimum height and the focus ring from DESIGN §8.
- `LiveRegion`: one visually hidden region with `aria-live="polite"` and a small `announce(text)` helper (context or hook), used by 04, 05 and add-to-cart.

**States in the widget** (`widgets/product-catalog`):

| State | Condition (TanStack Query) | UI |
|---|---|---|
| Initial loading | `isPending` | Skeleton count line + `PAGE_SIZE` skeleton tiles, same shape as a tile (feature 08). Grid has `aria-busy="true"` |
| Empty | `isSuccess && total === 0` | `StateMessage`: "No products found", "Try a different category.", **Clear filter** |
| Error (initial) | `isError && !data` | `StateMessage` with a `danger` icon: "We couldn't load products." **Try again** calls `refetch()`. Has `role="alert"` |
| Loading more | `isFetchingNextPage` | Spinner + "Loading more products…" below the grid |
| Error (next page) | `isFetchNextPageError` | Inline: "Couldn't load more products." **Try again** calls `fetchNextPage()` |
| End of results | `!hasNextPage && total > 0` | Muted: "You've seen all {total} products" |

- **Clear filter:** the empty state's Clear filter calls `clear()` from `useCategoryParam` (`@/features/filter-by-category`). Widgets may import features, because features are a lower layer.
- **Empty state in practice:** none of the real categories is empty. Check the empty state with a dev-only mock (see scenario 4).

**Announcements** (one live region):
- Filter result: "{n} products in {category}".
- "Loading more products".
- "All {n} products shown".
- "Added {title} to cart".
- Errors use `role="alert"` instead.

**Page structure and keyboard:**
- A **"Skip to products"** link is the first element in the body. It is visible on focus and moves focus to the grid heading or list.
- Landmarks: `header` (h1 + result summary), filter in `<nav aria-label="Product filters">`, then `main`.
- Headings in order: h1 "Products", h2 banner, h3 tiles.

**Motion:** every animation goes behind `motion-safe:`. Transitions take at most 200 ms.

**Responsive pass:** check 320, 375, 768, 1024 and 1440 px against DESIGN §6.

## Technologies

| Need | Tool |
|---|---|
| State flags | TanStack Query (`isPending`, `isError`, `isFetchingNextPage`, `isFetchNextPageError`, `hasNextPage`) |
| Components | Tailwind v4 + tokens; Base UI where a primitive helps |
| Announcements | `aria-live="polite"` region; `role="alert"` for errors |
| Checks | Lighthouse, axe DevTools, VoiceOver, Chrome DevTools (network throttling, offline, reduced-motion emulation) |

## User scenario (verification)

1. Throttle to "Slow 3G" and reload.
   - **Expect:** a skeleton grid in the current column count with a soft pulse, then real tiles; no layout jump.
2. DevTools → Rendering → emulate `prefers-reduced-motion: reduce` and reload.
   - **Expect:** the skeletons don't pulse and scrolling to the top is instant.
3. Go offline and reload the page, or block `/api/products`.
   - **Expect:** "We couldn't load products." with **Try again**, read out by the screen reader. Go online and click **Try again**: the products load.
4. Empty state (dev check): temporarily make `getProductsPage` return no items for `jewelery`, then select it.
   - **Expect:** "No products found" with **Clear filter**. Clicking it returns to all products. Revert the mock afterwards.
5. Scroll to the bottom of "All".
   - **Expect:** "Loading more products…" while each page loads, and "You've seen all 20 products" at the end.
6. Go offline after the first page and scroll.
   - **Expect:** the inline "Couldn't load more products." with **Try again**, and the grid stays visible. Go online and click **Try again**: loading continues.
7. Keyboard only, from the address bar.
   - **Expect:**
     - Tab shows **Skip to products** first; Enter jumps to the grid.
     - Filter chips work with the arrow keys and Space; every button can be reached.
     - The focus ring is always visible.
8. VoiceOver: change the filter, click Add to cart, and reach the end of the list.
   - **Expect:** you hear "6 products in Electronics", "Added … to cart" and "All 20 products shown".
9. Responsive sweep at 320, 375, 768, 1024 and 1440 px, plus 200% browser zoom.
   - **Expect:** no horizontal page scroll, no clipped text, tap targets of at least 44 px, and the banner in the right row.
10. Run Lighthouse (Accessibility) and axe on `/` and on `/?category=electronics`.
    - **Expect:** a score of at least 95 and no axe violations.

## Done when

- [ ] All six states from the table are implemented and reachable (scenarios 1–6).
- [ ] The DESIGN §8 checklist and the §10 definition of done are met (scenarios 7–10).
- [ ] State components live in `shared/ui` and are reused, not duplicated in each feature.
- [ ] Result: the whole SPEC §4 acceptance checklist can be demoed.
