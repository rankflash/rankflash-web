# Migration: ASO code from deckbase-web

This project contains **ASO (App Store Optimization)** code moved from **deckbase-web**. You can run the ASO Command Center and pipeline here independently.

## What was moved

| From (deckbase-web) | To (rankflash-ai) |
|--------------------|-------------------|
| `lib/aso-firestore.js` | `lib/aso-firestore.js` |
| `lib/aso-pipeline-runner.js` | `lib/aso-pipeline-runner.js` |
| `lib/aso-listing-analysis.js` | `lib/aso-listing-analysis.js` |
| `lib/aso-metadata-drafts.js` | `lib/aso-metadata-drafts.js` |
| `lib/perplexity.js` | `lib/perplexity.js` |
| `lib/dataforseo.js` | `lib/dataforseo.js` |
| `lib/dataforseo-app.js` | `lib/dataforseo-app.js` |
| `lib/google-play-listings.js` | `lib/google-play-listings.js` |
| `lib/appstore-connect-listings.js` | `lib/appstore-connect-listings.js` |
| `utils/firebase-admin.js` | `utils/firebase-admin.js` |
| `app/api/aso/*` (all routes) | `app/api/aso/*` |
| `app/dashboard/admin/aso/page.js` | `app/dashboard/admin/aso/page.js` |

## Environment variables

Copy or set these (same as deckbase-web ASO):

- **Firebase:** `GOOGLE_APPLICATION_CREDENTIALS` or Firebase project config for Admin SDK (see `utils/firebase-admin.js`).
- **Perplexity:** `PERPLEXITY_API_KEY` (for keyword seeds in pipeline).
- **DataForSEO:** `DATAFORSEO_LOGIN`, `DATAFORSEO_PASSWORD` (for keyword suggestions and app rankings).
- **Anthropic:** `ANTHROPIC_API_KEY` (for Claude filter and metadata drafts).
- **Store APIs:**  
  - Google Play: service account JSON and `ANDROID_PACKAGE_NAME`.  
  - App Store Connect: `APPSTORE_APP_ID`, `APPSTORE_BUNDLE_ID`, and App Store Connect API key (see `lib/appstore-connect-listings.js` and `lib/google-play-listings.js`).

Create a `.env.local` (or use your existing env) with these keys.

## Running the app

```bash
npm install
npm run dev
```

- Home: http://localhost:3000  
- ASO Command Center: http://localhost:3000/dashboard/admin/aso  
- API: e.g. `POST /api/aso/pipeline`, `GET /api/aso/snapshots`, `GET /api/aso/integrations`, etc.

## Original repo

The code was copied from **deckbase-web**; the original ASO feature can remain there or be removed once you fully switch to RankFlash AI. This repo does not depend on deckbase-web.

## Docs

See `docs/` for architecture and PDCA plans:

- [ASO Data Pipeline Architecture](./docs/ASO_DATA_PIPELINE_ARCHITECTURE.md)
- [ASO PDCA Improvement Plan](./docs/ASO_PDCA_IMPROVEMENT_PLAN.md)
