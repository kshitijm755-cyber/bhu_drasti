import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, WMSTileLayer, Polygon, Popup, useMap } from 'react-leaflet';
import { 
  Layers, 
  Eye, 
  AlertTriangle, 
  Info, 
  ShieldCheck, 
  ChevronRight, 
  Maximize2,
  CheckCircle2,
  Globe,
  Radio,
  Satellite
} from 'lucide-react';

export default function GeospatialViewer({ onSelectParcel }) {
  const [parcels, setParcels] = useState([]);
  const [selectedParcel, setSelectedParcel] = useState(null);
  const [baseMap, setBaseMap] = useState('osm'); // 'osm' or 'satellite'
  const [showCadastral, setShowCadastral] = useState(true);
  const [showHighwayEncroachment, setShowHighwayEncroachment] = useState(true);
  const [showBhuvan, setShowBhuvan] = useState(false);
  const [bhuvanConfig, setBhuvanConfig] = useState(null);
  const [eeStatus, setEeStatus] = useState(null);
  const [satelliteTileUrl, setSatelliteTileUrl] = useState(null);
  const [satelliteLoading, setSatelliteLoading] = useState(false);

  const center = [26.91435, 81.18310];

  useEffect(() => {
    // 1. Fetch Parcels
    fetch('/api/parcels')
      .then(res => res.json())
      .then(data => {
        setParcels(data.parcels || []);
        if (data.parcels && data.parcels.length > 0) {
          setSelectedParcel(data.parcels.find(p => p.khasra_no === '142') || data.parcels[0]);
        }
      })
      .catch(err => console.error('Map parcel fetch error:', err));

    // 2. Fetch Layer & Satellite Status
    fetch('/api/satellite/status')
      .then(res => res.json())
      .then(data => {
        setEeStatus(data.earth_engine || null);
        setBhuvanConfig(data.bhuvan_isro || null);
      })
      .catch(err => console.error('Satellite status error:', err));
  }, []);

  // When parcel changes and in satellite mode, attempt to fetch real Sentinel-2 tiles
  useEffect(() => {
    if (selectedParcel && baseMap === 'satellite' && eeStatus?.available) {
      setSatelliteLoading(true);
      fetch(`/api/satellite/${selectedParcel.khasra_no}/tiles?year=2026`)
        .then(res => res.json())
        .then(data => {
          if (data.success && data.tile_url) {
            setSatelliteTileUrl(data.tile_url);
          } else {
            setSatelliteTileUrl(null);
          }
        })
        .catch(() => setSatelliteTileUrl(null))
        .finally(() => setSatelliteLoading(false));
    }
  }, [selectedParcel, baseMap, eeStatus]);

  const getPolygonColor = (p) => {
    if (p.risk_score >= 80) return '#ef4444'; // red-500
    if (p.risk_score >= 40) return '#f59e0b'; // amber-500
    return '#10b981'; // emerald-500
  };

  // Convert geojson coordinates [lon, lat] to Leaflet [lat, lon]
  const convertCoords = (coords) => {
    return coords[0].map(c => [c[1], c[0]]);
  };

  // Highway NH-27 Encroachment corridor buffer
  const highwayBufferCoords = [
    [26.91540, 81.18180],
    [26.91535, 81.19000],
    [26.91490, 81.19000],
    [26.91495, 81.18180]
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-4">
      {/* Top Controls Bar */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-400" />
            <span>Cadastral GIS Integrity Engine (भू-स्थानिक अखंडता इंजन)</span>
          </h2>
          <p className="text-xs text-slate-400">
            Village: Rampur, Barabanki | Multi-Layer Geospatial Stack (OSM &bull; Sentinel-2 &bull; ISRO Bhuvan &bull; Cadastral Vector EPSG:4326)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Base Map Selector */}
          <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-700">
            <button
              onClick={() => setBaseMap('osm')}
              className={`px-3 py-1 rounded font-medium transition-all flex items-center gap-1.5 ${
                baseMap === 'osm' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>OpenStreetMap</span>
            </button>
            <button
              onClick={() => setBaseMap('satellite')}
              className={`px-3 py-1 rounded font-medium transition-all flex items-center gap-1.5 ${
                baseMap === 'satellite' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Satellite className="w-3.5 h-3.5" />
              <span>Satellite Layer</span>
            </button>
          </div>

          {/* Cadastral Parcels Toggle */}
          <button
            onClick={() => setShowCadastral(!showCadastral)}
            className={`px-3 py-1.5 rounded-lg border font-semibold transition-all flex items-center gap-1.5 ${
              showCadastral 
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50' 
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${showCadastral ? 'bg-emerald-400' : 'bg-slate-500'}`}></span>
            <span>Cadastral Parcels</span>
          </button>

          {/* Encroachment Buffer Toggle */}
          <button
            onClick={() => setShowHighwayEncroachment(!showHighwayEncroachment)}
            className={`px-3 py-1.5 rounded-lg border font-semibold transition-all flex items-center gap-1.5 ${
              showHighwayEncroachment 
                ? 'bg-red-500/20 text-red-300 border-red-500/50' 
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${showHighwayEncroachment ? 'bg-red-400' : 'bg-slate-500'}`}></span>
            <span>NH-27 Highway Corridor</span>
          </button>

          {/* Bhuvan WMS Toggle */}
          <button
            onClick={() => setShowBhuvan(!showBhuvan)}
            className={`px-3 py-1.5 rounded-lg border font-semibold transition-all flex items-center gap-1.5 ${
              showBhuvan 
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50' 
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
            title={bhuvanConfig?.configured ? "ISRO Bhuvan WMS Layer" : "Bhuvan WMS is not configured in environment"}
          >
            <Radio className="w-3.5 h-3.5 text-cyan-400" />
            <span>ISRO Bhuvan</span>
            {!bhuvanConfig?.configured && (
              <span className="text-[9px] bg-slate-700 text-slate-300 px-1 rounded">Unconfigured</span>
            )}
          </button>
        </div>
      </div>

      {/* External Service Status Helper Bar */}
      {(!eeStatus?.available || (showBhuvan && !bhuvanConfig?.configured)) && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 text-xs flex flex-wrap items-center justify-between gap-2 text-slate-300">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <span>
              {!eeStatus?.available && (
                <span>
                  <strong>Earth Engine:</strong> Offline (using standard basemap). Configure <code className="text-amber-400 bg-slate-950 px-1 py-0.5 rounded">EARTH_ENGINE_PROJECT</code> to stream Sentinel-2 tiles.
                </span>
              )}
              {showBhuvan && !bhuvanConfig?.configured && (
                <span className="ml-2">
                  &bull; <strong>Bhuvan WMS:</strong> Layer adapter enabled. Set <code className="text-cyan-400 bg-slate-950 px-1 py-0.5 rounded">BHUVAN_WMS_URL</code> &amp; <code className="text-cyan-400 bg-slate-950 px-1 py-0.5 rounded">BHUVAN_WMS_LAYER</code> to overlay ISRO tiles.
                </span>
              )}
            </span>
          </div>
          <span className="text-[10px] text-slate-400">Strict Non-Mocking Protocol Active</span>
        </div>
      )}

      {/* Main GIS Viewport + Inspection Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[620px]">
        {/* Map Container */}
        <div className="lg:col-span-2 h-full bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl relative">
          <MapContainer
            center={center}
            zoom={16}
            scrollWheelZoom={true}
            className="w-full h-full"
          >
            {/* BASE MAP: OpenStreetMap */}
            {baseMap === 'osm' && (
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                maxZoom={19}
              />
            )}

            {/* BASE MAP: Satellite (Earth Engine Tile or Esri fallback) */}
            {baseMap === 'satellite' && (
              satelliteTileUrl ? (
                <TileLayer
                  attribution='Imagery &copy; Copernicus Sentinel-2 / European Space Agency (processed via Google Earth Engine)'
                  url={satelliteTileUrl}
                  maxZoom={20}
                />
              ) : (
                <TileLayer
                  attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
                  url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                  maxZoom={18}
                />
              )
            )}

            {/* OVERLAY: ISRO Bhuvan WMS Layer (When enabled and configured) */}
            {showBhuvan && bhuvanConfig?.configured && bhuvanConfig?.wms_url && (
              <WMSTileLayer
                url={bhuvanConfig.wms_url}
                layers={bhuvanConfig.wms_layer}
                format={bhuvanConfig.format || "image/png"}
                transparent={true}
                attribution={bhuvanConfig.attribution || "Imagery &copy; ISRO / Bhuvan"}
                opacity={0.7}
              />
            )}

            {/* OVERLAY: Highway Corridor */}
            {showHighwayEncroachment && (
              <Polygon
                positions={highwayBufferCoords}
                pathOptions={{
                  color: '#dc2626',
                  fillColor: '#ef4444',
                  fillOpacity: 0.35,
                  dashArray: '5, 10',
                  weight: 2
                }}
              >
                <Popup>
                  <div className="text-xs p-1 text-slate-900">
                    <strong className="text-red-600 block font-bold">NH-27 4-Lane Expansion Corridor</strong>
                    <span>Government Road Buffer overlapping Khasra 142.</span>
                  </div>
                </Popup>
              </Polygon>
            )}

            {/* OVERLAY: Cadastral Parcels Polygons */}
            {showCadastral && parcels.map((p) => {
              const positions = convertCoords(p.geometry.coordinates);
              const color = getPolygonColor(p);
              const isSelected = selectedParcel?.khasra_no === p.khasra_no;

              return (
                <Polygon
                  key={p.khasra_no}
                  positions={positions}
                  pathOptions={{
                    color: isSelected ? '#38bdf8' : color,
                    fillColor: color,
                    fillOpacity: isSelected ? 0.65 : 0.4,
                    weight: isSelected ? 3 : 1.5
                  }}
                  eventHandlers={{
                    click: () => setSelectedParcel(p)
                  }}
                >
                  <Popup>
                    <div className="text-xs p-1 text-slate-900">
                      <strong className="block font-bold">Khasra #{p.khasra_no} ({p.ulpin})</strong>
                      <div>Owner: {p.recorded_owner}</div>
                      <div>Area: {p.official_area_ha} Ha (GIS: {p.gis_calculated_area_ha} Ha)</div>
                      <div className="font-bold mt-1 text-red-600">Risk Score: {p.risk_score}/100</div>
                    </div>
                  </Popup>
                </Polygon>
              );
            })}
          </MapContainer>

          {/* Map Floating Legend */}
          <div className="absolute bottom-4 left-4 z-[400] bg-slate-900/90 backdrop-blur p-3 rounded-xl border border-slate-700/80 text-[11px] space-y-1.5 shadow-xl">
            <div className="font-bold text-white mb-1">Cadastral Integrity Legend</div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded bg-red-500"></span>
              <span className="text-slate-300">High Risk / Encroachment (Risk &gt; 75)</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded bg-amber-500"></span>
              <span className="text-slate-300">Review Required (Risk 40-75)</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded bg-emerald-500"></span>
              <span className="text-slate-300">Verified Clean (Risk &lt; 40)</span>
            </div>
            {showHighwayEncroachment && (
              <div className="flex items-center space-x-2">
                <span className="w-3 h-1 bg-red-500 border border-dashed border-red-300"></span>
                <span className="text-slate-300">NH-27 Highway Corridor Buffer</span>
              </div>
            )}
            <div className="pt-1 border-t border-slate-800 text-[10px] text-slate-400">
              Active Base: <span className="text-amber-400 font-semibold">{baseMap === 'osm' ? 'OpenStreetMap' : (satelliteTileUrl ? 'Sentinel-2 (Earth Engine)' : 'Satellite')}</span>
            </div>
          </div>
        </div>

        {/* Selected Parcel Inspection Sidebar */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl overflow-y-auto flex flex-col justify-between">
          {selectedParcel ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                    ULPIN: {selectedParcel.ulpin}
                  </span>
                  <h3 className="text-xl font-black text-white mt-1.5">
                    भूखंड खसरा #{selectedParcel.khasra_no}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Khata #{selectedParcel.khata_no} | {selectedParcel.village}, {selectedParcel.tehsil}
                  </p>
                </div>

                <div className={`text-right px-3 py-1 rounded-lg border ${
                  selectedParcel.risk_score >= 75 
                    ? 'bg-red-500/20 border-red-500/40 text-red-400' 
                    : selectedParcel.risk_score >= 40 
                      ? 'bg-amber-500/20 border-amber-500/40 text-amber-400' 
                      : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                }`}>
                  <div className="text-[10px] uppercase font-bold tracking-wider">Risk Score</div>
                  <div className="text-xl font-black">{selectedParcel.risk_score}/100</div>
                </div>
              </div>

              {/* Area Discrepancy Card */}
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Official Recorded Area:</span>
                  <span className="font-mono font-bold text-white">{selectedParcel.official_area_ha} Ha ({selectedParcel.official_area_bigha} Bigha)</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">GIS Satellite Polygon Area:</span>
                  <span className="font-mono font-bold text-cyan-400">{selectedParcel.gis_calculated_area_ha} Ha</span>
                </div>
                <div className="flex justify-between text-xs pt-1.5 border-t border-slate-800/80">
                  <span className="text-slate-400 font-medium">Variance / Disparity:</span>
                  <span className={`font-mono font-bold ${Math.abs(selectedParcel.area_discrepancy_pct) > 5 ? 'text-red-400' : 'text-emerald-400'}`}>
                    {selectedParcel.area_discrepancy_pct > 0 ? `+${selectedParcel.area_discrepancy_pct}%` : `${selectedParcel.area_discrepancy_pct}%`}
                    {Math.abs(selectedParcel.area_discrepancy_pct) > 10 ? ' 🔴 Discrepancy' : ' 🟢 Match'}
                  </span>
                </div>
              </div>

              {/* Owner & Legal Indicators */}
              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Recorded Owner (पंजीकृत खातेदार):</span>
                  <span className="font-bold text-slate-200">{selectedParcel.recorded_owner}</span>
                </div>

                {selectedParcel.litigation?.is_litigated && (
                  <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300">
                    <span className="font-bold flex items-center gap-1 text-[11px]">
                      <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                      Active Revenue Court Stay Order:
                    </span>
                    <p className="text-[10px] mt-0.5 text-red-200">
                      {selectedParcel.litigation.case_no} ({selectedParcel.litigation.court})
                    </p>
                  </div>
                )}

                {selectedParcel.banking_lien?.has_lien && (
                  <div className="p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-300">
                    <span className="font-bold flex items-center gap-1 text-[11px]">
                      <Info className="w-3.5 h-3.5 text-blue-400" />
                      Commercial Bank Mortgage / Lien:
                    </span>
                    <p className="text-[10px] mt-0.5 text-blue-200">
                      {selectedParcel.banking_lien.bank_name} (Rs {selectedParcel.banking_lien.sanctioned_amount_inr?.toLocaleString()})
                    </p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-800 space-y-2">
                <button
                  onClick={() => onSelectParcel(selectedParcel.khasra_no)}
                  className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold text-xs rounded-xl shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-1.5"
                >
                  <span>Open Full Digital Land Twin</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-center text-slate-500 text-xs">
              Select a cadastral parcel polygon on the map to inspect integrity metrics.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
