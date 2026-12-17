# 04. Category filter

Status: done (browser demo pending)
Spec: FR-2.1, FR-2.2
Depends on: 02, 03
Docs: TECH §4.4, §4.5 · DESIGN §7 (Category filter), §8

## What it is

A row of category chips above the grid. Choosing a chip shows only that category's products, and "All" or **Clear filter** brings everything back. All of this happens without a page reload. The selected category is stored in the URL (`?category=…`), so it can be shared and survives a refresh.

## Key details

**Category state** (`features/filter-by-category/model/useCategoryParam.ts`):
```ts
useQueryState('category', parseAsString.withOptions({ history: 'replace' }))
```
- Shallow by default, so there is no reload and no server round-trip.
- Returns `{ category, setCategory, clear }`, where `clear()` is `setCategory(null)` and removes the param.
- A value not in the categories list counts as `null` ("All"), and the URL is cleaned up.

**`CategoryFilter` UI** (`features/filter-by-category/ui/CategoryFilter.tsx`):
- Built from Base UI `ToggleGroup` (single selection) and `Toggle` items: "All" followed by each category.
- Props: `{ categories: Category[] }`, where `categories` comes from the server.
- The group has `aria-label="Filter by category"`, and arrow keys move between chips (Base UI handles this).
- **Selected chip** (`data-pressed`): `primary` fill, `on-primary` text and a check icon.
- **Unselected chip:** `border-strong` outline. Chips are pills at least 44 px tall.
- **Deselecting:** clicking the selected chip again does not leave the group empty; it falls back to "All".
- **Clear filter:** a text button shown only when a category is active.
- **On mobile:** the row scrolls horizontally inside itself (`overflow-x-auto`, with a fade on the right edge). The page itself never scrolls sideways.

**Data wiring:**
- `ProductListingView` (Server Component) calls `getCategories()` and passes the result to `CategoryFilter` and to the widget.
- `ProductCatalog` reads `category` from the same hook and calls `useProductsInfiniteQuery(category)`.
- The query key changes with the category, so TanStack Query cancels the old request (`signal`) and shows cached data straight away when the user switches back.
- While a new category loads for the first time, show the skeleton grid. Do not show the old category's products.

**Result summary:**
- A line under the filter: "{total} products" or "{total} products in {Label}".
- The same text goes to the polite live region (shared with 07).
- Focus stays on the chip that was clicked.

## Technologies

| Need | Tool |
|---|---|
| URL state | nuqs `useQueryState` + `parseAsString` |
| Accessible chips | Base UI `ToggleGroup` / `Toggle` |
| Styling states | Tailwind `data-pressed:` / `data-disabled:` variants |
| Refetch per filter | TanStack Query key `['products', category]` |
| Category list | Server Component → `getCategories()` |

## User scenario (verification)

1. Open `/`.
   - **Expect:** chips "All, Electronics, Jewelery, Men's Clothing, Women's Clothing"; "All" is selected; summary "20 products".
2. Click **Electronics**.
   - **Expect:**
     - The URL becomes `/?category=electronics` with **no full reload**: the Network tab shows no document request and the scroll position is kept.
     - The grid shows only electronics, and the summary reads "6 products in Electronics".
     - **Clear filter** appears.
3. Click **Men's Clothing**.
   - **Expect:** URL `?category=men%27s+clothing` (or the encoded equivalent); 4 products.
4. Click **Clear filter**.
   - **Expect:** the param is removed from the URL, "All" is selected, 20 products are available and Clear filter disappears.
5. Click **Electronics**, then press the browser Back button.
   - **Expect:** you leave the page rather than stepping back through filters, because the history uses `replace`.
6. Open `/?category=jewelery` directly.
   - **Expect:** Jewelery is preselected and only 4 jewellery products are shown.
7. Open `/?category=shoes`.
   - **Expect:** "All" is selected, all products are shown, and the bad param is removed from the URL.
8. Switch between two categories quickly, back and forth.
   - **Expect:** no flicker of the wrong products. The second visit to a category shows instantly (from cache), and the Network tab shows cancelled requests.
9. Keyboard: Tab into the filter, use the arrow keys to move, and press Space or Enter to select.
   - **Expect:** a visible focus ring and the selection changes. The screen reader announces "6 products in Electronics".
10. At 320 px wide.
    - **Expect:** the chips scroll sideways inside their row, and the page has no horizontal scroll.

## Done when

- [ ] Scenarios 1–10 pass.
- [ ] Apply and clear work with no page reload (FR-2.2).
- [ ] The filter state's only source of truth is the URL. No duplicate `useState`.
- [ ] The feature does not import from widgets or other features (FSD).
