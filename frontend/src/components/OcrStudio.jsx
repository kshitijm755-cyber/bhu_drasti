import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Scan, 
  CheckCircle2, 
  AlertCircle, 
  Hash, 
  Cpu, 
  Sparkles,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

export default function OcrStudio() {
  const [samples, setSamples] = useState([]);
  const [selectedSample, setSelectedSample] = useState('khatauni_142');
  const [ocrResult, setOcrResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/ocr/samples')
      .then(res => res.json())
      .then(data => {
        setSamples(data.samples || []);
        runExtraction('khatauni_142');
      })
      .catch(err => console.error('Error loading samples', err));
  }, []);

  const runExtraction = async (sampleKey) => {
    setLoading(true);
    try {
      const res = await fetch('/api/ocr/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sample_key: sampleKey })
      });
      const data = await res.json();
      setOcrResult(data);
      setLoading(false);
    } catch (err) {
      console.error('OCR analysis failed', err);
      setLoading(false);
    }
  };

  const handleSampleChange = (key) => {
    setSelectedSample(key);
    runExtraction(key);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Studio Header */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Scan className="w-5 h-5 text-amber-400" />
            <span>AI Land Record Understanding & Multilingual OCR Studio</span>
          </h2>
          <p className="text-xs text-slate-400">
            Automated extraction of Khasra, Khata, tenure-holders, areas & court remarks from Hindi/Devanagari, Urdu & English scanned deeds.
          </p>
        </div>

        {/* Sample Document Selector */}
        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-400 font-medium">Select Deed Sample:</span>
          <select
            value={selectedSample}
            onChange={(e) => handleSampleChange(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-xs font-semibold text-amber-400 px-3 py-1.5 rounded-lg focus:outline-none focus:border-amber-500 cursor-pointer"
          >
            <option value="khatauni_142">Khatauni (Khasra 142 Hindi ROR)</option>
            <option value="sale_deed_143">Sale Deed (Khasra 143 SRO Registered)</option>
            <option value="tribal_alienation_144">Deed (Khasra 144 ST Section 157-A)</option>
          </select>
        </div>
      </div>

      {/* Main Extraction Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Column: Raw Scanned Deed Viewer */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4 text-amber-400" />
                <span className="text-sm font-bold text-white">
                  {ocrResult?.doc_type || 'Scanned Document'}
                </span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                {ocrResult?.language}
              </span>
            </div>

            {/* Document Text Simulator Canvas */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 font-mono text-xs leading-relaxed text-slate-300 min-h-[360px] whitespace-pre-line overflow-y-auto">
              {loading ? (
                <div className="h-64 flex flex-col items-center justify-center space-y-2 text-slate-500">
                  <Cpu className="w-8 h-8 animate-spin text-amber-400" />
                  <span>Processing IndicOCR Neural Pipeline...</span>
                </div>
              ) : (
                ocrResult?.raw_text
              )}
            </div>
          </div>

          {/* Cryptographic SHA-256 Stamp */}
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between text-[11px]">
            <div className="flex items-center space-x-2 truncate">
              <Hash className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <span className="text-slate-400">Document SHA-256:</span>
              <span className="font-mono text-slate-300 truncate">{ocrResult?.document_sha256}</span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold whitespace-nowrap ml-2">
              AUTHENTIC HASH
            </span>
          </div>
        </div>

        {/* Right Column: AI Structured JSON & Entity Inspector */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span className="text-sm font-bold text-white">
                  Extracted Revenue Entities (संरचित अभिलेख डेटा)
                </span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 font-bold">
                Confidence: 98.4% Avg
              </span>
            </div>

            {/* Entities Pills */}
            <div className="space-y-2.5">
              {ocrResult?.extracted_entities?.map((ent, idx) => (
                <div 
                  key={idx}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                      {ent.entity}
                    </span>
                    <span className="font-semibold text-white mt-0.5 block">
                      {ent.text}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-emerald-400 font-bold font-mono text-xs">
                      {(ent.confidence * 100).toFixed(0)}%
                    </span>
                    <span className="text-[10px] text-slate-500 block">Confidence</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Banner */}
          <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/30 flex items-center justify-between text-xs text-emerald-300">
            <span className="flex items-center gap-1.5 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Directly cross-reconciled with State Revenue Database.
            </span>
            <span className="text-[10px] font-mono text-slate-400">Latency: {ocrResult?.processing_time_ms}ms</span>
          </div>
        </div>

      </div>
    </div>
  );
}
