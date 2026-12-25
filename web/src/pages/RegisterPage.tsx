import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Lock, Mail, Phone, ShieldCheck, User, UserPlus } from 'lucide-react';
import { api } from '../services/api';
import { setCredentials, type RootState } from '../store';
import { BrandLogo } from '../components/BrandLogo';

export const RegisterPage: React.FC = () => {
  const lang = useSelector((s: RootState) => s.prefs.lang);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullNameEn: '',
    fullNameGu: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (form.phone.replace(/\D/g, '').length < 10) {
      setError(lang === 'gu' ? 'કૃપા કરીને ૧૦ અંકનો સાચો મોબાઇલ નંબર દાખલ કરો.' : 'Please enter a valid 10-digit mobile number.');
      return;
    }
    if (form.password.length < 6) {
      setError(lang === 'gu' ? 'પાસવર્ડ ઓછામાં ઓછા ૬ અક્ષરનો હોવો જોઈએ.' : 'Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError(lang === 'gu' ? 'બંને પાસવર્ડ સરખા નથી.' : 'Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/register', {
        fullNameEn: form.fullNameEn.trim(),
        fullNameGu: form.fullNameGu.trim() || undefined,
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        password: form.password,
      });
      dispatch(setCredentials({ token: res.data.data.token, user: res.data.data.user }));
      navigate('/my-family');
    } catch (err: unknown) {
      setError(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12 heritage-pattern">
      <div className="card-heritage max-w-lg w-full p-7 sm:p-9 space-y-6">
        <div className="flex flex-col items-center text-center gap-2">
          <BrandLogo />
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-maroon-800 dark:text-cream-50 mt-2">
            {lang === 'gu' ? 'નવું એકાઉન્ટ રજિસ્ટર કરો' : 'Create Member Account'}
          </h1>
          <p className="text-xs sm:text-sm text-[#6C5853] dark:text-[#C9B9B2]">
            {lang === 'gu'
              ? 'રજિસ્ટર કરીને લોગિન થયા પછી તમે ફક્ત તમારો પોતાનો પરિવાર ઉમેરી અને અપડેટ કરી શકશો.'
              : 'After signing up, you can add and edit only your own family securely.'}
          </p>
        </div>

        <div className="rounded-xl bg-forest-50 dark:bg-forest-800/30 border border-forest-600/20 p-3 flex items-center gap-2.5 text-xs text-forest-700 dark:text-emerald-200">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>
            {lang === 'gu'
              ? 'રોલ-આધારિત સુરક્ષા: દરેક સભ્ય ફક્ત પોતાનો પરિવાર જ એડિટ કરી શકે છે.'
              : 'Role-Based Access: Members can only add or edit their own family — nothing else.'}
          </span>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-200 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <User className="h-4 w-4 absolute left-3.5 top-3.5 text-[#8E7A74]" />
            <input
              required
              placeholder={lang === 'gu' ? 'પૂરું નામ (English) *' : 'Full Name (English) *'}
              value={form.fullNameEn}
              onChange={(e) => setForm({ ...form, fullNameEn: e.target.value })}
              className="input-heritage pl-10"
            />
          </div>

          <input
            placeholder={lang === 'gu' ? 'પૂરું નામ (ગુજરાતી - વૈકલ્પિક)' : 'Full Name in Gujarati (optional)'}
            value={form.fullNameGu}
            onChange={(e) => setForm({ ...form, fullNameGu: e.target.value })}
            className="input-heritage"
          />

          <div className="relative">
            <Phone className="h-4 w-4 absolute left-3.5 top-3.5 text-[#8E7A74]" />
            <input
              required
              type="tel"
              placeholder={lang === 'gu' ? '૧૦ અંકનો મોબાઇલ નંબર *' : '10-digit Mobile Number *'}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-heritage pl-10"
            />
          </div>

          <div className="relative">
            <Mail className="h-4 w-4 absolute left-3.5 top-3.5 text-[#8E7A74]" />
            <input
              type="email"
              placeholder={lang === 'gu' ? 'ઈમેઈલ (વૈકલ્પિક)' : 'Email (optional)'}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-heritage pl-10"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="relative">
              <Lock className="h-4 w-4 absolute left-3.5 top-3.5 text-[#8E7A74]" />
              <input
                required
                type="password"
                minLength={6}
                placeholder={lang === 'gu' ? 'પાસવર્ડ *' : 'Password *'}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="input-heritage pl-10"
              />
            </div>
            <div className="relative">
              <Lock className="h-4 w-4 absolute left-3.5 top-3.5 text-[#8E7A74]" />
              <input
                required
                type="password"
                minLength={6}
                placeholder={lang === 'gu' ? 'કન્ફર્મ પાસવર્ડ *' : 'Confirm Password *'}
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                className="input-heritage pl-10"
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-maroon w-full py-3">
            <UserPlus className="h-4 w-4" />
            {loading
              ? lang === 'gu'
                ? 'એકાઉન્ટ બની રહ્યું છે...'
                : 'Creating Account...'
              : lang === 'gu'
              ? 'રજિસ્ટર કરો'
              : 'Register & Continue'}
          </button>
        </form>

        <p className="text-center text-xs text-[#6C5853] dark:text-[#C9B9B2]">
          {lang === 'gu' ? 'પહેલેથી એકાઉન્ટ છે?' : 'Already have an account?'}{' '}
          <Link to="/login" className="font-bold text-maroon-700 dark:text-gold-300 underline">
            {lang === 'gu' ? 'લોગિન કરો' : 'Sign In'}
          </Link>
        </p>
      </div>
    </div>
  );
};
