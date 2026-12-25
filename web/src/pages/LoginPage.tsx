import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { KeyRound, Lock, Smartphone } from 'lucide-react';
import { api } from '../services/api';
import { setCredentials, type RootState } from '../store';
import { BrandLogo } from '../components/BrandLogo';

export const LoginPage: React.FC = () => {
  const lang = useSelector((s: RootState) => s.prefs.lang);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'password' | 'otp'>('password');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [devOtp, setDevOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const sendOtp = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/send-otp', { phone, purpose: 'login' });
      setOtpSent(true);
      if (res.data.data?.devOtp) setDevOtp(res.data.data.devOtp);
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res =
        mode === 'password'
          ? await api.post('/auth/login', { phone, password })
          : await api.post('/auth/verify-otp-login', { phone, otp });
      dispatch(setCredentials(res.data.data));
      navigate('/my-family');
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-14 heritage-pattern">
      <div className="card-heritage max-w-md w-full p-7 sm:p-8 space-y-6">
        <div className="flex flex-col items-center text-center gap-3">
          <BrandLogo />
          <h1 className="font-display text-2xl font-bold text-maroon-800 dark:text-cream-50">
            {lang === 'gu' ? 'પરિવાર સભ્ય લોગિન' : 'Member Sign In'}
          </h1>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-cream-200 dark:bg-white/10">
          <button type="button" onClick={() => setMode('password')} className={`py-2 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 ${mode === 'password' ? 'bg-cream-50 dark:bg-maroon-800 shadow text-maroon-700 dark:text-gold-200' : 'text-[#6C5853]'}`}>
            <Lock className="h-3.5 w-3.5" /> Password
          </button>
          <button type="button" onClick={() => setMode('otp')} className={`py-2 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 ${mode === 'otp' ? 'bg-cream-50 dark:bg-maroon-800 shadow text-maroon-700 dark:text-gold-200' : 'text-[#6C5853]'}`}>
            <Smartphone className="h-3.5 w-3.5" /> Mobile OTP
          </button>
        </div>

        {error && <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium">{error}</div>}
        {devOtp && mode === 'otp' && (
          <div className="p-3 rounded-xl bg-gold-50 border border-gold-300 text-gold-700 text-xs font-semibold">
            Dev Mode OTP: <span className="font-mono text-sm tracking-widest">{devOtp}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input required placeholder="Mobile number or email" value={phone} onChange={(e) => setPhone(e.target.value)} className="input-heritage" />
          {mode === 'password' ? (
            <input required type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-heritage" />
          ) : otpSent ? (
            <input required maxLength={6} placeholder="Enter 6-digit OTP" value={otp} onChange={(e) => setOtp(e.target.value)} className="input-heritage tracking-widest font-mono" />
          ) : null}

          {mode === 'otp' && !otpSent ? (
            <button type="button" onClick={sendOtp} disabled={loading || !phone} className="btn-maroon w-full">
              <KeyRound className="h-4 w-4" /> Send OTP
            </button>
          ) : (
            <button type="submit" disabled={loading} className="btn-maroon w-full">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          )}
        </form>

        <div className="p-3 rounded-xl bg-cream-100 dark:bg-white/5 text-[11px] text-[#6C5853] dark:text-[#C9B9B2] space-y-1">
          <div className="font-semibold text-maroon-700 dark:text-gold-300">Demo Accounts:</div>
          <div>Member: <code>9825011001</code> / <code>Parivar@123</code></div>
          <div>Admin: <code>9999999999</code> / <code>Admin@123</code></div>
        </div>

        <p className="text-center text-xs text-[#6C5853] dark:text-[#C9B9B2]">
          New to Satapara Parivar?{' '}
          <Link to="/register" className="font-bold text-maroon-700 dark:text-gold-300 underline">
            Register Family
          </Link>
        </p>
      </div>
    </div>
  );
};
