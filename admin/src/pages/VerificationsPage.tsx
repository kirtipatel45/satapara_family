import React, { useEffect, useState } from 'react';
import { CheckCircle2, Trash2 } from 'lucide-react';
import { api } from '../services/api';

export const VerificationsPage: React.FC = () => {
  const [tab, setTab] = useState<'matrimonial' | 'businesses' | 'news' | 'events'>('matrimonial');
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);

  const load = () => {
    api.get(`/${tab}`).then((r) => setItems(r.data.data));
  };

  useEffect(load, [tab]);

  const verify = async (id: string) => {
    await api.patch(`/admin/${tab}/${id}`, { status: 'verified' });
    load();
  };

  const remove = async (id: string) => {
    await api.delete(`/admin/${tab}/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-maroon-800">Directory & Content</h1>
        <p className="text-sm text-[#6C5853]">Moderate matrimonial biodatas, businesses, news articles, and events</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['matrimonial', 'businesses', 'news', 'events'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize transition ${
              tab === t ? 'bg-maroon-600 text-white' : 'admin-card text-[#564346]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="admin-card overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-cream-100 text-xs uppercase text-[#6C5853]">
            <tr>
              <th className="px-4 py-3">Title / Name</th>
              <th className="px-4 py-3">Details</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE6DA]">
            {items.map((item) => {
              const id = String(item.id);
              const title = String(item.fullNameEn || item.businessNameEn || item.titleEn || '');
              const details = String(item.educationEn || item.categoryEn || item.category || '');
              const status = String(item.status || 'published');
              return (
                <tr key={id} className="hover:bg-cream-50">
                  <td className="px-4 py-3 font-semibold">{title}</td>
                  <td className="px-4 py-3 text-[#6C5853]">{details}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-forest-50 text-forest-700 text-xs font-bold px-2.5 py-0.5">{status}</span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    {(tab === 'matrimonial' || tab === 'businesses') && status !== 'verified' && (
                      <button onClick={() => verify(id)} className="text-forest-600"><CheckCircle2 className="h-4 w-4 inline" /></button>
                    )}
                    {(tab === 'news' || tab === 'events') && (
                      <button onClick={() => remove(id)} className="text-rose-600"><Trash2 className="h-4 w-4 inline" /></button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
