# Design Guidelines

Rules for building the PLP UI: user-friendly, accessible, works on every screen size, **light theme only**.
Implementation details (stack, FSD placement) are in [TECH.md](./TECH.md). Requirements are in [SPEC.md](./SPEC.md).

## 1. Principles

1. **Products first.** The image, title and price are the most visible things on a tile. Everything else supports them.
2. **Simple and calm.** Neutral surfaces, one accent colour, little decoration. Visual polish matters less than clarity (SPEC §1).
3. **Always tell the user what is happening.** Every async step has a visible state: loading, loading more, empty, error, end of results.
4. **Accessible by default.** Target **WCAG 2.2 AA**. Accessibility is part of "done", not an extra.
5. **Mobile first.** Design for 320 px wide first, then add columns as space allows.
6. **Consistent.** Use only the tokens below; no one-off colours, sizes or spacing.

## 2. Theme: light only

- There is a single light theme. Do not use `dark:` variants or `prefers-color-scheme: dark` styles.
- Set `color-scheme: light` on `:root` (and `<meta name="color-scheme" content="light">`), so browser controls and scrollbars stay light even when the OS is dark.
- Define the tokens in Tailwind v4 `@theme` in `src/app/styles/globals.css`, and use them through utilities such as `bg-surface`, `text-fg-muted` and `border-border`.

## 3. Colour tokens

Contrast ratios are measured against white (`#FFFFFF`) and against `surface-muted` (`#F5F5F5`).

| Token | Hex | Use | Contrast vs white / muted |
|---|---|---|---|
| `surface` | `#FFFFFF` | Page and tile background | — |
| `surface-muted` | `#F5F5F5` | Image well, skeletons, filter bar | — |
| `fg` | `#171717` | Main text, titles, price | 17.9 / 16.4 |
| `fg-muted` | `#525252` | Secondary text (review count, captions) | 7.8 / 7.2 |
| `border` | `#E5E5E5` | Decorative dividers and tile outline only | 1.3 (decorative) |
| `border-strong` | `#737373` | Outlines of interactive controls (unselected filter chips) | 4.7 / 4.4 |
| `primary` | `#1D4ED8` | Main actions, selected chip, links | 6.7 / 6.2 |
| `primary-hover` | `#1E40AF` | Hover and pressed state of primary | 8.7 / 8.0 |
| `on-primary` | `#FFFFFF` | Text on `primary` | 6.7 |
| `primary-subtle` | `#EFF6FF` | Promo banner background | `fg` on it: 16.5 |
| `focus` | `#2563EB` | Focus ring | 5.2 / 4.7 |
| `rating` | `#B45309` | Filled rating stars | 5.0 / 4.6 |
| `danger` | `#B91C1C` | Error text and icons | 6.5 / 5.9 |
| `success` | `#15803D` | Reserved (for example, "Added" feedback) | 5.0 / 4.6 |

Rules:
- **Contrast minimums:**
  - Normal text needs **≥ 4.5:1**.
  - Large text (≥ 24 px, or ≥ 18.66 px bold) and the edges of interactive controls need **≥ 3:1**.
  - Every pair in the table meets these.
- **Never use colour alone to convey meaning:**
  - The selected filter chip also changes its fill and shows a check icon.
  - Errors also have an icon and a text label.
- The `border` token is too light for the outlines of controls. Use `border-strong` there.

## 4. Typography

- **Font:** system UI stack (Tailwind `font-sans`). No web font, so there is no layout shift and no extra request.
- **Units:** sizes in `rem`, so the text follows the user's browser font size.

| Role | Tailwind | Size / line height | Weight |
|---|---|---|---|
| Page title (`h1`) | `text-2xl md:text-3xl` | 24/32 → 30/36 | 700 |
| Section / banner title (`h2`) | `text-xl md:text-2xl` | 20/28 → 24/32 | 700 |
| Tile title (`h3`) | `text-sm md:text-base` | 14/20 → 16/24 | 500 |
| Price | `text-base md:text-lg` | 16/24 → 18/28 | 700 |
| Body / buttons | `text-sm` / `text-base` | 14/20, 16/24 | 400 / 600 |
| Caption (review count) | `text-xs` / `text-sm` | 12/16, 14/20 | 400 |

