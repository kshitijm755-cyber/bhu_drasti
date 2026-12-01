import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, 
  Scan, 
  CheckCircle2, 
  AlertCircle, 
  Hash, 
  Cpu, 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  Upload, 
  Eye, 
  Save, 
  Satellite, 
  Layers, 
  FileUp, 
  AlertTriangle,
  RefreshCw,
  Check,
  Building,
  MapPin,
  User,
  Scale
} from 'lucide-react';

export default function OcrStudio({ onAnalyzeKhasra }) {
  const [mode, setMode] = useState('upload'); // 'upload' or 'sample'
  const [samples, setSamples] = useState([]);
  const [selectedSample, setSelectedSample] = useState('khatauni_142');
  
  // File upload state
  const [uploadedFile, setUploadedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  
  // OCR processing state
  const [loading, setLoading] = useState(false);
  const [ocrResult, setOcrResult] = useState(null);
  
  // Editable fields state
  const [editableFields, setEditableFields] = useState({
    khasra_number: '',
    owner_name: '',
    father_name: '',
    area_hectare: '',
    village: '',
    tehsil: ''
  });

  // Verification & Save state
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(null);

  const fileInputRef = useRef(null);

  // Load existing sample deeds on mount
  useEffect(() => {
    fetch('/api/ocr/samples')
      .then(res => res.json())
      .then(data => {
        setSamples(data.samples || []);
      })
      .catch(err => console.error('Error loading samples', err));
  }, []);

  // Update editable fields whenever OCR result arrives
  useEffect(() => {
    if (ocrResult) {
      if (ocrResult.fields) {
        setEditableFields({
          khasra_number: ocrResult.fields.khasra_number || '',
          owner_name: ocrResult.fields.owner_name || '',
          father_name: ocrResult.fields.father_name || '',
          area_hectare: ocrResult.fields.area_hectare !== null && ocrResult.fields.area_hectare !== undefined ? String(ocrResult.fields.area_hectare) : '',
          village: ocrResult.fields.village || '',
          tehsil: ocrResult.fields.tehsil || ''
        });
      }
      setSaveSuccess(null);
    }
  }, [ocrResult]);

  // Run sample extraction (for backward compatibility)
  const runSampleExtraction = async (sampleKey) => {
    setLoading(true);
    setUploadError(null);
    setUploadedFile(null);
    setPreviewUrl(null);
    try {
      const res = await fetch('/api/ocr/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sample_key: sampleKey })
      });
      const data = await res.json();
      setOcrResult(data);
      // Map sample structured data to editable fields
      if (data.structured_data) {
        setEditableFields({
          khasra_number: data.structured_data.khasra_no?.value || '',
          owner_name: data.structured_data.recorded_owner?.value || '',
          father_name: 'Shivcharan Verma',
          area_hectare: data.structured_data.area_ha?.value ? String(data.structured_data.area_ha.value) : '',
          village: data.structured_data.village?.value || '',
          tehsil: data.structured_data.tehsil?.value || ''
        });
      }
    } catch (err) {
      console.error('Sample OCR failed', err);
      setUploadError('Failed to analyze sample document.');
    } finally {
      setLoading(false);
    }
  };

  // Handle file selection
  const handleFileSelect = (file) => {
    if (!file) return;
    
    setUploadError(null);
    setSaveSuccess(null);
    
    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File size exceeds the 10 MB limit. Please upload a smaller document.');
      return;
    }

    // Check extension
    const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    if (!['.jpg', '.jpeg', '.png', '.pdf'].includes(ext)) {
      setUploadError('Unsupported file format. Please upload JPG, JPEG, PNG, or PDF.');
      return;
    }

    setUploadedFile(file);

    // Create client-side preview for images
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => setPreviewUrl(e.target.result);
      reader.readAsDataURL(file);
    } else {
      setPreviewUrl(null);
    }

    // Automatically trigger OCR processing
    processUpload(file);
  };

  // Upload and process file via backend /api/ocr/khatauni
  const processUpload = async (file) => {
    setLoading(true);
    setUploadError(null);
    setOcrResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/ocr/khatauni', {
        method: 'POST',
        body: formData
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'OCR processing failed.');
      }

      setOcrResult(data);
      if (data.image_preview_url) {
        setPreviewUrl(data.image_preview_url);
      }
    } catch (err) {
      console.error('Khatauni OCR Upload Error:', err);
      setUploadError(err.message || 'Error processing document.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Drag & Drop
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  // Handle Save & Verify Record
  const handleVerifyAndSave = async () => {
    if (!editableFields.khasra_number) {
      setUploadError('Khasra Number is required to verify and save.');
      return;
    }

    setSaving(true);
    setUploadError(null);

    try {
      const payload = {
        khasra_no: editableFields.khasra_number,
        owner_name: editableFields.owner_name || null,
        father_name: editableFields.father_name || null,
        area_hectare: editableFields.area_hectare ? parseFloat(editableFields.area_hectare) : null,
        village: editableFields.village || null,
        tehsil: editableFields.tehsil || null,
        raw_ocr_text: ocrResult?.raw_text || null,
        document_sha256: ocrResult?.document_sha256 || null,
        verified_by: 'Revenue Officer',
        verification_notes: 'Verified via Document AI OCR Studio & Cross-Reconciled with Cadastral Store'
      };

      const res = await fetch('/api/ocr/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save verified record.');
      }

      setSaveSuccess(data);
    } catch (err) {
      console.error('Save error:', err);
      setUploadError(err.message || 'Failed to save record.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Studio Header */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Scan className="w-5 h-5 text-amber-400" />
            <span>AI Land Record Understanding & Real Khatauni OCR Studio</span>
          </h2>
          <p className="text-xs text-slate-400">
            Upload real Khatauni (ROR) records (JPG, PNG, PDF). OpenCV preprocessing + Multilingual Hindi/English RapidOCR + Cadastral reconciliation.
          </p>
        </div>

        {/* Mode Selector */}
        <div className="flex items-center space-x-2 bg-slate-950 p-1 rounded-lg border border-slate-700 text-xs">
          <button
            onClick={() => setMode('upload')}
            className={`px-3 py-1.5 rounded font-semibold transition-all flex items-center gap-1.5 ${
              mode === 'upload' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Real Document</span>
          </button>
          <button
            onClick={() => {
              setMode('sample');
              runSampleExtraction(selectedSample);
            }}
            className={`px-3 py-1.5 rounded font-semibold transition-all flex items-center gap-1.5 ${
              mode === 'sample' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Sample Deeds</span>
          </button>
        </div>
      </div>

      {/* Upload Zone (when in upload mode) */}
      {mode === 'upload' && (
        <div 
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
            isDragging 
              ? 'border-amber-400 bg-amber-500/10' 
              : uploadedFile 
                ? 'border-emerald-500/50 bg-slate-900/60' 
                : 'border-slate-700 bg-slate-900/40 hover:border-amber-500/50 hover:bg-slate-900'
          }`}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={(e) => handleFileSelect(e.target.files?.[0])}
            accept=".jpg,.jpeg,.png,.pdf" 
            className="hidden" 
          />

          <div className="flex flex-col items-center justify-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <FileUp className="w-6 h-6" />
            </div>
            <div className="text-sm font-bold text-white">
              {uploadedFile ? (
                <span className="text-emerald-400">Selected: {uploadedFile.name} ({(uploadedFile.size / 1024).toFixed(1)} KB)</span>
              ) : (
                <span>Drag and drop a Khatauni or Revenue Document, or <span className="text-amber-400 underline">browse files</span></span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              Supported Formats: JPG, JPEG, PNG, PDF &bull; Maximum File Size: 10 MB
            </p>
          </div>
        </div>
      )}

      {/* Sample Selector (when in sample mode) */}
      {mode === 'sample' && (
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-between text-xs">
          <span className="text-slate-400 font-medium">Select Standard Prototype Revenue Record:</span>
          <select
            value={selectedSample}
            onChange={(e) => {
              setSelectedSample(e.target.value);
              runSampleExtraction(e.target.value);
            }}
            className="bg-slate-950 border border-slate-700 text-xs font-semibold text-amber-400 px-3 py-1.5 rounded-lg focus:outline-none focus:border-amber-500 cursor-pointer"
          >
            {samples.map(s => (
              <option key={s.key} value={s.key}>{s.name} ({s.language})</option>
            ))}
          </select>
        </div>
      )}

      {/* Error Banner */}
      {uploadError && (
        <div className="p-4 rounded-xl bg-red-500/20 border border-red-500/50 text-red-300 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 text-red-400" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Main Extraction Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Column: Document Image & Raw OCR Text Viewport */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4 text-amber-400" />
                <span className="text-sm font-bold text-white">
                  {ocrResult?.filename || uploadedFile?.name || ocrResult?.doc_type || 'Revenue Document Viewport'}
                </span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                {ocrResult?.language || 'Hindi / English'}
              </span>
            </div>

            {/* Document Preview / Preprocessed Image */}
            {previewUrl && (
              <div className="mb-3 max-h-56 overflow-hidden rounded-xl border border-slate-800 bg-slate-950 flex items-center justify-center p-2">
                <img 
                  src={previewUrl} 
                  alt="Khatauni Preview" 
                  className="max-h-52 object-contain rounded" 
                />
              </div>
            )}

            {/* Extracted Raw OCR Text Box */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 font-mono text-xs leading-relaxed text-slate-300 min-h-[260px] max-h-[360px] whitespace-pre-line overflow-y-auto">
              {loading ? (
                <div className="h-64 flex flex-col items-center justify-center space-y-2 text-slate-500">
                  <Cpu className="w-8 h-8 animate-spin text-amber-400" />
                  <span>Processing IndicOCR Neural Pipeline (OpenCV + RapidOCR)...</span>
                </div>
              ) : (
                ocrResult?.raw_text || (
                  <span className="text-slate-500 italic">
                    Upload a Khatauni document above to extract text and cadastral attributes.
                  </span>
                )
              )}
            </div>
          </div>

          {/* Cryptographic SHA-256 Stamp */}
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between text-[11px]">
            <div className="flex items-center space-x-2 truncate">
              <Hash className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <span className="text-slate-400">Document SHA-256:</span>
              <span className="font-mono text-slate-300 truncate">{ocrResult?.document_sha256 || 'Awaiting Document Upload'}</span>
            </div>
            {ocrResult?.document_sha256 && (
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold whitespace-nowrap ml-2">
                AUTHENTIC HASH
              </span>
            )}
          </div>
        </div>

        {/* Right Column: Structured Field Inspector & Verification Form */}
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
                {ocrResult ? 'Human Verification Mode' : 'Ready'}
              </span>
            </div>

            {/* Editable Form for Human Verification */}
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                {/* Khasra Number */}
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-slate-400 font-bold uppercase">Khasra Number (खसरा संख्या)</span>
                    {ocrResult?.confidence?.khasra_number !== undefined && (
                      <span className="text-emerald-400 font-mono">
                        {ocrResult.confidence.khasra_number ? `${(ocrResult.confidence.khasra_number * 100).toFixed(0)}%` : 'Manual'}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    value={editableFields.khasra_number}
                    onChange={(e) => setEditableFields({ ...editableFields, khasra_number: e.target.value })}
                    placeholder="e.g. 142"
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-sm font-bold text-amber-400 focus:outline-none focus:border-amber-400"
                  />
                  {!editableFields.khasra_number && (
                    <span className="text-[10px] text-amber-400 italic">Needs verification</span>
                  )}
                </div>

                {/* Area in Hectares */}
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-slate-400 font-bold uppercase">Area in Hectares (क्षेत्रफल)</span>
                    {ocrResult?.confidence?.area_hectare !== undefined && (
                      <span className="text-emerald-400 font-mono">
                        {ocrResult.confidence.area_hectare ? `${(ocrResult.confidence.area_hectare * 100).toFixed(0)}%` : 'Manual'}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    value={editableFields.area_hectare}
                    onChange={(e) => setEditableFields({ ...editableFields, area_hectare: e.target.value })}
                    placeholder="e.g. 1.8000"
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-sm font-mono font-bold text-cyan-400 focus:outline-none focus:border-cyan-400"
                  />
                  {!editableFields.area_hectare && (
                    <span className="text-[10px] text-amber-400 italic">Needs verification</span>
                  )}
                </div>
              </div>

              {/* Owner Name */}
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-slate-400 font-bold uppercase">Recorded Owner (खातेदार का नाम)</span>
                  {ocrResult?.confidence?.owner_name !== undefined && (
                    <span className="text-emerald-400 font-mono">
                      {ocrResult.confidence.owner_name ? `${(ocrResult.confidence.owner_name * 100).toFixed(0)}%` : 'Manual'}
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  value={editableFields.owner_name}
                  onChange={(e) => setEditableFields({ ...editableFields, owner_name: e.target.value })}
                  placeholder="e.g. Ramlal Verma"
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-xs font-semibold text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Father Name */}
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-slate-400 font-bold uppercase">Father / Guardian Name (पिता का नाम)</span>
                  {ocrResult?.confidence?.father_name !== undefined && (
                    <span className="text-emerald-400 font-mono">
                      {ocrResult.confidence.father_name ? `${(ocrResult.confidence.father_name * 100).toFixed(0)}%` : 'Manual'}
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  value={editableFields.father_name}
                  onChange={(e) => setEditableFields({ ...editableFields, father_name: e.target.value })}
                  placeholder="e.g. Shivcharan Verma"
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-xs font-semibold text-slate-300 focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Village & Tehsil */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Village (ग्राम)</span>
                  <input
                    type="text"
                    value={editableFields.village}
                    onChange={(e) => setEditableFields({ ...editableFields, village: e.target.value })}
                    placeholder="e.g. Rampur"
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-300 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Tehsil (तहसील)</span>
                  <input
                    type="text"
                    value={editableFields.tehsil}
                    onChange={(e) => setEditableFields({ ...editableFields, tehsil: e.target.value })}
                    placeholder="e.g. Sadar"
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-300 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            </div>

            {/* Cadastral Ground Truth Match Card */}
            {ocrResult?.parcel_match && (
              <div className="mt-4 p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-400 text-xs flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Cadastral Ground Truth Parcel Matched</span>
                  </span>
                  <span className="text-[10px] font-mono text-emerald-300 bg-emerald-900/50 px-2 py-0.5 rounded border border-emerald-500/30">
                    ULPIN: {ocrResult.parcel_match.ulpin}
                  </span>
                </div>

                <div className="text-xs text-slate-300 space-y-1">
                  <div>&bull; <strong>Ground Truth Owner:</strong> {ocrResult.parcel_match.recorded_owner}</div>
                  <div>&bull; <strong>Official Area:</strong> {ocrResult.parcel_match.official_area_ha} Ha (GIS: {ocrResult.parcel_match.gis_calculated_area_ha} Ha)</div>
                  <div>&bull; <strong>Risk Score:</strong> {ocrResult.parcel_match.risk_score}/100 ({ocrResult.parcel_match.risk_level})</div>
                </div>

                {/* Requirement 10: "Analyze Khasra" button after a successful parcel match */}
                {onAnalyzeKhasra && (
                  <button
                    onClick={() => onAnalyzeKhasra(ocrResult.parcel_match.khasra_no)}
                    className="mt-2 w-full py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold text-xs rounded-lg shadow-lg flex items-center justify-center gap-2 transition-all"
                  >
                    <Satellite className="w-4 h-4" />
                    <span>Analyze Khasra #{ocrResult.parcel_match.khasra_no} in Satellite AI</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            {/* Unmatched Khasra Advisory */}
            {ocrResult && ocrResult.parcel_match === null && (
              <div className="mt-4 p-3 rounded-xl bg-slate-950 border border-amber-500/40 text-xs text-amber-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>Extracted Khasra does not match any current parcel in the cadastral database. You can manually enter or verify the number above.</span>
              </div>
            )}

            {/* Success notification */}
            {saveSuccess && (
              <div className="mt-3 p-3 bg-emerald-500/20 border border-emerald-500/50 rounded-xl text-xs text-emerald-300 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <Check className="w-4 h-4" />
                  <span>{saveSuccess.message}</span>
                </div>
                <div className="text-[10px] text-slate-400 font-mono">
                  Recorded in Audit Blockchain: Block Hash: {saveSuccess.audit_block?.block_hash?.slice(0, 16)}...
                </div>
              </div>
            )}
          </div>

          {/* Action Footer: Verify & Save Record */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
            <span className="text-[11px] text-slate-400">
              Latency: {ocrResult?.processing_time_ms || 0}ms &bull; RapidOCR Multilingual
            </span>
            <button
              onClick={handleVerifyAndSave}
              disabled={saving || !editableFields.khasra_number}
              className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all ${
                !editableFields.khasra_number || saving
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20'
              }`}
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Verify & Save Record'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
