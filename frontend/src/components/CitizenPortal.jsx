import React, { useState } from 'react';
import { 
  UserCheck, 
  Search, 
  ShieldCheck, 
  AlertTriangle, 
  MessageSquare, 
  Smartphone, 
  Send, 
  Bell, 
  QrCode,
  CheckCircle2
} from 'lucide-react';

export default function CitizenPortal() {
  const [searchKhasra, setSearchKhasra] = useState('142');
  const [parcelData, setParcelData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [simulatedAlert, setSimulatedAlert] = useState(null);
  const [alertSending, setAlertSending] = useState(false);

  const handleSearch = async (e) => {
    e?.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`/api/parcels/${searchKhasra}`);
      const data = await res.json();
      setParcelData(data);
      setLoading(false);
    } catch (err) {
      console.error('Failed to search parcel', err);
      setLoading(false);
    }
  };

  const triggerSmsAlert = async () => {
    setAlertSending(true);
    try {
      const res = await fetch('/api/alerts/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ khasra_no: searchKhasra, phone: '+91 98765-43210' })
      });
      const data = await res.json();
      setSimulatedAlert(data);
      setAlertSending(false);
    } catch (err) {
      console.error('Failed to send SMS alert', err);
      setAlertSending(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-amber-400" />
            <span>Citizen Land Passbook & Mutation Fraud Warning Portal (नागरिक भू-पासबुक)</span>
          </h2>
          <p className="text-xs text-slate-400">
            Transparent farmer empowerment: Check your parcel health score and receive real-time SMS alerts if unauthorized mutations are attempted.
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex items-center space-x-2 w-full sm:w-auto">
          <input
            type="text"
            value={searchKhasra}
            onChange={(e) => setSearchKhasra(e.target.value)}
            placeholder="Enter Khasra No (e.g. 142)"
            className="px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500 font-bold"
          />
          <button
            type="submit"
            className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-all shadow-md shadow-amber-500/20"
          >
            Check
          </button>
        </form>
      </div>

      {/* Main Grid: Citizen Passbook Card + Live SMS Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left: Digital Land Passbook Card */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-slate-700 p-6 rounded-2xl shadow-2xl space-y-5 relative overflow-hidden">
          <div className="flex items-start justify-between border-b border-slate-800 pb-4">
            <div>
              <span className="text-[10px] font-mono text-amber-400 font-bold uppercase tracking-wider block">
                GOVERNMENT OF UTTAR PRADESH &bull; REVENUE DEPARTMENT
              </span>
              <h3 className="text-xl font-black text-white mt-1">
                डिजिटल भू-पासबुक (Digital Land Passbook)
              </h3>
              <p className="text-xs text-slate-400">
                ULPIN: {parcelData?.ulpin || 'UP04-26N81E-0142'} &bull; Khasra #{searchKhasra}
              </p>
            </div>

            <div className="w-12 h-12 bg-slate-800 border border-slate-700 rounded-lg flex items-center justify-center text-slate-400">
              <QrCode className="w-8 h-8" />
            </div>
          </div>

          {/* Passbook Fields */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[10px]">पंजीकृत खातेदार (Landowner):</span>
              <span className="font-bold text-white text-sm">{parcelData?.recorded_owner || 'Ramlal Verma'}</span>
            </div>

            <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[10px]">कुल क्षेत्रफल (Recorded Area):</span>
              <span className="font-bold text-amber-400 text-sm font-mono">{parcelData?.official_area_ha || 1.80} Hectares</span>
            </div>

            <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[10px]">भूमि श्रेणी (Land Use):</span>
              <span className="font-bold text-slate-200">{parcelData?.land_type || 'Krishi (Agricultural)'}</span>
            </div>

            <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[10px]">सुरक्षा स्थिति (Integrity Status):</span>
              <span className={`font-bold ${parcelData?.risk_score >= 70 ? 'text-red-400' : 'text-emerald-400'}`}>
                {parcelData?.risk_score >= 70 ? '⚠️ Scrutiny Flagged' : '🟢 100% Secure'}
              </span>
            </div>
          </div>

          {/* Warning / Active Alerts */}
          {parcelData?.risk_score >= 70 ? (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-300 space-y-1">
              <span className="font-bold flex items-center gap-1.5 text-red-400">
                <AlertTriangle className="w-4 h-4" />
                Discrepancy / Injunction Alert:
              </span>
              <p className="text-[11px] text-red-200">
                15.5% area mismatch detected vs satellite boundary. Tehsildar Court notice generated.
              </p>
            </div>
          ) : (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>All records verified. No encumbrances or adverse claims found.</span>
            </div>
          )}

          {/* Test Trigger Button */}
          <div className="pt-2">
            <button
              onClick={triggerSmsAlert}
              disabled={alertSending}
              className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-1.5"
            >
              <Send className="w-4 h-4" />
              <span>{alertSending ? 'Sending Live SMS Alert...' : 'Simulate Unauthorized Mutation Alert'}</span>
            </button>
          </div>
        </div>

        {/* Right: Farmer's Phone Screen SMS Simulator */}
        <div className="bg-slate-900 border-4 border-slate-700 rounded-[2.5rem] p-5 shadow-2xl flex flex-col justify-between max-w-sm mx-auto w-full">
          <div>
            {/* Phone Top Notch */}
            <div className="w-28 h-3.5 bg-slate-800 rounded-full mx-auto mb-4"></div>

            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-4 text-xs text-slate-400">
              <span className="font-bold text-white flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                Messages &bull; GOV-BHUDOC
              </span>
              <span>SIM 1 &bull; 5G</span>
            </div>

            {/* SMS Chat Bubbles */}
            <div className="space-y-3 font-sans">
              <div className="text-center text-[10px] text-slate-500">Today 12:15 PM</div>

              {simulatedAlert ? (
                <div className="p-3.5 bg-slate-800 text-slate-100 rounded-2xl rounded-tl-sm text-xs border border-slate-700 shadow-md space-y-1.5 animate-in fade-in duration-300">
                  <div className="flex items-center justify-between text-[10px] text-amber-400 font-bold">
                    <span>BHU-DRISHTI GOVT ALERT</span>
                    <span>Just now</span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-200">
                    {simulatedAlert.message}
                  </p>
                  <div className="text-[9px] text-slate-400 pt-1 border-t border-slate-700/60 flex justify-between">
                    <span>Trace: {simulatedAlert.trace_id}</span>
                    <span className="text-emerald-400">Delivered</span>
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center text-slate-500 text-xs italic">
                  Click "Simulate Unauthorized Mutation Alert" to test real-time citizen fraud warning notification.
                </div>
              )}
            </div>
          </div>

          <div className="text-center text-[10px] text-slate-500 pt-4">
            Prevents Ghost Mutations & Forged Registries &bull; DoLR Mandate
          </div>
        </div>

      </div>
    </div>
  );
}
