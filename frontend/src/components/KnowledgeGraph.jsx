import React from 'react';
import {
  Database,
  ShieldCheck,
  Map,
  FileText,
  Network,
  Satellite,
  Activity
} from 'lucide-react';

export default function KnowledgeBar() {
  const knowledgeItems = [
    {
      label: 'Revenue Records',
      value: '98.4%',
      icon: Database,
      color: 'text-amber-400'
    },
    {
      label: 'GIS Validation',
      value: '96.2%',
      icon: Map,
      color: 'text-cyan-400'
    },
    {
      label: 'Document OCR',
      value: '98.4%',
      icon: FileText,
      color: 'text-emerald-400'
    },
    {
      label: 'Entity Graph',
      value: '94.7%',
      icon: Network,
      color: 'text-purple-400'
    },
    {
      label: 'Satellite AI',
      value: '96.2%',
      icon: Satellite,
      color: 'text-orange-400'
    },
    {
      label: 'System Status',
      value: 'ONLINE',
      icon: Activity,
      color: 'text-green-400'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-3">
      <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-lg overflow-hidden">
        <div className="px-4 py-2 border-b border-slate-800 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />

          <span className="text-xs font-bold text-white">
            Bhu-Drishti AI Knowledge & Integrity Layer
          </span>

          <span className="ml-auto text-[10px] text-emerald-400 font-semibold">
            LIVE
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-x divide-slate-800">
          {knowledgeItems.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                key={index}
                className="p-3 hover:bg-slate-800/50 transition-all"
              >
                <div className="flex items-center gap-2 mb-1">
                  <Icon className={`w-4 h-4 ${item.color}`} />

                  <span className="text-[10px] text-slate-400 font-medium">
                    {item.label}
                  </span>
                </div>

                <div className={`text-sm font-black ${item.color}`}>
                  {item.value}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}