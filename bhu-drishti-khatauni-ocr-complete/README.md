# भू-दृष्टि AI (Bhu-Drishti AI)
### Next-Generation GeoAI Land Governance & Multi-Record Integrity Platform
**Designed for Smart India Hackathon (SIH) | Ministry of Rural Development (DoLR) & State Revenue Departments**
*Compliant with DILRMP, ULPIN / Bhu-Aadhar (14-Digit Standard), and ISO-19152 (LADM)*

---

## 🌟 Executive Summary

In India, land disputes account for approximately **66% of all civil litigations** and clog revenue courts for decades. The root causes are fragmented data silos:
1. **Khatauni / Jamabandi (ROR)** maintained by the Revenue Department.
2. **Registered Sale Deeds** maintained by Sub-Registrar Offices (SRO).
3. **Cadastral Village Maps** maintained by Survey of India / Consolidation officers.
4. **Active Injunctions** in SDM / Civil Courts (RCCMS / e-Courts).
5. **Mortgage Charges** registered by Commercial Banks (CERSAI).

**Bhu-Drishti AI** is an end-to-end, multi-stakeholder decision support platform that automatically cross-links these 5 silos, identifies spatial and legal discrepancies, calculates an Explainable Land Risk Score (0–100), and empowers revenue magistrates with automated legal notice drafts.

---

## 🚀 Complete Feature Matrix

| # | Feature | Technical Implementation |
|---|---|---|
| 1 | **AI Document OCR & Extraction** | Multilingual IndicOCR extracting Khasra, Khata, Owner, Area, Stamp Duty & SRO Registration numbers from Hindi/Devanagari, Urdu & English scanned deeds with confidence scoring. |
| 2 | **ULPIN / Bhu-Aadhar Standard** | 14-digit geo-coded alphanumeric parcel ID based on WGS-84 coordinate bounding box and centroid. Cryptographic vertex hashing prevents boundary tampering. |
| 3 | **Geospatial Integrity Engine** | Interactive Leaflet GIS overlaying Cadastral vector polygons on high-res Esri Satellite tiles. Polygon overlap detection, boundary mismatch & official vs GIS area disparity. |
| 4 | **Multi-Record Reconciliation** | 5-way cross-verification: Registry ↔ Mutation ↔ Khatauni ↔ Cadastral Map ↔ e-Courts with Record Consistency Score (0–100). |
| 5 | **Explainable AI (XAI) Risk Engine** | Transparent risk attribution breakdown (e.g. Area Mismatch: +25, SDM Injunction: +25, Bank Lien: +22, Highway Encroachment: +20 = 92/100). |
| 6 | **Land Ownership Knowledge Graph** | NetworkX graph engine detecting circular trading syndicates (A→B→C→A loops) and disproportionate BPL proxy/benami buyers. |
| 7 | **Ownership Lineage Timeline** | Interactive chronological chain of title from 1988 Bandobast to 2026 flagged state. |
| 8 | **Satellite AI Temporal Change Detection** | 2020 vs 2026 split-screen comparison detecting unauthorized non-agricultural conversion (Section 80 violation) and highway corridor overlap. |
| 9 | **Automated Legal Notice Generator** | Tehsildar decision support modal auto-drafting statutory Show-Cause Summons under Section 34/35/116/67 of Revenue Code with one-click print/PDF preview. |
| 10 | **Patwari Mobile Inspection Portal** | Field-ready mobile interface with DGPS coordinate capture, geotagged photo evidence mock, ground measurement input & offline sync. |
| 11 | **Citizen Land Passbook & SMS Alert** | Citizen portal with QR code, land health card & instant SMS/WhatsApp mutation fraud warning simulation. |
| 12 | **Bhu-Mitra Voice Assistant** | Web Speech API assistant supporting Hindi and English speech recognition, natural language query processing & audio voice playback. |
| 13 | **Cryptographic Audit Trail** | SHA-256 Merkle chain providing cryptographic proof of immutable land record states. |
| 14 | **District Command Center** | Macro-level DM dashboard with district KPIs (Total Parcels, Verified, High Risk, Encroached, Duplicate) and interactive spatial heatmap. |

---

## 🏆 The SIH 7-Minute Winning Presentation Script

