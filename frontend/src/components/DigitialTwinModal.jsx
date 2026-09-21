import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldAlert,
  Scale,
  Building2,
  Hash,
  QrCode,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Send,
  Layers,
  FileText,
  Calendar
} from 'lucide-react';

export default function DigitalTwinModal({
  khasraNo,
  onClose,
  onOpenNotice,
  onSimulateAlert
}) {
  const [parcel, setParcel] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (!khasraNo) return;

    fetch(`/api/parcels/${khasraNo}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error('Failed to fetch parcel details');
        }
        return res.json();
      })
      .then((data) => setParcel(data))
      .catch((err) => {
        console.error('Error fetching parcel detail:', err);
      });
  }, [khasraNo]);

  if (!khasraNo || !parcel) return null;

  const riskScore = Number(parcel.risk_score) || 0;
  const discrepancy = Number(parcel.area_discrepancy_pct) || 0;

  const isHighRisk = riskScore >= 75;
  const isModerate = riskScore >= 40 && riskScore < 75;

  const getRiskClasses = () => {
    if (isHighRisk) {
      return 'bg-red-500/10 border-red-500/30 text-red-400';
    }

    if (isModerate) {
      return 'bg-amber-500/10 border-amber-500/30 text-amber-400';
    }

    return 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400';
  };

  const getStatusClasses = () => {
    if (isHighRisk) {
      return 'bg-red-500/20 text-red-400 border border-red-500/40';
    }

    if (isModerate) {
      return 'bg-amber-500/20 text-amber-400 border border-amber-500/40';
    }

    return 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40';
  };

  const tabs = [
    {
      id: 'overview',
      label: 'Overview & Area'
    },
    {
      id: 'xai',
      label: 'Explainable AI (XAI)'
    },
    {
      id: 'timeline',
      label: 'Ownership Lineage'
    },
    {
      id: 'legal_bank',
      label: 'Legal & Bank Liens'
    },
    {
      id: 'blockchain',
      label: 'Tamper Audit Chain'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden my-8">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-6 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 bg-gradient-to-tr from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20 text-slate-950 font-black text-2xl">
              #{parcel.khasra_no}
            </div>

            <div>
              <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                <span className="font-mono text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                  ULPIN (भू-आधार): {parcel.ulpin || 'N/A'}
                </span>

                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getStatusClasses()}`}>
                  {parcel.status || 'Unknown'}
                </span>
              </div>

              <h2 className="text-xl font-black text-white mt-1">
                Digital Land Twin: Khasra #{parcel.khasra_no}{' '}
                (Khata #{parcel.khata_no || 'N/A'})
              </h2>

              <p className="text-xs text-slate-400">
                Village {parcel.village || 'N/A'}, Tehsil{' '}
                {parcel.tehsil || 'N/A'}, District{' '}
                {parcel.district || 'N/A'}, {parcel.state || 'N/A'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className={`px-4 py-2 rounded-xl text-center border ${getRiskClasses()}`}>
              <span className="text-[10px] font-bold uppercase tracking-wider block">
                Land Risk Score
              </span>
              <span className="text-2xl font-black">
                {riskScore}/100
              </span>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/60 px-6 space-x-2 text-xs font-semibold overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-3 px-3 border-b-2 transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-amber-500 text-amber-400 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-6 max-h-[70vh] overflow-y-auto space-y-6">

          {/* Overview */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 shadow-inner">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center justify-between">
                  <span>
                    Geospatial Area Comparison (भू-अभिलेख बनाम सेटेलाइट नाप)
                  </span>

                  <span
                    className={`text-xs font-bold ${
                      Math.abs(discrepancy) > 5
                        ? 'text-red-400'
                        : 'text-emerald-400'
                    }`}
                  >
                    Variance: {discrepancy}%
                  </span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                  <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800">
                    <span className="text-[11px] text-slate-400 block">
                      Official Khatauni Record:
                    </span>

                    <span className="text-xl font-black text-white font-mono">
                      {parcel.official_area_ha ?? 'N/A'} Ha
                    </span>

                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      ({parcel.official_area_bigha ?? 'N/A'} Bigha)
                    </span>
                  </div>

                  <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800">
                    <span className="text-[11px] text-cyan-400 block">
                      GIS Computed Boundary:
                    </span>

                    <span className="text-xl font-black text-cyan-300 font-mono">
                      {parcel.gis_calculated_area_ha ?? 'N/A'} Ha
                    </span>

                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      High-Res Satellite Polygon
                    </span>
                  </div>

                  <div
                    className={`p-3.5 rounded-lg border ${
                      Math.abs(discrepancy) > 10
                        ? 'bg-red-500/10 border-red-500/30'
                        : 'bg-emerald-500/10 border-emerald-500/30'
                    }`}
                  >
                    <span className="text-[11px] text-slate-400 block">
                      Integrity Assessment:
                    </span>

                    <span
                      className={`text-base font-bold block ${
                        Math.abs(discrepancy) > 10
                          ? 'text-red-400'
                          : 'text-emerald-400'
                      }`}
                    >
                      {Math.abs(discrepancy) > 10
                        ? '🔴 Discrepancy Flagged'
                        : '🟢 100% Boundary Sync'}
                    </span>

                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      Consistency: {parcel.consistency_score ?? 'N/A'}/100
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <span className="text-slate-400 font-medium block">
                    Recorded Tenure Holder:
                  </span>

                  <div className="text-base font-bold text-white">
                    {parcel.recorded_owner || 'N/A'}
                  </div>

                  <div className="text-slate-400">
                    Aadhaar (Masked):{' '}
                    <span className="font-mono text-slate-200">
                      {parcel.owner_aadhaar_masked || 'N/A'}
                    </span>
                  </div>

                  <div className="text-slate-400">
                    Social Category:{' '}
                    <span className="font-semibold text-slate-200">
                      {parcel.owner_category || 'N/A'}
                    </span>
                  </div>

                  <div className="text-slate-400">
                    Land Type:{' '}
                    <span className="font-semibold text-amber-400">
                      {parcel.land_type || 'N/A'}
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <span className="text-slate-400 font-medium block">
                    Revenue & Administrative Jurisdiction:
                  </span>

                  <div className="text-slate-300">
                    Revenue Inspector Circle:{' '}
                    <span className="font-semibold text-white">
                      {parcel.revenue_circle || 'Circle-II Rampur'}
                    </span>
                  </div>

                  <div className="text-slate-300">
                    Lekhpal / Patwari In-charge:{' '}
                    <span className="font-semibold text-white">
                      {parcel.patwari_name || 'Shri Amit Kumar'}
                    </span>
                  </div>

                  <div className="text-slate-300">
                    Sub-Registrar Office (SRO):{' '}
                    <span className="font-semibold text-white">
                      {parcel.sro || 'SRO Sadar, Barabanki'}
                    </span>
                  </div>

                  <div className="text-slate-300">
                    Statutory Status:{' '}
                    <span className="font-bold text-amber-400">
                      {parcel.statutory_compliance
                        ?.section_80_land_use_conversion || 'Compliant'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* XAI */}
          {activeTab === 'xai' && (
            <div className="space-y-4">

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <div className="flex items-center justify-between mb-2 gap-3">
                  <span className="text-sm font-bold text-white flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-amber-400" />
                    <span>
                      Explainable AI (XAI) Factor Attribution
                    </span>
                  </span>

                  <span className="text-xs font-mono font-bold text-amber-400">
                    Composite Risk: {riskScore}/100
                  </span>
                </div>

                <p className="text-xs text-slate-400">
                  Judicial transparency breakdown: Every point of the Risk
                  Score is traced directly to specific statutory, spatial, or
                  financial evidence.
                </p>
              </div>

              {parcel.xai_breakdown?.length > 0 ? (
                <div className="space-y-3">
                  {parcel.xai_breakdown.map((item, index) => (
                    <div
                      key={index}
                      className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 hover:border-slate-700 transition-all flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2 flex-wrap">
                          <span className="font-bold text-sm text-slate-200">
                            {item.factor}
                          </span>

                          <span
                            className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                              item.severity === 'critical'
                                ? 'bg-red-500/20 text-red-400'
                                : 'bg-amber-500/20 text-amber-400'
                            }`}
                          >
                            {item.severity}
                          </span>
                        </div>

                        <p className="text-xs text-slate-400">
                          {item.detail}
                        </p>
                      </div>

                      <div className="text-right whitespace-nowrap">
                        <span className="text-sm font-black font-mono text-red-400">
                          +{item.score_impact}
                        </span>

                        <span className="text-[10px] text-slate-500 block">
                          Risk Weight
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-emerald-400 bg-emerald-500/10 rounded-xl border border-emerald-500/30 text-xs">
                  <CheckCircle2 className="w-8 h-8 mx-auto mb-2 opacity-80" />
                  No risk anomalies or legal infractions detected. Parcel
                  title and boundaries are clean.
                </div>
              )}
            </div>
          )}

          {/* Timeline */}
          {activeTab === 'timeline' && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Chronological Chain of Title (कालक्रमानुसार स्वामित्व इतिहास)
              </h4>

              {parcel.timeline?.length > 0 ? (
                <div className="relative pl-6 border-l-2 border-slate-800 space-y-6 my-4">
                  {parcel.timeline.map((item, index) => (
                    <div key={index} className="relative group">
                      <span
                        className={`absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 border-slate-900 ${
                          item.status === 'verified'
                            ? 'bg-emerald-500'
                            : 'bg-red-500'
                        }`}
                      />

                      <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 group-hover:border-slate-700 transition-all text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-amber-400 font-mono">
                            {item.year}
                          </span>

                          <span className="text-[10px] uppercase font-bold text-slate-400">
                            {item.status}
                          </span>
                        </div>

                        <div className="font-semibold text-white mt-1">
                          {item.event}
                        </div>

                        <div className="text-slate-400 mt-0.5">
                          Parties: {item.parties}
                          {item.amount && ` | ${item.amount}`}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 text-center text-slate-400 bg-slate-950 rounded-xl border border-slate-800 text-xs">
                  No ownership history available.
                </div>
              )}
            </div>
          )}

          {/* Legal and Bank */}
          {activeTab === 'legal_bank' && (
            <div className="space-y-4 text-xs">

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-bold text-white text-sm flex items-center gap-1.5">
                    <Scale className="w-4 h-4 text-amber-400" />
                    e-Courts & Revenue Court Management System (RCCMS) Status
                  </span>

                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      parcel.litigation?.stay_order_active
                        ? 'bg-red-500/20 text-red-400'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {parcel.litigation?.stay_order_active
                      ? 'STAY ORDER ACTIVE'
                      : 'NO INJUNCTION'}
                  </span>
                </div>

                {parcel.litigation?.is_litigated ? (
                  <div className="space-y-1.5 text-slate-300">
                    <div>
                      Case Reference:{' '}
                      <span className="font-mono text-white font-bold">
                        {parcel.litigation.case_no}
                      </span>
                    </div>

                    <div>
                      Court:{' '}
                      <span className="text-white">
                        {parcel.litigation.court}
                      </span>
                    </div>

                    <div>
                      Statute:{' '}
                      <span className="text-amber-300">
                        {parcel.litigation.statute}
                      </span>
                    </div>

                    <div>
                      Parties:{' '}
                      <span className="text-white">
                        {parcel.litigation.parties}
                      </span>
                    </div>

                    <div>
                      Next Hearing:{' '}
                      <span className="font-mono text-cyan-400">
                        {parcel.litigation.next_hearing_date}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-400">
                    No active civil or revenue litigation registered against
                    this parcel.
                  </p>
                )}
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-bold text-white text-sm flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-blue-400" />
                    CERSAI Commercial Bank Lien & Collateral Register
                  </span>

                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      parcel.banking_lien?.has_lien
                        ? 'bg-blue-500/20 text-blue-400'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {parcel.banking_lien?.has_lien
                      ? 'ENCUMBERED'
                      : 'UNENCUMBERED'}
                  </span>
                </div>

                {parcel.banking_lien?.has_lien ? (
                  <div className="space-y-1.5 text-slate-300">
                    <div>
                      Lending Bank:{' '}
                      <span className="font-bold text-white">
                        {parcel.banking_lien.bank_name}
                      </span>
                    </div>

                    <div>
                      Sanctioned Amount:{' '}
                      <span className="font-bold text-emerald-400 font-mono">
                        Rs{' '}
                        {Number(
                          parcel.banking_lien.sanctioned_amount_inr || 0
                        ).toLocaleString()}
                      </span>
                    </div>

                    <div>
                      CERSAI Security Reference:{' '}
                      <span className="font-mono text-cyan-400">
                        {parcel.banking_lien.cersai_reference}
                      </span>
                    </div>

                    <div>
                      Charge Creation Date:{' '}
                      <span className="text-slate-200">
                        {parcel.banking_lien.charge_registered_date}
                      </span>
                    </div>

                    <div className="text-red-400 font-medium">
                      ⚠️ Note: Sale or transfer without Bank No-Objection
                      Certificate (NOC) is unlawful.
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-400">
                    Clear unencumbered title. No active agricultural or
                    commercial mortgage registered.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Blockchain */}
          {activeTab === 'blockchain' && (
            <div className="space-y-4 text-xs">

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-bold text-white text-sm flex items-center gap-2">
                    <Hash className="w-4 h-4 text-amber-400" />
                    Cryptographic SHA-256 Merkle Audit Trail
                  </span>

                  <span className="text-[10px] px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded border border-emerald-500/30 font-bold">
                    VERIFIED IMMUTABLE
                  </span>
                </div>

                <p className="text-xs text-slate-400 mt-1">
                  Ensures zero unauthorized backdating or silent mutation
                  record alterations.
                </p>
              </div>

              <div className="space-y-2 font-mono">
                {parcel.documents?.length > 0 ? (
                  parcel.documents.map((doc, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px]"
                    >
                      <div className="flex justify-between text-slate-300 font-bold gap-3">
                        <span>
                          {doc.name} ({doc.type})
                        </span>

                        <span className="text-emerald-400 uppercase">
                          {doc.status}
                        </span>
                      </div>

                      <div className="text-slate-500 break-all mt-1">
                        SHA-256: {doc.hash}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center text-slate-400 bg-slate-950 rounded-xl border border-slate-800">
                    No documents available.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-400">
            Certified by Bhu-Drishti AI &bull; Survey of India WGS-84 Coordinates
          </div>

          <div className="flex items-center space-x-2">
            {isHighRisk && (
              <button
                onClick={() => {
                  onClose?.();
                  onOpenNotice?.(parcel.khasra_no);
                }}
                className="px-3.5 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all"
              >
                <Scale className="w-3.5 h-3.5" />
                <span>Generate Tehsildar Notice</span>
              </button>
            )}

            <button
              onClick={() => onSimulateAlert?.(parcel.khasra_no)}
              className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-md shadow-amber-500/20"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Simulate Citizen SMS Alert</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}