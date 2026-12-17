# 03. Product grid and tiles

Status: done (browser demo pending)
Spec: FR-1.1, FR-1.2, FR-1.3, QR-2, QR-4
Depends on: 01, 02
Docs: TECH §4.3, §4.7 (columns), §5 · DESIGN §4, §6, §7 (tile, Add to Cart)

## What it is

The main view of the PLP: a responsive grid of reusable product tiles. Each tile shows:
- image;
- title;
- customer rating;
- price;
- an **Add to Cart** button.

This feature shows the **first page** of products only. Filtering (04), more pages (05) and banners (06) build on this grid.

## Key details

**`ProductTile`** (`entities/product/ui/ProductTile.tsx`):
- A presentational, reusable component with props `{ product: ProductCard; actions?: ReactNode }`.
- `<article>` layout as a flex column, in the order image → `h3` title (`line-clamp-2`) → `Rating` → price → `actions` (pinned to the bottom with `mt-auto`).
- **Image:** `next/image` in an `aspect-square` well on `surface-muted`, with `object-contain` and padding.
  - `alt = title`.
  - `sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw"`.
  - Only the first row gets `priority`.
- **Price:** `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })`, with `tabular-nums`.
- The tile knows nothing about the cart. It renders whatever is passed into the `actions` slot.

**`Rating`** (`entities/product/ui/Rating.tsx`):
- 5 SVG stars, filled in proportion to the rate (partial fill for the fraction), in the `rating` colour, with `aria-hidden`.
- Visible text: `3.9` and `(120)`.
- The wrapper has `role="img"` and `aria-label="Rated 3.9 out of 5, 120 reviews"`.

**`AddToCartButton`** (`features/add-to-cart/ui/AddToCartButton.tsx`):
- Props `{ productTitle: string }`.
- Full width, `primary` style, at least 44 px tall.
- `aria-label="Add {title} to cart"`.
- **On click:** shows "Added ✓" for ~1.5 s and announces it politely. Nothing is stored (DESIGN §7).

**`ProductGrid`** (`widgets/product-catalog/ui/ProductGrid.tsx`):
- Renders `GridItem[]` (only the `product` kind at this stage) as `<ul role="list">` with `<li>` items.
- Grid styles: `grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 lg:gap-6` (`GRID_COLUMNS_CLASS`, changed in feature 08 / D19).
- The `GridItem` type and the `buildGridItems` function are created now, returning products only. Feature 06 extends them **without touching the grid component**.

**`useColumnCount`** (`widgets/product-catalog/model/useColumnCount.ts`):
- Reads the breakpoint table in `config/grid.ts`: `[{ minWidth: 1024, columns: 4 }, { minWidth: 640, columns: 3 }, { minWidth: 0, columns: 2 }]`.
- Uses `matchMedia` and listens for changes.
- On the server and during hydration it returns `null` (feature 08); rich items are added once the real column count is known.

**`ProductCatalog`** (`widgets/product-catalog/ui/ProductCatalog.tsx`, `'use client'`):
- Calls `useProductsInfiniteQuery(null)` and renders the first page.
- Composes `ProductTile` with `actions={<AddToCartButton … />}`.
- Initial loading shows skeleton tiles; error and empty states can be simple placeholders now (finished in 07).

**`ProductListingView`** (`views/product-listing/ui/ProductListingView.tsx`): renders the page `header` (`h1` "Products"), then `main` containing `ProductCatalog`. `app/page.tsx` renders this view.

## Technologies

| Need | Tool |
|---|---|
| Layout | CSS Grid via Tailwind v4 breakpoint classes |
| Images | `next/image` (remote pattern from 01) |
| Data | TanStack Query `useInfiniteQuery` (first page only here) |
| Responsive columns | `matchMedia` hook + shared breakpoint table |
| Composition | FSD slot pattern: entity tile + feature button, joined in the widget |

## User scenario (verification)

1. Open `/` on desktop, 1440 px wide.
   - **Expect:** skeleton tiles first, then the first page of products in **4 columns**.
2. Look at any tile.
   - **Expect:** square image area, title of at most 2 lines, stars with `3.9 (120)`-style text, a price like `$109.95` and a blue **Add to cart** button. All tiles in a row have equal height, and the buttons are aligned at the bottom.
3. Resize to 800 px, then 375 px, then 320 px.
   - **Expect:** 3 columns, then 2, then 2.
   - No horizontal page scroll at 320 px.
   - Images never stretch.
4. Click **Add to cart**.
   - **Expect:** the label changes to "Added ✓" for about 1.5 s, then back. Nothing else changes and no request is sent.
5. Press Tab through the page.
   - **Expect:** focus moves from button to button in visual order with a visible focus ring. Images are not tab stops.
6. VoiceOver on a tile.
   - **Expect:** it reads the title heading, "Rated 3.9 out of 5, 120 reviews", the price, and "Add {title} to cart, button".
7. Throttle the network to "Slow 3G" and reload.
   - **Expect:** a skeleton grid with the same shape as the real one; no layout jump when the images arrive.

## Done when

- [ ] Scenarios 1–7 pass.
- [ ] `ProductTile` has no cart, data-fetching or grid knowledge (it is reusable).
- [ ] `ProductGrid` renders `GridItem[]` and has no product-specific branching beyond `kind`.
- [ ] The column table lives in one file and matches DESIGN §6.
