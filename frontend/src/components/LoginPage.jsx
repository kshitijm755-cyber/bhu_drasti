import React, { useState } from 'react';
import { ShieldCheck, LockKeyhole, UserRound, Eye, EyeOff, Database, UserPlus, ArrowLeft } from 'lucide-react';

const demoAccounts = [
  ['dm', 'District Magistrate'],
  ['tehsildar', 'Tehsildar'],
  ['patwari', 'Patwari'],
  ['citizen', 'Citizen'],
];

export default function LoginPage({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('dm');
  const [password, setPassword] = useState('demo123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({ name: '', username: '', email: '', mobile: '', password: '', confirm_password: '' });

  const submitLogin = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setMessage('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      onLogin(data.user);
    } catch (err) { setError(err.message || 'Unable to sign in'); }
    finally { setLoading(false); }
  };

  const submitRegister = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setMessage('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Account creation failed');
      setMessage('Account created successfully. Please sign in.');
      setUsername(form.username); setPassword(form.password); setMode('login');
      setForm({ name: '', username: '', email: '', mobile: '', password: '', confirm_password: '' });
    } catch (err) { setError(err.message || 'Unable to create account'); }
    finally { setLoading(false); }
  };

  const input = (label, key, type = 'text', placeholder = '') => (
    <div>
      <label className="text-xs text-slate-400">{label}</label>
      <input type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} placeholder={placeholder}
        className="w-full mt-1 px-3 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm outline-none focus:border-amber-500/60" />
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-amber-500/10 blur-3xl" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-blue-500/10 blur-3xl" />

      <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-6 relative z-10">
        <section className="hidden lg:flex rounded-3xl border border-slate-800 bg-slate-900/80 p-10 flex-col justify-between shadow-2xl">
          <div>
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-slate-950 font-black text-2xl">भू</div>
            <h1 className="text-4xl font-black text-white mt-6">भू-दृष्टि <span className="text-amber-400">AI</span></h1>
            <p className="text-slate-400 mt-3 max-w-md leading-6">Next-Gen GeoAI Land Governance & Multi-Record Integrity Platform.</p>
          </div>
          <div className="space-y-3">
            {['AI-powered land risk intelligence', 'Cadastral GIS & Digital Land Twin', 'OCR, litigation and ownership analysis', 'Role-based governance and audit trail'].map((x) => (
              <div key={x} className="flex items-center gap-3 text-sm text-slate-300"><ShieldCheck className="w-4 h-4 text-emerald-400" />{x}</div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-800 bg-slate-900 p-6 sm:p-8 shadow-2xl">
          <div className="flex items-center justify-between mb-7">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
                {mode === 'login' ? <LockKeyhole className="w-5 h-5 text-amber-400" /> : <UserPlus className="w-5 h-5 text-amber-400" />}
              </div>
              <div><h2 className="text-xl font-black text-white">{mode === 'login' ? 'Secure Sign In' : 'Create Citizen Account'}</h2><p className="text-xs text-slate-500">{mode === 'login' ? 'Access your authorized Bhu-Drishti workspace' : 'Public registration is available for citizens only'}</p></div>
            </div>
            <button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); setMessage(''); }} className="text-xs font-bold text-amber-400 hover:text-amber-300">
              {mode === 'login' ? 'Create Account' : 'Sign In'}
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={submitLogin} className="space-y-4">
              <div><label className="text-xs text-slate-400">Username</label><div className="relative mt-1"><UserRound className="absolute left-3 top-3 w-4 h-4 text-slate-500" /><input value={username} onChange={(e) => setUsername(e.target.value)} className="w-full pl-10 pr-3 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm" autoComplete="username" /></div></div>
              <div><label className="text-xs text-slate-400">Password</label><div className="relative mt-1"><LockKeyhole className="absolute left-3 top-3 w-4 h-4 text-slate-500" /><input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full pl-10 pr-10 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm" autoComplete="current-password" /><button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3 top-2.5 text-slate-500">{showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button></div></div>
              {error && <div className="p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-xs text-red-300">{error}</div>}
              {message && <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-300">{message}</div>}
              <button disabled={loading} className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-black text-sm">{loading ? 'Signing in...' : 'Sign in to Bhu-Drishti'}</button>
            </form>
          ) : (
            <form onSubmit={submitRegister} className="space-y-3">
              {input('Full Name', 'name', 'text', 'Enter your full name')}
              {input('Username', 'username', 'text', 'Choose a username')}
              <div className="grid sm:grid-cols-2 gap-3">{input('Mobile', 'mobile', 'tel', '10-digit mobile')}{input('Email (optional)', 'email', 'email', 'name@example.com')}</div>
              <div className="grid sm:grid-cols-2 gap-3">{input('Password', 'password', 'password', 'Minimum 8 characters')}{input('Confirm Password', 'confirm_password', 'password', 'Repeat password')}</div>
              {error && <div className="p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-xs text-red-300">{error}</div>}
              {message && <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-300">{message}</div>}
              <button disabled={loading} className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-black text-sm">{loading ? 'Creating account...' : 'Create Citizen Account'}</button>
              <p className="text-[10px] text-slate-600 text-center">DM, Tehsildar and Patwari accounts are provisioned by authorized administrators.</p>
            </form>
          )}

          {mode === 'login' && <div className="mt-6 p-4 rounded-2xl bg-slate-950 border border-slate-800">
            <div className="flex items-center gap-2 text-xs font-bold text-white"><Database className="w-4 h-4 text-cyan-400" /> Demo access</div>
            <p className="text-[10px] text-slate-500 mt-1">All demo accounts use password <b className="text-slate-300">demo123</b>.</p>
            <div className="grid grid-cols-2 gap-2 mt-3">{demoAccounts.map(([id, label]) => <button key={id} type="button" onClick={() => { setUsername(id); setPassword('demo123'); }} className="text-left px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-500/40"><div className="text-[11px] font-bold text-amber-400">{id}</div><div className="text-[10px] text-slate-500">{label}</div></button>)}</div>
          </div>}
          <p className="text-[10px] text-slate-600 text-center mt-5">Prototype / demonstration environment. Production deployment should use organization identity and secrets.</p>
        </section>
      </div>
    </div>
  );
}
