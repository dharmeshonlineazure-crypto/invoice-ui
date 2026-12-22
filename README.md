# Invoice UI

Static invoice page that loads data from the separate Invoice API.

The page can show more than one customer invoice. Each invoice can contain multiple line items.

## Prerequisites

- Invoice API running locally at `http://localhost:5094`
- Sample data from the API `init.sql` script

## Configure the API URL

If the API is not on `http://localhost:5094`, edit `config.js`:

```javascript
window.INVOICE_API_BASE_URL = 'http://localhost:5094';
```

## Run locally

From this folder, start a static file server:

```powershell
python -m http.server 5500
```

Then open `http://localhost:5500`.

## What the page does

1. Calls `GET /api/invoices` and lists every invoice.
2. Loads the selected invoice from `GET /api/invoice/{id}`.
3. Displays the customer, every line item, and the total.
4. Shows a readable error if the API is down, the invoice is missing, or the database has no invoices.

The original `GET /api/invoice` endpoint still returns the first invoice for older clients.
