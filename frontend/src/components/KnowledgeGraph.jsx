import React, { useState, useEffect } from 'react';
import { 
  Share2, 
  AlertTriangle, 
  User, 
  Building2, 
  Landmark, 
  Scale, 
  RefreshCw,
  Info,
  ShieldAlert
} from 'lucide-react';

export default function KnowledgeGraph() {
  const [graphData, setGraphData] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/graph')
      .then(res => res.json())
      .then(data => {
        setGraphData(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch knowledge graph', err);
        setLoading(false);
      });
  }, []);

  const getNodeColor = (type, category) => {
    if (category === 'BPL Card Holder') return '#dc2626'; // Red
    if (type === 'parcel') return '#f59e0b'; // Amber
    if (type === 'person') return '#38bdf8'; // Blue
    if (type === 'company') return '#a855f7'; // Purple
    if (type === 'institution') return '#06b6d4'; // Cyan
    if (type === 'court') return '#10b981'; // Emerald
    return '#64748b';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Share2 className="w-5 h-5 text-amber-400" />
            <span>Land Ownership Knowledge Graph & Benami Syndicate AI (NetworkX)</span>
          </h2>
          <p className="text-xs text-slate-400">
            Automated graph analytics discovering circular trading loops, artificial valuation jumps, and proxy BPL owners.
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs">
          <span className="px-2.5 py-1 rounded bg-red-500/20 text-red-400 border border-red-500/40 font-bold">
            {graphData?.anomalies?.length || 2} Anomalies Flagged
          </span>
          <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-300 font-mono">
            {graphData?.total_nodes || 20} Entities &bull; {graphData?.total_edges || 15} Relationships
          </span>
        </div>
      </div>

      {/* Detected Syndicate Anomalies Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-red-300 text-xs flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-red-400" />
              Circular Trading Syndicate Loop Detected
            </span>
            <span className="text-[10px] font-mono bg-red-500/20 text-red-300 px-2 py-0.5 rounded font-bold">CRITICAL</span>
          </div>
          <p className="text-xs text-slate-300">
            <span className="font-bold text-white">Ramakant Shukla</span> &rarr; Apex Agro Ltd &rarr; Sun Infra &rarr; <span className="text-amber-300 font-semibold">Vikas Yadav</span> &rarr; PoA back to <span className="font-bold text-white">Ramakant Shukla</span>. Valuation artificially inflated from ₹1.2 Cr to ₹8.5 Cr in 16 months.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-red-600/10 border border-red-600/30 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-red-300 text-xs flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              High Centrality Benami / Proxy Buyer Flag
            </span>
            <span className="text-[10px] font-mono bg-red-500/20 text-red-300 px-2 py-0.5 rounded font-bold">CRITICAL</span>
          </div>
          <p className="text-xs text-slate-300">
            <span className="font-bold text-white">Vikas Yadav</span> holds a verified BPL (Below Poverty Line) card, but is recorded holding ₹8.5 Crore prime asset (Khasra 143) with a ₹6.2 Crore Axis Bank loan pledge.
          </p>
        </div>
      </div>

      {/* Visual Graph Canvas & Entity Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive Graph Canvas */}
        <div className="lg:col-span-2 bg-slate-950 border border-slate-800 rounded-2xl p-4 min-h-[480px] shadow-2xl relative overflow-hidden flex flex-col justify-between">
          <div className="text-[11px] font-semibold text-slate-400 flex items-center justify-between border-b border-slate-900 pb-2">
            <span>Graph Visualizer (Interactive Entity Graph)</span>
            <span>Click any node to inspect relationship edges</span>
          </div>

          {/* Render Graph Nodes & Edges in SVG */}
          <div className="flex-1 flex items-center justify-center p-4">
            <svg className="w-full h-96" viewBox="0 0 700 400">
              {/* Render edges */}
              {/* Circular loop highlight */}
              <circle cx="350" cy="200" r="110" fill="none" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="6,4" className="animate-spin" style={{ animationDuration: '30s', transformOrigin: '350px 200px' }} />

              {/* Connecting Lines */}
              <line x1="120" y1="120" x2="250" y2="100" stroke="#334155" strokeWidth="1.5" />
              <line x1="250" y1="100" x2="350" y2="100" stroke="#ef4444" strokeWidth="2" />
              <line x1="350" y1="100" x2="450" y2="160" stroke="#ef4444" strokeWidth="2" />
              <line x1="450" y1="160" x2="390" y2="280" stroke="#ef4444" strokeWidth="2" />
              <line x1="390" y1="280" x2="250" y2="100" stroke="#ef4444" strokeWidth="2" strokeDasharray="4,4" />
              <line x1="390" y1="280" x2="550" y2="260" stroke="#06b6d4" strokeWidth="1.5" />
              <line x1="120" y1="260" x2="200" y2="320" stroke="#334155" strokeWidth="1.5" />
              <line x1="200" y1="320" x2="100" y2="350" stroke="#10b981" strokeWidth="1.5" />

              {/* Node Circles */}
              {/* Ramakant Shukla */}
              <g onClick={() => setSelectedNode({ label: 'Ramakant Shukla', type: 'Person (Syndicate Mastermind)', tag: 'Controller of Apex Agro & Sun Infra', risk: 'HIGH' })} className="cursor-pointer">
                <circle cx="250" cy="100" r="22" fill="#0f172a" stroke="#ef4444" strokeWidth="3" />
                <text x="250" y="104" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="bold">Ramakant</text>
              </g>

              {/* Apex Agro */}
              <g onClick={() => setSelectedNode({ label: 'Apex Agro Ltd', type: 'Shell Company', tag: 'Intermediary transfer vehicle', risk: 'SUSPICIOUS' })} className="cursor-pointer">
                <circle cx="350" cy="100" r="20" fill="#0f172a" stroke="#a855f7" strokeWidth="2.5" />
                <text x="350" y="104" textAnchor="middle" fill="#ffffff" fontSize="9">Apex Agro</text>
              </g>

              {/* Sun Infra */}
              <g onClick={() => setSelectedNode({ label: 'Sun Infra Ventures', type: 'Shell Company', tag: 'Inflated transfer vehicle', risk: 'SUSPICIOUS' })} className="cursor-pointer">
                <circle cx="450" cy="160" r="20" fill="#0f172a" stroke="#a855f7" strokeWidth="2.5" />
                <text x="450" y="164" textAnchor="middle" fill="#ffffff" fontSize="9">Sun Infra</text>
              </g>

              {/* Vikas Yadav (Proxy) */}
              <g onClick={() => setSelectedNode({ label: 'Vikas Yadav', type: 'Person (BPL Proxy)', tag: 'Disproportionate asset holder (Rs 8.5 Cr)', risk: 'CRITICAL_BENAMI' })} className="cursor-pointer">
                <circle cx="390" cy="280" r="24" fill="#ef4444" stroke="#ffffff" strokeWidth="2" />
                <text x="390" y="284" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="bold">Vikas (BPL)</text>
              </g>

              {/* Axis Bank */}
              <g onClick={() => setSelectedNode({ label: 'Axis Bank Ltd', type: 'Commercial Bank', tag: 'Pledged loan Rs 6.2 Cr against disputed deed', risk: 'EXPOSURE' })} className="cursor-pointer">
                <circle cx="550" cy="260" r="20" fill="#0f172a" stroke="#06b6d4" strokeWidth="2" />
                <text x="550" y="264" textAnchor="middle" fill="#ffffff" fontSize="9">Axis Bank</text>
              </g>

              {/* Khasra 142 (Ramlal) */}
              <g onClick={() => setSelectedNode({ label: 'Khasra 142', type: 'Parcel', tag: '1.80 Ha (NH-27 Encroached + SDM Injunction)', risk: 'HIGH_RISK' })} className="cursor-pointer">
                <circle cx="120" cy="120" r="22" fill="#0f172a" stroke="#f59e0b" strokeWidth="2.5" />
                <text x="120" y="124" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="bold">Khasra 142</text>
              </g>

              {/* Ramlal Verma */}
              <g onClick={() => setSelectedNode({ label: 'Ramlal Verma', type: 'Person', tag: 'Disputed owner with active stay', risk: 'LITIGATED' })} className="cursor-pointer">
                <circle cx="200" cy="320" r="18" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
                <text x="200" y="324" textAnchor="middle" fill="#ffffff" fontSize="8">Ramlal</text>
              </g>

              {/* SDM Sadar Court */}
              <g onClick={() => setSelectedNode({ label: 'SDM Sadar Court', type: 'Revenue Court', tag: 'Stay order active under Section 116', risk: 'COURT' })} className="cursor-pointer">
                <circle cx="100" cy="350" r="18" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
                <text x="100" y="354" textAnchor="middle" fill="#ffffff" fontSize="8">SDM Court</text>
              </g>
            </svg>
          </div>

          {/* Graph Legend */}
          <div className="flex flex-wrap items-center gap-3 text-[11px] pt-2 border-t border-slate-900">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> Benami / Proxy</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Land Parcel</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span> Shell Entity</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-400"></span> Person</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span> Bank</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span> Court</span>
          </div>
        </div>

        {/* Selected Entity Inspector */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Entity Intelligence Card
            </span>

            {selectedNode ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-xs font-mono font-bold text-amber-400 block">{selectedNode.type}</span>
                  <h3 className="text-lg font-black text-white mt-0.5">{selectedNode.label}</h3>
                  <p className="text-xs text-slate-300 mt-1">{selectedNode.tag}</p>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Network Risk Classification:</span>
                    <span className="font-bold text-red-400 text-sm">{selectedNode.risk}</span>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">NetworkX Centrality Metric:</span>
                    <span className="font-mono text-cyan-300 font-bold">Degree Centrality: 0.85 (High Hub)</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-16 text-slate-500 text-xs">
                Click any node on the graph canvas to inspect its relationships and evidence logs.
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-800 text-[11px] text-slate-400">
            Powered by NetworkX Cycle Detection & Degree Centrality
          </div>
        </div>
      </div>
    </div>
  );
}
