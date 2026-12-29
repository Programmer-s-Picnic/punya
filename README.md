# Punya Yatra – Phase 1

Divine Traditions is the root homepage. All five palettes retain light and dark modes and the saved browser appearance preference. All public-facing page routes use folders containing index.html. All commercial enquiries, booking arrangements, quotations, product orders and customer support currently use WhatsApp only: +91 93358 74326. No online checkout, gateway, account authentication or administrative data is active.

- `data/routes.json`: 263 folder routes (228 public including customer-support pages).
- `components/`: shared header, footer, homepage hero and carousel templates.
- `config/app.json`: single WhatsApp number, data source configuration and site URL.
- `assets/js/data.js`: read-only fetch-based data access facade. API configuration is reserved for the future backend; no booking writes are enabled.
- `scripts/build-pages.mjs`: regenerate all HTML pages with `node scripts/build-pages.mjs` after changing navigation, catalogued routes, shared components or configuration. Commit the generated files.
- `design-2/`: maintained as an alias for the chosen homepage. Other old designs remain historical samples, not linked from public navigation.
- Static administration routes are reserved only; no data, login form or administrative capability is exposed. The old website remains on `backup-before-redesign-2026-12-21`.
- Individual package, product SKU, priest profile and story slugs will be generated only after the actual catalogue has been approved. There are no placeholder slug links or invented prices.
- The existing noindex and robots restrictions are retained pending approval of the finalized public content.

## Varanasi travel guide

The /varanasi-tour/ section has generated folder routes, suggested package itineraries, category and place pages, a selectable map, a gallery and a WhatsApp tour builder. Edit data/varanasi.json and corresponding route records in data/routes.json, then run node scripts/build-pages.mjs. The shared render module is used both at build time and after PunyaData.getVaranasi() fetches the catalogue; the data source can be changed via config/app.json. The selected place IDs remain in browser localStorage. This is an enquiry flow, not booking confirmation. All schedules and quotes must be confirmed with the team. Existing site photographs are used pending rights review for additional archive photos. Existing noindex policy remains unchanged.
