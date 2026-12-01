import React, { useCallback, useEffect, useState } from 'react';
import Webcam from '../webcam';

import {
  UserCheck,
  ShieldCheck,
  AlertTriangle,
  MessageSquare,
  Send,
  Camera,
  UserPlus,
  CheckCircle2,
  Database,
  ScanFace,
  Lock,
} from 'lucide-react';

export default function CitizenPortal({ currentUser, onLoginSuccess }) {
  const [searchKhasra, setSearchKhasra] = useState('142');
  const [parcelData, setParcelData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [simulatedAlert, setSimulatedAlert] = useState(null);
  const [alertSending, setAlertSending] = useState(false);

  // Real SQLite Citizen Records & Biometric State
  const [citizens, setCitizens] = useState([]);
  const [citizensLoading, setCitizensLoading] = useState(true);
  const [selectedCitizenId, setSelectedCitizenId] = useState('');
  const [biometricMode, setBiometricMode] = useState('enroll'); // 'enroll' | 'verify'
  const [verifyScope, setVerifyScope] = useState('selected'); // 'selected' | 'any'
  const [submittingBio, setSubmittingBio] = useState(false);
  const [bioFeedback, setBioFeedback] = useState(null); // { type: 'success' | 'error', title, message, meta }

  // New Citizen Registration Form (persists directly in SQLite users table)
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regJurisdiction, setRegJurisdiction] = useState('Village Rampur, Tehsil Sadar');
  const [regPassword, setRegPassword] = useState('');
  const [registering, setRegistering] = useState(false);

  const fetchCitizens = useCallback(async (preferredId = null) => {
    setCitizensLoading(true);
    try {
      const res = await fetch('/api/citizens');
      if (!res.ok) throw new Error('Failed to load citizen registry');
      const data = await res.json();
      const list = data.citizens || [];
      setCitizens(list);

      setSelectedCitizenId((prev) => {
        if (preferredId && list.some((c) => String(c.id) === String(preferredId))) {
          return String(preferredId);
        }
        if (prev && list.some((c) => String(c.id) === String(prev))) {
          return prev;
        }
        if (currentUser?.role === 'citizen') {
          const matched = list.find(
            (c) =>
              (currentUser.id && c.id === currentUser.id) ||
              (currentUser.email && c.email.toLowerCase() === currentUser.email.toLowerCase())
          );
          if (matched) return String(matched.id);
        }
        return list.length > 0 ? String(list[0].id) : '';
      });
    } catch (err) {
      console.error('Failed to fetch citizens:', err);
      setBioFeedback({
        type: 'error',
        title: 'Database Connection Error',
        message: 'Unable to fetch registered citizens from Flask SQLite backend.',
      });
    } finally {
      setCitizensLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchCitizens();
  }, [fetchCitizens]);

  const selectedCitizen = citizens.find(
    (c) => String(c.id) === String(selectedCitizenId)
  );

  // Search Land Record
  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`/api/parcels/${searchKhasra}`);

      if (!res.ok) {
        throw new Error('Parcel not found');
      }

      const data = await res.json();
      setParcelData(data);
    } catch (error) {
      console.error('Search failed:', error);
      alert('Land record not found or server error');
    } finally {
      setLoading(false);
    }
  };

  // Simulate SMS Alert
  const triggerSmsAlert = async () => {
    setAlertSending(true);

    try {
      const res = await fetch('/api/alerts/simulate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          khasra_no: searchKhasra,
          phone: selectedCitizen?.mobile ? `+91 ${selectedCitizen.mobile}` : '+91 98765-43210',
        }),
      });

      if (!res.ok) {
        throw new Error('Alert request failed');
      }

      const data = await res.json();
      setSimulatedAlert(data);
    } catch (error) {
      console.error('SMS Alert failed:', error);
      alert('Unable to generate alert');
    } finally {
      setAlertSending(false);
    }
  };

  const handleRegisterCitizen = async (e) => {
    e.preventDefault();
    setRegistering(true);
    setBioFeedback(null);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          mobile: regMobile,
          password: regPassword,
          role: 'citizen',
          designation: 'Registered Tenure-Holder / Farmer',
          jurisdiction: regJurisdiction,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.status !== 'SUCCESS') {
        throw new Error(data.message || 'Citizen registration failed');
      }

      setRegName('');
      setRegEmail('');
      setRegMobile('');
      setRegPassword('');
      setShowRegisterForm(false);
      await fetchCitizens(data.user_id);
      setBioFeedback({
        type: 'success',
        title: 'Citizen Registered in SQLite',
        message: 'New citizen account saved to bhu_drishti.db. Capture a single face photo to complete biometric enrollment.',
      });
    } catch (err) {
      setBioFeedback({
        type: 'error',
        title: 'Registration Error',
        message: err.message || 'Could not register citizen.',
      });
    } finally {
      setRegistering(false);
    }
  };

  const handleSubmitBiometric = async (capturedDataUrl) => {
    if (!capturedDataUrl) return;
    setSubmittingBio(true);
    setBioFeedback(null);

    try {
      if (biometricMode === 'enroll') {
        if (!selectedCitizen) {
          throw new Error('Please select or register a citizen account before enrolling.');
        }

        const res = await fetch('/api/citizens/face/enroll', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: selectedCitizen.id,
            image: capturedDataUrl,
          }),
        });
        const data = await res.json();

        if (!res.ok || data.status !== 'SUCCESS') {
          throw new Error(data.message || 'Face enrollment rejected by backend.');
        }

        await fetchCitizens(selectedCitizen.id);
        setBioFeedback({
          type: 'success',
          title: 'Face Biometric Enrolled in SQLite',
          message: data.message,
          meta: `Confidence: ${(Number(data.face_confidence || 0) * 100).toFixed(1)}% • SHA-256: ${data.citizen?.photo_sha256?.slice(0, 14)}...`,
        });
      } else {
        const payload = { image: capturedDataUrl };
        if (verifyScope === 'selected' && selectedCitizen) {
          payload.user_id = selectedCitizen.id;
        }

        const res = await fetch('/api/auth/face-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();

        if (!res.ok || data.status !== 'SUCCESS') {
          throw new Error(data.message || 'Face authentication failed.');
        }

        if (data.user?.id) {
          setSelectedCitizenId(String(data.user.id));
        }
        onLoginSuccess?.(data.user);
        setBioFeedback({
          type: 'success',
          title: 'Citizen Face Authenticated',
          message: `Verified ${data.user.name} (${data.user.email}) via live facial biometrics.`,
          meta: `Cosine Similarity: ${(Number(data.similarity_score || 0) * 100).toFixed(1)}% (Threshold ${(Number(data.threshold || 0.4) * 100).toFixed(0)}%)`,
        });
      }
    } catch (err) {
      setBioFeedback({
        type: 'error',
        title:
          biometricMode === 'enroll'
            ? 'Face Enrollment Rejected'
            : 'Face Authentication Rejected',
        message: err.message || 'Biometric processing failed.',
      });
    } finally {
      setSubmittingBio(false);
    }
  };

  const riskScore = Number(parcelData?.risk_score || 0);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Citizen Header */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
        <div className="flex items-center gap-3">
          <UserCheck className="w-7 h-7 text-amber-400" />

          <div>
            <h2 className="text-xl font-bold text-white">
              Citizen Dashboard
            </h2>

            <p className="text-xs text-slate-400">
              Digital Land Passbook &amp; Citizen Security Portal
            </p>
          </div>
        </div>

        {/* Khasra Search */}
        <form onSubmit={handleSearch} className="flex gap-2 mt-5">
          <input
            type="text"
            value={searchKhasra}
            onChange={(e) => setSearchKhasra(e.target.value)}
            placeholder="Enter Khasra Number"
            className="flex-1 px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
          />

          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2 bg-amber-500 text-black font-bold rounded-lg"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>
      </div>

      {/* Webcam, Face Enrollment & Biometric Authentication */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Camera className="text-amber-400 w-6 h-6" />
              <h2 className="text-lg font-bold text-white">
                Citizen Face Enrollment &amp; Biometric Authentication
              </h2>
              <span className="text-[10px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                <Database className="w-3 h-3" />
                SQLite Connected
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Live single-face detection automatically captures after 2 seconds. Multiple faces are blocked.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => {
                setBiometricMode('enroll');
                setBioFeedback(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                biometricMode === 'enroll'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Face Enrollment</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setBiometricMode('verify');
                setBioFeedback(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                biometricMode === 'verify'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <ScanFace className="w-3.5 h-3.5" />
              <span>Face Auth Login</span>
            </button>
          </div>
        </div>

        {/* Citizen Selection & Database Record Bar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
          <div className="lg:col-span-2 bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-300">
                Registered Citizen Account (SQLite `users`)
              </label>

              <button
                type="button"
                onClick={() => setShowRegisterForm(!showRegisterForm)}
                className="text-xs text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{showRegisterForm ? 'Cancel Registration' : 'Register New Citizen'}</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2 items-center">
              <select
                value={selectedCitizenId}
                onChange={(e) => setSelectedCitizenId(e.target.value)}
                disabled={citizensLoading || citizens.length === 0}
                className="flex-1 min-w-[220px] px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
              >
                {citizens.length === 0 && (
                  <option value="">
                    {citizensLoading ? 'Loading citizens...' : 'No citizens registered'}
                  </option>
                )}
                {citizens.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.name} ({c.email}) — {c.face_enrolled ? 'Face Enrolled' : 'Not Enrolled'}
                  </option>
                ))}
              </select>

              {biometricMode === 'verify' && (
                <select
                  value={verifyScope}
                  onChange={(e) => setVerifyScope(e.target.value)}
                  className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-amber-400 font-semibold focus:outline-none focus:border-amber-500"
                >
                  <option value="selected">Verify Selected Citizen (1:1)</option>
                  <option value="any">Identify Any Enrolled Citizen (1:N)</option>
                </select>
              )}
            </div>

            {selectedCitizen && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80 text-xs">
                <div className="space-y-0.5">
                  <div className="text-white font-semibold">{selectedCitizen.name}</div>
                  <div className="text-slate-400">
                    {selectedCitizen.jurisdiction} &bull; Mobile: {selectedCitizen.mobile || 'N/A'}
                  </div>
                </div>

                {selectedCitizen.face_enrolled ? (
                  <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1.5 rounded-lg">
                    {selectedCitizen.photo_data_url && (
                      <img
                        src={selectedCitizen.photo_data_url}
                        alt={selectedCitizen.name}
                        className="w-8 h-8 rounded-md object-cover border border-emerald-500/40"
                      />
                    )}
                    <div>
                      <div className="text-emerald-300 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Face Enrolled</span>
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {selectedCitizen.updated_at || selectedCitizen.enrolled_at}
                      </div>
                    </div>
                  </div>
                ) : (
                  <span className="text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" />
                    <span>No Face Enrolled Yet</span>
                  </span>
                )}
              </div>
            )}

            {/* Inline Citizen Registration Form */}
            {showRegisterForm && (
              <form
                onSubmit={handleRegisterCitizen}
                className="pt-3 mt-2 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs"
              >
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Full Name (e.g. Suresh Verma)"
                  className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                />
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="Email (e.g. suresh@up.gov.in)"
                  className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                />
                <input
                  type="text"
                  value={regMobile}
                  onChange={(e) => setRegMobile(e.target.value)}
                  placeholder="Mobile (e.g. 9876543219)"
                  className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                />
                <input
                  type="text"
                  required
                  value={regJurisdiction}
                  onChange={(e) => setRegJurisdiction(e.target.value)}
                  placeholder="Khasra / Village"
                  className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                />
                <input
                  type="password"
                  required
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Account PIN / Password"
                  className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                />
                <button
                  type="submit"
                  disabled={registering}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg"
                >
                  {registering ? 'Saving Citizen...' : 'Create Citizen in SQLite'}
                </button>
              </form>
            )}
          </div>

          {/* Biometric Security Summary */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
            <div className="font-bold text-amber-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>Security Enforcement Rules</span>
            </div>
            <ul className="space-y-1.5 text-slate-300 text-[11px] leading-relaxed">
              <li>&bull; Auto-captures only after 2.0s of continuous single-face detection.</li>
              <li>&bull; Blocks capture &amp; API submission if 0 or &gt;1 faces are present.</li>
              <li>&bull; Backend verifies 128-D SFace embedding against SQLite citizen records.</li>
            </ul>
          </div>
        </div>

        {/* Feedback Banner */}
        {bioFeedback && (
          <div
            data-testid="biometric-feedback"
            className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
              bioFeedback.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                : 'bg-red-500/10 border-red-500/40 text-red-200'
            }`}
          >
            {bioFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            )}
            <div>
              <div className="font-bold">{bioFeedback.title}</div>
              <div className="mt-0.5">{bioFeedback.message}</div>
              {bioFeedback.meta && (
                <div className="mt-1 font-mono text-[11px] opacity-85">{bioFeedback.meta}</div>
              )}
            </div>
          </div>
        )}

        <Webcam
          mode={biometricMode}
          submitting={submittingBio}
          disabled={
            biometricMode === 'enroll' && !selectedCitizen
          }
          disabledReason={
            biometricMode === 'enroll' && !selectedCitizen
              ? 'Select or register a citizen account above to enroll.'
              : ''
          }
          actionLabel={
            biometricMode === 'enroll'
              ? `Enroll Face for ${selectedCitizen?.name || 'Citizen'}`
              : verifyScope === 'selected' && selectedCitizen
              ? `Verify Identity (${selectedCitizen.name})`
              : 'Authenticate Against Enrolled Citizens'
          }
          onSubmitCapture={handleSubmitBiometric}
        />
      </div>

      {/* Main Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Digital Land Passbook */}
        <div className="bg-slate-900 border border-slate-700 p-6 rounded-2xl space-y-5">
          <div className="border-b border-slate-700 pb-4">
            <span className="text-xs text-amber-400 font-bold">
              GOVERNMENT OF UTTAR PRADESH
            </span>

            <h3 className="text-xl font-bold text-white mt-2">
              Digital Land Passbook
            </h3>

            <p className="text-xs text-slate-400 mt-2">
              ULPIN: {parcelData?.ulpin || 'UP04-26N81E-0142'}
            </p>

            <p className="text-xs text-slate-400">
              Khasra Number: {searchKhasra}
            </p>
          </div>

          {/* Land Information */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-950 p-3 rounded-xl">
              <p className="text-xs text-slate-400">Landowner</p>

              <p className="text-white font-bold">
                {parcelData?.recorded_owner || 'Ramlal Verma'}
              </p>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl">
              <p className="text-xs text-slate-400">Land Area</p>

              <p className="text-amber-400 font-bold">
                {parcelData?.official_area_ha ?? 1.80} Hectares
              </p>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl">
              <p className="text-xs text-slate-400">Land Type</p>

              <p className="text-white font-bold">
                {parcelData?.land_type || 'Agricultural'}
              </p>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl">
              <p className="text-xs text-slate-400">Integrity Status</p>

              <p
                className={`font-bold ${
                  riskScore >= 70 ? 'text-red-400' : 'text-emerald-400'
                }`}
              >
                {riskScore >= 70 ? 'Scrutiny Flagged' : 'Verified Status'}
              </p>
            </div>
          </div>

          {/* Security Warning */}
          {riskScore >= 70 ? (
            <div className="bg-red-500/10 border border-red-500/30 p-3 rounded-xl">
              <AlertTriangle className="text-red-400 inline mr-2" />

              <span className="text-red-400 font-bold">
                Discrepancy Alert
              </span>

              <p className="text-xs text-red-300 mt-2">
                A land record discrepancy requires verification.
              </p>
            </div>
          ) : (
            <div className="bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-xl flex gap-2">
              <ShieldCheck className="text-emerald-400" />

              <span className="text-emerald-400 text-xs">
                No high-risk discrepancy currently flagged.
              </span>
            </div>
          )}
        </div>

        {/* SMS Alert Dashboard */}
        <div className="bg-slate-900 border border-slate-700 p-6 rounded-2xl">
          <div className="flex items-center gap-2 mb-5">
            <MessageSquare className="text-amber-400" />

            <h3 className="text-lg font-bold text-white">
              Citizen Alert Dashboard
            </h3>
          </div>

          <p className="text-xs text-slate-400 mb-5">
            Test the notification system for unauthorized land mutation attempts.
          </p>

          <button
            onClick={triggerSmsAlert}
            disabled={alertSending}
            className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold p-3 rounded-xl flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />

            {alertSending ? 'Generating Alert...' : 'Simulate Mutation Alert'}
          </button>

          {/* Alert Result */}
          {simulatedAlert && (
            <div className="mt-5 bg-slate-950 border border-slate-700 p-4 rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="text-amber-400" />

                <span className="text-amber-400 font-bold text-sm">
                  BHU-DRISHTI ALERT
                </span>
              </div>

              <p className="text-sm text-white">{simulatedAlert.message}</p>

              <p className="text-xs text-slate-400 mt-3">
                Trace ID: {simulatedAlert.trace_id}
              </p>

              <p className="text-xs text-emerald-400 mt-2">
                Demo alert generated successfully
              </p>
            </div>
          )}

          {!simulatedAlert && (
            <div className="mt-6 text-center text-xs text-slate-500">
              No new alerts
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
