# BHU-DRISHTI API

Base URL: `http://127.0.0.1:8000`

## Authentication

- `POST /api/auth/login` — username/password login; creates signed session
- `POST /api/auth/logout` — clears session
- `GET /api/auth/me` — current authenticated user
- `GET /api/roles` — authenticated role definitions
- `GET /api/db/status` — collector/tehsildar database status

Demo accounts: `dm`, `tehsildar`, `patwari`, `citizen`; password `demo123`.

## Core APIs

- `GET /api/health`
- `GET /api/summary`
- `GET /api/parcels?q=...`
- `GET /api/parcels/<khasra>`
- `GET /api/parcels.geojson`
- `GET /api/search?q=...`
- `GET /api/graph`
- `GET /api/satellite/<khasra>`
- `GET /api/audit?khasra=...`
- `GET /api/audit/verify`
- `POST /api/audit/events`
- `GET /api/ocr/samples`
- `POST /api/ocr/analyze`
- `POST /api/notices/generate`
- `POST /api/field-reports`
- `GET /api/field-reports`
- `POST /api/alerts/simulate`
- `POST /api/voice/query`

The API applies role checks server-side. The React navigation is not treated as the security boundary.
