# Stockroom — Inventory Management System

A student prototype (CSE 220, Software Engineering) built with React + Vite. Ten modules, two roles,
NPR currency, browser-local persistence — no backend.

**Authors:** Bipin Ghimire and Dipen Thapa · CSE 220, Software Engineering.

## Features

- Role-based sign-in with route guards (admin vs staff) and access-denied handling for direct URLs.
- Admin dashboard with live KPIs: stock value, product count, low-stock alerts, recent activity.
- Product catalogue: add, update and retire products (admin-only), with category, price, quantity and minimum-stock threshold.
- Low-stock view driven by the strict `quantity < minimumStock` rule, with editable thresholds.
- Stock-in and stock-out movements that adjust quantities with validation.
- Purchases recorded as orders ("Recorded – Awaiting Receipt"); received stock arrives via Stock-In.
- Sales with automatic stock deduction and a printable receipt (unique number, date, product, qty, unit price, total).
- Reports with date-range validation and CSV download plus print view.
- Staff see a read-only catalogue when picking products for stock-in, stock-out, purchases and sales.
- Light/dark theme; all state persists in the browser between sessions.

## Technology stack

| Layer      | Choice                                              |
| ---------- | --------------------------------------------------- |
| Framework  | React 18 (function components, hooks)              |
| Build tool | Vite                                                |
| Routing    | React Router v7                                     |
| Styling    | Tailwind CSS (custom design tokens, dark mode)      |
| Charts     | Recharts                                            |
| State      | React context + reducer, persisted to `localStorage`|
| Testing    | Vitest + React Testing Library (jsdom)              |

No backend: the prototype runs entirely in the browser and persists under the `stockroom.state.v1`
localStorage key. Reset the data any time from Tools → Test data.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # Vitest, 80 acceptance steps
npm run build      # production bundle in dist/
```

## Demo accounts

| Role  | Email                  | Password  |
| ----- | ---------------------- | --------- |
| Admin | admin@inventory.demo   | Admin123  |
| Staff | staff@inventory.demo   | Staff123  |

## Roles and routes

- **Admin** — dashboard, products (add/update/retire), low-stock thresholds, reports (CSV + print).
- **Staff** — dashboard, stock-in, stock-out, purchases, sales with printable receipts, and a
  read-only catalogue used to pick products.

Staff get read-only product information where the workflows need it (product selection in stock-in,
stock-out, purchases and sales); adding and updating products is admin-only. Route guards cover
direct URL entry — unauthorised roles see an access-denied page.

## Domain rules (`src/lib/ims.js`)

- Low stock is strict: `quantity < minimumStock`.
- Purchases only record an order ("Recorded – Awaiting Receipt"); stock arrives via Stock-In.
- Sales deduct stock once and produce a receipt (unique number, date, product, qty, unit price, total).
- Quantities must be positive integers; prices cannot be negative; report date ranges reject missing,
  invalid, or start-after-end values.
- All money is formatted as `NPR 450.00`.

State persists in `localStorage` under `stockroom.state.v1`; reset it from Tools → Test data.

## Structure

```
src/lib/ims.js        domain rules and reducers
src/lib/data.js       seed data and demo accounts
src/context/          store provider (auth, catalogue, movements, theme)
src/components/       layout, shell, UI kit, receipt, charts
src/pages/            one file per screen
tests/                Vitest + React Testing Library, TC01–TC10 (80 steps)
```

## Testing

`tests/acceptance.test.jsx` walks the ten test cases from the course worksheet (TC01–TC10) —
positive and negative paths per module, each scenario seeded independently and resettable.
Run `npm test`.

Latest verified run: **80/80 tests passed** (`npx vitest run`, exit 0), and `npm run build`
completes cleanly.

## Prototype limitations

This is a student prototype, not a production system:

- **No backend or database.** All data lives in one browser's `localStorage`; clearing site data
  wipes it, and nothing syncs between devices or users.
- **Demo authentication.** Credentials are hard-coded seed data with plain-text passwords; there is
  no registration, password reset or session expiry. Do not reuse these passwords anywhere real.
- **Single-user, single-device.** No concurrency control, audit trail beyond in-app activity, or
  multi-branch inventory.
- **No real payments or suppliers.** Purchases and sales are records only; no invoicing, tax or
  payment gateway integration.
- **Receipts and reports are print/CSV only.** No PDF generation or email delivery.
- **Currency is fixed to NPR** with two-decimal formatting; no multi-currency support.
