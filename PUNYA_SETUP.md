# Punya Yatra — separated architecture

Production frontend: https://punyayatra.in/ (GitHub Pages).
Runtime master data: https://cserver.learnwithchampak.live/punya/master/
Transaction API: https://cserver.learnwithchampak.live/punya/api/enquiries.php

## Repository
- `html/` contains canonical HTML page templates.
- `includes/` contains shared `header.html` and `footer.html`.
- `css/` contains stylesheets; `js/` contains scripts (including the 3D experiences).
- `assets/images/` and other media stay as existing files.
- Public root and route index files are generated copies, so existing URL paths and SEO remain stable. After editing templates run `python3 scripts/build.py`. The template copies are intended for deployment through the generated public routes, not direct browsing.
- `godaddy/master/` contains initial master-data export only; edit the **server-side** JSON files after initial deployment. Do not overwrite live master files during frontend updates.
- `godaddy/api/` contains PHP transaction endpoints.
- `godaddy/database/schema.sql` is a non-destructive initial migration; `godaddy/private/db.example.php` is a placeholder, not credentials.

## GoDaddy deployment
1. Back up existing Punya public directory and database. Confirm the target document root for cserver.learnwithchampak.live and inspect any existing Punya files/tables.
2. Upload only the **contents** of `godaddy/master/` and `godaddy/api/` into the existing public `punya/master/` and `punya/api/` directories, including their .htaccess files. If files already exist, compare them first. Do not upload the repository/database/private folders to the public web root.
3. Through phpMyAdmin, select the existing Punya database and import `godaddy/database/schema.sql`. Every table is prefixed `punya_`. Inspect any pre-existing same-name tables and verify their schema. Do not drop or overwrite data.
4. If the server has the existing `database/connection.php` helper, the API reuses its PDO connection. Otherwise copy the example PHP config to a private non-web-accessible directory (e.g. /home/ACCOUNT/private/punya-db.php). Set the real DSN, username and password there, using the existing DB account with the minimum necessary grants. Set the PUNYA_DB_CONFIG server environment variable to that absolute path if the default location relative to DOCUMENT_ROOT differs. Do not commit credentials or paste them into the browser JavaScript.
5. Confirm PHP 8+, PDO MySQL and mbstring. Confirm HTTPS, Apache mod_headers and .htaccess support; if Options directives are prohibited by hosting, remove that directive and disable directory listing in the hosting panel.
6. Check public JSON URLs and CORS headers. Restrict production API CORS origins to the actual frontend origins (remove github.io preview when no longer needed). Configure host-level POST rate limits/bot protection before activation; CORS alone does not prevent malicious direct submissions.
7. Test the API using a controlled synthetic enquiry. Confirm the new record and matching status history in phpMyAdmin; repeat the same request ID and verify no duplicate row. Do not test with real personal details.
8. Open a frontend preview, verify every page, menu, slideshow, gallery and 3D boat route; then merge the setup branch into main only after verification. Re-test production and remove test data through an authorized process.

## Master files
- tours.json: existing nine destination cards and original package details. Itinerary descriptions use restricted rich markup; the frontend sanitizes the supported tags.
- booking-options.json: service options and hotel preferences; server validates them on submission.
- services.json: sacred arrangement cards and their booking options.
- gallery.json: photographs, captions and descriptions.
- stories.json: story cards and reference links.
- site.json: site settings and WhatsApp follow-up number.
- places.json, reference-chain.geojson, ghats-zones.json: geographic preview/reference data and legacy schematic stop list.

## Transaction data
Tables: punya_enquiries, punya_status_history, punya_quotations, punya_bookings, punya_payments. Only enquiry creation and the initial status history are currently implemented as a public API. Quote/booking/payment tables are preparatory, not a functioning payment or administration system. Existing quotation amounts are display information only and do not confirm availability or payment.

The endpoint uses PDO prepared statements, an atomic transaction, request UUID idempotency, server validation and explicit CORS origins. It returns a reference once the record is saved. There is no public transaction listing. Staff-only administration, authentication, retention/privacy policy, backup schedule and payment integration must be agreed and implemented before enabling those workflows. The booking page states that no payment is collected and bookings require separate confirmation.
