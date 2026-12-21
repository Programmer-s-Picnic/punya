# Punya fetch interface

The UI knows logical resource and operation names. It does not need to know which GoDaddy directory, domain, database, or hosting provider supplies them.

## One configuration file

Edit `js/data-config.js`:

| Property | Purpose |
|---|---|
| masterBase | Base URL for public master JSON/GeoJSON |
| transactionBase | Base URL for the backend transaction API |
| includesBase | Base location for header and footer HTML, relative to repo root |
| masterFiles | Maps logical master names to resource paths or complete URLs |
| transactionEndpoints | Maps logical operation names to PHP/API endpoint paths or complete URLs |

Absolute URLs and paths relative to the repository root are accepted as base URLs. A source migration changes only this public configuration, provided the new source preserves the response contracts. Never put DB credentials in this file.

## Fetch interface (js/data-source.js)

Load data-config.js and data-source.js before page scripts. All calls return promises and use fetch; errors throw PunyaDataError (with HTTP status when available). Optional second argument: {signal: AbortSignal}. JSON is requested with no-store and credentials omitted; public endpoints must enable CORS for the frontend origin.

### Public master data

GET, JSON response. Example:

```js
const tours = await PunyaData.master('tours');
const site = await PunyaData.master('site');
```

| Logical key | JSON response |
|---|---|
| site | {name, whatsapp, phone, currency} |
| tours | {items: [{title, html}]} |
| services | {items: [{title, booking_option}]} |
| booking-options | {groups: [{label, options: [string]}], hotels: [string]} |
| gallery | {items: [{image, alt, category, title, description}]} |
| stories | {items: [{title, html}], links: [{html}]} |
| places | Geographic preview object with places, traditionalGhats and metadata |
| ghats-zones | [{x, name, about, color}] |
| reference-chain | GeoJSON FeatureCollection |

See godaddy/master for initial schema examples. Rich HTML from master data is restricted by the page renderer's allowlist. Relative image URLs are resolved on the frontend origin, not GoDaddy.

### Transaction data

The browser never queries MySQL directly. A server-side API is responsible for access checks, validation, prepared statements and transactions.

```js
const health = await PunyaData.transactions.health();
const result = await PunyaData.transactions.createEnquiry({
  request_id: crypto.randomUUID(),
  tour: 'Kashi Tour',
  name: 'Synthetic Test',
  phone: '9000000000',
  date: '',
  travellers: 2,
  hotel: 'Please suggest',
  pickup: ''
});
```

| Operation | HTTP method | Endpoint | Success |
|---|---|---|---|
| health | GET | health.php | {service: "punya", status: "ready", database: "connected"} |
| createEnquiry | POST JSON | enquiries.php | HTTP 201, {reference, status: "received"} |

A retry must reuse the request UUID with the same payload. No payment or confirmation is implied. Transaction data is private: quote, booking, customer and payment list/read/update operations are not exposed publicly. When admin APIs are implemented, they must authenticate and authorize callers server-side; add named methods to this same interface rather than calling fetch directly in pages. Do not expose MySQL credentials in JavaScript. The one external Wikimedia photo search in the 3D tour is not part of Punya master/transaction storage.

### Shared HTML

```js
const header = await PunyaData.include('header');
const footer = await PunyaData.include('footer');
```

Shared markup is in root includes/header.html and includes/footer.html. The includes.js renderer resolves the {{ROOT}} token per page. The immersive 3D tools, offline and 404 screens retain their dedicated chrome.

## Migration

Change masterBase and/or transactionBase independently; mapping entries may point to individual replacement endpoints. To serve master data locally, place it in a public directory (e.g. data/) and set masterBase to data/. Keep response fields stable. For production, the initial files live on GoDaddy and are not re-published from the GitHub seed copies. Re-run scripts/build.py after template changes.
