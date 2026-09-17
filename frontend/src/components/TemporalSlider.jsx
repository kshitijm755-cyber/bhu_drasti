import React, { useState } from 'react';
import { 
  Layers, 
  Sliders, 
  AlertTriangle, 
  CheckCircle2, 
  Eye, 
  Calendar,
  Sparkles,
  ArrowRight
} from 'lucide-react';

export default function TemporalSlider() {
  const [sliderPos, setSliderPos] = useState(50);
  const [showAiMask, setShowAiMask] = useState(true);
  const [selectedCase, setSelectedCase] = useState('khasra_142'); // khasra_142 (highway) or khasra_147 (pond)

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-400" />
            <span>Satellite + AI Temporal Change Detection (कालपरिवर्तन पहचान)</span>
          </h2>
          <p className="text-xs text-slate-400">
            Comparing historical satellite imagery (2020 Sentinel/Cartosat) vs present (2026) to detect unauthorized construction, highway encroachment & waterbody shrinkage.
          </p>
        </div>

        <div className="flex items-center space-x-3 text-xs">
          <select
            value={selectedCase}
            onChange={(e) => setSelectedCase(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-xs font-semibold text-amber-400 px-3 py-1.5 rounded-lg focus:outline-none"
          >
            <option value="khasra_142">Khasra 142: NH-27 Highway Widening Encroachment</option>
            <option value="khasra_147">Khasra 147: Talab (Waterbody) Encroachment & Construction</option>
          </select>

          <button
            onClick={() => setShowAiMask(!showAiMask)}
            className={`px-3 py-1.5 rounded-lg border font-semibold transition-all flex items-center gap-1.5 ${
              showAiMask 
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' 
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Anomaly Mask</span>
          </button>
        </div>
      </div>

      {/* Main Interactive Comparison Viewport */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
        <div className="flex items-center justify-between text-xs font-bold text-slate-400">
          <span className="flex items-center gap-1.5 text-slate-300">
            <Calendar className="w-3.5 h-3.5 text-amber-400" />
            HISTORICAL BASELINE: March 2020 (Sentinel-2 10m / SoI)
          </span>
          <span className="text-amber-400">
            Drag slider to inspect changes across time ({sliderPos}%)
          </span>
          <span className="flex items-center gap-1.5 text-slate-300">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            CURRENT AUDIT: September 2026 (High-Res 0.5m)
          </span>
        </div>

        {/* Visual Comparison Split Canvas */}
        <div className="relative h-96 rounded-xl overflow-hidden border border-slate-700 select-none bg-slate-950 shadow-inner">
          {/* Background: 2026 Present Image Simulation */}
          <div className="absolute inset-0 w-full h-full bg-slate-900 flex items-center justify-center">
            {/* Visual simulation of 2026 landscape */}
            <div className="w-full h-full relative overflow-hidden bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-950">
              {/* Cadastral Parcel Grid */}
              <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px]"></div>

              {/* Highway NH-27 (2026 widened) */}
              <div className="absolute top-10 left-0 right-0 h-28 bg-slate-800 border-y-2 border-amber-500/50 flex items-center justify-center">
                <span className="text-xs font-mono font-bold tracking-widest text-slate-400">
                  NH-27 4-LANE EXPANSION CORRIDOR (2026)
                </span>
              </div>

              {/* Encroached / Constructed Plinth */}
              <div className="absolute top-36 left-1/3 w-48 h-32 bg-amber-900/60 border-2 border-red-500 rounded-lg flex flex-col items-center justify-center p-2 text-center">
                <span className="text-[11px] font-bold text-red-300">
                  {selectedCase === 'khasra_142' ? 'Commercial Dhaba & Parking (Unlawful Sec 80)' : 'Illegal Plinth on Talab Bed'}
                </span>
                <span className="text-[10px] text-slate-300 mt-1">Area: 0.28 Ha Encroachment</span>
              </div>

              {/* AI Detection Heatmap Mask Overlay */}
              {showAiMask && (
                <div className="absolute top-34 left-[32%] w-52 h-36 bg-red-500/30 border border-red-500 rounded-xl animate-pulse flex items-end justify-end p-2 pointer-events-none">
                  <span className="text-[10px] bg-red-600 text-white font-bold px-2 py-0.5 rounded shadow">
                    Change Conf: 96.2%
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Foreground: 2020 Historical Image (Clipped by sliderPos) */}
          <div 
            className="absolute inset-0 h-full overflow-hidden border-r-2 border-amber-400 transition-all duration-75"
            style={{ width: `${sliderPos}%` }}
          >
            <div className="w-[1000px] h-full relative bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-900">
              <div className="absolute inset-0 opacity-30 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px]"></div>

              {/* Highway in 2020: Narrow 2-lane road only */}
              <div className="absolute top-14 left-0 right-0 h-14 bg-slate-800 border-y border-slate-600 flex items-center justify-center">
                <span className="text-xs font-mono text-slate-400">
                  OLD 2-LANE STATE HIGHWAY (2020)
                </span>
              </div>

              {/* Pristine Agriculture Land in 2020 */}
              <div className="absolute top-36 left-1/3 w-48 h-32 border border-dashed border-emerald-500/50 rounded-lg flex items-center justify-center text-emerald-400 text-xs font-semibold">
                Pure Agricultural Crop Field (2020)
              </div>
            </div>
          </div>

          {/* Slider Thumb Handle */}
          <div 
            className="absolute top-0 bottom-0 w-1 bg-amber-400 cursor-ew-resize flex items-center justify-center"
            style={{ left: `${sliderPos}%` }}
          >
            <div className="w-8 h-8 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg font-bold text-xs pointer-events-none">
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
            onChange={(e) => setSliderPos(e.target.value)}
            className="w-full accent-amber-500 cursor-ew-resize"
          />
          <div className="flex justify-between text-xs text-slate-400">
            <span>&larr; 100% 2020 Baseline</span>
            <span className="font-semibold text-amber-400">Temporal Comparison Slider</span>
            <span>100% 2026 Present &rarr;</span>
          </div>
        </div>

        {/* Change Detection Findings Card */}
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              Automated AI Change Findings (स्वचालित परिवर्तन विश्लेषण)
            </span>
            <span className="text-red-400 font-bold font-mono">
              Encroached Area: -0.28 Ha (-15.5%)
            </span>
          </div>
          <p className="text-slate-300">
            Satellite temporal analysis detects that between 2020 and 2026, the northern boundary of Khasra 142 was cut by the NH-27 4-laning project, and a non-agricultural commercial structure was erected without mandatory Section 80 Revenue Code conversion approval.
          </p>
        </div>

      </div>
    </div>
  );
}
