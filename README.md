# JB Hi-Fi storefront — Playwright + TypeScript test suite

![tests](https://github.com/Cappy/jbhifi-playwright-tests/actions/workflows/tests.yml/badge.svg)

A portfolio test-automation project: UI and API tests against the public
[jbhifi.com.au](https://www.jbhifi.com.au) storefront, written with Playwright and TypeScript.

> Independent learning project.
> Tests are read-only apart from a guest cart: no accounts, no checkout, no orders.

## What is covered

| Area           | Scenario                                                    | Layer    | Tag           |
| -------------- | ----------------------------------------------------------- | -------- | ------------- |
| Home           | Header, search box and main navigation render               | UI       | `@smoke`      |
| Home           | New visitor has an empty cart (UI badge + API)              | UI + API | `@smoke`      |
| Search         | Header search → results page with relevant top hit          | UI       | `@smoke`      |
| Search         | Quick-search suggestions + "View all results"               | UI       | `@regression` |
| Search         | Sort by price low→high / high→low                           | UI       | `@regression` |
| Search         | Brand facet narrows results to that brand                   | UI       | `@regression` |
| Product page   | Title, breadcrumbs, enabled "Add to cart"                   | UI       | `@smoke`      |
| Product page   | UI price equals storefront API price                        | UI + API | `@regression` |
| Cart           | Add from product page → slide-out, badge, API cart          | UI + API | `@smoke`      |
| Cart           | Item seeded via API → cart page, subtotal                   | API → UI | `@regression` |
| Cart           | Change quantity → subtotal recalculated                     | API → UI | `@regression` |
| Cart           | Remove only item → empty state                              | API → UI | `@regression` |
| Storefront API | `GET /products/{handle}.js` schema + 404 for unknown handle | API      | mixed         |
| Storefront API | Cart lifecycle add → read → clear; 422 for unknown variant  | API      | mixed         |

## Stack

- **Playwright Test** (TypeScript, `strict` + `noUncheckedIndexedAccess`)
- **zod** for API response contracts
- **ESLint** (`typescript-eslint` strict type-checked + `eslint-plugin-playwright`) and **Prettier**
- **GitHub Actions**: lint/typecheck on every push, `@smoke` on push/PR, full regression weekly and on demand

## Project structure

```
src/
  api/StorefrontClient.ts   typed client for Shopify's public Ajax API (/products/*.js, /cart*.js)
  components/               Header, ProductCard — UI parts shared across pages
  pages/                    Page Objects: Home, SearchResults, Product, Cart
  fixtures/index.ts         test.extend: page objects, API clients, third-party blocking
  schemas/                  zod schemas for product and cart payloads
  data/                     reference test data (known product, search terms)
  utils/                    price parsing, network blocking
tests/
  web/                      UI tests (project "web-chromium")
  api/                      API-only tests, no browser (project "api")
```

## Running locally

```bash
npm ci
npx playwright install chromium
cp .env.example .env        # optional

npm test                    # everything
npm run test:smoke          # @smoke only
npm run test:api            # API project only (fast, no browser)
npm run test:headed         # watch the UI tests run
npm run report              # open the last HTML report
```

## Design decisions

- **Locators**: `data-testid` attributes the site already ships (`add-to-cart-button`,
  `cart-subtotal-price`…) first, then roles/placeholders. CSS classes are used only for the
  Algolia InstantSearch facets (`ais-RefinementList-*`), whose class names are a stable public API
  of that library.
- **Arrange via API, assert via UI**: cart tests seed the cart with `POST /cart/add.js` through
  `page.request`, which shares cookies with the browser context, so the UI shows the same cart.
  Faster and less flaky than clicking through search → product → add.
- **UI ↔ API consistency checks**: price on the product page vs `price` from the API; cart badge vs
  `/cart.js`.
- **Isolation**: every test gets a fresh browser context (own guest cart), so tests run in parallel
  with no clean-up.
- **Third-party noise**: analytics, ads and session-replay hosts are blocked with `context.route`
  (switch off with `BLOCK_THIRD_PARTY=false`).
- **Live data**: assertions avoid exact catalogue numbers (result counts, prices) and compare
  relative values instead. The reference product lives in `src/data/products.ts`.

## Testing a live production site responsibly

- Read-only flows plus a guest cart; nothing beyond the cart page.
- Low concurrency (2 workers in CI), smoke on push, full regression only weekly.
- No load or performance testing against production.
- No bot-protection bypassing: if the site starts blocking automated browsers, the suite fails
  loudly instead of working around it.
