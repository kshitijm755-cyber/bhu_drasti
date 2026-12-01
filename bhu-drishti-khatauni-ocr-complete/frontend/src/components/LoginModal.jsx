import React, { useState } from 'react';
import { 
  Shield, 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  UserPlus, 
  LogIn, 
  Sparkles, 
  UserCheck, 
  Building2, 
  Smartphone, 
  Scale, 
  X,
  KeyRound,
  Database,
  CheckCircle2,
  AlertCircle,
  ScanFace
} from 'lucide-react';
import Webcam from '../webcam';

export default function LoginModal({ isOpen, onClose, onLoginSuccess }) {
  const [mode, setMode] = useState('login'); // 'login', 'face', or 'register'
  const [email, setEmail] = useState('dm.barabanki@nic.in');
  const [password, setPassword] = useState('Collector@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Registration form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState('tehsildar');
  const [regDesignation, setRegDesignation] = useState('Naib Tehsildar / Magistrate');
  const [regJurisdiction, setRegJurisdiction] = useState('Tehsil Sadar');
  const [regMobile, setRegMobile] = useState('');

  const demoAccounts = [
    {
      role: 'collector',
      title: 'District Magistrate (DM)',
      name: 'Shri Satyendra Kumar, IAS',
      email: 'dm.barabanki@nic.in',
      password: 'Collector@2026',
      icon: Building2,
      badgeColor: 'from-amber-500 to-orange-600',
      tag: 'Executive Head (Barabanki)',
      defaultTab: 'command'
    },
    {
      role: 'tehsildar',
      title: 'Tehsildar / Magistrate',
      name: 'Shri R.K. Srivastava, PCS',
      email: 'tehsildar.sadar@up.gov.in',
      password: 'Tehsil@2026',
      icon: Scale,
      badgeColor: 'from-purple-500 to-indigo-600',
      tag: 'Revenue Judicial Court',
      defaultTab: 'legal'
    },
    {
      role: 'patwari',
      title: 'Lekhpal / Patwari',
      name: 'Shri Amit Kumar',
      email: 'lekhpal.amit@up.gov.in',
      password: 'Patwari@2026',
      icon: Smartphone,
      badgeColor: 'from-blue-500 to-cyan-600',
      tag: 'Field Ground Inspector',
      defaultTab: 'patwari'
    },
    {
      role: 'citizen',
      title: 'Citizen / Landowner',
      name: 'Ramlal Verma (Kisan)',
      email: 'citizen.ramlal@up.gov.in',
      password: '4892',
      icon: UserCheck,
      badgeColor: 'from-emerald-500 to-teal-600',
      tag: 'Khasra #142 Owner',
      defaultTab: 'citizen'
    }
  ];

  const handleManualLogin = async (e) => {
    e?.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok && data.status === 'SUCCESS') {
        onLoginSuccess(data.user);
        onClose();
      } else {
        setError(data.message || 'Authentication failed: Invalid credentials.');
      }
      setLoading(false);
    } catch (err) {
      setError('Cannot connect to backend database. Please ensure Flask server is running.');
      setLoading(false);
    }
  };

  const handleQuickPreFill = async (acc) => {
    setEmail(acc.email);
    setPassword(acc.password);
    setError(null);

    // Call API directly for instant authenticated entry
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: acc.email, password: acc.password })
      });
      const data = await res.json();
      if (res.ok && data.status === 'SUCCESS') {
        onLoginSuccess(data.user);
        onClose();
      } else {
        setError(data.message || 'Database validation failed');
      }
      setLoading(false);
    } catch (err) {
      setError('Connection failed');
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: regEmail,
          password: regPassword,
          name: regName,
          role: regRole,
          designation: regDesignation,
          jurisdiction: regJurisdiction,
          mobile: regMobile
        })
      });
      const data = await res.json();
      if (res.ok && data.status === 'SUCCESS') {
        setSuccessMsg('Officer registered in SQLite database! You can now log in.');
        setEmail(regEmail);
        setPassword(regPassword);
        setTimeout(() => setMode('login'), 1500);
      } else {
        setError(data.message || 'Registration failed');
      }
      setLoading(false);
    } catch (err) {
      setError('Server error during registration');
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden my-6 animate-in zoom-in-95 duration-200">
        
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-slate-950 font-black text-2xl shadow-lg shadow-orange-500/20">
              भू
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-lg text-white">
                  मेरी पहचान <span className="text-amber-400 font-mono text-sm">(Jan Parichay SSO)</span>
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                  <Database className="w-3 h-3" />
                  SQLite Auth Active
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Encrypted Password Authentication &bull; SHA-256 with Salt &bull; DoLR Mandate
              </p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher: Login vs Register */}
        <div className="flex border-b border-slate-800 bg-slate-950/70 px-6">
          <button
            onClick={() => { setMode('login'); setError(null); setSuccessMsg(null); }}
            className={`py-3 px-4 font-bold text-xs border-b-2 transition-all flex items-center gap-1.5 ${
              mode === 'login'
                ? 'border-amber-500 text-amber-400 font-extrabold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In (लॉगिन करें)</span>
          </button>
          <button
            onClick={() => { setMode('face'); setError(null); setSuccessMsg(null); }}
            className={`py-3 px-4 font-bold text-xs border-b-2 transition-all flex items-center gap-1.5 ${
              mode === 'face'
                ? 'border-emerald-500 text-emerald-400 font-extrabold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ScanFace className="w-4 h-4" />
            <span>Citizen Face Login</span>
          </button>
          <button
            onClick={() => { setMode('register'); setError(null); setSuccessMsg(null); }}
            className={`py-3 px-4 font-bold text-xs border-b-2 transition-all flex items-center gap-1.5 ${
              mode === 'register'
                ? 'border-amber-500 text-amber-400 font-extrabold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>Register New Officer / Stakeholder (पंजीकरण)</span>
          </button>
        </div>

        <div className="p-6 space-y-6">

          {/* Feedback messages */}
          {error && (
            <div className="p-3.5 bg-red-500/10 border border-red-500/40 text-red-300 rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* MODE 1: LOGIN */}
          {mode === 'login' && (
            <div className="space-y-6">
              
              {/* Quick Demo Pre-fills */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    <span>1-Click SQLite Test Credentials (Judges Evaluator Fast Access)</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {demoAccounts.map((acc, idx) => {
                    const Icon = acc.icon;
                    return (
                      <div
                        key={idx}
                        onClick={() => handleQuickPreFill(acc)}
                        className="p-3.5 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-amber-500/50 transition-all cursor-pointer shadow-md group relative overflow-hidden"
                      >
                        <div className="flex items-start space-x-3">
                          <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${acc.badgeColor} flex items-center justify-center text-slate-950 font-bold flex-shrink-0 shadow`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-xs text-white group-hover:text-amber-400 transition-colors truncate">
                                {acc.title}
                              </span>
                              <span className="text-[10px] text-emerald-400 font-mono">SQLite</span>
                            </div>
                            <div className="text-[11px] text-slate-300 font-medium truncate mt-0.5">{acc.name}</div>
                            <div className="text-[10px] text-slate-500 font-mono truncate">Pass: {acc.password}</div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="relative flex items-center justify-center my-2">
                <div className="border-t border-slate-800 w-full"></div>
                <span className="bg-slate-900 px-3 text-[11px] text-slate-500 uppercase font-bold tracking-wider absolute">
                  ENTER PASSWORD TO VERIFY IN DATABASE
                </span>
              </div>

              {/* Password Login Form */}
              <form onSubmit={handleManualLogin} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[11px] text-slate-400 font-medium mb-1.5">
                    Official Email / Mobile / Username:
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. dm.barabanki@nic.in"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white font-medium focus:outline-none focus:border-amber-500 text-xs"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[11px] text-slate-400 font-medium">
                      Password (SHA-256 Hashed in SQLite):
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-[11px] text-amber-400 hover:underline flex items-center gap-1"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{showPassword ? 'Hide' : 'Show'} Password</span>
                    </button>
                  </div>

                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password..."
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white font-medium focus:outline-none focus:border-amber-500 text-xs font-mono"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 text-xs"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>{loading ? 'Verifying with SQLite Database...' : 'Sign In with Password'}</span>
                </button>
              </form>

            </div>
          )}

          {/* MODE 2: REGISTER NEW OFFICER */}
          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] text-slate-400 font-medium mb-1.5">
                    Full Name & Title:
                  </label>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Shri Rajesh Sharma, PCS"
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 font-medium mb-1.5">
                    Role Category:
                  </label>
                  <select
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-amber-400 font-bold focus:outline-none focus:border-amber-500 cursor-pointer"
                  >
                    <option value="collector">District Magistrate (DM / Collector)</option>
                    <option value="tehsildar">Tehsildar / Magistrate</option>
                    <option value="patwari">Lekhpal / Patwari (Field)</option>
                    <option value="citizen">Citizen / Landowner (Kisan)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 font-medium mb-1.5">
                    Official Email ID:
                  </label>
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="e.g. rajesh.tehsil@up.gov.in"
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 font-medium mb-1.5">
                    Mobile Number:
                  </label>
                  <input
                    type="text"
                    value={regMobile}
                    onChange={(e) => setRegMobile(e.target.value)}
                    placeholder="e.g. 9876500009"
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 font-medium mb-1.5">
                    Official Designation:
                  </label>
                  <input
                    type="text"
                    value={regDesignation}
                    onChange={(e) => setRegDesignation(e.target.value)}
                    placeholder="e.g. Naib Tehsildar"
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 font-medium mb-1.5">
                    Jurisdiction / Circle:
                  </label>
                  <input
                    type="text"
                    value={regJurisdiction}
                    onChange={(e) => setRegJurisdiction(e.target.value)}
                    placeholder="e.g. Circle Sadar, Barabanki"
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 font-medium mb-1.5">
                  Set Password:
                </label>
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Create strong password..."
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-xs"
              >
                <UserPlus className="w-4 h-4" />
                <span>{loading ? 'Saving to Database...' : 'Register in SQLite Database'}</span>
              </button>
            </form>
          )}

          {/* MODE 3: CITIZEN FACE BIOMETRIC LOGIN */}
          {mode === 'face' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-300">
                Authenticate directly against enrolled citizen face records in <span className="font-mono text-amber-400">bhu_drishti.db</span>. Only a single clear face is permitted.
              </p>

              <Webcam
                mode="verify"
                submitting={loading}
                actionLabel="Verify Face & Sign In"
                onSubmitCapture={async (capturedDataUrl) => {
                  setLoading(true);
                  setError(null);
                  setSuccessMsg(null);
                  try {
                    const res = await fetch('/api/auth/face-login', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ image: capturedDataUrl }),
                    });
                    const data = await res.json();
                    if (res.ok && data.status === 'SUCCESS') {
                      setSuccessMsg(data.message);
                      onLoginSuccess(data.user);
                      onClose();
                    } else {
                      setError(data.message || 'Face authentication failed.');
                    }
                  } catch (err) {
                    setError('Cannot connect to Flask biometric authentication server.');
                  } finally {
                    setLoading(false);
                  }
                }}
              />
            </div>
          )}

        </div>

        <div className="p-3.5 bg-slate-950 border-t border-slate-800 text-center text-[10px] text-slate-500 flex items-center justify-center gap-2">
          <Database className="w-3.5 h-3.5 text-amber-400" />
          <span>Powered by SQLite Database (`bhu_drishti.db`) &bull; SHA-256 + Unique Salt Encryption</span>
        </div>

      </div>
    </div>
  );
}
