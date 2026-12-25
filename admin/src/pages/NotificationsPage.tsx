import React, { useEffect, useState } from 'react';
import { Bell, Send } from 'lucide-react';
import { api } from '../services/api';

interface NotifRow {
  id: string;
  titleEn: string;
  bodyEn: string;
  channel: string;
  audience: string;
  recipientCount: number;
  deliveryStatus: string;
  createdAt: string;
}

export const NotificationsPage: React.FC = () => {
  const [rows, setRows] = useState<NotifRow[]>([]);
  const [form, setForm] = useState({ titleEn: '', titleGu: '', bodyEn: '', bodyGu: '', channel: 'push', audience: 'all', targetFilter: '' });
  const [msg, setMsg] = useState('');

  const load = () => api.get('/admin/notifications').then((r) => setRows(r.data.data));
  useEffect(() => { load(); }, []);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api.post('/admin/notifications/broadcast', form);
    setMsg(`Broadcast queued (${res.data.data.deliveryStatus}) to ${res.data.data.recipientCount} recipients.`);
    setForm({ titleEn: '', titleGu: '', bodyEn: '', bodyGu: '', channel: 'push', audience: 'all', targetFilter: '' });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-maroon-800">Push Notifications Broadcast</h1>
        <p className="text-sm text-[#6C5853]">Send bilingual Firebase Cloud Messaging alerts for events or emergency blood appeals</p>
      </div>

      {msg && <div className="p-3 rounded-xl bg-forest-50 text-forest-700 text-sm font-medium">{msg}</div>}

      <form onSubmit={send} className="admin-card p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <input required placeholder="Title (English)" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} className="admin-input" />
          <input placeholder="શીર્ષક (ગુજરાતી)" value={form.titleGu} onChange={(e) => setForm({ ...form, titleGu: e.target.value })} className="admin-input" />
          <select value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })} className="admin-input">
            <option value="all">All Registered Families</option>
            <option value="blood_group">Specific Blood Group Donors</option>
            <option value="village">Specific Village Chapter</option>
          </select>
          <select value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value })} className="admin-input">
            <option value="push">Firebase Push (FCM)</option>
            <option value="whatsapp">WhatsApp Broadcast</option>
            <option value="sms">SMS Alert</option>
          </select>
        </div>
        {form.audience !== 'all' && (
          <input placeholder={form.audience === 'blood_group' ? 'Blood group (e.g. O-)' : 'Village ID (e.g. vil-unjha)'} value={form.targetFilter} onChange={(e) => setForm({ ...form, targetFilter: e.target.value })} className="admin-input max-w-sm" />
        )}
        <textarea required rows={3} placeholder="Message Body (English)" value={form.bodyEn} onChange={(e) => setForm({ ...form, bodyEn: e.target.value })} className="admin-input" />
        <button type="submit" className="admin-btn-primary"><Send className="h-4 w-4" /> Send Broadcast</button>
      </form>

      <div className="admin-card p-6 space-y-3">
        <h3 className="font-display font-bold text-lg text-maroon-800 flex items-center gap-2">
          <Bell className="h-5 w-5 text-maroon-600" /> Broadcast History
        </h3>
        {rows.map((r) => (
          <div key={r.id} className="p-4 rounded-xl bg-cream-50 border border-[#EAE0D2] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="font-semibold text-maroon-800">{r.titleEn}</div>
              <div className="text-xs text-[#6C5853]">{r.bodyEn}</div>
            </div>
            <div className="text-xs text-right shrink-0">
              <div className="font-bold text-forest-700 uppercase">{r.channel} • {r.deliveryStatus}</div>
              <div className="text-[#8E7A74]">{r.recipientCount} recipients • {r.createdAt.slice(0, 10)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
