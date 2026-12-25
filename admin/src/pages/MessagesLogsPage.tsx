import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

interface MsgRow {
  id: string;
  name: string;
  phone: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

interface LogRow {
  id: string;
  actorName: string;
  action: string;
  entityType: string;
  details: string;
  createdAt: string;
}

export const MessagesLogsPage: React.FC = () => {
  const [messages, setMessages] = useState<MsgRow[]>([]);
  const [logs, setLogs] = useState<LogRow[]>([]);

  useEffect(() => {
    api.get('/admin/messages').then((r) => setMessages(r.data.data));
    api.get('/admin/audit-logs').then((r) => setLogs(r.data.data));
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-maroon-800">Messages & Audit Trail</h1>
        <p className="text-sm text-[#6C5853]">Track contact inquiries and all administrative actions</p>
      </div>

      <div className="admin-card p-6 space-y-3">
        <h3 className="font-display font-bold text-xl text-maroon-800">Contact Inquiries ({messages.length})</h3>
        {messages.map((m) => (
          <div key={m.id} className="p-4 rounded-xl bg-cream-50 border border-[#EAE0D2]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-maroon-800">{m.subject}</span>
              <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-gold-100 text-gold-700">{m.status}</span>
            </div>
            <p className="text-xs text-[#6C5853] mt-1">{m.name} • {m.phone} • {m.createdAt.slice(0, 10)}</p>
            <p className="text-sm mt-2">{m.message}</p>
          </div>
        ))}
      </div>

      <div className="admin-card overflow-x-auto">
        <div className="p-6 pb-3"><h3 className="font-display font-bold text-xl text-maroon-800">System Audit Logs</h3></div>
        <table className="w-full text-sm text-left">
          <thead className="bg-cream-100 text-xs uppercase text-[#6C5853]">
            <tr>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Details</th>
              <th className="px-4 py-3">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE6DA]">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="px-4 py-3 font-mono text-xs font-bold text-maroon-700">{l.action}</td>
                <td className="px-4 py-3">{l.actorName}</td>
                <td className="px-4 py-3 text-[#6C5853]">{l.details}</td>
                <td className="px-4 py-3 text-xs text-[#8E7A74]">{l.createdAt.slice(0, 16).replace('T', ' ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
