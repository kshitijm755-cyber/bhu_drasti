# Bhu-Drishti Real Satellite & Geospatial Integration Plan

## 1. Current Architecture Baseline

### 1.1 Backend Architecture
- **Framework:** Python Flask 3.x with Flask-CORS.
- **Data Stores:**
  - In-memory Cadastral / Khasra Ground Truth Store: `backend/models/parcel_store.py` (`PARCELS_DB` dictionary with 8 verified parcels in Village Rampur, Tehsil Sadar, District Barabanki, UP: Khasras 140, 141, 142, 143, 144, 145, 146, 147).
  - SQLite Database: `backend/bhu_drishti.db` initialized via `backend/database.py` for user authentication, roles (Collector, Tehsildar, Patwari, Citizen), and MeriPehchaan SSO.
- **Engines:**
  - Risk & XAI Engine: `backend/models/risk_engine.py` (`calculate_xai_risk` computing 0-100 composite risk with explainable factors).
  - Graph Engine: `backend/models/graph_engine.py` (NetworkX land knowledge graph).
  - OCR Engine: `backend/models/ocr_engine.py` (Document analysis for Khatauni and deeds).
  - Legal Notice Engine: `backend/models/legal_notice_gen.py` (Section 116/157-A show-cause notice generator).
  - Audit Trail Engine: `backend/models/audit_blockchain.py` (SHA-256 block ledger for mutation integrity).
  - ULPIN Generator: `backend/models/ulpin_generator.py` (Bhu-Aadhar standard format).

### 1.2 Frontend Architecture
- **Framework:** React 18 + Vite + Tailwind CSS.
- **Mapping:** Leaflet 1.9.4 + React-Leaflet 4.2.1.
- **Key Components:**
  - `GeospatialViewer.jsx`: Displays cadastral polygons and toggles between Esri satellite and OpenStreetMap tiles.
  - `TemporalSlider.jsx`: Currently contains simulated CSS gradients and mock hardcoded change annotations.
  - `CommandCenter.jsx`: High-level executive dashboard showing risk counts and parcel alerts.
  - `DigitalTwinModal.jsx`: Inspection modal with tabs for satellite, XAI breakdown, audit trail, and documents.

### 1.3 Baseline Validation Status (Phase 0)
- **Frontend Build:** Succeeded (`npm.cmd run build` produced production bundle cleanly).
- **Backend Startup & Endpoints:** Succeeded (`/api/health`, `/api/parcels`, `/api/parcels/142`, `/api/parcels/geojson` verified).
- **Snapshot Backup:** Created at `d:\bhu-drishti\.snapshots\satellite-baseline` (Git CLI is not installed in the Windows environment).

---

## 2. Integration Plan Across Phases

### Phase 1: Google Earth Engine + Sentinel-2 Metadata for One Real Khasra
- **New Files:**
  - `backend/services/__init__.py`
  - `backend/services/earth_engine.py`: EE initialization with graceful fallback when credentials (`EARTH_ENGINE_PROJECT` or `GOOGLE_APPLICATION_CREDENTIALS` / `ee.Authenticate`) are not configured.
  - `backend/services/satellite_analysis.py`: Functions to convert existing Khasra GeoJSON polygon to `ee.Geometry.Polygon`, query `COPERNICUS/S2_SR_HARMONIZED` with cloud filtering (`CLOUDY_PIXEL_PERCENTAGE < threshold`), and extract real metadata.
- **Modified Files:**
  - `backend/app.py`: Add endpoint `GET /api/satellite/<khasra_no>`.
  - `backend/requirements.txt`: Add `earthengine-api`.
- **Validation:**
  - Valid existing Khasra (e.g., Khasra 142 at `[81.1831, 26.9143]`) returns actual collection metadata or graceful configuration guidance if Earth Engine project/credentials are pending.
  - Invalid Khasra returns 404.
  - Missing EE config returns clear status and instructions without fabricating data.

### Phase 2: Real Satellite Tiles + Temporal Slider
- **Backend:**
  - Endpoint: `GET /api/satellite/<khasra_no>/tiles?year=<year>`
  - Uses Earth Engine `ee.Image.getMapId()` or `ee.data.getTileUrl()` for Sentinel-2 natural color (B4, B3, B2) mosaic within date window around baseline (2020) and current (2026).
