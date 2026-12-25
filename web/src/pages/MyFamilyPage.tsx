import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Download, GitFork, Plus, ShieldCheck, Users } from 'lucide-react';
import { api, API_BASE_URL } from '../services/api';
import type { RootState } from '../store';
import { pick, type Family, type Member } from '../types';

export const MyFamilyPage: React.FC = () => {
  const { user } = useSelector((s: RootState) => s.auth);
  const lang = useSelector((s: RootState) => s.prefs.lang);
  const [family, setFamily] = useState<Family | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    fullNameEn: '',
    relationToHeadEn: 'Son',
    gender: 'male',
    dob: '2002-01-01',
    educationEn: '',
    occupationEn: '',
    bloodGroup: 'O+',
    isBloodDonor: false,
    phone: '',
    generation: 2,
  });
  const [msg, setMsg] = useState('');

  const load = () => {
    if (!user?.familyId) return;
    api.get(`/families/${user.familyId}`).then((res) => {
      setFamily(res.data.data.family);
      setMembers(res.data.data.members);
    });
  };

  useEffect(load, [user?.familyId]);

  if (!user) return <Navigate to="/login" replace />;

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!family) return;
    setMsg('');
    try {
      await api.post('/members', { ...form, familyId: family.familyId });
      setMsg('Member added successfully!');
      setShowAdd(false);
      setForm({ fullNameEn: '', relationToHeadEn: 'Son', gender: 'male', dob: '2002-01-01', educationEn: '', occupationEn: '', bloodGroup: 'O+', isBloodDonor: false, phone: '', generation: 2 });
      load();
    } catch (err: unknown) {
      setMsg((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Error adding member');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="card-heritage p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-forest-50 text-forest-700 text-xs font-semibold px-3 py-1">
            <ShieldCheck className="h-3.5 w-3.5" /> {user.role.replace('_', ' ').toUpperCase()}
          </span>
          <h1 className="font-display text-3xl font-bold text-maroon-800 dark:text-cream-50 mt-2">
            {pick(lang, user.fullNameEn, user.fullNameGu)}
          </h1>
          <p className="text-sm text-[#6C5853] dark:text-[#C9B9B2]">
            {family ? `${family.familyId} • ${pick(lang, family.villageNameEn, family.villageNameGu)}` : 'Administrator Account'}
          </p>
        </div>
        {family && (
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setShowAdd((v) => !v)} className="btn-maroon text-sm"><Plus className="h-4 w-4" /> Add Member</button>
            <Link to={`/family-tree?familyId=${family.familyId}`} className="btn-outline text-sm"><GitFork className="h-4 w-4" /> Family Tree</Link>
            <a href={`${API_BASE_URL}/families/${family.familyId}/export-pdf`} target="_blank" rel="noreferrer" className="btn-gold text-sm"><Download className="h-4 w-4" /> PDF</a>
          </div>
        )}
      </div>

      {msg && <div className="p-3 rounded-xl bg-forest-50 text-forest-700 text-sm font-medium">{msg}</div>}

      {showAdd && family && (
        <form onSubmit={handleAddMember} className="card-heritage p-6 space-y-4">
          <h3 className="font-display text-xl font-bold text-maroon-800 dark:text-cream-50">Add New Family Member</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <input required placeholder="Full Name (English)" value={form.fullNameEn} onChange={(e) => setForm({ ...form, fullNameEn: e.target.value })} className="input-heritage" />
            <input required placeholder="Relation (e.g. Son, Daughter)" value={form.relationToHeadEn} onChange={(e) => setForm({ ...form, relationToHeadEn: e.target.value })} className="input-heritage" />
            <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="input-heritage">
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
            <input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} className="input-heritage" />
            <input placeholder="Education" value={form.educationEn} onChange={(e) => setForm({ ...form, educationEn: e.target.value })} className="input-heritage" />
            <input placeholder="Occupation" value={form.occupationEn} onChange={(e) => setForm({ ...form, occupationEn: e.target.value })} className="input-heritage" />
            <select value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })} className="input-heritage">
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'].map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            <input placeholder="Mobile (optional)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-heritage" />
            <select value={form.generation} onChange={(e) => setForm({ ...form, generation: Number(e.target.value) })} className="input-heritage">
              <option value={1}>Generation 1 (Elder)</option>
              <option value={2}>Generation 2</option>
              <option value={3}>Generation 3</option>
            </select>
          </div>
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isBloodDonor} onChange={(e) => setForm({ ...form, isBloodDonor: e.target.checked })} />
            Register as willing Blood Donor
          </label>
          <div>
            <button type="submit" className="btn-maroon">Save Member</button>
          </div>
        </form>
      )}

      {family ? (
        <div className="card-heritage p-6">
          <h2 className="font-display text-xl font-bold text-maroon-800 dark:text-gold-100 mb-4 flex items-center gap-2">
            <Users className="h-5 w-5 text-maroon-600" /> Registered Members ({members.length})
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {members.map((m) => (
              <Link key={m.id} to={`/members/${m.memberId}`} className="p-4 rounded-xl border border-cream-200 dark:border-white/10 hover:border-gold-400 transition">
                <div className="text-[11px] font-bold text-gold-700 dark:text-gold-300">{m.memberId} • {m.bloodGroup}</div>
                <div className="font-display font-bold text-base text-maroon-800 dark:text-cream-50 mt-0.5">{pick(lang, m.fullNameEn, m.fullNameGu)}</div>
                <div className="text-xs text-forest-600 dark:text-emerald-300">{pick(lang, m.relationToHeadEn, m.relationToHeadGu)}</div>
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="card-heritage p-8 text-center space-y-3">
          <h3 className="font-display text-xl font-bold text-maroon-800 dark:text-cream-50">You are signed in as Super Admin</h3>
          <p className="text-sm text-[#6C5853] dark:text-[#C9B9B2]">Open the Super Admin Dashboard at <code>http://localhost:5174</code> to manage approvals, analytics, and exports.</p>
          <a href="http://localhost:5174" target="_blank" rel="noreferrer" className="btn-maroon">Open Admin Dashboard</a>
        </div>
      )}
    </div>
  );
};
