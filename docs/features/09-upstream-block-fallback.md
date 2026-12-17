# 09. Fallback snapshot when Cloudflare blocks the upstream

Status: in progress
Spec: QR-4 (reliability), FR-3.2

## Goal
On Vercel, `fakestoreapi.com` answers server requests with a Cloudflare bot challenge (`cf-mitigated` header), so `/api/products` returned 502 and the page had no products. When that specific block happens, serve a bundled snapshot of the same data instead.

## Scope
- In: bundled snapshot of `/products` and `/products/categories`; fallback only when the response carries the `cf-mitigated` header; a server log line for the fallback and for every other upstream failure.
- Out: bypassing the challenge (no User-Agent spoofing or similar); fallback for other failures (timeouts, 5xx, invalid JSON still return 502 and show the error state); client-side fetching.

## Design
- `src/shared/api/snapshot/products.json`, `categories.json`: copies of the upstream responses taken on 2026-12-17 (20 products, 4 categories). Server-only, imported by `fakeStore.ts` only.
- `src/shared/api/fakeStore.ts`: `fetchUpstream(path, fallback)`. If `response.headers.has('cf-mitigated')`, log a warning and return `fallback()`. `fetchProductsByCategory` falls back to the snapshot filtered by category.
- Every consumer (Route Handler, server prefetch, categories) goes through this client, so nothing else changes. See TECH §2 and §3.

## Acceptance
- [ ] A response with `cf-mitigated` makes all three client functions return snapshot data.
- [ ] Other upstream failures still throw `UpstreamError` (502 from the route) and are logged with status.
- [ ] Locally (no block) data still comes from the live API.
- [ ] On Vercel `/api/products?cursor=0&limit=6` returns 200 with 6 items; the category filter works.
- [ ] tsc, lint, build pass.

## Notes
- The challenge was seen on HEAD requests from a local machine too (`cf-mitigated: challenge`), and the deployed route returned 502 while a local GET returned 200. The exact status on Vercel was not seen (no access to its logs); the new log line records it.
- Fake Store data is static, so the snapshot matches the live data; refresh it by re-downloading both endpoints.
- Product images still load from `fakestoreapi.com/img` through the Next image optimizer, which was not blocked (checked: 200).
