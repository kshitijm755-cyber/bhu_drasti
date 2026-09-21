import React, { useState } from 'react';
import {
  Compass,
  Wifi,
  WifiOff,
  Camera,
  UploadCloud,
  CheckCircle2
} from 'lucide-react';

export default function FieldPatwariApp() {
  const [isOnline, setIsOnline] = useState(true);
  const [selectedKhasra, setSelectedKhasra] = useState('142');
  const [photoCaptured, setPhotoCaptured] = useState(false);
  const [reportSubmitted, setReportSubmitted] = useState(false);
  const [groundArea, setGroundArea] = useState('1.52');

  const [gpsCoordinates] = useState({
    lat: 26.91435,
    lon: 81.1831,
    accuracy: 1.2
  });

  const [lekhpalNotes, setLekhpalNotes] = useState(
    'मौके पर निरीक्षण में पाया गया कि एनएच-27 चौड़ीकरण के कारण उत्तर दिशा में 0.28 हेक्टेयर रकबा प्रभावित है। सड़क किनारे बिना धारा 80 के वाणिज्यिक ढाबा निर्मित है।'
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!photoCaptured) {
      alert('Please attach a field evidence photo before submitting.');
      return;
    }

    setReportSubmitted(true);
    try {
      const response = await fetch('/api/field-reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          khasra_no: selectedKhasra,
          ground_area_ha: Number(groundArea),
          gps: { ...gpsCoordinates, accuracy_m: gpsCoordinates.accuracy },
          remarks: lekhpalNotes,
          evidence_attached: true,
          officer: 'Lekhpal / Patwari (Field)'
        })
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      setPhotoCaptured(false);
      alert(`Field report ${data.report_id} synced to Tehsildar Sadar Portal.`);
    } catch (error) {
      console.error('Field report sync failed:', error);
      alert('Field report could not be synced. Check the Flask backend.');
    } finally {
      setReportSubmitted(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-6 space-y-4">

      <div className="bg-slate-900 border-4 border-slate-700 rounded-[2.5rem] p-4 shadow-2xl shadow-slate-950/80 overflow-hidden relative">

        {/* Phone Speaker */}
        <div className="w-36 h-4 bg-slate-800 rounded-full mx-auto mb-3 flex items-center justify-center">
          <div className="w-2.5 h-2.5 rounded-full bg-slate-950" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">

          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 rounded-lg bg-amber-500 flex items-center justify-center text-slate-950 font-bold text-xs">
              लेख
            </div>

            <div>
              <div className="text-xs font-black text-white">
                पटवारी फील्ड साथी (Lekhpal AI)
              </div>

              <div className="text-[10px] text-slate-400">
                Halqa: Rampur, Tehsil Sadar
              </div>
            </div>
          </div>

          {/* Online / Offline */}
          <button
            type="button"
            onClick={() => setIsOnline((prev) => !prev)}
            className={`flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
              isOnline
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
            }`}
          >
            {isOnline ? (
              <Wifi className="w-3 h-3" />
            ) : (
              <WifiOff className="w-3 h-3" />
            )}

            <span>
              {isOnline ? 'Online Sync' : 'Offline Mode'}
            </span>
          </button>
        </div>

        {/* GPS Information */}
        <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1 text-xs mb-3">

          <div className="flex items-center justify-between text-[11px] font-bold text-slate-300 gap-2">

            <span className="flex items-center gap-1">
              <Compass
                className="w-3.5 h-3.5 text-amber-400 animate-spin"
                style={{ animationDuration: '8s' }}
              />

              DGPS High-Precision Geotag
            </span>

            <span className="text-emerald-400 font-mono whitespace-nowrap">
              RTK Accuracy: ±{gpsCoordinates.accuracy}m
            </span>
          </div>

          <div className="font-mono text-[11px] text-slate-400">
            Lat: {gpsCoordinates.lat} • Lon: {gpsCoordinates.lon}
          </div>

          <div className="text-[10px] text-amber-400 font-semibold">
            Auto-Identified Parcel: Khasra #{selectedKhasra} (Centroid Match)
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">

          {/* Khasra Selection */}
          <div>
            <label
              htmlFor="khasra"
              className="block text-[11px] text-slate-400 font-medium mb-1"
            >
              Select Khasra to Inspect:
            </label>

            <select
              id="khasra"
              value={selectedKhasra}
              onChange={(e) => setSelectedKhasra(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-bold focus:outline-none focus:border-amber-500"
            >
              <option value="142">
                Khasra 142 (Recorded: 1.80 Ha • Ramlal Verma)
              </option>

              <option value="143">
                Khasra 143 (Recorded: 2.40 Ha • Vikas Yadav)
              </option>

              <option value="144">
                Khasra 144 (Recorded: 3.10 Ha • Somaru Gond ST)
              </option>

              <option value="147">
                Khasra 147 (Recorded: 2.20 Ha • Gram Sabha Talab)
              </option>
            </select>
          </div>

          {/* Photo */}
          <div>
            <label className="block text-[11px] text-slate-400 font-medium mb-1">
              Geotagged Field Evidence Photo:
            </label>

            <button
              type="button"
              onClick={() => setPhotoCaptured((prev) => !prev)}
              className={`w-full p-4 rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all ${
                photoCaptured
                  ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300'
                  : 'border-slate-700 bg-slate-950 text-slate-400 hover:border-amber-500'
              }`}
            >
              <Camera className="w-6 h-6 mb-1" />

              <span className="font-semibold text-xs">
                {photoCaptured
                  ? 'Photo Attached (Lat: 26.914, Lon: 81.183)'
                  : 'Tap to Capture Boundary Photo'}
              </span>

              <span className="text-[10px] text-slate-500">
                EXIF Geotag + Timestamp Baked In
              </span>
            </button>
          </div>

          {/* Ground Area */}
          <div>
            <label
              htmlFor="ground-area"
              className="block text-[11px] text-slate-400 font-medium mb-1"
            >
              Ground Measured Area:
            </label>

            <div className="relative">
              <input
                id="ground-area"
                type="number"
                min="0"
                step="0.01"
                value={groundArea}
                onChange={(e) => setGroundArea(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 pr-20 text-white font-mono font-bold focus:outline-none focus:border-amber-500"
              />

              <span className="absolute right-3 top-2 text-slate-400 text-xs">
                Hectares
              </span>
            </div>
          </div>

          {/* Remarks */}
          <div>
            <label
              htmlFor="remarks"
              className="block text-[11px] text-slate-400 font-medium mb-1"
            >
              Field Panchanama Remarks:
            </label>

            <textarea
              id="remarks"
              rows={3}
              value={lekhpalNotes}
              onChange={(e) => setLekhpalNotes(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 text-xs focus:outline-none focus:border-amber-500 resize-none"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={reportSubmitted}
            className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-70 disabled:cursor-not-allowed text-slate-950 font-black rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-1.5"
          >
            {reportSubmitted ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-950 animate-bounce" />
                <span>Syncing Field Report...</span>
              </>
            ) : (
              <>
                <UploadCloud className="w-4 h-4" />
                <span>Submit Ground Inspection Report</span>
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-3 text-center text-[10px] text-slate-500">
          Local SQLite Cache • 0 Pending Uploads • GPS Precision Lock Active
        </div>
      </div>
    </div>
  );
}