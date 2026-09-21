import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Polygon, Popup } from 'react-leaflet';
import {
  Layers,
  ChevronRight,
  AlertTriangle,
  Info,
} from 'lucide-react';

export default function GeospatialViewer({ onSelectParcel }) {
  const [parcels, setParcels] = useState([]);
  const [selectedParcel, setSelectedParcel] = useState(null);
  const [tileMode, setTileMode] = useState('satellite');
  const [showHighwayEncroachment, setShowHighwayEncroachment] =
    useState(true);
  const [loading, setLoading] = useState(true);

  const center = [26.91435, 81.18310];

  useEffect(() => {
    let mounted = true;

    const fetchParcels = async () => {
      try {
        const response = await fetch('/api/parcels');

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        const parcelList = Array.isArray(data.parcels)
          ? data.parcels
          : [];

        if (!mounted) return;

        setParcels(parcelList);

        const defaultParcel =
          parcelList.find(
            (parcel) => String(parcel.khasra_no) === '142'
          ) || parcelList[0];

        setSelectedParcel(defaultParcel || null);
      } catch (error) {
        console.error('Map parcel fetch error:', error);

        if (mounted) {
          setParcels([]);
          setSelectedParcel(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchParcels();

    return () => {
      mounted = false;
    };
  }, []);

  const getPolygonColor = (parcel) => {
    const risk = Number(parcel?.risk_score ?? 0);

    if (risk >= 75) return '#ef4444';
    if (risk >= 40) return '#f59e0b';

    return '#10b981';
  };

  /**
   * GeoJSON coordinates are:
   * [longitude, latitude]
   *
   * React Leaflet expects:
   * [latitude, longitude]
   */
  const convertCoords = (geometry) => {
    if (
      !geometry ||
      geometry.type !== 'Polygon' ||
      !Array.isArray(geometry.coordinates) ||
      !Array.isArray(geometry.coordinates[0])
    ) {
      return [];
    }

    return geometry.coordinates[0]
      .filter(
        (coordinate) =>
          Array.isArray(coordinate) &&
          coordinate.length >= 2 &&
          Number.isFinite(Number(coordinate[0])) &&
          Number.isFinite(Number(coordinate[1]))
      )
      .map(([longitude, latitude]) => [
        Number(latitude),
        Number(longitude),
      ]);
  };

  const highwayBufferCoords = [
    [26.91540, 81.18180],
    [26.91535, 81.19000],
    [26.91490, 81.19000],
    [26.91495, 81.18180],
  ];

  const handleParcelClick = (parcel) => {
    setSelectedParcel(parcel);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-4">
      {/* HEADER */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-400" />

            <span>
              Cadastral GIS Integrity Engine
              {' '}
              (भू-स्थानिक अखंडता इंजन)
            </span>
          </h2>

          <p className="text-xs text-slate-400 mt-1">
            Village: Rampur | High-Resolution Satellite Overlay vs
            Cadastral Vector Boundaries (EPSG:4326 WGS-84)
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-3 text-xs">
          {/* MAP MODE */}
          <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-700">
            <button
              type="button"
              onClick={() => setTileMode('satellite')}
              className={`px-3 py-1 rounded font-medium transition-all ${
                tileMode === 'satellite'
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Satellite (Esri)
            </button>

            <button
              type="button"
              onClick={() => setTileMode('osm')}
              className={`px-3 py-1 rounded font-medium transition-all ${
                tileMode === 'osm'
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Cadastral Map
            </button>
          </div>

          {/* HIGHWAY TOGGLE */}
          <button
            type="button"
            onClick={() =>
              setShowHighwayEncroachment(
                (current) => !current
              )
            }
            className={`px-3 py-1.5 rounded-lg border font-semibold transition-all flex items-center gap-1.5 ${
              showHighwayEncroachment
                ? 'bg-red-500/20 text-red-300 border-red-500/50'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-red-400" />

            <span>NH-27 Highway Corridor</span>
          </button>
        </div>
      </div>

      {/* MAP + DETAILS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[620px]">
        {/* MAP */}
        <div className="lg:col-span-2 h-full bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl relative">
          <MapContainer
            center={center}
            zoom={16}
            scrollWheelZoom={true}
            className="w-full h-full"
          >
            {tileMode === 'satellite' ? (
              <TileLayer
                attribution="Tiles © Esri"
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              />
            ) : (
              <TileLayer
                attribution="© OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
            )}

            {/* NH-27 BUFFER */}
            {showHighwayEncroachment && (
              <Polygon
                positions={highwayBufferCoords}
                pathOptions={{
                  color: '#dc2626',
                  fillColor: '#ef4444',
                  fillOpacity: 0.35,
                  dashArray: '5, 10',
                  weight: 2,
                }}
              >
                <Popup>
                  <div className="text-xs p-1 text-slate-900">
                    <strong className="text-red-600 block font-bold">
                      NH-27 4-Lane Expansion Corridor
                    </strong>

                    <span>
                      Government road buffer overlapping
                      Khasra 142.
                    </span>
                  </div>
                </Popup>
              </Polygon>
            )}

            {/* PARCELS */}
            {parcels.map((parcel) => {
              const positions = convertCoords(parcel.geometry);

              if (positions.length < 3) {
                return null;
              }

              const color = getPolygonColor(parcel);

              const isSelected =
                String(selectedParcel?.khasra_no) ===
                String(parcel.khasra_no);

              return (
                <Polygon
                  key={parcel.khasra_no}
                  positions={positions}
                  pathOptions={{
                    color: isSelected
                      ? '#38bdf8'
                      : color,
                    fillColor: color,
                    fillOpacity: isSelected
                      ? 0.65
                      : 0.4,
                    weight: isSelected ? 3 : 1.5,
                  }}
                  eventHandlers={{
                    click: () =>
                      handleParcelClick(parcel),
                  }}
                >
                  <Popup>
                    <div className="text-xs p-1 text-slate-900">
                      <strong className="block font-bold">
                        Khasra #{parcel.khasra_no}
                      </strong>

                      <div className="font-mono text-[10px]">
                        {parcel.ulpin}
                      </div>

                      <div className="mt-1">
                        Owner: {parcel.recorded_owner}
                      </div>

                      <div>
                        Area: {parcel.official_area_ha} Ha
                      </div>

                      <div>
                        GIS: {parcel.gis_calculated_area_ha} Ha
                      </div>

                      <div className="font-bold mt-1 text-red-600">
                        Risk Score: {parcel.risk_score}/100
                      </div>
                    </div>
                  </Popup>
                </Polygon>
              );
            })}
          </MapContainer>

          {/* LEGEND */}
          <div className="absolute bottom-4 left-4 z-[400] bg-slate-900/90 backdrop-blur p-3 rounded-xl border border-slate-700/80 text-[11px] space-y-1.5 shadow-xl">
            <div className="font-bold text-white mb-1">
              Cadastral Integrity Legend
            </div>

            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded bg-red-500" />
              <span className="text-slate-300">
                High Risk / Encroachment (Risk &gt; 75)
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded bg-amber-500" />
              <span className="text-slate-300">
                Review Required (Risk 40-75)
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded bg-emerald-500" />
              <span className="text-slate-300">
                Verified Clean (Risk &lt; 40)
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <span className="w-3 h-1 bg-red-500 border border-dashed border-red-300" />
              <span className="text-slate-300">
                NH-27 Highway Corridor Buffer
              </span>
            </div>
          </div>

          {/* LOADING */}
          {loading && (
            <div className="absolute inset-0 z-[500] flex items-center justify-center bg-slate-950/60 backdrop-blur-sm">
              <div className="bg-slate-900 border border-slate-700 rounded-xl px-5 py-3 text-sm text-slate-300">
                Loading cadastral parcels...
              </div>
            </div>
          )}
        </div>

        {/* DETAILS PANEL */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl overflow-y-auto flex flex-col justify-between">
          {selectedParcel ? (
            <div className="space-y-4">
              {/* TITLE */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                    ULPIN: {selectedParcel.ulpin}
                  </span>

                  <h3 className="text-xl font-black text-white mt-1.5">
                    भूखंड खसरा #{selectedParcel.khasra_no}
                  </h3>

                  <p className="text-xs text-slate-400">
                    Khata #{selectedParcel.khata_no}
                    {' | '}
                    {selectedParcel.village}
                    {', '}
                    {selectedParcel.tehsil}
                  </p>
                </div>

                {/* RISK */}
                <div
                  className={`text-right px-3 py-1 rounded-lg border ${
                    selectedParcel.risk_score >= 75
                      ? 'bg-red-500/20 border-red-500/40 text-red-400'
                      : selectedParcel.risk_score >= 40
                        ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                        : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                  }`}
                >
                  <div className="text-[10px] uppercase font-bold tracking-wider">
                    Risk Score
                  </div>

                  <div className="text-xl font-black">
                    {selectedParcel.risk_score}/100
                  </div>
                </div>
              </div>

              {/* AREA */}
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between text-xs gap-3">
                  <span className="text-slate-400">
                    Official Recorded Area:
                  </span>

                  <span className="font-mono font-bold text-white text-right">
                    {selectedParcel.official_area_ha} Ha
                    {selectedParcel.official_area_bigha != null &&
                      ` (${selectedParcel.official_area_bigha} Bigha)`}
                  </span>
                </div>

                <div className="flex justify-between text-xs gap-3">
                  <span className="text-slate-400">
                    GIS Satellite Polygon Area:
                  </span>

                  <span className="font-mono font-bold text-cyan-400">
                    {selectedParcel.gis_calculated_area_ha} Ha
                  </span>
                </div>

                <div className="flex justify-between text-xs pt-1.5 border-t border-slate-800/80 gap-3">
                  <span className="text-slate-400 font-medium">
                    Variance / Disparity:
                  </span>

                  <span
                    className={`font-mono font-bold ${
                      Math.abs(
                        Number(
                          selectedParcel.area_discrepancy_pct
                        )
                      ) > 5
                        ? 'text-red-400'
                        : 'text-emerald-400'
                    }`}
                  >
                    {Number(
                      selectedParcel.area_discrepancy_pct
                    ) > 0
                      ? `+${selectedParcel.area_discrepancy_pct}%`
                      : `${selectedParcel.area_discrepancy_pct}%`}

                    {Math.abs(
                      Number(
                        selectedParcel.area_discrepancy_pct
                      )
                    ) > 10
                      ? ' 🔴 Discrepancy'
                      : ' 🟢 Match'}
                  </span>
                </div>
              </div>

              {/* OWNER */}
              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">
                    Recorded Owner (पंजीकृत खातेदार):
                  </span>

                  <span className="font-bold text-slate-200">
                    {selectedParcel.recorded_owner}
                  </span>
                </div>

                {/* LITIGATION */}
                {selectedParcel.litigation?.is_litigated && (
                  <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300">
                    <span className="font-bold flex items-center gap-1 text-[11px]">
                      <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                      Active Revenue Court Stay Order
                    </span>

                    <p className="text-[10px] mt-0.5 text-red-200">
                      {selectedParcel.litigation.case_no}
                      {' '}
                      ({selectedParcel.litigation.court})
                    </p>
                  </div>
                )}

                {/* BANK LIEN */}
                {selectedParcel.banking_lien?.has_lien && (
                  <div className="p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-300">
                    <span className="font-bold flex items-center gap-1 text-[11px]">
                      <Info className="w-3.5 h-3.5 text-blue-400" />
                      Commercial Bank Mortgage / Lien
                    </span>

                    <p className="text-[10px] mt-0.5 text-blue-200">
                      {selectedParcel.banking_lien.bank_name}
                      {' '}
                      (Rs{' '}
                      {Number(
                        selectedParcel.banking_lien
                          .sanctioned_amount_inr || 0
                      ).toLocaleString('en-IN')}
                      )
                    </p>
                  </div>
                )}

                {/* LAND TYPE */}
                {selectedParcel.land_type && (
                  <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">
                      Land Type:
                    </span>

                    <span className="font-bold text-slate-200">
                      {selectedParcel.land_type}
                    </span>
                  </div>
                )}
              </div>

              {/* ACTION */}
              <div className="pt-3 border-t border-slate-800 space-y-2">
                <button
                  type="button"
                  onClick={() =>
                    onSelectParcel(
                      selectedParcel.khasra_no
                    )
                  }
                  className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold text-xs rounded-xl shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-1.5"
                >
                  <span>
                    Open Full Digital Land Twin
                  </span>

                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-center text-slate-500 text-xs">
              Select a cadastral parcel polygon on the map
              to inspect integrity metrics.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
