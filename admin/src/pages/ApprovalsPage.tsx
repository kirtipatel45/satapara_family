import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { api } from '../services/api';

interface ApprovalRow {
  user: { id: string; fullNameEn: string; fullNameGu: string; phone: string; familyId?: string; createdAt: string };
  family: { familyId: string; villageNameEn: string; currentCityEn: string; addressEn: string } | null;
  duplicates: Array<{ entityId: string; reason: string; confidence: string }>;
}

export const ApprovalsPage: React.FC = () => {
  const [rows, setRows] = useState<ApprovalRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get('/admin/approvals').then((r) => setRows(r.data.data)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const decide = async (userId: string, decision: 'approve' | 'reject') => {
    await api.post(`/admin/approvals/${userId}/decision`, { decision });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-maroon-800">Pending Approvals</h1>
        <p className="text-sm text-[#6C5853]">Verify OTP-confirmed family registrations with automated duplicate detection</p>
      </div>

      {loading ? (
        <div className="admin-card p-8 text-sm text-[#6C5853]">Loading queue...</div>
      ) : rows.length === 0 ? (
        <div className="admin-card p-12 text-center space-y-2">
          <CheckCircle2 className="h-10 w-10 text-forest-600 mx-auto" />
          <h3 className="font-display font-bold text-xl text-maroon-800">All Caught Up!</h3>
          <p className="text-sm text-[#6C5853]">No pending registrations awaiting review.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map((r) => (
            <div key={r.user.id} className="admin-card p-6 space-y-4">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-gold-100 text-gold-700 text-xs font-bold px-2.5 py-0.5">
                      {r.family?.familyId || 'NEW'}
                    </span>
                    <span className="text-xs text-[#8E7A74]">Submitted {r.user.createdAt.slice(0, 10)}</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-maroon-800">{r.user.fullNameEn}</h3>
                  <p className="text-sm text-[#6C5853]">{r.user.fullNameGu} • Mobile: <strong>{r.user.phone}</strong></p>
                  {r.family && (
                    <p className="text-xs text-[#6C5853]">
                      Village: <strong>{r.family.villageNameEn}</strong> • City: {r.family.currentCityEn} • {r.family.addressEn}
                    </p>
                  )}
                </div>

                <div className="flex gap-2 shrink-0">
                  <button onClick={() => decide(r.user.id, 'approve')} className="inline-flex items-center gap-1.5 rounded-xl bg-forest-600 hover:bg-forest-700 text-white font-semibold px-4 py-2 text-sm">
                    <CheckCircle2 className="h-4 w-4" /> Approve & Activate
                  </button>
                  <button onClick={() => decide(r.user.id, 'reject')} className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold px-4 py-2 text-sm">
                    <XCircle className="h-4 w-4" /> Reject
                  </button>
                </div>
              </div>

              {r.duplicates.length > 0 && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-800 text-xs space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="h-4 w-4" /> Duplicate Detection Warning ({r.duplicates.length})
                  </div>
                  {r.duplicates.map((d, i) => (
                    <div key={i}>• [{d.confidence.toUpperCase()}] {d.reason}</div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
