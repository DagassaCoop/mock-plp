# Product Spec — Mock E-commerce Product Listing Page (PLP)

Source: take-home assignment (agentic AI development). This file is the source of truth for **what** to build.
For **how**, see [TECH.md](./TECH.md). For status, see [PROGRESS.md](./PROGRESS.md).

## 1. Context and constraints

| Item | Value |
|---|---|
| Goal | Build a functional, maintainable, extensible PLP, using agentic AI tools |
| Evaluated on | What is built **and** how it is built (process with AI tooling) |
| Timebox | 45 minutes target, 60 minutes hard max (including demo) |
| Stack | Next.js, React, TypeScript (required) |
| Data source | [Fake Store API](https://fakestoreapi.com) |
| Visual design | Keep it simple. Functionality, architecture and usability come before visual polish |
| Out of scope | Cart functionality, production-grade optimization, comprehensive automated tests |

## 2. Functional requirements

### FR-1. Product grid and tiles
- FR-1.1 Responsive product grid that adapts to desktop and mobile widths.
- FR-1.2 Reusable `ProductTile` component showing: image, title, price, customer rating, **Add to Cart** button.
- FR-1.3 Add to Cart is visual only (no cart state or logic required).

### FR-2. Filtering
- FR-2.1 At least one working filter. Chosen: **product category**.
- FR-2.2 Apply and clear the filter without a full page reload.

### FR-3. Infinite scrolling
- FR-3.1 Show more products progressively as the user scrolls.
- FR-3.2 Never render duplicate products.
- FR-3.3 Stop loading once every matching product is shown.

### FR-4. Rich product grid
- FR-4.1 Insert a full-width content component (for example, a promo banner or section header) inside the product grid.
- FR-4.2 Component **type** and **insertion row** come from configuration. Example: a banner after product row 2, then more product rows.
- FR-4.3 Changing the insertion position must not require changes to the core grid rendering logic.
- FR-4.4 Must work together with the responsive layout, filtering and infinite scrolling.
- FR-4.5 Adding a new component type must need only minimal changes (new component + registry entry).
- FR-4.6 One rich component type is enough. A local config file is enough (no CMS).

## 3. Quality requirements

- QR-1 Basic **loading**, **empty** and **error** states (initial load and "load more").
- QR-2 Clean, reusable, maintainable components.
- QR-3 Sensible TypeScript usage: typed API models, discriminated unions for grid items, no `any`.
- QR-4 Efficient data fetching and rendering: no redundant requests, stable keys, optimized images.

## 4. Acceptance checklist (demo script)

- [ ] Grid shows 1–2 columns on mobile and 3–4 on desktop; resizing the window reflows it.
- [ ] Each tile shows image, title, price, rating and an Add to Cart button.
- [ ] Choosing a category filters the grid with no full reload; "All" / Clear resets it.
- [ ] Scrolling to the bottom loads the next batch; a loading indicator is shown while it loads.
- [ ] No duplicate products appear (check by id) after many scrolls or filter switches.
- [ ] Loading stops at the end and an "end of results" state is shown.
- [ ] A promo banner spans the full grid width after row N (N from config).
- [ ] Changing N or the component type in config moves or changes the banner with no grid code changes.
- [ ] The banner stays after row N at every breakpoint, after filtering and while scrolling.
- [ ] If fewer than N rows match, the banner is handled predictably (rule defined in TECH.md).
- [ ] The empty state is shown when a filter matches nothing; the error state has a Retry action.

## 5. Deliverables

- Working Next.js app runnable with `npm install && npm run dev`.
- README with setup, architecture overview, key decisions and how AI tooling was used.
- Short live demo walking through the acceptance checklist.
