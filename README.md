# RankFlash AI

ASO (App Store Optimization) pipeline and multi-app tracking. Ingestion, analytics, and insights for app store rankings and funnel metrics.

## Overview

- **Multi-app:** Track rankings and metrics for multiple apps (iOS, Android) in one place.
- **Data pipeline:** Raw ingestion → GCS → BigQuery → API → Dashboard (see [architecture](./docs/ASO_DATA_PIPELINE_ARCHITECTURE.md)).
- **Product:** Plan → Do → Check → Act (PDCA) workflow for ASO cycles.

## Repo structure (planned)

- `lib/` — shared pipeline, Firestore, BigQuery clients
- `scripts/` or `jobs/` — ingestion jobs (DataForSEO, store APIs)
- `app/` — Next.js API + dashboard (or consume from another app)
- `docs/` — architecture and runbooks

## Setup

```bash
npm install
```

## Run (Next.js)

ASO code (lib, API routes, dashboard page) was moved from deckbase-web. To run:

```bash
npm run dev
```

- **Home:** http://localhost:3000  
- **ASO Command Center:** http://localhost:3000/dashboard/admin/aso  

Set env vars (see [MIGRATION.md](./MIGRATION.md)): Firebase, Perplexity, DataForSEO, Anthropic, Google Play / App Store Connect.

## Docs

All docs live in [`docs/`](./docs/):

- **[ASO Data Pipeline Architecture](./docs/ASO_DATA_PIPELINE_ARCHITECTURE.md)** — v1 scope, GCS/BigQuery/Firestore, ingestion pattern, API, dashboard.
- **[ASO PDCA Improvement Plan](./docs/ASO_PDCA_IMPROVEMENT_PLAN.md)** — PDCA cycle, gap analysis, remediation.
- **[ASO Competitors Research Plan](./docs/ASO_COMPETITORS_RESEARCH_PLAN.md)** — Competitor research and gap analysis.
- **[ASO Listing Analysis Flow](./docs/ASO_LISTING_ANALYSIS_FLOW.md)** — Listing analysis and metadata flow.
- **[docs/README.md](./docs/README.md)** — Index of all docs.
