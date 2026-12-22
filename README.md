# Invoice UI

Static invoice page that loads data from the separate Invoice API.

## Prerequisites

- Invoice API running locally at `http://localhost:5094`

## Run locally

From this folder, start a static file server:

```powershell
python -m http.server 5500
```

Then open `http://localhost:5500`.

The page calls `GET http://localhost:5094/api/invoice` and displays the customer, items, and total.
