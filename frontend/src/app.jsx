import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  ShieldAlert,
  Activity,
  Users,
  MapPinned,
  FileCheck,
  Database,
  BrainCircuit,
  Network,
  Satellite,
  Scale,
  ClipboardCheck,
  Landmark,
} from 'lucide-react';

import Navbar from './components/navbar';
import OcrStudio from './components/Ocrstudio';
import NoticeGenerator from './components/NoticeGenerator';
import CitizenPortal from './components/CitizenPortal';
import FieldPatwariApp from './components/FieldPatwariApp';
import GeospatialViewer from './components/GeospatialViewer';
import DigitalTwinModal from './components/DigitialTwinModal';
import TemporalSlider from './components/TemporalSlider';
import VoiceAssistant from './components/VoiceAssistant';
import LoginPage from './components/LoginPage';

function CommandCenter({ onOpenParcel }) {
  const [dashboard, setDashboard] = useState(null);
  const [apiStatus, setApiStatus] = useState('CONNECTING');
  const [apiError, setApiError] = useState('');
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  useEffect(() => {
    let mounted = true;

    const loadDashboard = async () => {
      try {
        const res = await fetch('/api/summary', { cache: 'no-store' });
        if (!res.ok) throw new Error(`API ${res.status}`);
        const data = await res.json();
        if (!mounted) return;
        setDashboard(data);
        setApiStatus('LIVE');
        setApiError('');
      } catch (error) {
        console.error('Dashboard API error:', error);
        if (!mounted) return;
        setApiStatus('OFFLINE');
        setApiError('Start Flask backend on http://127.0.0.1:8000');
      }
    };

    loadDashboard();
    const timer = window.setInterval(loadDashboard, 10000);
    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, []);

  const runSearch = async (e) => {
    e.preventDefault();
    const q = search.trim();
    if (!q) {
      setSearchResults([]);
      return;
    }
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setSearchResults(data.results || []);
    } catch {
      setSearchResults([]);
    }
  };

  const summary = dashboard || {};
  const stats = [
    { title: 'Total Land Parcels', value: dashboard ? Number(summary.total_parcels || 0).toLocaleString('en-IN') : '—', icon: Database, note: 'Live parcel repository' },
    { title: 'High Risk / Action', value: dashboard ? summary.high_risk : '—', icon: BrainCircuit, note: `${summary.critical_fraud || 0} critical fraud flags` },
    { title: 'Review Required', value: dashboard ? summary.review_required : '—', icon: ShieldAlert, note: `${summary.active_litigations || 0} active litigations` },
    { title: 'Verified Clean', value: dashboard ? `${summary.verified_clean} / ${summary.total_parcels}` : '—', icon: FileCheck, note: `${summary.bank_encumbered || 0} bank encumbered` },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <section className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-800 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col lg:flex-row justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
              <LayoutDashboard className="w-4 h-4" /> District Pilot Command Center
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-white mt-2">भू-दृष्टि AI — Land Integrity Command</h1>
            <p className="text-sm text-slate-400 mt-2 max-w-3xl">
              Real-time reconciliation of Khatauni/ROR, Sub-Registrar deeds, cadastral GIS,
              OCR, litigation, banking liens, satellite change signals and field verification.
            </p>
          </div>
          <div className={`flex items-center gap-2 px-4 py-3 rounded-xl h-fit border ${apiStatus === 'LIVE' ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
            <Activity className={`w-5 h-5 ${apiStatus === 'LIVE' ? 'text-emerald-400' : 'text-red-400'}`} />
            <div>
              <div className={`text-xs font-bold ${apiStatus === 'LIVE' ? 'text-emerald-400' : 'text-red-400'}`}>{apiStatus === 'LIVE' ? 'SYSTEM ONLINE' : 'API OFFLINE'}</div>
              <div className="text-[10px] text-slate-400">{apiStatus === 'LIVE' ? 'React ↔ Flask connected' : apiError}</div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.title} className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center"><Icon className="w-5 h-5 text-amber-400" /></div>
                <span className={`text-[10px] font-bold ${dashboard ? 'text-emerald-400' : 'text-slate-500'}`}>{dashboard ? 'LIVE' : 'WAIT'}</span>
              </div>
              <div className="text-2xl font-black text-white mt-4">{stat.value}</div>
              <div className="text-xs font-semibold text-slate-300 mt-1">{stat.title}</div>
              <div className="text-[10px] text-slate-500 mt-2">{stat.note}</div>
            </div>
          );
        })}
      </div>

      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <div>
            <h2 className="text-sm font-bold text-white">Parcel Investigation Search</h2>
            <p className="text-[10px] text-slate-500 mt-1">Search by Khasra, ULPIN or owner name and open the Digital Twin.</p>
          </div>
          <form onSubmit={runSearch} className="flex gap-2 w-full md:w-[480px]">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Khasra / ULPIN / Owner..." className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white" />
            <button className="px-4 py-2 bg-amber-500 text-slate-950 font-bold text-xs rounded-lg">Search</button>
          </form>
        </div>
        {searchResults.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
            {searchResults.slice(0, 6).map((p) => (
              <button key={p.khasra_no} onClick={() => onOpenParcel(p.khasra_no)} className="text-left p-3 bg-slate-950 border border-slate-800 rounded-xl hover:border-amber-500/50">
                <div className="flex justify-between"><span className="text-xs font-bold text-amber-400">Khasra #{p.khasra_no}</span><span className="text-xs font-bold text-red-400">{p.risk_score}/100</span></div>
                <div className="text-[11px] text-slate-300 mt-1 truncate">{p.recorded_owner}</div>
                <div className="text-[10px] text-slate-500 mt-1">{p.status?.replaceAll('_', ' ')}</div>
              </button>
            ))}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2"><ShieldAlert className="w-5 h-5 text-red-400" /><h2 className="text-sm font-bold text-white">Key Detected Ground Reality Cases</h2></div>
            <span className="text-[10px] text-slate-500">AI + multi-record reconciliation</span>
          </div>
          <div className="space-y-3 mt-4">
            {(summary.alerts || []).slice(0, 4).map((alert) => (
              <button key={alert.khasra_no} onClick={() => onOpenParcel(alert.khasra_no)} className="w-full text-left p-4 bg-slate-950 border border-slate-800 rounded-xl hover:border-amber-500/50">
                <div className="flex justify-between gap-3">
                  <div><div className="text-xs font-bold text-red-400">KHASRA #{alert.khasra_no}</div><div className="text-[11px] text-slate-300 mt-1">{alert.reason}</div><div className="text-[10px] text-slate-500 mt-1">{alert.owner}</div></div>
                  <span className="text-sm text-red-400 font-black whitespace-nowrap">{alert.risk_score}/100</span>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-4"><ClipboardCheck className="w-5 h-5 text-cyan-400" /><h2 className="text-sm font-bold text-white">Governance & Explainability</h2></div>
          <div className="grid grid-cols-2 gap-3 mt-5">
            <Metric label="Boundary Integrity" value={`${summary.governance?.boundary_integrity ?? '—'}%`} />
            <Metric label="Mutation Risk" value={summary.governance?.mutation_risk ?? '—'} />
            <Metric label="Records Reconciled" value={summary.governance?.records_reconciled ?? '—'} />
            <Metric label="Average Risk" value={`${summary.average_risk ?? '—'}/100`} />
          </div>
          <div className="mt-4 p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-xs text-slate-300">
            <span className="text-emerald-400 font-bold">XAI:</span> every risk case exposes the contributing evidence factors instead of returning a black-box score.
          </div>
        </section>
      </div>

      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center gap-2 mb-5"><Landmark className="w-5 h-5 text-amber-400" /><h2 className="text-sm font-bold text-white">Department Activity</h2></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <ActivityCard title="Patwari Reports" value={summary.activity?.patwari_field_reports || 0} />
          <ActivityCard title="OCR Processed" value={summary.activity?.ocr_documents_processed || 0} />
          <ActivityCard title="Legal Notices" value={summary.activity?.legal_notices_generated || 0} />
          <ActivityCard title="Citizen Alerts" value={summary.activity?.citizen_alerts || 0} />
        </div>
      </section>
    </div>
  );
}

function Metric({ label, value }) {
  return <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl"><div className="text-[10px] text-slate-500 uppercase">{label}</div><div className="text-xl font-black text-white mt-2">{value}</div></div>;
}

function ActivityCard({ title, value }) {
  return <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl"><div className="text-[10px] text-slate-500 uppercase">{title}</div><div className="text-2xl font-black text-cyan-400 mt-2">{value}</div><div className="text-[10px] text-slate-500 mt-1">API-backed activity</div></div>;
}

function GisDashboard({ onOpenParcel }) {
  return <div className="max-w-7xl mx-auto px-4 py-6"><GeospatialViewer onSelectParcel={onOpenParcel} /></div>;
}

function GraphDashboard() {
  const [graph, setGraph] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetch('/api/graph').then((r) => r.json()).then(setGraph).catch(console.error).finally(() => setLoading(false)); }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-5">
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5"><div className="flex items-center gap-2"><Network className="w-5 h-5 text-purple-400" /><h2 className="text-lg font-bold text-white">Syndicate & Ownership Graph</h2></div><span className="text-[10px] text-purple-300">NetworkX backend</span></div>
        {loading ? <div className="text-sm text-slate-500">Loading graph...</div> : (
          <>
            <div className="grid grid-cols-3 gap-3 mb-5"><Metric label="Nodes" value={graph?.total_nodes ?? 0} /><Metric label="Edges" value={graph?.total_edges ?? 0} /><Metric label="Syndicates" value={graph?.syndicates_detected ?? 0} /></div>
            <div className="grid lg:grid-cols-2 gap-4">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 max-h-[480px] overflow-auto">
                <h3 className="text-xs font-bold text-white mb-3">Relationships</h3>
                {(graph?.edges || []).slice(0, 40).map((edge, i) => <div key={i} className="flex items-center gap-2 py-2 border-b border-slate-900 text-[11px]"><span className="text-purple-300">{edge.source_label || edge.source}</span><span className="text-slate-600">→</span><span className="text-cyan-300">{edge.label || edge.relation}</span><span className="text-slate-300">→</span><span className="text-amber-300">{edge.target_label || edge.target}</span></div>)}
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 max-h-[480px] overflow-auto">
                <h3 className="text-xs font-bold text-white mb-3">Detected Anomalies</h3>
                {(graph?.anomalies || []).map((a, i) => <div key={i} className="p-3 mb-2 rounded-lg bg-red-500/5 border border-red-500/20"><div className="text-xs font-bold text-red-300">{a.type || a.title || 'Graph anomaly'}</div><div className="text-[11px] text-slate-400 mt-1">{a.description || a.detail || JSON.stringify(a)}</div></div>)}
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function ChangeDashboard() {
  const [khasra, setKhasra] = useState('142');
  const [analysis, setAnalysis] = useState(null);
  useEffect(() => { fetch(`/api/satellite/${khasra}`).then((r) => r.json()).then(setAnalysis).catch(console.error); }, [khasra]);
  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-5">
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row justify-between gap-3 mb-5"><div className="flex items-center gap-2"><Satellite className="w-5 h-5 text-emerald-400" /><h2 className="text-lg font-bold text-white">Satellite AI Temporal Change Detection</h2></div><select value={khasra} onChange={(e) => setKhasra(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-amber-400"><option>142</option><option>143</option><option>144</option><option>145</option><option>147</option></select></div>
        <div className="grid md:grid-cols-4 gap-3 mb-5"><Metric label="Baseline" value="2020" /><Metric label="Current" value="2026" /><Metric label="Area Delta" value={`${analysis?.area_delta_ha ?? '—'} Ha`} /><Metric label="Change" value={`${analysis?.area_change_pct ?? '—'}%`} /></div>
        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl"><div className="text-xs font-bold text-white">AI Finding</div><div className="text-sm text-amber-300 mt-2">{analysis?.change_type || 'Loading...'}</div><div className="flex flex-wrap gap-2 mt-3">{(analysis?.ai_findings || []).map((x, i) => <span key={i} className="text-[10px] px-2 py-1 rounded-full bg-red-500/10 text-red-300 border border-red-500/20">{x}</span>)}</div></div>
      </section>
      <TemporalSlider />
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('command');
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [selectedKhasra, setSelectedKhasra] = useState(null);

  const roleTabs = {
    collector: ['command', 'gis', 'ocr', 'graph', 'change', 'legal', 'patwari', 'citizen'],
    tehsildar: ['command', 'gis', 'ocr', 'graph', 'change', 'legal'],
    patwari: ['gis', 'patwari'],
    citizen: ['citizen'],
  };

  const roleLabels = {
    collector: 'District Magistrate (DM)',
    tehsildar: 'Tehsildar / Magistrate',
    patwari: 'Lekhpal / Patwari (Field)',
    citizen: 'Citizen / Landowner',
  };

  // Demo/security requirement: every fresh browser load starts at the login page.
  // We intentionally do not restore an existing Flask session automatically.
  useEffect(() => {
    setUser(null);
    setActiveTab('command');
    setAuthLoading(false);
  }, []);

  const handleLogin = (loggedUser) => {
    setUser(loggedUser);
    setActiveTab(roleTabs[loggedUser.role]?.[0] || 'command');
  };

  const handleLogout = async () => {
    try { await fetch('/api/auth/logout', { method: 'POST' }); } catch {}
    setVoiceOpen(false);
    setSelectedKhasra(null);
    setUser(null);
  };

  const simulateAlert = async (khasra) => {
    try {
      const response = await fetch('/api/alerts/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ khasra_no: khasra, phone: 'DEMO-MASKED' })
      });
      const data = await response.json();
      window.alert(data.message || `Citizen alert generated for Khasra #${khasra}.`);
    } catch {
      window.alert('Alert service unavailable. Start the Flask backend.');
    }
  };

  const renderDashboard = () => {
    switch (activeTab) {
      case 'command': return <CommandCenter onOpenParcel={setSelectedKhasra} />;
      case 'gis': return <GisDashboard onOpenParcel={setSelectedKhasra} />;
      case 'ocr': return <OcrStudio />;
      case 'graph': return <GraphDashboard />;
      case 'change': return <ChangeDashboard />;
      case 'legal': return <NoticeGenerator khasraNo={selectedKhasra || '142'} />;
      case 'patwari': return <FieldPatwariApp />;
      case 'citizen': return <CitizenPortal />;
      default: return <CommandCenter onOpenParcel={setSelectedKhasra} />;
    }
  };

  if (authLoading) {
    return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-sm text-slate-400">Checking secure session...</div>;
  }

  if (!user) return <LoginPage onLogin={handleLogin} />;

  const allowedTabs = roleTabs[user.role] || roleTabs.citizen;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeRole={user.role}
        setActiveRole={() => {}}
        toggleVoiceAssistant={() => setVoiceOpen((v) => !v)}
        isVoiceActive={voiceOpen}
        allowedTabs={allowedTabs}
        user={user}
        roleLabel={roleLabels[user.role] || user.role}
        onLogout={handleLogout}
      />
      <div className="max-w-7xl mx-auto px-4 pt-3">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/5 border border-emerald-500/20 text-[10px] text-emerald-300">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Authenticated • {roleLabels[user.role]}
        </div>
      </div>
      <main>{renderDashboard()}</main>
      <DigitalTwinModal
        khasraNo={selectedKhasra}
        onClose={() => setSelectedKhasra(null)}
        onOpenNotice={(khasra) => { setSelectedKhasra(khasra); setActiveTab('legal'); }}
        onSimulateAlert={simulateAlert}
      />
      <VoiceAssistant isOpen={voiceOpen} onClose={() => setVoiceOpen(false)} />
    </div>
  );
}
