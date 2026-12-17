# Features

One file per feature: `NN-short-name.md` (for example `01-product-grid.md`).
Write the file before implementing, then keep its status current. Link back to SPEC requirement ids.

## Template

```md
# NN. Feature name

Status: planned | in progress | done
Spec: FR-x.y, QR-z

## Goal
One or two sentences.

## Scope
- In:
- Out:

## Design
FSD placement (layer/slice/segment), components, hooks, data flow, types.
Link to TECH.md sections instead of repeating them.

## Acceptance
- [ ] Checkable criteria (taken from SPEC §4 where possible)

## Notes
Edge cases, trade-offs, follow-ups.
```

## Index

Listed in build order. Work runs in parallel waves (TECH §8): Wave 0 = 01 + skeletons of every module; Wave 1 = tracks A (data), B (ui), C (grid) in parallel; Wave 2 = integration (ProductCatalog, view, states) + README. Features 03–07 are split across the tracks by file ownership. Each file has: what it is, key details, technologies, a step-by-step user scenario for checking it, and "done when" criteria.

| # | Feature | FSD slices | Spec | Depends on | Status |
|---|---|---|---|---|---|
| 01 | [Project foundation](./01-project-foundation.md) | root `app/`, `src/app`, `src/shared` | QR-2, QR-3 | — | done |
| 02 | [Products API (Route Handler)](./02-products-api.md) | `shared/api`, `entities/product`, `entities/category`, `app/api/products` | FR-3.2, FR-3.3, QR-4 | 01 | done |
| 03 | [Product grid and tiles](./03-product-grid-and-tiles.md) | `entities/product`, `features/add-to-cart`, `widgets/product-catalog`, `views/product-listing` | FR-1 | 01, 02 | done |
| 04 | [Category filter](./04-category-filter.md) | `features/filter-by-category` | FR-2 | 02, 03 | done |
| 05 | [Infinite scroll](./05-infinite-scroll.md) | `shared/lib`, `entities/product`, `widgets/product-catalog` | FR-3 | 02–04 | done |
| 06 | [Rich grid content](./06-rich-grid-content.md) | `entities/rich-content`, `widgets/product-catalog`, `views/product-listing/config` | FR-4 | 03–05 | done |
| 07 | [UI states and accessibility](./07-ui-states-and-accessibility.md) | `shared/ui`, `widgets/product-catalog` | QR-1, QR-2 | 03–06 | done |
| 08 | [Layout stability, paging pace and tile motion](./08-layout-stability-and-motion.md) | `widgets/product-catalog`, `shared/lib`, `src/app/styles` | FR-1, FR-2.2, FR-3.1, FR-4.4 | 03–07 | done |
| 09 | [Fallback snapshot when Cloudflare blocks the upstream](./09-upstream-block-fallback.md) | `shared/api` | QR-4, FR-3.2 | 02 | in progress |
