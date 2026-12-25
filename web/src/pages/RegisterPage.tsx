import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { AlertTriangle, CheckCircle2, KeyRound, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import type { RootState } from '../store';
import { pick, type Village } from '../types';
import { BrandLogo } from '../components/BrandLogo';

export const RegisterPage: React.FC = () => {
  const lang = useSelector((s: RootState) => s.prefs.lang);
  const [villages, setVillages] = useState<Village[]>([]);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState({
    phone: '',
    otp: '',
    password: '',
    fullNameEn: '',
    fullNameGu: '',
    email: '',
    villageId: '',
    currentCityEn: '',
    addressEn: '',
    surnameEn: 'Satapara',
    gotra: 'Kashyap',
    bloodGroup: 'O+',
    dob: '1988-01-01',
    gender: 'male',
  });
  const [devOtp, setDevOtp] = useState('');
  const [duplicates, setDuplicates] = useState<Array<{ reason: string }>>([]);
  const [result, setResult] = useState<{ familyId: string; memberId: string } | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/villages').then((r) => {
      setVillages(r.data.data);
      if (r.data.data[0]) setForm((f) => ({ ...f, villageId: r.data.data[0].id }));
    });
  }, []);

  const handleSendOtp = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/send-otp', { phone: form.phone, purpose: 'register' });
      if (res.data.data?.devOtp) setDevOtp(res.data.data.devOtp);
      setStep(2);
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Could not send OTP');
    } finally {
      setLoading(false);
    }
  };

  const checkDuplicates = async () => {
    if (!form.fullNameEn || !form.villageId) return;
    const res = await api.post('/families/check-duplicate', {
      primaryPhone: form.phone,
      headNameEn: form.fullNameEn,
      surnameEn: form.surnameEn,
      villageId: form.villageId,
    });
    setDuplicates(res.data.data.matches || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/register', form);
      setResult(res.data.data);
      setStep(3);
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12 heritage-pattern">
      <div className="card-heritage max-w-2xl w-full p-7 sm:p-9 space-y-6">
        <div className="flex flex-col items-center text-center gap-2">
          <BrandLogo />
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-maroon-800 dark:text-cream-50 mt-2">
            {lang === 'gu' ? 'નવા પરિવારની નોંધણી' : 'Register Your Family'}
          </h1>
          <p className="text-xs sm:text-sm text-[#6C5853] dark:text-[#C9B9B2]">
            {lang === 'gu' ? 'મોબાઇલ OTP ચકાસણી અને સુપર એડમિન મંજૂરી બાદ એકાઉન્ટ સક્રિય થશે.' : 'Mobile OTP verification + Super Admin approval required before account activation.'}
          </p>
        </div>

        {/* Steps indicator */}
        <div className="flex items-center justify-center gap-3 text-xs font-semibold">
          {['1. Mobile OTP', '2. Family Details', '3. Pending Approval'].map((s, i) => (
            <span key={s} className={`px-3 py-1 rounded-full ${step === i + 1 ? 'bg-maroon-600 text-cream-50' : step > i + 1 ? 'bg-forest-600 text-cream-50' : 'bg-cream-200 dark:bg-white/10 text-[#6C5853]'}`}>
              {s}
            </span>
          ))}
        </div>

        {error && <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium">{error}</div>}

        {step === 1 && (
          <div className="space-y-4">
            <input
              placeholder="Enter 10-digit Mobile Number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-heritage"
            />
            <button onClick={handleSendOtp} disabled={loading || form.phone.length < 10} className="btn-maroon w-full">
              <KeyRound className="h-4 w-4" /> {loading ? 'Sending OTP...' : 'Send Verification OTP'}
            </button>
          </div>
        )}

        {step === 2 && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {devOtp && (
              <div className="p-3 rounded-xl bg-gold-50 border border-gold-300 text-gold-700 text-xs font-semibold flex items-center justify-between">
                <span>Dev Mode OTP (auto-filled option):</span>
                <button type="button" onClick={() => setForm({ ...form, otp: devOtp })} className="font-mono text-sm underline tracking-widest">
                  {devOtp}
                </button>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <input required maxLength={6} placeholder="6-digit OTP" value={form.otp} onChange={(e) => setForm({ ...form, otp: e.target.value })} className="input-heritage font-mono tracking-widest" />
              <input required type="password" minLength={6} placeholder="Create Password (min 6 chars)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-heritage" />
              <input required placeholder="Family Head Name (English)" value={form.fullNameEn} onBlur={checkDuplicates} onChange={(e) => setForm({ ...form, fullNameEn: e.target.value })} className="input-heritage" />
              <input placeholder="કુટુંબ મોભીનું નામ (ગુજરાતી)" value={form.fullNameGu} onChange={(e) => setForm({ ...form, fullNameGu: e.target.value })} className="input-heritage" />
              <select required value={form.villageId} onBlur={checkDuplicates} onChange={(e) => setForm({ ...form, villageId: e.target.value })} className="input-heritage">
                {villages.map((v) => (
                  <option key={v.id} value={v.id}>{pick(lang, v.nameEn, v.nameGu)}</option>
                ))}
              </select>
              <input required placeholder="Current City (e.g. Ahmedabad)" value={form.currentCityEn} onChange={(e) => setForm({ ...form, currentCityEn: e.target.value })} className="input-heritage" />
              <input type="email" placeholder="Email (optional)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-heritage" />
              <select value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })} className="input-heritage">
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'].map((g) => (
                  <option key={g} value={g}>Blood Group: {g}</option>
                ))}
              </select>
            </div>
            <textarea required rows={2} placeholder="Full Residential Address" value={form.addressEn} onChange={(e) => setForm({ ...form, addressEn: e.target.value })} className="input-heritage" />

            {duplicates.length > 0 && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-800 text-xs space-y-1">
                <div className="font-bold flex items-center gap-1.5"><AlertTriangle className="h-4 w-4" /> Possible Duplicate Family Warning</div>
                {duplicates.map((d, i) => <div key={i}>• {d.reason}</div>)}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-maroon w-full">
              <ShieldCheck className="h-4 w-4" /> {loading ? 'Submitting...' : 'Submit for Admin Approval'}
            </button>
          </form>
        )}

        {step === 3 && result && (
          <div className="text-center space-y-4 py-4">
            <div className="h-16 w-16 rounded-full bg-forest-50 text-forest-600 mx-auto flex items-center justify-center">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h2 className="font-display text-2xl font-bold text-maroon-800 dark:text-cream-50">
              Registration Submitted!
            </h2>
            <p className="text-sm text-[#6C5853] dark:text-[#C9B9B2] max-w-md mx-auto">
              Your Family ID is <strong>{result.familyId}</strong> and Member ID is <strong>{result.memberId}</strong>. Our Super Admin will verify and activate your account shortly.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Link to="/" className="btn-maroon">Back to Home</Link>
              <Link to="/login" className="btn-outline">Go to Login</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
