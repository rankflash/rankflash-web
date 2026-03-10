# RankFlash AI

ASO (App Store Optimization) pipeline and multi-app tracking. Ingestion, analytics, and insights for app store rankings and funnel metrics.

## Overview

- **Multi-app:** Track rankings and metrics for multiple apps (iOS, Android) in one place.
- **Data pipeline:** Raw ingestion → GCS → BigQuery → API → Dashboard (see [architecture](./docs/ASO_DATA_PIPELINE_ARCHITECTURE.md) when added).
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

## Related

- Architecture and v1 scope: reference the ASO Data Pipeline Architecture doc (from deckbase-web or copied here).
