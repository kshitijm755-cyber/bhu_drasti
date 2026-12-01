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
  Landmark,
  LogIn,
  LogOut,
  ShieldCheck
} from 'lucide-react';

export default function Navbar({ 
  activeTab, 
  setActiveTab, 
  activeRole, 
  setActiveRole, 
  toggleVoiceAssistant,
  isVoiceActive,
  currentUser,
  onOpenLogin,
  onLogout
}) {
  const tabs = [
    { id: 'command', label: 'Command Center', icon: Landmark, badge: 'DM / Collector' },
    { id: 'gis', label: 'Cadastral GIS', icon: Map, badge: 'Cadastral' },
    { id: 'ocr', label: 'Document AI OCR', icon: FileText, badge: 'Multilingual' },
    { id: 'graph', label: 'Syndicate Graph', icon: Share2, badge: 'NetworkX' },
    { id: 'change', label: 'Satellite AI', icon: Layers, badge: 'Temporal' },
    { id: 'legal', label: 'Legal Notices', icon: Scale, badge: 'Tehsildar' },
    { id: 'patwari', label: 'Patwari App', icon: Smartphone, badge: 'Field Mobile' },
    { id: 'citizen', label: 'Citizen Passbook', icon: UserCheck, badge: 'SMS Alert' },
  ];

  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50 shadow-xl">
      {/* Top Banner: Gov Identity & Auth Profile */}
      <div className="max-w-7xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/20 text-slate-950 font-black text-xl">
            भू
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-lg tracking-tight text-white flex items-center gap-1.5">
                भू-दृष्टि <span className="text-amber-400">AI</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/30">
                ULPIN Compliant
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 font-semibold border border-blue-500/30 hidden sm:inline">
                DILRMP Standard
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Next-Gen GeoAI Land Governance & Multi-Record Integrity Platform
            </p>
          </div>
        </div>

        {/* Right side: Authenticated User & Voice Assistant */}
        <div className="flex items-center space-x-3">
          {/* User Session Profile or Login Trigger */}
          {currentUser ? (
            <div className="flex items-center space-x-2.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 text-slate-950 font-black text-xs flex items-center justify-center flex-shrink-0">
                {currentUser.initials || 'GOV'}
              </div>
              <div className="text-left hidden sm:block">
                <div className="text-xs font-bold text-white leading-none truncate max-w-[140px]">
                  {currentUser.name}
                </div>
                <div className="text-[10px] text-amber-400 font-medium leading-tight mt-0.5">
                  {currentUser.designation || currentUser.badge}
                </div>
              </div>

              <button
                onClick={onOpenLogin}
                className="text-[11px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                title="Switch Stakeholder Account"
              >
                Switch
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenLogin}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-white transition-all shadow-sm"
            >
              <LogIn className="w-3.5 h-3.5 text-amber-400" />
              <span>MeriPehchaan Login</span>
            </button>
          )}

          {/* Role selector dropdown */}
          <div className="flex items-center space-x-1.5 bg-slate-950 px-2.5 py-1.5 rounded-xl border border-slate-800 text-xs">
            <span className="text-slate-500 text-[11px] hidden md:inline">Role:</span>
            <select 
              value={activeRole} 
              onChange={(e) => setActiveRole(e.target.value)}
              className="bg-transparent text-xs font-semibold text-amber-400 focus:outline-none cursor-pointer"
            >
              <option value="collector" className="bg-slate-900 text-slate-200">DM / Collector</option>
              <option value="tehsildar" className="bg-slate-900 text-slate-200">Tehsildar / Magistrate</option>
              <option value="patwari" className="bg-slate-900 text-slate-200">Lekhpal / Patwari</option>
              <option value="citizen" className="bg-slate-900 text-slate-200">Citizen / Kisan</option>
            </select>
          </div>

          {/* Voice Assistant Button */}
          <button
            onClick={toggleVoiceAssistant}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shadow-md ${
              isVoiceActive 
                ? 'bg-red-500 text-white animate-pulse shadow-red-500/30' 
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
            }`}
            title="Open Bhu-Mitra Voice Assistant"
          >
            <Mic className="w-3.5 h-3.5" />
            <span className="font-bold hidden sm:inline">भू-मित्र Voice</span>
          </button>
        </div>
      </div>

      {/* Primary Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4">
        <nav className="flex space-x-1 overflow-x-auto py-1.5 no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/40 shadow-sm shadow-amber-500/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
