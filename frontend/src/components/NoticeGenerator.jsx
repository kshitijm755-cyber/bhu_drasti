import React, { useState, useEffect } from 'react';
import { 
  Scale, 
  Printer, 
  CheckCircle2, 
  Download, 
  Send, 
  FileText,
  Calendar,
  UserCheck
} from 'lucide-react';

export default function NoticeGenerator({ khasraNo = '142' }) {
  const [notice, setNotice] = useState(null);
  const [selectedKhasra, setSelectedKhasra] = useState(khasraNo);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    generateNotice(selectedKhasra);
  }, [selectedKhasra]);

  const generateNotice = async (khasra) => {
    setLoading(true);
    try {
      const res = await fetch('/api/notices/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ khasra_no: khasra })
      });
      const data = await res.json();
      setNotice(data);
      setLoading(false);
    } catch (err) {
      console.error('Failed to generate notice', err);
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* Header & Controls */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Scale className="w-5 h-5 text-amber-400" />
            <span>Tehsildar Decision Support & Automated Legal Notice Generator</span>
          </h2>
          <p className="text-xs text-slate-400">
            Quasi-judicial decision support: Auto-drafts statutory show-cause summons under State Land Revenue Code.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={selectedKhasra}
            onChange={(e) => setSelectedKhasra(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-xs font-semibold text-amber-400 px-3 py-1.5 rounded-lg focus:outline-none cursor-pointer"
          >
            <option value="142">Khasra 142 (Highway & Stay Order)</option>
            <option value="143">Khasra 143 (Syndicate Fraud Loop)</option>
            <option value="144">Khasra 144 (Sec 157-A ST Protection)</option>
            <option value="147">Khasra 147 (Sec 67 Talab Eviction)</option>
          </select>

          <button
            onClick={handlePrint}
            className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg shadow-md transition-all flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>Print Notice</span>
          </button>
        </div>
      </div>

      {/* Official Court Document Preview Canvas */}
      <div className="bg-white text-slate-900 rounded-2xl p-8 sm:p-12 shadow-2xl border-4 border-double border-slate-300 font-serif leading-relaxed text-sm">
        {/* State Seal & Court Heading */}
        <div className="text-center space-y-1.5 border-b-2 border-slate-900 pb-4 mb-6">
          <div className="text-xs font-bold tracking-widest text-slate-700 uppercase">
            GOVERNMENT OF UTTAR PRADESH &bull; DEPARTMENT OF REVENUE
          </div>
          <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-slate-900">
            COURT OF THE TEHSILDAR / ASSISTANT COLLECTOR 1ST CLASS
          </h1>
          <div className="text-xs font-bold text-slate-800">
            TEHSIL SADAR, DISTRICT BARABANKI, UTTAR PRADESH
          </div>
        </div>

        {/* Reference & Metadata Grid */}
        <div className="grid grid-cols-2 gap-4 text-xs font-mono mb-6 border-b border-slate-300 pb-4">
          <div>
            <div><strong className="font-sans">Notice Ref No:</strong> {notice?.notice_no}</div>
            <div><strong className="font-sans">Date of Issue:</strong> {notice?.issue_date}</div>
            <div><strong className="font-sans">ULPIN (भू-आधार):</strong> {notice?.ulpin}</div>
          </div>
          <div className="text-right">
            <div><strong className="font-sans">Statutory Statute:</strong> {notice?.form_name}</div>
            <div><strong className="font-sans">Revenue Village:</strong> {notice?.village}</div>
            <div className="text-red-700 font-bold"><strong className="font-sans">Hearing Date:</strong> {notice?.hearing_date}</div>
          </div>
        </div>

        {/* Summons Subject */}
        <div className="mb-4">
          <span className="font-bold block text-sm">TO:</span>
          <div className="font-bold text-base text-slate-900 ml-4">{notice?.recipient}</div>
          <div className="ml-4 text-xs text-slate-600">Resident of Village {notice?.village}, Tehsil Sadar, District Barabanki</div>
        </div>

        {/* Legal Body Paragraph */}
        <div className="space-y-4 text-xs sm:text-sm text-justify">
          <p>
            <strong>WHEREAS</strong>, a comprehensive automated multi-record reconciliation and geospatial integrity audit conducted under the Digital India Land Records Modernization Programme (DILRMP) by the <strong>Bhu-Drishti AI Integrity Engine</strong> has identified actionable statutory violations, boundary shrinkage, and conflicting encumbrances in respect of Land Parcel <strong>Khasra #{notice?.khasra_no}</strong>:
          </p>

          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 font-sans text-xs space-y-1.5 text-slate-800">
            <span className="font-bold text-red-800 block text-xs uppercase tracking-wide">
              EVIDENTIARY INFRACTIONS & DISCREPANCIES DETECTED:
            </span>
            {notice?.discrepancies?.map((item, i) => (
              <div key={i} className="text-slate-700">{item}</div>
            ))}
          </div>

          <p>
            <strong>THEREFORE</strong>, by virtue of powers vested under the Land Revenue Code, you are hereby commanded to appear in person or through an authorized Revenue Advocate before this Court on:
          </p>

          <div className="p-3 bg-amber-50 border border-amber-300 rounded text-center font-bold text-sm text-slate-900">
            DATE: {notice?.hearing_date} AT 11:00 AM &bull; VENUE: COURT ROOM OF TEHSILDAR, TEHSIL SADAR
          </div>

          <p>
            You are required to submit original title deeds, Khatauni extracts, and show cause why the current mutation should not be suspended, cadastral boundaries re-measured, and proceedings for rectification initiated.
          </p>

          <p className="text-xs text-slate-600">
            TAKE NOTICE that in case of non-appearance on the designated date, the matter shall proceed ex-parte according to the provisions of Revenue Law.
          </p>
        </div>

        {/* Signature & Seal Block */}
        <div className="mt-12 flex items-end justify-between pt-6 border-t border-slate-300 text-xs font-sans">
          <div className="text-center p-3 border border-dashed border-slate-400 rounded-lg">
            <div className="w-16 h-16 rounded-full border-2 border-slate-500 mx-auto flex items-center justify-center text-[10px] text-slate-600 font-bold uppercase">
              COURT SEAL
            </div>
            <span className="text-[10px] text-slate-500 mt-1 block">Tehsil Sadar</span>
          </div>

          <div className="text-right space-y-1">
            <div className="font-mono text-slate-400 text-[10px]">Digitally Signed & Certified</div>
            <div className="font-bold text-slate-900 text-sm">{notice?.officer_name}</div>
            <div className="text-slate-600 text-xs">{notice?.officer_title}</div>
            <div className="text-slate-500 text-[11px]">District Barabanki, Uttar Pradesh</div>
          </div>
        </div>
      </div>
    </div>
  );
}
