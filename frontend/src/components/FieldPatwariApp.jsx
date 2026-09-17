import React, { useState } from 'react';
import { 
  Smartphone, 
  MapPin, 
  Camera, 
  CheckCircle2, 
  Wifi, 
  WifiOff, 
  UploadCloud, 
  FileCheck,
  Compass,
  Layers
} from 'lucide-react';

export default function FieldPatwariApp() {
  const [isOnline, setIsOnline] = useState(true);
  const [selectedKhasra, setSelectedKhasra] = useState('142');
  const [photoCaptured, setPhotoCaptured] = useState(false);
  const [reportSubmitted, setReportSubmitted] = useState(false);
  const [gpsCoordinates, setGpsCoordinates] = useState({ lat: 26.91435, lon: 81.18310, accuracy: 1.2 });
  const [lekhpalNotes, setLekhpalNotes] = useState(
    'मौके पर निरीक्षण में पाया गया कि एनएच-27 चौड़ीकरण के कारण उत्तर दिशा में 0.28 हेक्टेयर रकबा प्रभावित है। सड़क किनारे बिना धारा 80 के वाणिज्यिक ढाबा निर्मित है।'
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    setReportSubmitted(true);
    setTimeout(() => {
      setReportSubmitted(false);
      setPhotoCaptured(false);
      alert('Field Inspection Report (Panchanama) synced to Tehsildar Sadar Portal.');
    }, 2500);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-6 space-y-4">
      {/* Mobile Shell Frame */}
      <div className="bg-slate-900 border-4 border-slate-700 rounded-[2.5rem] p-4 shadow-2xl shadow-slate-950/80 overflow-hidden relative">
        {/* Mobile Camera Notch */}
        <div className="w-36 h-4 bg-slate-800 rounded-full mx-auto mb-3 flex items-center justify-center">
          <div className="w-2.5 h-2.5 rounded-full bg-slate-950"></div>
        </div>

        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 rounded-lg bg-amber-500 flex items-center justify-center text-slate-950 font-bold text-xs">
              लेख
            </div>
            <div>
              <div className="text-xs font-black text-white">पटवारी फील्ड साथी (Lekhpal AI)</div>
              <div className="text-[10px] text-slate-400">Halqa: Rampur, Tehsil Sadar</div>
            </div>
          </div>

          {/* Offline Toggle Badge */}
          <button 
            onClick={() => setIsOnline(!isOnline)}
            className={`flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
              isOnline 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
            }`}
          >
            {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            <span>{isOnline ? 'Online Sync' : 'Offline Mode'}</span>
          </button>
        </div>

        {/* Live GPS Card */}
        <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1 text-xs mb-3">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
            <span className="flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '8s' }} />
              DGPS High-Precision Geotag
            </span>
            <span className="text-emerald-400 font-mono">RTK Accuracy: &plusmn;{gpsCoordinates.accuracy}m</span>
          </div>
          <div className="font-mono text-[11px] text-slate-400">
            Lat: {gpsCoordinates.lat} &bull; Lon: {gpsCoordinates.lon}
          </div>
          <div className="text-[10px] text-amber-400 font-semibold">
            Auto-Identified Parcel: Khasra #142 (Centroid Match)
          </div>
        </div>

        {/* Inspection Form */}
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block text-[11px] text-slate-400 font-medium mb-1">
              Select Khasra to Inspect (खसरा संख्या):
            </label>
            <select
              value={selectedKhasra}
              onChange={(e) => setSelectedKhasra(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-bold focus:outline-none focus:border-amber-500"
            >
              <option value="142">Khasra 142 (Recorded: 1.80 Ha &bull; Ramlal Verma)</option>
              <option value="143">Khasra 143 (Recorded: 2.40 Ha &bull; Vikas Yadav)</option>
              <option value="144">Khasra 144 (Recorded: 3.10 Ha &bull; Somaru Gond ST)</option>
              <option value="147">Khasra 147 (Recorded: 2.20 Ha &bull; Gram Sabha Talab)</option>
            </select>
          </div>

          {/* Photo Capture Mock */}
          <div>
            <label className="block text-[11px] text-slate-400 font-medium mb-1">
              Geotagged Field Evidence Photo (मौका फोटोग्राफ):
            </label>
            <div 
              onClick={() => setPhotoCaptured(!photoCaptured)}
              className={`p-4 rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all ${
                photoCaptured 
                  ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300' 
                  : 'border-slate-700 bg-slate-950 text-slate-400 hover:border-amber-500'
              }`}
            >
              <Camera className="w-6 h-6 mb-1" />
              <span className="font-semibold text-xs">
                {photoCaptured ? 'Photo Attached (Lat: 26.914, Lon: 81.183)' : 'Tap to Capture Boundary Photo'}
              </span>
              <span className="text-[10px] text-slate-500">EXIF Geotag + Timestamp Baked In</span>
            </div>
          </div>

          {/* Ground Measured Area Input */}
          <div>
            <label className="block text-[11px] text-slate-400 font-medium mb-1">
              Ground Measured Area (मौका वास्तविक क्षेत्रफल):
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.01"
                defaultValue="1.52"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white font-mono font-bold focus:outline-none focus:border-amber-500"
              />
              <span className="absolute right-3 top-2 text-slate-400 text-xs">Hectares</span>
            </div>
          </div>

          {/* Lekhpal Remarks */}
          <div>
            <label className="block text-[11px] text-slate-400 font-medium mb-1">
              Field Panchanama Remarks (पंचनामा विवरण):
            </label>
            <textarea
              rows="3"
              value={lekhpalNotes}
              onChange={(e) => setLekhpalNotes(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 text-xs focus:outline-none focus:border-amber-500"
            ></textarea>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={reportSubmitted}
            className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-1.5"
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

        {/* Offline Cache Status */}
        <div className="mt-3 text-center text-[10px] text-slate-500">
          Local SQLite Cache &bull; 0 Pending Uploads &bull; GPS Precision Lock Active
        </div>
      </div>
    </div>
  );
}