During your hackathon presentation, demonstrate the **Rampur Pilot Village Case Study (Khasra #142)**:

1. **Step 1: The Discrepancy (Minute 0:00 - 1:30)**
   - Open **Command Center** & point to Khasra #142:
   - *"Judges, official Khatauni records say 1.80 Hectares. But when our GIS engine overlays the cadastral boundary on satellite imagery, the actual measured area is only 1.52 Hectares (-15.5% difference)."*
2. **Step 2: The Cause (Minute 1:30 - 3:00)**
   - Open **Satellite AI Change Detection**:
   - Slide between 2020 and 2026: *"In 2021, the NH-27 highway widening encroached 0.28 Ha. The owner received compensation, but the revenue record was never mutated!"*
3. **Step 3: Hidden Legal & Financial Traps (Minute 3:00 - 4:30)**
   - Open the **Digital Land Twin**:
   - Show that this same parcel has an active **SDM Court stay order (Case 2024/782)** AND an unreleased **Punjab National Bank mortgage of ₹25 Lakhs**.
   - Show the **Explainable AI Breakdown**: Total Risk Score = 92/100 (High Risk).
4. **Step 4: Quasi-Judicial Action & Notice (Minute 4:30 - 5:30)**
   - Click **"Generate Tehsildar Notice"**:
   - Showcase the auto-drafted official Show-Cause Summons with Section 34/35 citation, court seal, and hearing date.
5. **Step 5: Voice Query & Citizen Alert (Minute 5:30 - 7:00)**
   - Ask Bhu-Mitra Voice: *"Khasra 142 ka status batao"* & listen to the Hindi audio response.
   - Switch to Citizen Portal and simulate the instant SMS alert to the farmer!

---

## 🛠️ Quick Start Instructions

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### One-Click Launch (Windows)
Double click `start.bat` in this folder, or execute:
```cmd
start.bat
```

### Manual Launch

#### 1. Backend (Flask + NetworkX API on Port 8000)
```bash
cd backend
python app.py
```
API will run on `http://127.0.0.1:8000`.

#### 2. Frontend (React + Vite + Leaflet on Port 5173)
```bash
cd frontend
npm run dev
```
Open your browser at `http://localhost:5173`.

---

## 🛰️ Real Satellite & Geospatial Configuration

Bhu-Drishti AI connects to real remote sensing services for parcel verification:

### 1. Google Earth Engine & Sentinel-2 Surface Reflectance
- **Python SDK:** `earthengine-api>=1.7.45`
- **Collection:** `COPERNICUS/S2_SR_HARMONIZED` (10m Multispectral Instrument)
- **Spectral Bands:** B4 (Red), B3 (Green), B2 (Blue), B8 (NIR)
- **Indices:**
  - NDVI: `(B8 - B4) / (B8 + B4)` (Vegetation vitality & built-up contrast)
  - NDWI: `(B3 - B8) / (B3 + B8)` (Waterbody delineation & pond shrinkage)
- **Environment Configuration:**
  ```bash
  set EARTH_ENGINE_PROJECT=your-gcp-project-id
  set GOOGLE_APPLICATION_CREDENTIALS=path/to/service-account.json
  ```
- *Advisory Principle:* In accordance with DILRMP governance rules, spectral changes are advisory signals indicating *"Possible change requiring field verification"*, without substituting judicial proof.

### 2. OpenStreetMap (OSM)
- Standard base map layer with `© OpenStreetMap contributors` attribution.
- Integrated into Leaflet `MapContainer`.

### 3. ISRO / Bhuvan WMS Overlays
- Configurable environment endpoints:
  ```bash
  set BHUVAN_WMS_URL=https://bhuvan-vec1.nrsc.gov.in/bhuvan/wms
  set BHUVAN_WMS_LAYER=layer_name
  ```
- When unconfigured, the application gracefully alerts the operator and maintains uninterrupted OSM and Cadastral mapping.

### 4. New Satellite REST API Endpoints
- `GET /api/satellite/status`: Returns status of Earth Engine and ISRO Bhuvan integrations.
- `GET /api/satellite/<khasra_no>`: Returns real Sentinel-2 collection metadata for the Khasra geometry.
- `GET /api/satellite/<khasra_no>/tiles?year=2020|2026`: Serves natural color Sentinel-2 tile URL templates.
- `GET /api/satellite/<khasra_no>/change?baseline_year=2020&current_year=2026`: Computes NDVI/NDWI diff and changed area in Hectares.
- `POST /api/satellite/<khasra_no>/integrate-risk`: Streams satellite evidence into the XAI Risk Engine and logs an immutable blockchain audit block.
- `GET /api/layers/config`: Returns active base maps and overlay layers.
