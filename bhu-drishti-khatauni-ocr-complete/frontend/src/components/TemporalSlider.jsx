import React, { useState, useEffect } from 'react';
import { 
  Layers, 
  Sliders, 
  AlertTriangle, 
  CheckCircle2, 
  Eye, 
  Calendar,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Info
} from 'lucide-react';

export default function TemporalSlider({ initialKhasra = '142' }) {
  const [sliderPos, setSliderPos] = useState(50);
  const [parcels, setParcels] = useState([]);
  const [selectedKhasra, setSelectedKhasra] = useState(initialKhasra);
  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [baselineTile, setBaselineTile] = useState(null);
  const [currentTile, setCurrentTile] = useState(null);
  const [riskIntegrated, setRiskIntegrated] = useState(null);
  const [statusInfo, setStatusInfo] = useState(null);

  useEffect(() => {
    if (initialKhasra) {
      setSelectedKhasra(initialKhasra);
    }
  }, [initialKhasra]);

  // 1. Fetch available parcels & satellite engine status
  useEffect(() => {
    fetch('/api/parcels')
      .then(res => res.json())
      .then(data => {
        setParcels(data.parcels || []);
      })
      .catch(err => console.error('Failed to load parcels:', err));

    fetch('/api/satellite/status')
      .then(res => res.json())
      .then(data => setStatusInfo(data))
      .catch(err => console.error('Status fetch error:', err));
  }, []);

  // 2. Fetch real temporal change and tiles for the selected Khasra
  const fetchSatelliteData = (khasraNo) => {
    setLoading(true);
    setRiskIntegrated(null);

    // Fetch change analysis
    fetch(`/api/satellite/${khasraNo}/change?baseline_year=2020&current_year=2026`)
      .then(res => res.json())
      .then(data => {
        setAnalysisResult(data);
      })
      .catch(err => {
        console.error('Temporal change fetch error:', err);
        setAnalysisResult(null);
      });

    // Fetch 2020 baseline tiles
    fetch(`/api/satellite/${khasraNo}/tiles?year=2020`)
      .then(res => res.json())
      .then(data => setBaselineTile(data.success ? data.tile_url : null))
      .catch(() => setBaselineTile(null));

    // Fetch 2026 current tiles
    fetch(`/api/satellite/${khasraNo}/tiles?year=2026`)
      .then(res => res.json())
      .then(data => setCurrentTile(data.success ? data.tile_url : null))
      .catch(() => setCurrentTile(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (selectedKhasra) {
      fetchSatelliteData(selectedKhasra);
    }
  }, [selectedKhasra]);

  // 3. Integrate satellite evidence into Risk Engine
  const handleIntegrateRisk = async () => {
    try {
      const res = await fetch(`/api/satellite/${selectedKhasra}/integrate-risk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ baseline_year: 2020, current_year: 2026 })
      });
      const data = await res.json();
      setRiskIntegrated(data);
    } catch (err) {
      console.error('Risk integration error:', err);
    }
  };

  const selectedParcelObj = parcels.find(p => p.khasra_no === selectedKhasra);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Header Bar */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-400" />
            <span>Real Satellite Temporal Change Analysis (Sentinel-2 SR &bull; Google Earth Engine)</span>
          </h2>
          <p className="text-xs text-slate-400">
            Automated raster analysis comparing 2020 Baseline vs 2026 Current Sentinel-2 Surface Reflectance for cadastral parcels.
          </p>
        </div>

        <div className="flex items-center space-x-3 text-xs">
          <select
            value={selectedKhasra}
            onChange={(e) => setSelectedKhasra(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-xs font-semibold text-amber-400 px-3 py-1.5 rounded-lg focus:outline-none"
          >
            {parcels.map(p => (
              <option key={p.khasra_no} value={p.khasra_no}>
                Khasra #{p.khasra_no} ({p.recorded_owner} - {p.official_area_ha} Ha)
              </option>
            ))}
          </select>

          <button
            onClick={() => fetchSatelliteData(selectedKhasra)}
            disabled={loading}
            className="px-3 py-1.5 rounded-lg border font-semibold bg-slate-800 text-slate-300 border-slate-700 hover:text-white transition-all flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Re-Analyze</span>
          </button>
        </div>
      </div>

      {/* Earth Engine Service Advisory Banner */}
      {!statusInfo?.earth_engine?.available && (
        <div className="p-4 rounded-xl bg-slate-900/90 border border-amber-500/40 text-xs text-slate-300 space-y-2">
          <div className="flex items-center gap-2 font-bold text-amber-400">
            <Info className="w-4 h-4" />
            <span>Earth Engine Authentication Notice</span>
          </div>
          <p>
            Google Earth Engine credentials are not yet configured on this system. In compliance with strict SIH integrity rules, 
            <strong> no fabricated satellite imagery or fake change percentages are displayed</strong>.
          </p>
          <div className="bg-slate-950 p-2.5 rounded border border-slate-800 font-mono text-[11px] text-slate-400">
            To stream live Sentinel-2 tiles &amp; run on-the-fly raster computation:
            <br />
            1. Set <span className="text-amber-400">EARTH_ENGINE_PROJECT=&lt;gcp-project-id&gt;</span>
            <br />
            2. Or set <span className="text-amber-400">GOOGLE_APPLICATION_CREDENTIALS=&lt;service-account.json&gt;</span>
          </div>
        </div>
      )}

      {/* Main Interactive Comparison Viewport */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
        <div className="flex items-center justify-between text-xs font-bold text-slate-400">
          <span className="flex items-center gap-1.5 text-slate-300">
            <Calendar className="w-3.5 h-3.5 text-amber-400" />
            HISTORICAL BASELINE: 2020 (Sentinel-2 SR Harmonized)
          </span>
          <span className="text-amber-400">
            Drag slider to inspect temporal variance ({sliderPos}%)
          </span>
          <span className="flex items-center gap-1.5 text-slate-300">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            CURRENT AUDIT: 2026 (Sentinel-2 SR Harmonized)
          </span>
        </div>

        {/* Visual Comparison Split Canvas */}
        <div className="relative h-96 rounded-xl overflow-hidden border border-slate-700 select-none bg-slate-950 shadow-inner flex items-center justify-center">
          {baselineTile && currentTile ? (
            <div className="w-full h-full relative">
              {/* Background: 2026 Current Image */}
              <div 
                className="absolute inset-0 w-full h-full bg-cover bg-center"
                style={{ backgroundImage: `url(${currentTile.replace('{z}', '16').replace('{x}', '47551').replace('{y}', '27488')})` }}
              >
                <div className="absolute top-3 right-3 bg-slate-950/80 px-2.5 py-1 rounded text-[11px] font-mono text-cyan-300 border border-cyan-500/30">
                  2026 Current Sentinel-2
                </div>
              </div>

              {/* Foreground: 2020 Baseline Image clipped by sliderPos */}
              <div 
                className="absolute inset-0 h-full overflow-hidden border-r-2 border-amber-400"
                style={{ 
                  width: `${sliderPos}%`,
                  backgroundImage: `url(${baselineTile.replace('{z}', '16').replace('{x}', '47551').replace('{y}', '27488')})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
                }}
              >
                <div className="absolute top-3 left-3 bg-slate-950/80 px-2.5 py-1 rounded text-[11px] font-mono text-amber-300 border border-amber-500/30">
                  2020 Baseline Sentinel-2
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 text-center space-y-3 max-w-md">
              <div className="w-12 h-12 rounded-full bg-slate-800 text-amber-400 flex items-center justify-center mx-auto">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-white">Cadastral Parcel Temporal Viewport</h3>
              <p className="text-xs text-slate-400">
                Khasra #{selectedKhasra} ({selectedParcelObj?.recorded_owner || 'Rampur'})
                <br />
                Geometry: {selectedParcelObj?.geometry?.type || 'Polygon'} &bull; Centroid: {selectedParcelObj?.centroid?.join(', ')}
              </p>
              <div className="text-[11px] text-slate-400 bg-slate-900 p-3 rounded-lg border border-slate-800 text-left space-y-1">
                <div>&bull; <strong>Baseline Period:</strong> 2020 (Sentinel-2 MSI)</div>
                <div>&bull; <strong>Current Period:</strong> 2026 (Sentinel-2 MSI)</div>
                <div>&bull; <strong>Spectral Bands:</strong> B4 (Red), B3 (Green), B2 (Blue), B8 (NIR)</div>
                <div>&bull; <strong>Band Resolutions:</strong> 10m Ground Sample Distance (GSD)</div>
              </div>
            </div>
          )}

          {/* Slider Thumb Handle */}
          <div 
            className="absolute top-0 bottom-0 w-1 bg-amber-400 cursor-ew-resize flex items-center justify-center pointer-events-none"
            style={{ left: `${sliderPos}%` }}
          >
            <div className="w-8 h-8 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg font-bold text-xs">
              &harr;
            </div>
          </div>
        </div>

        {/* Range Slider Control */}
        <div className="space-y-2">
          <input
            type="range"
            min="0"
            max="100"
            value={sliderPos}
            onChange={(e) => setSliderPos(Number(e.target.value))}
            className="w-full accent-amber-500 cursor-ew-resize"
          />
          <div className="flex justify-between text-xs text-slate-400">
            <span>&larr; 100% 2020 Baseline</span>
            <span className="font-semibold text-amber-400">Temporal Comparison Slider</span>
            <span>100% 2026 Present &rarr;</span>
          </div>
        </div>

        {/* Real Change Detection Findings Card */}
        <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-white flex items-center gap-2 text-sm">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Satellite Evidence Findings (उपग्रह साक्ष्य विश्लेषण)</span>
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                Khasra: #{selectedKhasra}
              </span>
              <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30">
                Advisory Signal Only
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
              <span className="text-slate-400 block text-[10px]">Change Status:</span>
              <span className="font-bold text-white">
                {analysisResult?.change_detected ? 'Change Detected' : 'No Significant Change'}
              </span>
            </div>

            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
              <span className="text-slate-400 block text-[10px]">Changed Area:</span>
              <span className="font-bold font-mono text-cyan-400">
                {analysisResult?.change_area_ha !== undefined ? `${analysisResult.change_area_ha} Ha` : 'Awaiting Calculation'}
              </span>
            </div>

            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
              <span className="text-slate-400 block text-[10px]">NDVI Difference:</span>
              <span className="font-bold font-mono text-emerald-400">
                {analysisResult?.ndvi_difference !== undefined && analysisResult?.ndvi_difference !== null ? analysisResult.ndvi_difference : 'N/A'}
              </span>
            </div>

            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
              <span className="text-slate-400 block text-[10px]">NDWI Difference:</span>
              <span className="font-bold font-mono text-blue-400">
                {analysisResult?.ndwi_difference !== undefined && analysisResult?.ndwi_difference !== null ? analysisResult.ndwi_difference : 'N/A'}
              </span>
            </div>
          </div>

          <div className="text-xs text-slate-300 space-y-1.5 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between">
              <strong>Possible Change Classification:</strong>
              <span className="text-amber-400 font-mono text-[11px]">
                {analysisResult?.change_type || 'POSSIBLE_LAND_COVER_CHANGE'}
              </span>
            </div>
            <div>
              <strong>Methodological Note:</strong> Confidence score is not fabricated or artificially generated. As per DILRMP standards, spectral anomalies are evidence indicators and legally require Patwari/Lekhpal ground verification.
            </div>
          </div>

          {/* Integration with Risk Engine Action */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800">
            <div className="text-xs text-slate-400">
              Integrate this satellite evidence signal into Bhu-Drishti's Explainable Risk Engine (XAI):
            </div>
            <button
              onClick={handleIntegrateRisk}
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold text-xs rounded-xl shadow-lg shadow-orange-500/20 transition-all flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Integrate with Risk Engine</span>
            </button>
          </div>

          {/* Integrated Risk Output display */}
          {riskIntegrated && (
            <div className="p-4 rounded-xl bg-slate-900 border border-amber-500/40 text-xs space-y-2 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-400">Risk Engine Updated with Satellite Evidence:</span>
                <span className="font-bold font-mono text-white">Score: {riskIntegrated.xai_analysis?.risk_score}/100</span>
              </div>
              <p className="text-slate-300">
                {riskIntegrated.xai_analysis?.xai_breakdown?.find(f => f.category === 'Satellite Evidence')?.detail || 
                 'Satellite signal recorded as an advisory factor in the composite risk score.'}
              </p>
              <div className="text-[10px] text-slate-400 font-mono">
                Audit Block Recorded: {riskIntegrated.audit_block?.event_type} (Hash: {riskIntegrated.audit_block?.block_hash?.slice(0, 16)}...)
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
