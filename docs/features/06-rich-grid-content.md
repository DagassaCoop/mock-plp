# 06. Rich grid content (config-driven promo banner)

Status: done (browser demo pending)
Spec: FR-4.1 – FR-4.6
Depends on: 03, 04, 05
Docs: TECH §4.7 · DESIGN §7 (Promo banner)

## What it is

A full-width content block, the **promo banner**, inserted between product rows, for example "after row 2".
- **Configuration**, not code, decides which block appears and after which row.
- The block keeps its row position on every screen size, filter and scroll state.
- A new block type (for example a section header) needs a new component, one type definition and one registry entry. The grid does not change.

## Key details

**Types** (`entities/rich-content/model/types.ts`):
```ts
type PromoBannerProps = { title: string; text: string; ctaLabel?: string };
type RichBlock = { type: 'promoBanner'; props: PromoBannerProps };   // add union members here
type RichContentSlot = { id: string; afterRow: number; block: RichBlock };
```

**Registry** (`entities/rich-content/model/registry.ts`):
```ts
const registry: { [K in RichBlock['type']]: ComponentType<Extract<RichBlock, { type: K }>['props']> } = {
  promoBanner: PromoBanner,
};
```
- The mapped type makes it a **compile error** to add a union member without a component.
- `RichBlockRenderer({ block })` looks up the component and renders it.

**`PromoBanner`** (`entities/rich-content/ui/blocks/PromoBanner.tsx`):
- Markup: `<section aria-labelledby>` with an `h2`, one line of text and an optional CTA `button`.
- Styles: `primary-subtle` background, `rounded-xl`, `p-6 md:p-8`.
- Layout: stacked on mobile; text on the left and CTA on the right from `md` up.
- The CTA has no action. It is a real `button` (DESIGN §7).

**Config** (`views/product-listing/config/richContent.ts`):
```ts
export const richContentSlots: RichContentSlot[] = [
  { id: 'holiday-promo', afterRow: 2, block: { type: 'promoBanner', props: { title: 'Holiday deals', text: 'Up to 30% off selected items.', ctaLabel: 'Shop deals' } } },
];
```
- The view passes it to `ProductCatalog` as a `slots` prop. The widget does not import the config, so the grid stays reusable.

**Layout function** (`widgets/product-catalog/lib/buildGridItems.ts`), pure and with no React:
```ts
buildGridItems({ products, slots, columns, isComplete }): GridItem[]
```
- Sort the slots by `afterRow`. For each slot, the target index is `afterRow * columns`, counted in **products** only.
- **Insert the slot if:**
  - `products.length >= target` — it goes exactly after row `afterRow`; or
  - `isComplete` and `products.length < target` — the **short list rule**: it goes at the end, after the last partial row.
- **Otherwise** (more pages are still coming), do not insert it yet. This prevents the banner from jumping while pages load.
- Several slots work: product indexes are counted without earlier inserts, and each rich item spans its own row.
- Keys: `rich-${slot.id}` and `product-${id}`.

**Grid rendering:**
- `ProductGrid` maps `GridItem.kind`: a `product` item renders the tile, and a `rich` item renders `<li class="col-span-full">` containing `<RichBlockRenderer>`.
- No other grid change is needed, and the grid **never** reads the config.

**Responsive:**
- `columns` comes from `useColumnCount()` (03), so "after row 2" means after 8 products on desktop, 6 on tablet and 4 on mobile.
- Resizing recalculates the position instantly through `useMemo([products, slots, columns, isComplete])`.

## Technologies

| Need | Tool |
|---|---|
| Type-safe block variants | TS discriminated union + mapped-type registry |
| Placement | Pure function `buildGridItems` (easy to unit-test) |
| Full-width row | CSS Grid `col-span-full` (Tailwind) |
| Config | Local TS file in the view layer |

## User scenario (verification)

Config: `afterRow: 2`, page size 6.

1. Desktop (4 columns), filter "All". Open `/` and scroll.
   - **Expect:**
     - After the second page loads (12 products), the banner appears full-width **directly after the 8th product** (end of row 2).
     - Rows 3+ continue below it, and the banner does not move as more pages load.
2. Resize to 800 px (3 columns).
   - **Expect:** the banner moves to after the 6th product and still sits after row 2.
   - At 375 px (2 columns), it moves to after the 4th product.
3. Mobile (2 columns), fresh load.
   - **Expect:** the banner is visible after the first page (6 ≥ 4) and sits between rows 2 and 3.
4. Filter **Electronics** (6 products) on desktop.
   - **Expect:** 1.5 rows, which is fewer than 2, so the short list rule applies: the banner is shown **at the end**, after the last product.
5. Filter **Women's Clothing** (6 products) on mobile.
   - **Expect:** 3 rows; the banner sits after the 4th product, with 2 more products below it.
6. Clear the filter.
   - **Expect:** the banner returns to its normal position after row 2, with no duplicate banner.
7. Change the config to `afterRow: 1` and save (hot reload).
   - **Expect:** the banner moves to after row 1 with **no change** to `ProductGrid`, `ProductCatalog` or `buildGridItems`.
8. Add a second slot, `{ id: 'promo-2', afterRow: 4, … }`.
   - **Expect:** two banners in the right places; both survive filtering and scrolling.
9. Extensibility check (read the code, don't build it): adding `sectionHeader` needs only:
   - a union member in `types.ts`;
   - a `SectionHeader.tsx` component;
   - one registry line.

   Leaving out the registry line causes a TypeScript error.
10. VoiceOver / headings.
    - **Expect:** the banner is announced as a section with its `h2`, in reading order between the product rows; its CTA can be reached with Tab.

## Done when

- [ ] Scenarios 1–10 pass.
- [ ] Position and type come only from the config (FR-4.2, FR-4.3).
- [ ] Works with responsive columns, filtering and infinite scroll (FR-4.4).
- [ ] A new type needs only a union member, a component and a registry entry, enforced by types (FR-4.5).
- [ ] `buildGridItems` is pure, with no React imports.
