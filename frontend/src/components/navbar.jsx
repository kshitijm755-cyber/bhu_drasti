import React from 'react';
import {
  Map,
  FileText,
  Share2,
  Layers,
  Scale,
  Smartphone,
  UserCheck,
  Mic,
  Landmark
} from 'lucide-react';

export default function Navbar({
  activeTab,
  setActiveTab,
  activeRole,
  setActiveRole,
  toggleVoiceAssistant,
  isVoiceActive,
  allowedTabs,
  user,
  roleLabel,
  onLogout
}) {
  const tabs = [
    {
      id: 'command',
      label: 'Command Center',
      icon: Landmark,
      badge: 'DM / Collector'
    },
    {
      id: 'gis',
      label: 'Cadastral GIS',
      icon: Map,
      badge: 'Cadastral'
    },
    {
      id: 'ocr',
      label: 'Document AI OCR',
      icon: FileText,
      badge: 'Multilingual'
    },
    {
      id: 'graph',
      label: 'Syndicate Graph',
      icon: Share2,
      badge: 'NetworkX'
    },
    {
      id: 'change',
      label: 'Satellite AI',
      icon: Layers,
      badge: 'Temporal'
    },
    {
      id: 'legal',
      label: 'Legal Notices',
      icon: Scale,
      badge: 'Tehsildar'
    },
    {
      id: 'patwari',
      label: 'Patwari App',
      icon: Smartphone,
      badge: 'Field Mobile'
    },
    {
      id: 'citizen',
      label: 'Citizen Passbook',
      icon: UserCheck,
      badge: 'SMS Alert'
    }
  ];

  const visibleTabs = allowedTabs?.length ? tabs.filter((tab) => allowedTabs.includes(tab.id)) : tabs;

  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50 shadow-xl">

      {/* Top Section */}
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80">

        {/* Logo + Title */}
        <div className="flex items-center space-x-3 min-w-0">

          <div className="w-10 h-10 shrink-0 rounded-lg bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/20 text-slate-950 font-black text-xl">
            भू
          </div>

          <div className="min-w-0">

            <div className="flex items-center flex-wrap gap-2">

              <span className="font-extrabold text-lg tracking-tight text-white flex items-center gap-1.5">
                भू-दृष्टि
                <span className="text-amber-400">AI</span>
              </span>

              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/30">
                ULPIN Compliant
              </span>

              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 font-semibold border border-blue-500/30 hidden sm:inline">
                DILRMP Standard
              </span>

            </div>

            <p className="text-xs text-slate-400 truncate">
              Next-Gen GeoAI Land Governance & Multi-Record Integrity Platform
            </p>

          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center flex-wrap gap-2">

          {/* Signed-in identity */}
          <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-700">
            <div className="w-6 h-6 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-[10px] font-black text-amber-400">{(user?.name || 'U').slice(0, 1).toUpperCase()}</div>
            <div className="leading-tight"><div className="text-[11px] font-bold text-white">{user?.name || 'User'}</div><div className="text-[9px] text-slate-500">{roleLabel}</div></div>
          </div>

          {/* Voice Assistant */}
          <button
            type="button"
            onClick={toggleVoiceAssistant}
            aria-pressed={isVoiceActive}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-md ${
              isVoiceActive
                ? 'bg-red-500 text-white animate-pulse shadow-red-500/30'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
            }`}
            title="Open Bhu-Mitra Voice Assistant"
          >
            <Mic className="w-3.5 h-3.5" />

            <span className="font-bold">
              भू-मित्र Voice
            </span>
          </button>

          <button type="button" onClick={onLogout} className="px-3 py-1.5 rounded-lg border border-red-500/40 bg-red-500/5 text-[10px] font-bold text-red-300 hover:bg-red-500/15 hover:text-red-200 transition-colors" title="Sign out and return to the login page">Logout</button>

        </div>
      </div>

      {/* Navigation */}
      <div className="max-w-7xl mx-auto px-4">

        <nav
          className="flex space-x-1 overflow-x-auto py-1.5 no-scrollbar"
          aria-label="Main navigation"
        >

          {visibleTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                title={tab.badge}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/40 shadow-sm shadow-amber-500/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
                }`}
              >

                <Icon
                  className={`w-4 h-4 ${
                    isActive
                      ? 'text-amber-400'
                      : 'text-slate-400'
                  }`}
                />

                <span>{tab.label}</span>

              </button>
            );
          })}

        </nav>

      </div>
    </header>
  );
}