import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Download,
  Edit3,
  GitFork,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { api, API_BASE_URL } from '../services/api';
import { setCredentials, type RootState } from '../store';
import { pick, type Family, type Member, type Village } from '../types';

export const MyFamilyPage: React.FC = () => {
  const { user, token } = useSelector((s: RootState) => s.auth);
  const lang = useSelector((s: RootState) => s.prefs.lang);
  const dispatch = useDispatch();

  const [villages, setVillages] = useState<Village[]>([]);
  const [family, setFamily] = useState<Family | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(false);

  const [showAddFamily, setShowAddFamily] = useState(false);
  const [editingFamily, setEditingFamily] = useState(false);
  const [familyForm, setFamilyForm] = useState({
    headNameEn: '',
    headNameGu: '',
    villageId: '',
    currentCityEn: '',
    addressEn: '',
    primaryPhone: '',
    email: '',
    gotra: 'Kashyap',
    kuldevi: 'Maa Umiya (Unjha)',
  });

  const [showAddMember, setShowAddMember] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [memberForm, setMemberForm] = useState({
    fullNameEn: '',
    fullNameGu: '',
    relationToHeadEn: 'Son',
    gender: 'male',
    dob: '2000-01-01',
    educationEn: '',
    occupationEn: '',
    bloodGroup: 'O+',
    isBloodDonor: false,
    phone: '',
    generation: 2,
  });

  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    api.get('/villages').then((r) => {
      const list = r.data.data as Village[];
      setVillages(list);
      if (list[0]) {
        setFamilyForm((f) => ({
          ...f,
          villageId: f.villageId || list[0].id,
          headNameEn: f.headNameEn || user?.fullNameEn || '',
          headNameGu: f.headNameGu || user?.fullNameGu || '',
          primaryPhone: f.primaryPhone || user?.phone || '',
          email: f.email || user?.email || '',
        }));
      }
    });
  }, [user]);

  const loadFamily = () => {
    if (!user?.familyId) {
      setFamily(null);
      setMembers([]);
      return;
    }
    setLoading(true);
    api
      .get(`/families/${user.familyId}`)
      .then((res) => {
        const fam = res.data.data.family as Family;
        setFamily(fam);
        setMembers(res.data.data.members || []);
        setFamilyForm({
          headNameEn: fam.headNameEn,
          headNameGu: fam.headNameGu,
          villageId: fam.villageId,
          currentCityEn: fam.currentCityEn,
          addressEn: fam.addressEn,
          primaryPhone: fam.primaryPhone,
          email: fam.email || '',
          gotra: fam.gotra || 'Kashyap',
          kuldevi: fam.kuldevi || 'Maa Umiya (Unjha)',
        });
      })
      .finally(() => setLoading(false));
  };

  useEffect(loadFamily, [user?.familyId]);

  if (!user || !token) return <Navigate to="/login" replace />;

  const isAdmin = ['super_admin', 'village_admin'].includes(user.role);

  const handleCreateFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      const res = await api.post('/families', familyForm);
      if (res.data.user) {
        dispatch(setCredentials({ token, user: res.data.user }));
      }
      setFamily(res.data.data);
      setShowAddFamily(false);
      setMsg({ type: 'ok', text: lang === 'gu' ? 'તમારો પરિવાર સફળતાપૂર્વક ઉમેરાયો!' : 'Your family has been added! You can now add or edit members.' });
    } catch (err: unknown) {
      setMsg({
        type: 'err',
        text: (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Could not create family.',
      });
    }
  };

  const handleUpdateFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!family) return;
    setMsg(null);
    try {
      await api.patch(`/families/${family.familyId}`, familyForm);
      setEditingFamily(false);
      setMsg({ type: 'ok', text: lang === 'gu' ? 'પરિવારની માહિતી અપડેટ થઈ ગઈ!' : 'Family details updated successfully!' });
      loadFamily();
    } catch (err: unknown) {
      setMsg({
        type: 'err',
        text: (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Update failed.',
      });
    }
  };

  const resetMemberForm = () => {
    setMemberForm({
      fullNameEn: '',
      fullNameGu: '',
      relationToHeadEn: 'Son',
      gender: 'male',
      dob: '2000-01-01',
      educationEn: '',
      occupationEn: '',
      bloodGroup: 'O+',
      isBloodDonor: false,
      phone: '',
      generation: 2,
    });
    setEditingMemberId(null);
  };

  const startEditMember = (m: Member) => {
    setMemberForm({
      fullNameEn: m.fullNameEn,
      fullNameGu: m.fullNameGu || '',
      relationToHeadEn: m.relationToHeadEn,
      gender: m.gender,
      dob: m.dob,
      educationEn: m.educationEn || '',
      occupationEn: m.occupationEn || '',
      bloodGroup: m.bloodGroup || 'Unknown',
      isBloodDonor: m.isBloodDonor,
      phone: m.phone || '',
      generation: m.generation || 2,
    });
    setEditingMemberId(m.memberId);
    setShowAddMember(true);
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!family) return;
    setMsg(null);
    try {
      if (editingMemberId) {
        await api.patch(`/members/${editingMemberId}`, memberForm);
        setMsg({ type: 'ok', text: 'Member updated successfully!' });
      } else {
        await api.post('/members', { ...memberForm, familyId: family.familyId });
        setMsg({ type: 'ok', text: 'Member added successfully!' });
      }
      setShowAddMember(false);
      resetMemberForm();
      loadFamily();
    } catch (err: unknown) {
      setMsg({
        type: 'err',
        text: (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Error saving member',
      });
    }
  };

  const handleDeleteMember = async (m: Member) => {
    if (!window.confirm(`Remove ${m.fullNameEn} from your family?`)) return;
    setMsg(null);
    try {
      await api.delete(`/members/${m.memberId}`);
      setMsg({ type: 'ok', text: 'Member removed from your family.' });
      loadFamily();
    } catch (err: unknown) {
      setMsg({
        type: 'err',
        text: (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Could not remove member.',
      });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Card */}
      <div className="card-heritage p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 dark:bg-forest-800/40 text-forest-700 dark:text-emerald-200 text-xs font-semibold px-3 py-1">
            <ShieldCheck className="h-3.5 w-3.5" />
            {isAdmin
              ? 'SUPER ADMIN'
              : lang === 'gu'
              ? 'MEMBER • ફક્ત પોતાનો પરિવાર એડિટ કરી શકાય'
              : 'MEMBER • Own Family Access Only'}
          </span>
          <h1 className="font-display text-3xl font-bold text-maroon-800 dark:text-cream-50 mt-2">
            {pick(lang, user.fullNameEn, user.fullNameGu)}
          </h1>
          <p className="text-sm text-[#6C5853] dark:text-[#C9B9B2]">
            {family
              ? `${family.familyId} • ${pick(lang, family.villageNameEn, family.villageNameGu)} • ${family.verificationStatus.toUpperCase()}`
              : lang === 'gu'
              ? 'હજુ તમારો પરિવાર ઉમેરાયેલ નથી — નીચેથી ઉમેરો.'
              : 'No family added yet — add your own family below.'}
          </p>
        </div>
        {family && (
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setEditingFamily((v) => !v)} className="btn-outline text-sm">
              <Edit3 className="h-4 w-4" /> {lang === 'gu' ? 'પરિવાર એડિટ' : 'Edit Family'}
            </button>
            <button
              onClick={() => {
                resetMemberForm();
                setShowAddMember((v) => !v);
              }}
              className="btn-maroon text-sm"
            >
              <Plus className="h-4 w-4" /> {lang === 'gu' ? 'સભ્ય ઉમેરો' : 'Add Member'}
            </button>
            <Link to={`/family-tree?familyId=${family.familyId}`} className="btn-outline text-sm">
              <GitFork className="h-4 w-4" /> {lang === 'gu' ? 'વંશવૃક્ષ' : 'Tree'}
            </Link>
            <a href={`${API_BASE_URL}/families/${family.familyId}/export-pdf`} target="_blank" rel="noreferrer" className="btn-gold text-sm">
              <Download className="h-4 w-4" /> PDF
            </a>
          </div>
        )}
      </div>

      {msg && (
        <div
          className={`p-3.5 rounded-xl text-sm font-medium ${
            msg.type === 'ok'
              ? 'bg-forest-50 dark:bg-forest-800/40 text-forest-700 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-200'
          }`}
        >
          {msg.text}
        </div>
      )}

      {/* Create Family Form (when member has no family yet) */}
      {!family && !isAdmin && (
        <div className="card-heritage p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-maroon-800 dark:text-cream-50">
                {lang === 'gu' ? 'તમારો પરિવાર ઉમેરો' : 'Add Your Family'}
              </h2>
              <p className="text-xs sm:text-sm text-[#6C5853] dark:text-[#C9B9B2] mt-1">
                {lang === 'gu'
                  ? 'એક એકાઉન્ટ પર ફક્ત એક જ પરિવાર ઉમેરી શકાય અને ફક્ત તમે જ તેને એડિટ કરી શકશો.'
                  : 'Each member account can register and manage one family. You will not be able to edit other families.'}
              </p>
            </div>
            {!showAddFamily && (
              <button onClick={() => setShowAddFamily(true)} className="btn-maroon shrink-0">
                <Plus className="h-4 w-4" /> {lang === 'gu' ? 'પરિવાર ઉમેરો' : 'Add My Family'}
              </button>
            )}
          </div>

          <form onSubmit={handleCreateFamily} className="space-y-4 pt-2 border-t border-cream-200 dark:border-white/10">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <input required placeholder="Family Head Name (English) *" value={familyForm.headNameEn} onChange={(e) => setFamilyForm({ ...familyForm, headNameEn: e.target.value })} className="input-heritage" />
              <input placeholder="કુટુંબ મોભીનું નામ (ગુજરાતી)" value={familyForm.headNameGu} onChange={(e) => setFamilyForm({ ...familyForm, headNameGu: e.target.value })} className="input-heritage" />
              <select required value={familyForm.villageId} onChange={(e) => setFamilyForm({ ...familyForm, villageId: e.target.value })} className="input-heritage">
                {villages.map((v) => (
                  <option key={v.id} value={v.id}>{pick(lang, v.nameEn, v.nameGu)}</option>
                ))}
              </select>
              <input required placeholder="Current City *" value={familyForm.currentCityEn} onChange={(e) => setFamilyForm({ ...familyForm, currentCityEn: e.target.value })} className="input-heritage" />
              <input required placeholder="Primary Mobile *" value={familyForm.primaryPhone} onChange={(e) => setFamilyForm({ ...familyForm, primaryPhone: e.target.value })} className="input-heritage" />
              <input type="email" placeholder="Email (optional)" value={familyForm.email} onChange={(e) => setFamilyForm({ ...familyForm, email: e.target.value })} className="input-heritage" />
              <input placeholder="Gotra" value={familyForm.gotra} onChange={(e) => setFamilyForm({ ...familyForm, gotra: e.target.value })} className="input-heritage" />
              <input placeholder="Kuldevi" value={familyForm.kuldevi} onChange={(e) => setFamilyForm({ ...familyForm, kuldevi: e.target.value })} className="input-heritage" />
            </div>
            <textarea required rows={2} placeholder="Full Residential Address *" value={familyForm.addressEn} onChange={(e) => setFamilyForm({ ...familyForm, addressEn: e.target.value })} className="input-heritage" />
            <button type="submit" className="btn-maroon">
              <Save className="h-4 w-4" /> {lang === 'gu' ? 'મારો પરિવાર સેવ કરો' : 'Save My Family'}
            </button>
          </form>
        </div>
      )}

      {/* Edit Own Family Form */}
      {family && editingFamily && (
        <form onSubmit={handleUpdateFamily} className="card-heritage p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-bold text-maroon-800 dark:text-cream-50">
              Edit My Family ({family.familyId})
            </h3>
            <button type="button" onClick={() => setEditingFamily(false)} className="text-[#8E7A74] hover:text-maroon-700">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <input required placeholder="Family Head Name (EN)" value={familyForm.headNameEn} onChange={(e) => setFamilyForm({ ...familyForm, headNameEn: e.target.value })} className="input-heritage" />
            <input placeholder="કુટુંબ મોભીનું નામ (GU)" value={familyForm.headNameGu} onChange={(e) => setFamilyForm({ ...familyForm, headNameGu: e.target.value })} className="input-heritage" />
            <select value={familyForm.villageId} onChange={(e) => setFamilyForm({ ...familyForm, villageId: e.target.value })} className="input-heritage">
              {villages.map((v) => (
                <option key={v.id} value={v.id}>{pick(lang, v.nameEn, v.nameGu)}</option>
              ))}
            </select>
            <input required placeholder="Current City" value={familyForm.currentCityEn} onChange={(e) => setFamilyForm({ ...familyForm, currentCityEn: e.target.value })} className="input-heritage" />
            <input required placeholder="Primary Phone" value={familyForm.primaryPhone} onChange={(e) => setFamilyForm({ ...familyForm, primaryPhone: e.target.value })} className="input-heritage" />
            <input type="email" placeholder="Email" value={familyForm.email} onChange={(e) => setFamilyForm({ ...familyForm, email: e.target.value })} className="input-heritage" />
            <input placeholder="Gotra" value={familyForm.gotra} onChange={(e) => setFamilyForm({ ...familyForm, gotra: e.target.value })} className="input-heritage" />
            <input placeholder="Kuldevi" value={familyForm.kuldevi} onChange={(e) => setFamilyForm({ ...familyForm, kuldevi: e.target.value })} className="input-heritage" />
          </div>
          <textarea required rows={2} placeholder="Address" value={familyForm.addressEn} onChange={(e) => setFamilyForm({ ...familyForm, addressEn: e.target.value })} className="input-heritage" />
          <div className="flex gap-2">
            <button type="submit" className="btn-maroon"><Save className="h-4 w-4" /> Save Changes</button>
            <button type="button" onClick={() => setEditingFamily(false)} className="btn-outline">Cancel</button>
          </div>
        </form>
      )}

      {/* Add / Edit Member Form */}
      {showAddMember && family && (
        <form onSubmit={handleSaveMember} className="card-heritage p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-bold text-maroon-800 dark:text-cream-50">
              {editingMemberId ? `Edit Member (${editingMemberId})` : 'Add New Family Member'}
            </h3>
            <button type="button" onClick={() => { setShowAddMember(false); resetMemberForm(); }} className="text-[#8E7A74]">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <input required placeholder="Full Name (English)" value={memberForm.fullNameEn} onChange={(e) => setMemberForm({ ...memberForm, fullNameEn: e.target.value })} className="input-heritage" />
            <input placeholder="પૂરું નામ (ગુજરાતી)" value={memberForm.fullNameGu} onChange={(e) => setMemberForm({ ...memberForm, fullNameGu: e.target.value })} className="input-heritage" />
            <input required placeholder="Relation (e.g. Wife, Son, Daughter)" value={memberForm.relationToHeadEn} onChange={(e) => setMemberForm({ ...memberForm, relationToHeadEn: e.target.value })} className="input-heritage" />
            <select value={memberForm.gender} onChange={(e) => setMemberForm({ ...memberForm, gender: e.target.value })} className="input-heritage">
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
            <input type="date" value={memberForm.dob} onChange={(e) => setMemberForm({ ...memberForm, dob: e.target.value })} className="input-heritage" />
            <input placeholder="Education" value={memberForm.educationEn} onChange={(e) => setMemberForm({ ...memberForm, educationEn: e.target.value })} className="input-heritage" />
            <input placeholder="Occupation" value={memberForm.occupationEn} onChange={(e) => setMemberForm({ ...memberForm, occupationEn: e.target.value })} className="input-heritage" />
            <select value={memberForm.bloodGroup} onChange={(e) => setMemberForm({ ...memberForm, bloodGroup: e.target.value })} className="input-heritage">
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'].map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            <input placeholder="Mobile (optional)" value={memberForm.phone} onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })} className="input-heritage" />
            <select value={memberForm.generation} onChange={(e) => setMemberForm({ ...memberForm, generation: Number(e.target.value) })} className="input-heritage">
              <option value={1}>Generation 1 (Elder)</option>
              <option value={2}>Generation 2</option>
              <option value={3}>Generation 3</option>
            </select>
          </div>
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={memberForm.isBloodDonor} onChange={(e) => setMemberForm({ ...memberForm, isBloodDonor: e.target.checked })} />
            Register as willing Blood Donor
          </label>
          <div className="flex gap-2">
            <button type="submit" className="btn-maroon"><Save className="h-4 w-4" /> {editingMemberId ? 'Update Member' : 'Save Member'}</button>
            <button type="button" onClick={() => { setShowAddMember(false); resetMemberForm(); }} className="btn-outline">Cancel</button>
          </div>
        </form>
      )}

      {/* Members List */}
      {loading ? (
        <div className="card-heritage p-8 text-center text-sm text-[#6C5853]">Loading your family...</div>
      ) : family ? (
        <div className="card-heritage p-6">
          <h2 className="font-display text-xl font-bold text-maroon-800 dark:text-gold-100 mb-4 flex items-center gap-2">
            <Users className="h-5 w-5 text-maroon-600" /> Registered Members ({members.length})
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {members.map((m) => (
              <div key={m.id} className="p-4 rounded-xl border border-cream-200 dark:border-white/10 hover:border-gold-400 transition flex flex-col gap-3">
                <Link to={`/members/${m.memberId}`}>
                  <div className="text-[11px] font-bold text-gold-700 dark:text-gold-300">{m.memberId} • {m.bloodGroup}</div>
                  <div className="font-display font-bold text-base text-maroon-800 dark:text-cream-50 mt-0.5">{pick(lang, m.fullNameEn, m.fullNameGu)}</div>
                  <div className="text-xs text-forest-600 dark:text-emerald-300">{pick(lang, m.relationToHeadEn, m.relationToHeadGu)}</div>
                </Link>
                <div className="flex items-center gap-2 pt-2 border-t border-cream-200 dark:border-white/10 mt-auto">
                  <button onClick={() => startEditMember(m)} className="text-xs font-semibold text-maroon-700 dark:text-gold-300 inline-flex items-center gap-1 hover:underline">
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </button>
                  {!m.isFamilyHead && (
                    <button onClick={() => handleDeleteMember(m)} className="text-xs font-semibold text-rose-600 inline-flex items-center gap-1 hover:underline ml-auto">
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : isAdmin ? (
        <div className="card-heritage p-8 text-center space-y-3">
          <h3 className="font-display text-xl font-bold text-maroon-800 dark:text-cream-50">Signed in as Super Admin</h3>
          <p className="text-sm text-[#6C5853] dark:text-[#C9B9B2]">Admins can manage all families, approvals, content, and analytics from the Super Admin Dashboard.</p>
        </div>
      ) : null}
    </div>
  );
};
