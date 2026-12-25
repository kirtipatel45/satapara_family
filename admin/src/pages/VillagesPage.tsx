import React, { useEffect, useState } from 'react';
import { MapPin, Plus, Trash2 } from 'lucide-react';
import { api } from '../services/api';

interface VillageRow {
  id: string;
  code: string;
  nameEn: string;
  nameGu: string;
  talukaEn: string;
  districtEn: string;
  pincode: string;
  familyCount: number;
  memberCount: number;
}

export const VillagesPage: React.FC = () => {
  const [rows, setRows] = useState<VillageRow[]>([]);
  const [form, setForm] = useState({ code: '', nameEn: '', nameGu: '', talukaEn: '', talukaGu: '', districtEn: '', districtGu: '', pincode: '' });

  const load = () => api.get('/villages').then((r) => setRows(r.data.data));
  useEffect(() => { load(); }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/admin/villages', { ...form, talukaGu: form.talukaGu || form.talukaEn, districtGu: form.districtGu || form.districtEn });
    setForm({ code: '', nameEn: '', nameGu: '', talukaEn: '', talukaGu: '', districtEn: '', districtGu: '', pincode: '' });
    load();
  };

  const del = async (id: string) => {
    await api.delete(`/admin/villages/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-maroon-800">Villages Master</h1>
        <p className="text-sm text-[#6C5853]">Manage connected Kadva Patidar Satapara village chapters</p>
      </div>

      <form onSubmit={add} className="admin-card p-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <input required placeholder="Code (e.g. GNR)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="admin-input" />
        <input required placeholder="Village Name (EN)" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} className="admin-input" />
        <input required placeholder="ગામનું નામ (GU)" value={form.nameGu} onChange={(e) => setForm({ ...form, nameGu: e.target.value })} className="admin-input" />
        <input required placeholder="Pincode" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} className="admin-input" />
        <input required placeholder="Taluka (EN)" value={form.talukaEn} onChange={(e) => setForm({ ...form, talukaEn: e.target.value })} className="admin-input" />
        <input required placeholder="District (EN)" value={form.districtEn} onChange={(e) => setForm({ ...form, districtEn: e.target.value })} className="admin-input" />
        <button type="submit" className="admin-btn-primary lg:col-span-2"><Plus className="h-4 w-4" /> Add Village</button>
      </form>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {rows.map((v) => (
          <div key={v.id} className="admin-card p-5 flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-gold-700">{v.code} • {v.pincode}</div>
              <h3 className="font-display font-bold text-lg text-maroon-800 flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-maroon-600" /> {v.nameEn} ({v.nameGu})
              </h3>
              <p className="text-xs text-[#6C5853]">{v.talukaEn}, {v.districtEn}</p>
              <p className="text-xs font-semibold text-forest-700 mt-2">{v.familyCount} families • {v.memberCount} members</p>
            </div>
            <button onClick={() => del(v.id)} className="text-rose-500 hover:text-rose-700"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
};
