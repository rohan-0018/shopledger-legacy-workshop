# ShopLedger

ShopLedger is a small billing and bookkeeping app for a retail and wholesale shop. It provides a browser point of sale, product and stock tracking, order history, customer Khata credit accounts and settlements, printable invoices, and dashboard and GST reconciliation reports. Application data is stored in `data/db.json`.

## Stack

- Node.js with Express and body-parser
- Browser UI built with HTML, CSS, and plain JavaScript
- JSON file storage through `lib/store.js`

## Run locally

From the project directory:

```sh
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000). The server uses port 3000 by default; setting `PORT` changes it.

## Run tests

```sh
node --test
```

## Module map

- `server.js` creates the Express app, serves `public/`, mounts the API routers, and renders the invoice page.
- `public/` contains the POS and reporting interface (`index.html`, `js/app.js`, and `css/style.css`).
- `routes/products.js` serves the product catalog and active coupons.
- `routes/orders.js` handles order listing, placement, and cancellation.
- `routes/customers.js` serves Khata accounts and records settlements.
- `routes/reports.js` serves dashboard data, pricing previews, GST reconciliation, and admin export.
- `lib/orders.js` manages order creation, lookup, filtering, and cancellation; `lib/dates.js` parses and compares dates.
- `lib/inventory.js` checks, deducts, and restores stock; `lib/pricing.js`, `lib/tax.js`, and `lib/coupons.js` calculate totals and GST.
- `lib/ledger.js` maintains Khata balances and settlements.
- `lib/invoice.js` renders printable invoices; `lib/reports.js` builds dashboard and reconciliation results.
- `lib/store.js` reads and writes `data/db.json`; `config.js` contains shop, tax, inventory, and coupon settings.

## Known fixes

- Invoice calculation fix: align invoice totals and GST with the billed order calculations ([PR #1](https://github.com/rohan-0018/shopledger-legacy-workshop/pull/1)).
- Stock fix: permit sales of the final sellable units and restore physical stock on cancellation ([PR #2](https://github.com/rohan-0018/shopledger-legacy-workshop/pull/2)).
- Order History and Khata fix: compare `DD/MM/YYYY` dates chronologically and convert and validate settlement amounts ([PR #3](https://github.com/rohan-0018/shopledger-legacy-workshop/pull/3)).
