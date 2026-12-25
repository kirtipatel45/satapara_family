import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { api } from '../services/api';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [phone, setPhone] = useState('9999999999');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { phone, password });
      const { token, user } = res.data.data;
      if (!['super_admin', 'village_admin'].includes(user.role)) {
        setError('Administrator privileges required.');
        return;
      }
      localStorage.setItem('sp_admin_token', token);
      localStorage.setItem('sp_admin_user', JSON.stringify(user));
      navigate('/');
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-maroon-900 via-maroon-800 to-forest-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="h-14 w-14 rounded-2xl bg-maroon-600 text-gold-300 font-display font-bold text-2xl mx-auto flex items-center justify-center shadow-lg">
            SP
          </div>
          <h1 className="font-display text-2xl font-bold text-maroon-800">SATAPARA PARIVAR</h1>
          <p className="text-xs font-semibold uppercase tracking-widest text-forest-600 flex items-center justify-center gap-1">
            <ShieldCheck className="h-4 w-4" /> Super Admin Console
          </p>
        </div>

        {error && <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#564346] mb-1">Admin Mobile / Email</label>
            <input required value={phone} onChange={(e) => setPhone(e.target.value)} className="admin-input" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#564346] mb-1">Password</label>
            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="admin-input" />
          </div>
          <button type="submit" disabled={loading} className="admin-btn-primary w-full py-2.5">
            {loading ? 'Authenticating...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div className="p-3 rounded-xl bg-cream-100 text-[11px] text-[#6C5853] text-center">
          Default Demo Super Admin: <strong>9999999999</strong> / <strong>Admin@123</strong>
        </div>
      </div>
    </div>
  );
};
