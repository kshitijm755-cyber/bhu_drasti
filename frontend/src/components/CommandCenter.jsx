import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Scale, 
  Landmark, 
  Building2, 
  ChevronRight, 
  FileWarning, 
  Search, 
  ArrowUpRight,
  Sparkles
} from 'lucide-react';

export default function CommandCenter({ 
  onSelectParcel, 
  onOpenNotice, 
  setActiveTab 
}) {
  const [stats, setStats] = useState(null);
  const [parcels, setParcels] = useState([]);
  const [filterRisk, setFilterRisk] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    fetchParcels();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/stats');
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch stats', err);
    }
  };

  const fetchParcels = async () => {
    try {
      const res = await fetch('/api/parcels');
      const data = await res.json();
      setParcels(data.parcels || []);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch parcels', err);
      setLoading(false);
    }
  };

  const filteredParcels = parcels.filter((p) => {
    const matchesRisk = 
      filterRisk === 'ALL' || 
      p.risk_level === filterRisk ||
      (filterRisk === 'HIGH_RISK' && (p.risk_level === 'HIGH_RISK' || p.risk_level === 'CRITICAL_FRAUD' || p.risk_level === 'STATUTORY_VIOLATION'));
    
    const matchesSearch = 
      p.khasra_no.includes(searchTerm) || 
      p.recorded_owner.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.ulpin.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesRisk && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 py-6">
      {/* Pilot Village Overview Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-6 rounded-2xl border border-slate-700 shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>District Pilot Command: Barabanki Revenue Division</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-white mt-1">
              भू-अभिलेख सत्यनिष्ठा डैशबोर्ड (Land Integrity Command)
            </h1>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl">
              Real-time multi-record reconciliation connecting <span className="text-amber-300 font-semibold">Khatauni (ROR)</span>, <span className="text-amber-300 font-semibold">Sub-Registrar Deeds</span>, <span className="text-amber-300 font-semibold">Cadastral Maps</span>, <span className="text-amber-300 font-semibold">e-Courts</span> & <span className="text-amber-300 font-semibold">CERSAI Banking Liens</span>.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => setActiveTab('gis')}
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center gap-1.5"
            >
              <span>View Cadastral Map</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6">
          <div className="bg-slate-950/60 backdrop-blur p-3.5 rounded-xl border border-slate-700/60">
            <span className="text-[11px] font-medium text-slate-400">Total Audited</span>
            <div className="text-2xl font-black text-white mt-0.5">
              {stats?.total_parcels || 8}
            </div>
            <span className="text-[10px] text-slate-400">Rampur Cadastral Model</span>
          </div>

          <div className="bg-slate-950/60 backdrop-blur p-3.5 rounded-xl border border-emerald-500/30">
            <span className="text-[11px] font-medium text-emerald-400">Verified Clean</span>
            <div className="text-2xl font-black text-emerald-400 mt-0.5">
              {stats?.verified_clean || 4}
            </div>
            <span className="text-[10px] text-emerald-500 font-medium">100% Geo & Legal Match</span>
          </div>

          <div className="bg-slate-950/60 backdrop-blur p-3.5 rounded-xl border border-red-500/40">
            <span className="text-[11px] font-medium text-red-400">High Risk / Action</span>
            <div className="text-2xl font-black text-red-400 mt-0.5">
              {stats?.high_risk || 3}
            </div>
            <span className="text-[10px] text-red-500 font-medium">Immediate Scrutiny</span>
          </div>

          <div className="bg-slate-950/60 backdrop-blur p-3.5 rounded-xl border border-amber-500/30">
            <span className="text-[11px] font-medium text-amber-400">Review Required</span>
            <div className="text-2xl font-black text-amber-400 mt-0.5">
              {stats?.review_required || 1}
            </div>
            <span className="text-[10px] text-amber-500 font-medium">Mutation / Name Gap</span>
          </div>

          <div className="bg-slate-950/60 backdrop-blur p-3.5 rounded-xl border border-purple-500/30">
            <span className="text-[11px] font-medium text-purple-400">Active Litigations</span>
            <div className="text-2xl font-black text-purple-400 mt-0.5">
              {stats?.active_litigation || 3}
            </div>
            <span className="text-[10px] text-purple-400 font-medium">e-Courts RCCMS Injunction</span>
          </div>

          <div className="bg-slate-950/60 backdrop-blur p-3.5 rounded-xl border border-blue-500/30">
            <span className="text-[11px] font-medium text-blue-400">Bank Encumbered</span>
            <div className="text-2xl font-black text-blue-400 mt-0.5">
              {stats?.bank_encumbered || 2}
            </div>
            <span className="text-[10px] text-blue-400 font-medium">CERSAI Mortgaged</span>
          </div>
        </div>
      </div>

      {/* Hero Case Study Highlights: The 4 Key Real-World Fraud Patterns */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            <span>Key Detected Ground Reality Cases (SIH Ground Investigation)</span>
          </h2>
          <span className="text-xs text-slate-400">Click any parcel for full Digital Twin & XAI Breakdown</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Case 1: Khasra 142 */}
          <div 
            onClick={() => onSelectParcel('142')}
            className="bg-slate-900/90 hover:bg-slate-800/90 border border-red-500/40 hover:border-red-400 p-4 rounded-xl cursor-pointer transition-all shadow-lg hover:shadow-red-500/10 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30">
                KHASRA #142
              </span>
              <span className="text-xs font-bold text-red-400">Risk: 92/100</span>
            </div>
            <h3 className="font-bold text-white text-sm mt-2 group-hover:text-amber-400 transition-colors">
              Highway Encroachment & Court Injunction
            </h3>
            <p className="text-xs text-slate-400 mt-1 line-clamp-2">
              Official: 1.80 Ha vs GIS: 1.52 Ha (-15.5% variance). NH-27 road expansion overlap + SDM stay order.
            </p>
            <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Owner: Ramlal Verma</span>
              <span className="text-amber-400 font-semibold flex items-center">Inspect <ChevronRight className="w-3.5 h-3.5" /></span>
            </div>
          </div>

          {/* Case 2: Khasra 143 */}
          <div 
            onClick={() => onSelectParcel('143')}
            className="bg-slate-900/90 hover:bg-slate-800/90 border border-red-600/50 hover:border-red-500 p-4 rounded-xl cursor-pointer transition-all shadow-lg hover:shadow-red-600/10 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black px-2 py-0.5 rounded bg-red-600/20 text-red-400 border border-red-600/30">
                KHASRA #143
              </span>
              <span className="text-xs font-bold text-red-400">Risk: 96/100</span>
            </div>
            <h3 className="font-bold text-white text-sm mt-2 group-hover:text-amber-400 transition-colors">
              Circular Trading Syndicate & Benami Proxy
            </h3>
            <p className="text-xs text-slate-400 mt-1 line-clamp-2">
              Transferred 4x in 18 months via shell companies to BPL holder. Duplicate deeds in Lucknow & Barabanki SROs.
            </p>
            <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Proxy: Vikas Yadav</span>
              <span className="text-amber-400 font-semibold flex items-center">Inspect <ChevronRight className="w-3.5 h-3.5" /></span>
            </div>
          </div>

          {/* Case 3: Khasra 144 */}
          <div 
            onClick={() => onSelectParcel('144')}
            className="bg-slate-900/90 hover:bg-slate-800/90 border border-amber-500/40 hover:border-amber-400 p-4 rounded-xl cursor-pointer transition-all shadow-lg hover:shadow-amber-500/10 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                KHASRA #144
              </span>
              <span className="text-xs font-bold text-amber-400">Risk: 88/100</span>
            </div>
            <h3 className="font-bold text-white text-sm mt-2 group-hover:text-amber-400 transition-colors">
              Section 157-A Tribal Land Alienation Breach
            </h3>
            <p className="text-xs text-slate-400 mt-1 line-clamp-2">
              ST Allottee Somaru Gond's land conveyed to General buyer without statutory District Collector permission.
            </p>
            <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Illegal: Manoj Aggarwal</span>
              <span className="text-amber-400 font-semibold flex items-center">Inspect <ChevronRight className="w-3.5 h-3.5" /></span>
            </div>
          </div>

          {/* Case 4: Khasra 147 */}
          <div 
            onClick={() => onSelectParcel('147')}
            className="bg-slate-900/90 hover:bg-slate-800/90 border border-cyan-500/40 hover:border-cyan-400 p-4 rounded-xl cursor-pointer transition-all shadow-lg hover:shadow-cyan-500/10 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                KHASRA #147
              </span>
              <span className="text-xs font-bold text-cyan-400">Risk: 85/100</span>
            </div>
            <h3 className="font-bold text-white text-sm mt-2 group-hover:text-amber-400 transition-colors">
              Public Waterbody (Talab) Encroachment
            </h3>
            <p className="text-xs text-slate-400 mt-1 line-clamp-2">
              Gram Sabha pond area shrunk by 0.35 Ha due to unauthorized filling. Supreme Court Hinch Lal Tiwari violation.
            </p>
            <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Owner: Gram Sabha</span>
              <span className="text-amber-400 font-semibold flex items-center">Inspect <ChevronRight className="w-3.5 h-3.5" /></span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Parcel Registry Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-bold text-white text-base">
              Village Rampur Cadastral Parcels ({filteredParcels.length})
            </h3>
            <p className="text-xs text-slate-400">Search by Khasra number, ULPIN, or recorded tenure-holder</p>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-60">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search Khasra or Owner..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-950 border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex space-x-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => setFilterRisk('ALL')}
                className={`px-2.5 py-1 rounded font-medium ${filterRisk === 'ALL' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'}`}
              >
                All
              </button>
              <button
                onClick={() => setFilterRisk('HIGH_RISK')}
                className={`px-2.5 py-1 rounded font-medium ${filterRisk === 'HIGH_RISK' ? 'bg-red-500/20 text-red-400 border border-red-500/40' : 'text-slate-400 hover:text-slate-200'}`}
              >
                High Risk
              </button>
              <button
                onClick={() => setFilterRisk('VERIFIED_CLEAN')}
                className={`px-2.5 py-1 rounded font-medium ${filterRisk === 'VERIFIED_CLEAN' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Verified
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                <th className="py-2.5 px-3">Khasra / ULPIN</th>
                <th className="py-2.5 px-3">Recorded Owner</th>
                <th className="py-2.5 px-3">Official Area</th>
                <th className="py-2.5 px-3">GIS Area</th>
                <th className="py-2.5 px-3">Variance</th>
                <th className="py-2.5 px-3">Risk Score</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredParcels.map((p) => {
                const isHighRisk = p.risk_score >= 70;
                const isModerate = p.risk_score >= 40 && p.risk_score < 70;
                return (
                  <tr 
                    key={p.khasra_no}
                    className="hover:bg-slate-800/40 transition-colors cursor-pointer"
                    onClick={() => onSelectParcel(p.khasra_no)}
                  >
                    <td className="py-3 px-3">
                      <div className="font-bold text-white">#{p.khasra_no}</div>
                      <div className="text-[10px] font-mono text-slate-400">{p.ulpin}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-medium text-slate-200">{p.recorded_owner}</div>
                      <div className="text-[10px] text-slate-400">{p.land_type}</div>
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-300">
                      {p.official_area_ha} Ha
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-300">
                      {p.gis_calculated_area_ha} Ha
                    </td>
                    <td className="py-3 px-3 font-mono">
                      <span className={`${Math.abs(p.area_discrepancy_pct) > 5 ? 'text-red-400 font-bold' : 'text-slate-400'}`}>
                        {p.area_discrepancy_pct > 0 ? `+${p.area_discrepancy_pct}%` : `${p.area_discrepancy_pct}%`}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center space-x-2">
                        <div className="w-12 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${isHighRisk ? 'bg-red-500' : isModerate ? 'bg-amber-500' : 'bg-emerald-500'}`}
                            style={{ width: `${p.risk_score}%` }}
                          ></div>
                        </div>
                        <span className={`font-bold text-xs ${isHighRisk ? 'text-red-400' : isModerate ? 'text-amber-400' : 'text-emerald-400'}`}>
                          {p.risk_score}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        isHighRisk 
                          ? 'bg-red-500/10 text-red-400 border border-red-500/30' 
                          : isModerate 
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' 
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        {isHighRisk && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenNotice(p.khasra_no);
                            }}
                            className="px-2.5 py-1 rounded bg-red-500/20 hover:bg-red-500/30 text-red-300 font-semibold text-[11px] border border-red-500/40 transition-all flex items-center gap-1"
                            title="Generate Tehsildar Show-Cause Notice"
                          >
                            <Scale className="w-3 h-3" />
                            <span>Notice</span>
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectParcel(p.khasra_no);
                          }}
                          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-[11px] border border-slate-700 transition-all"
                        >
                          Details
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