- Tile titles are clamped to **2 lines** with `line-clamp-2`. The full title stays available in the image `alt` and in the accessible name of the tile heading.
- Prices are formatted with `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })`, never by joining a string.
- Use `tabular-nums` for prices and counts, so numbers line up across tiles.

## 5. Spacing, shape, elevation

- **Spacing:** use the Tailwind 4 px scale only.
  - Common steps are `1, 2, 3, 4, 6, 8, 12`.
  - Grid gap: `gap-3` on mobile and `gap-4 md:gap-6` on larger screens.
  - Page padding: `px-4 md:px-6 lg:px-8`.
- **Radius:**
  - Tiles and the banner: `rounded-xl`.
  - Buttons: `rounded-lg`.
  - Filter chips: `rounded-full`.
- **Elevation:**
  - Tiles are flat with a `border` outline.
  - On hover (pointer devices only), add `shadow-md`.
  - No heavy shadows.

## 6. Layout and breakpoints

- **Page container:** `mx-auto max-w-7xl` (1280 px).
- **Page structure:** header (title + result count), then the filter bar, then the grid, then the status area (loading more / end of results / error).
- **Grid columns** must match `widgets/product-catalog/config/grid.ts`. This one table drives both the CSS and the banner insertion math (TECH §4.7):

| Viewport | Tailwind | Columns |
|---|---|---|
| < 640 px | base | 2 |
| 640–1023 px | `sm`, `md` | 3 |
| ≥ 1024 px | `lg`+ | 4 |

- **Small screens:** works from **320 px** wide with no horizontal page scroll.
  - On narrow screens, the filter bar scrolls horizontally inside itself.
  - The bar has a fade at its edge to show there is more.
- **Zoom:** content reflows at **400% zoom** (WCAG 1.4.10) and stays usable at 200% text size. Never give text containers fixed heights.
- **Equal tile heights in a row:** tiles are flex columns, and the Add to Cart button is pinned to the bottom with `mt-auto`.
- **Images:** fixed `aspect-square` image area, so there is no layout shift.
  - Use `object-contain` with padding on `surface-muted`, because Fake Store images have mixed shapes.
  - Use `next/image` with `sizes` that match the columns: `(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw`.

## 7. Components

### Product tile (`entities/product`)
- **Order, top to bottom:** image → title → rating → price → Add to Cart.
- **Markup:** `<article>` with an `h3` title.
  - The image `alt` is the product title.
  - The image is not a separate tab stop, because there is no product page.
- **Rating:**
  - 5 stars rendered as an SVG group with `aria-hidden`.
  - Next to the stars: visible text `3.9` and `(120)`.
  - Accessible label on the group: "Rated 3.9 out of 5, 120 reviews".
- **Whole tile:** not clickable. Only the button is interactive. This avoids nested interactive elements.

### Add to Cart button (`features/add-to-cart`)
- Full width inside the tile; `primary` fill with `on-primary` text; minimum height **44 px**.
- Accessible name includes the product and starts with the visible text (WCAG 2.5.3 Label in Name): visible "Add to cart" followed by visually hidden ": {title}", so the name is "Add to cart: {title}". No `aria-label`.
- The button has no cart logic. On click it shows a short "Added" state (≈1.5 s, with a check icon and `success` colour) and announces it through a polite live region. The user gets feedback, but no state is stored.

### Category filter (`features/filter-by-category`)
- Base UI `ToggleGroup` with one `Toggle` per category plus **"All"**. Single selection; it has `aria-label="Filter by category"`.
- Chips are labelled in Title Case (for example "Men's Clothing"), while the URL keeps the raw API value.
- **Chip states:**

| State | Style |
|---|---|
| Unselected | `border-strong` outline, `fg` text |
| Selected (`data-pressed`) | `primary` fill, `on-primary` text, check icon |
| Hover | `surface-muted` background |
| Focus-visible | Focus ring (see §8) |