- **Frontend:**
  - Update `GeospatialViewer.jsx` to render real Earth Engine tile layer for the selected Khasra/region.
  - Connect `TemporalSlider.jsx` to fetch real tiles and display real imagery instead of CSS mockup, with clear loading and error states.

### Phase 3: OSM + Bhuvan/ISRO + Layer Architecture
- **Base Maps:**
  - OpenStreetMap standard tiles with proper attribution (`© OpenStreetMap contributors`).
  - Sentinel-2 Satellite layer.
- **Overlays:**
  - Cadastral / Khasra vector boundaries.
  - Bhuvan WMS layer (configured via `BHUVAN_WMS_URL` and `BHUVAN_WMS_LAYER` env vars; if unconfigured, safely disabled with informative status banner).
  - Independent layer toggle controls in `GeospatialViewer.jsx`.

### Phase 4: Real Temporal Change Detection (NDVI / NDWI / Change Area)
- **Analysis:**
  - Extract Sentinel-2 surface reflectance for 2020 baseline vs 2026 current over Khasra parcel polygon.
  - Calculate real NDVI: `(B8 - B4) / (B8 + B4)`.
  - Calculate real NDWI: `(B3 - B8) / (B3 + B8)`.
  - Calculate changed area (in Hectares) using actual raster difference masking.
  - Describe change as "possible change requiring verification". Confidence explicitly set to `null` or mathematically grounded metric with documented formula. No fabricated numbers.
- **Backend Endpoint:**
  - `GET /api/satellite/<khasra_no>/change`
- **Frontend Component:**
  - `frontend/src/components/SatelliteAnalysis.jsx` or updated `TemporalSlider.jsx` to display real calculated metrics.

### Phase 5: Risk Engine Integration
- **Integration:**
  - Pass structured satellite evidence (`source: "satellite"`, `change_detected`, `change_area_ha`, `change_type: "POSSIBLE_BUILT_UP_CHANGE"`, `requires_verification: true`) into `backend/models/risk_engine.py` without rewriting existing factors.
  - Satellite signal serves as an advisory evidence indicator (non-conclusive).
  - Update audit trail in `backend/models/audit_blockchain.py` to record satellite inspection log.
  - Explainable factors displayed in `DigitalTwinModal.jsx` and `CommandCenter.jsx`.

---

## 3. Data Flow Diagram

```
[ Cadastral Parcel Store (PARCELS_DB) ]
                │
                ▼ (Khasra GeoJSON Polygon)
[ Earth Engine Geometry Converter ]
                │
                ▼ (ee.Geometry.Polygon)
[ Sentinel-2 SR Harmonized Collection (2020 & 2026) ]
   ├──> Tile Generation (MapID Tile URLs) ──> [ React-Leaflet Map / Temporal Slider ]
   └──> Spectral Index Diff (NDVI / NDWI) ──> Changed Area (Ha) Calculation
                                                        │
                                                        ▼
                                           [ Satellite Evidence Object ]
                                                        │
                                                        ▼
                                           [ Risk Engine (calculate_xai_risk) ]
                                                        │
                                                        ▼
                                        [ Explainable Advisory Risk Output ]
```

---

## 4. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Earth Engine credentials not provided or service account unavailable | Fail gracefully with HTTP 503 / informative configuration message. Do NOT mock or invent fake satellite imagery. |
| Cloud cover over parcel in selected date range | Allow cloud percentage threshold parameter; search seasonal window (e.g. non-monsoon post-harvest window). |
| Bhuvan WMS service outage or CORS restrictions | Provide environment-driven URL/layer name; gracefully notify user if unreachable; keep OSM and Cadastral functional. |
| Inaccurate legal conclusions | Frame all satellite findings as advisory "possible change requiring field verification". |

---

## 5. Rollback Strategy
Each phase maintains a verified snapshot directory under `d:\bhu-drishti\.snapshots/`:
- `satellite-baseline` (Phase 0)
- `satellite-phase-1`
- `satellite-phase-2`
- `satellite-phase-3`
- `satellite-phase-4`
- `satellite-workflow-complete` (Phase 5)

If any phase fails acceptance criteria, restore from the previous phase snapshot, preserving working components.
