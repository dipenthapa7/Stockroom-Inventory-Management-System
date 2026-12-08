# SPEC — Stockroom Inventory Management System

Implementation specification for the CSE 220 prototype. The authoritative inputs are the two pasted
requirement notes, the Word report and the Excel test workbook from the course; this file records how
each requirement maps to the code.

## Stack

React 18 + Vite · Tailwind CSS · Lucide icons · Recharts · React Router · Vitest + React Testing
Library. No backend: state persists in `localStorage` under `stockroom.state.v1`.

## Page map

| Route                  | Screen                          | Access        |
| ---------------------- | ------------------------------- | ------------- |
| `/` , `/login`         | Landing + role chooser          | public        |
| `/login/admin`         | Admin sign-in                   | public        |
| `/login/staff`         | Staff sign-in                   | public        |
| `/admin/dashboard`     | KPIs, charts, low-stock summary | admin         |
| `/admin/products`      | Product CRUD table + search     | admin         |
| `/admin/low-stock`     | Strict low-stock alerts         | admin         |
| `/admin/reports`       | Date-filtered reports, CSV, print | admin       |
| `/staff/dashboard`     | Staff overview                  | staff         |
| `/staff/catalogue`     | Read-only product catalogue     | staff         |
| `/staff/stock-in`      | Receive stock                   | staff         |
| `/staff/stock-out`     | Issue stock                     | staff         |
| `/staff/purchases`     | Purchase orders                 | staff         |
| `/staff/sales`         | Sales + printable receipt       | staff         |
| `/tools`               | Test-data presets, reset        | signed-in     |

Guards live in `src/components/Layout.jsx` (`RequireRole`); direct URL entry to a forbidden route
renders an access-denied view, not the screen.

## Roles

- Admin: everything on the admin side plus full visibility.
- Staff: daily operations. Staff screens read the product catalogue to populate selection fields
  (stock-in, stock-out, purchases, sales) but cannot add or update products — those actions are
  admin-only, enforced in the UI, the router and the store actions.

## Data model

`products` (id, name, category, unit, unitPrice, quantity, minimumStock, status) · `movements`
(stock-in/out log with reference and timestamp) · `purchases` (supplier, status `awaiting` →
`received` on receipt via stock-in) · `sales` (unique receipt number, line total) · `suppliers`
(id, name, contact, address, seeded) · `users` (`.demo` primary accounts, `.test` aliases from the
worksheet).

## Business rules (`src/lib/ims.js`)

1. Low stock: strict `quantity < minimumStock` (8 < 10 alerts; 10 == 10 does not).
2. Purchases never move stock. They are recorded as "Recorded – Awaiting Receipt"; Stock-In against
   the purchase flips it to received and adds the units.
3. Sales deduct stock exactly once and validate against on-hand quantity.
4. Quantities: positive integers only; zero/negative/decimal rejected. Prices: not negative.
   Minimum stock: at least 1.
5. Money: NPR, formatted `NPR 450.00` (`src/lib/format.js`).
6. Report date range: missing, invalid, or start-after-end dates are rejected.

## Design

Navy/white/teal, dashboard-plus-sidebar shell, Recharts visualisations, searchable tables,
light/dark theme, responsive from 390 px up, subtle motion (fade-up routes, hover lifts). Text meets
WCAG AA: light-mode secondary text uses `text-slate-500` or darker.

## Test coverage

`tests/acceptance.test.jsx` — 80 steps across TC01–TC10 (login ×2, add/update product, stock-in,
stock-out, low-stock, purchases, sales, reports), positive and negative paths, each scenario built
from a named preset in `src/lib/data.js` (`PRESETS`) so tests are independent and resettable.
Key expected values from the worksheet: 30 + 10 = 40, 40 − 12 = 28, 5 × 100 = NPR 500.00,
3 × 150 = NPR 450.00, alert at 8 < 10.
