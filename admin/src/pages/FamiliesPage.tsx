import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, FileSpreadsheet, Search, Trash2, Upload } from 'lucide-react';
import { api, API_BASE_URL } from '../services/api';

interface FamilyRow {
  id: string;
  familyId: string;
  headNameEn: string;
  villageNameEn: string;
  currentCityEn: string;
  primaryPhone: string;
  memberCount: number;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  registrationDate: string;
}

export const FamiliesPage: React.FC = () => {
  const [rows, setRows] = useState<FamilyRow[]>([]);
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => {
    api.get('/families', { params: { search, limit: 100 } }).then((r) => setRows(r.data.data.items));
  };

  useEffect(load, [search]);

  const verify = async (id: string) => {
    await api.patch(`/admin/families/${id}`, { verificationStatus: 'verified' });
    load();
  };

  const remove = async (id: string) => {
    await api.delete(`/admin/families/${id}`);
    load();
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    const res = await api.post('/admin/imports/families-excel', fd);
    const { imported, skipped } = res.data.data;
    setMsg(`Excel import finished: ${imported} imported, ${skipped} skipped (duplicates/invalid).`);
    load();
  };

  const downloadExcel = async () => {
    const res = await api.get('/admin/exports/families-excel', { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Satapara-Parivar-Directory.xlsx';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-maroon-800">Families Management</h1>
          <p className="text-sm text-[#6C5853]">Verify, export, import Excel, and generate printable family PDFs</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="admin-btn-outline cursor-pointer">
            <Upload className="h-4 w-4" /> Import Excel
            <input type="file" accept=".xlsx,.xls" className="hidden" onChange={handleImport} />
          </label>
          <button onClick={downloadExcel} className="admin-btn-primary">
            <FileSpreadsheet className="h-4 w-4" /> Export Excel
          </button>
        </div>
      </div>

      {msg && <div className="p-3 rounded-xl bg-forest-50 text-forest-700 text-sm font-medium">{msg}</div>}

      <div className="admin-card p-4">
        <div className="relative max-w-md">
          <Search className="h-4 w-4 absolute left-3.5 top-2.5 text-[#8E7A74]" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, ID, village..." className="admin-input pl-10" />
        </div>
      </div>

      <div className="admin-card overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-cream-100 text-xs uppercase text-[#6C5853]">
            <tr>
              <th className="px-4 py-3">Family ID</th>
              <th className="px-4 py-3">Family Head</th>
              <th className="px-4 py-3">Village / City</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Members</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE6DA]">
            {rows.map((f) => (
              <tr key={f.id} className="hover:bg-cream-50">
                <td className="px-4 py-3 font-mono text-xs font-bold text-maroon-700">{f.familyId}</td>
                <td className="px-4 py-3 font-semibold">{f.headNameEn}</td>
                <td className="px-4 py-3 text-[#6C5853]">{f.villageNameEn} / {f.currentCityEn}</td>
                <td className="px-4 py-3">{f.primaryPhone}</td>
                <td className="px-4 py-3 font-semibold">{f.memberCount}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    f.verificationStatus === 'verified' ? 'bg-forest-50 text-forest-700' : f.verificationStatus === 'pending' ? 'bg-gold-100 text-gold-700' : 'bg-rose-50 text-rose-700'
                  }`}>
                    {f.verificationStatus}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    {f.verificationStatus !== 'verified' && (
                      <button onClick={() => verify(f.id)} title="Verify" className="text-forest-600 hover:text-forest-800"><CheckCircle2 className="h-4 w-4" /></button>
                    )}
                    <a href={`${API_BASE_URL}/families/${f.familyId}/export-pdf`} target="_blank" rel="noreferrer" title="Download PDF" className="text-maroon-600 hover:text-maroon-800"><Download className="h-4 w-4" /></a>
                    <button onClick={() => remove(f.id)} title="Delete" className="text-rose-600 hover:text-rose-800"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