- A **Clear filter** text button appears next to the chips only when a filter is active. It does the same as "All".
- Each chip is at least **44 px** tall, with at least 8 px between chips.

### Promo banner (`entities/rich-content`)
- Spans the full grid width (`col-span-full`), on a `primary-subtle` background with `rounded-xl` and `p-6 md:p-8`.
- **Content:**
  - `h2` title.
  - One line of supporting text.
  - Optional single CTA.
  - A non-functional CTA is rendered as a `button`, never as `a href="#"`.
- **Layout:**
  - Mobile: content is stacked.
  - From `md` up: text on the left, CTA on the right.
- **Markup:**
  - Use `<section aria-labelledby>` so screen-reader users can recognise the banner as a separate block in the product list.
  - Decorative images get `alt=""`.

### States
| State | Design |
|---|---|
| Initial loading | Skeleton tiles shaped like the real tile, in the real column count (for example 2 rows). Gentle `animate-pulse` that turns off under reduced motion. The grid has `aria-busy="true"` |
| Loading more | Spinner + "Loading more products…" below the grid, inside a polite live region |
| Empty | Centred icon, "No products found", short hint, **Clear filter** button |
| Error | `danger` icon, plain-language message ("We couldn't load products."), **Try again** button. No raw error text |
| End of results | Muted text: "You've seen all {n} products" |

## 8. Accessibility checklist (WCAG 2.2 AA)

**Structure**
- `<html lang="en">`; one `h1` per page; headings in order (h1 → h2 banner → h3 tiles).
- Landmarks: `header`, `main`. The filter sits in a `nav` or a labelled `section`.
- A **"Skip to products"** link is the first focusable element and becomes visible when focused.
- The product grid is a list: `<ul role="list">` with `<li>` items. The banner is a `<li>` that contains a `<section>`.

**Keyboard and focus**
- Every control can be reached with Tab and used with Enter or Space. Arrow keys move between filter chips (Base UI handles this).
- **Focus ring** on every interactive element: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus`. Never remove the outline without replacing it.
- Changing the filter does not move focus. The result count is announced instead.
- Infinite scroll must never trap focus or reorder items above the focused one. New items are only added after it.
- Focus order follows the visual order. Never use positive `tabindex`.

**Announcements** (one shared `aria-live="polite"` region)
- After a filter change: "{n} products in {category}".
- While loading more: "Loading more products".
- At the end: "All {n} products shown".
- On error: `role="alert"` on the error message.

**Targets and input**
- Interactive targets are at least **44 × 44 px** (stricter than the WCAG 2.5.8 minimum of 24 px).
- Hover styles go only behind `@media (hover: hover)` (Tailwind v4 `hover:` already does this). Nothing depends on hover alone.

**Motion**
- Transitions ≤ 200 ms, on `opacity`, `transform`, `box-shadow` and `colors` only.
- Respect `prefers-reduced-motion`: use `motion-safe:` for animations, and turn off skeleton pulse and smooth scrolling.

**Media and content**
- Every product image has an `alt`. Decorative images and icons have `alt=""` or `aria-hidden="true"`.
- Icon-only buttons need an `aria-label`.
- Text uses sentence case; no ALL CAPS for long text.

## 9. Writing (UI copy)

- Plain, short, friendly. Speak to the user ("You've seen all products"), not about the system.
- Buttons are verbs: "Add to cart", "Clear filter", "Try again".
- Errors say what happened and what to do next. No codes, no blame.
- US English, sentence case, numbers as digits.

## 10. Definition of done for UI work

- [ ] Uses only the tokens from §3–§5; no `dark:` classes.
- [ ] Checked at 320, 375, 768, 1024 and 1440 px wide; no horizontal page scroll.
- [ ] Every flow works with the keyboard alone, and the focus ring is always visible.
- [ ] Screen reader smoke test (VoiceOver): tiles, rating, filter, banner and status messages read correctly.
- [ ] Lighthouse accessibility score ≥ 95; no axe violations (browser extension).
- [ ] Usable at 200% zoom, and reduced motion is respected.
