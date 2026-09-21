import React, { useState } from 'react';
import {
  UserCheck,
  QrCode,
  AlertTriangle,
  ShieldCheck,
  Send,
  MessageSquare
} from 'lucide-react';

export default function CitizenPortal() {
  const [searchKhasra, setSearchKhasra] = useState('142');
  const [parcelData, setParcelData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [simulatedAlert, setSimulatedAlert] = useState(null);
  const [alertSending, setAlertSending] = useState(false);
  const [error, setError] = useState('');

  const defaultParcelData = {
    ulpin: 'UP04-26N81E-0142',
    recorded_owner: 'Ramlal Verma',
    official_area_ha: 1.8,
    land_type: 'Krishi (Agricultural)',
    risk_score: 85
  };

  const handleSearch = async (e) => {
    e.preventDefault();

    const khasra = searchKhasra.trim();

    if (!khasra) {
      setError('Please enter a Khasra number.');
      return;
    }

    setLoading(true);
    setError(null);
    setSimulatedAlert(null);

    try {
      const res = await fetch(`/api/parcels/${encodeURIComponent(khasra)}`);

      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }

      const data = await res.json();
      setParcelData(data);
    } catch (err) {
      console.error('Failed to search parcel:', err);

      // Demo fallback data
      setParcelData({
        ...defaultParcelData,
        ulpin: `UP04-26N81E-${khasra.padStart(4, '0')}`
      });

      setError('API unavailable. Showing demo parcel data.');
    } finally {
      setLoading(false);
    }
  };

  const triggerSmsAlert = async () => {
    if (!searchKhasra.trim()) {
      setError('Please enter a Khasra number first.');
      return;
    }

    setAlertSending(true);
    setError(null);

    try {
      const res = await fetch('/api/alerts/simulate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          khasra_no: searchKhasra.trim(),
          phone: '+91 98765-43210'
        })
      });

      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }

      const data = await res.json();

      setSimulatedAlert({
        message:
          data.message ||
          `Unauthorized mutation attempt detected for Khasra #${searchKhasra}. Please verify your land records immediately.`,
        trace_id: data.trace_id || `TRACE-${Date.now()}`,
      });
    } catch (err) {
      console.error('Failed to send SMS alert:', err);

      // Demo fallback
      setSimulatedAlert({
        message: `Unauthorized mutation attempt detected for Khasra #${searchKhasra}. Please verify your land records immediately.`,
        trace_id: `DEMO-${Date.now()}`
      });
    } finally {
      setAlertSending(false);
    }
  };

  const data = parcelData || defaultParcelData;
  const riskScore = Number(data.risk_score || 0);
  const isRisky = riskScore >= 70;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">

      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">

        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-amber-400" />

            <span>
              Citizen Land Passbook & Mutation Fraud Warning Portal
              <span className="text-slate-400">
                {' '} (नागरिक भू-पासबुक)
              </span>
            </span>
          </h2>

          <p className="text-xs text-slate-400 mt-1">
            Transparent farmer empowerment: Check your parcel health score
            and receive real-time SMS alerts if unauthorized mutations are
            attempted.
          </p>
        </div>

        {/* Search */}
        <form
          onSubmit={handleSearch}
          className="flex items-center space-x-2 w-full sm:w-auto"
        >
          <input
            type="text"
            value={searchKhasra}
            onChange={(e) => setSearchKhasra(e.target.value)}
            placeholder="Enter Khasra No. (e.g. 142)"
            className="w-full sm:w-48 px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500 font-bold"
          />

          <button
            type="submit"
            disabled={loading}
            className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-bold text-xs rounded-lg transition-all shadow-md shadow-amber-500/20"
          >
            {loading ? 'Checking...' : 'Check'}
          </button>
        </form>
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-300">
          {error}
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Digital Passbook */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-slate-700 p-6 rounded-2xl shadow-2xl space-y-5 relative overflow-hidden">

          {/* Passbook Header */}
          <div className="flex items-start justify-between border-b border-slate-800 pb-4">

            <div>
              <span className="text-[10px] font-mono text-amber-400 font-bold uppercase tracking-wider block">
                GOVERNMENT OF UTTAR PRADESH • REVENUE DEPARTMENT
              </span>

              <h3 className="text-xl font-black text-white mt-1">
                डिजिटल भू-पासबुक
              </h3>

              <p className="text-xs text-slate-400">
                ULPIN: {data.ulpin} • Khasra #{searchKhasra}
              </p>
            </div>

            <div className="w-12 h-12 bg-slate-800 border border-slate-700 rounded-lg flex items-center justify-center text-slate-400">
              <QrCode className="w-8 h-8" />
            </div>
          </div>

          {/* Parcel Information */}
          <div className="grid grid-cols-2 gap-3 text-xs">

            <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[10px]">
                पंजीकृत खातेदार (Landowner):
              </span>

              <span className="font-bold text-white text-sm">
                {data.recorded_owner || 'Ramlal Verma'}
              </span>
            </div>

            <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[10px]">
                कुल क्षेत्रफल (Recorded Area):
              </span>

              <span className="font-bold text-amber-400 text-sm font-mono">
                {Number(data.official_area_ha || 0).toFixed(2)} Hectares
              </span>
            </div>

            <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[10px]">
                भूमि श्रेणी (Land Use):
              </span>

              <span className="font-bold text-slate-200">
                {data.land_type || 'Krishi (Agricultural)'}
              </span>
            </div>

            <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
              <span className="text-slate-400 block text-[10px]">
                सुरक्षा स्थिति (Integrity Status):
              </span>

              <span
                className={`font-bold ${
                  isRisky
                    ? 'text-red-400'
                    : 'text-emerald-400'
                }`}
              >
                {isRisky
                  ? '⚠️ Scrutiny Flagged'
                  : '🟢 100% Secure'}
              </span>
            </div>
          </div>

          {/* Risk Alert */}
          {isRisky ? (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-300 space-y-1">

              <span className="font-bold flex items-center gap-1.5 text-red-400">
                <AlertTriangle className="w-4 h-4" />
                Discrepancy / Injunction Alert:
              </span>

              <p className="text-[11px] text-red-200">
                15.5% area mismatch detected vs satellite boundary.
                Tehsildar Court notice generated.
              </p>

              <div className="text-[10px] text-red-400 font-mono">
                Risk Score: {riskScore}/100
              </div>
            </div>
          ) : (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center gap-2">

              <ShieldCheck className="w-5 h-5 text-emerald-400" />

              <span>
                All records verified. No encumbrances or adverse claims found.
              </span>
            </div>
          )}

          {/* SMS Button */}
          <div className="pt-2">

            <button
              type="button"
              onClick={triggerSmsAlert}
              disabled={alertSending}
              className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-60 disabled:cursor-not-allowed text-slate-950 font-extrabold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-1.5"
            >
              <Send className="w-4 h-4" />

              <span>
                {alertSending
                  ? 'Sending Live SMS Alert...'
                  : 'Simulate Unauthorized Mutation Alert'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile SMS Preview */}
        <div className="bg-slate-900 border-4 border-slate-700 rounded-[2.5rem] p-5 shadow-2xl flex flex-col justify-between max-w-sm mx-auto w-full">

          <div>

            {/* Phone Speaker */}
            <div className="w-28 h-3.5 bg-slate-800 rounded-full mx-auto mb-4" />

            {/* Phone Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-4 text-xs text-slate-400">

              <span className="font-bold text-white flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                Messages • GOV-BHUDOC
              </span>

              <span>SIM 1 • 5G</span>
            </div>

            <div className="space-y-3 font-sans">

              <div className="text-center text-[10px] text-slate-500">
                Today 12:15 PM
              </div>

              {simulatedAlert ? (
                <div className="p-3.5 bg-slate-800 text-slate-100 rounded-2xl rounded-tl-sm text-xs border border-slate-700 shadow-md space-y-1.5">

                  <div className="flex items-center justify-between text-[10px] text-amber-400 font-bold">
                    <span>BHU-DRISHTI GOVT ALERT</span>
                    <span>Just now</span>
                  </div>

                  <p className="text-xs leading-relaxed text-slate-200">
                    {simulatedAlert.message}
                  </p>

                  <div className="text-[9px] text-slate-400 pt-1 border-t border-slate-700/60 flex justify-between">
                    <span>
                      Trace: {simulatedAlert.trace_id}
                    </span>

                    <span className="text-emerald-400">
                      Delivered
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center text-slate-500 text-xs italic">
                  Click "Simulate Unauthorized Mutation Alert" to test
                  real-time citizen fraud warning notification.
                </div>
              )}
            </div>
          </div>

          <div className="text-center text-[10px] text-slate-500 pt-4">
            Prevents Ghost Mutations & Forged Registries • DoLR Mandate
          </div>
        </div>
      </div>
    </div>
  );
}