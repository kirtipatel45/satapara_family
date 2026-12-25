import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Building2,
  ClipboardCheck,
  Droplets,
  MapPin,
  MessageSquare,
  Users,
} from 'lucide-react';
import { api } from '../services/api';

interface AnalyticsData {
  kpis: {
    totalFamilies: number;
    verifiedFamilies: number;
    pendingApprovals: number;
    totalMembers: number;
    totalVillages: number;
    totalDonors: number;
    totalBusinesses: number;
    totalMatrimonial: number;
    upcomingEvents: number;
    unreadMessages: number;
  };
  byVillage: Array<{ name: string; families: number; members: number }>;
  byBloodGroup: Array<{ group: string; count: number; donors: number }>;
  growthTrend: Array<{ month: string; families: number; members: number }>;
  genderBreakdown: Array<{ name: string; value: number }>;
}

const PIE_COLORS = ['#6E1423', '#0F4C3A', '#C99A2E'];

export const OverviewPage: React.FC = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    api.get('/admin/analytics').then((r) => setData(r.data.data));
  }, []);

  if (!data) {
    return <div className="p-8 text-sm text-[#6C5853]">Loading analytics...</div>;
  }

  const cards = [
    { label: 'Total Families', value: data.kpis.totalFamilies, sub: `${data.kpis.verifiedFamilies} verified`, icon: Users, color: 'bg-maroon-50 text-maroon-600' },
    { label: 'Pending Approvals', value: data.kpis.pendingApprovals, sub: 'Require review', icon: ClipboardCheck, color: 'bg-gold-100 text-gold-700', link: '/approvals' },
    { label: 'Total Members', value: data.kpis.totalMembers, sub: 'Across all generations', icon: Users, color: 'bg-forest-50 text-forest-600' },
    { label: 'Villages', value: data.kpis.totalVillages, sub: 'Active chapters', icon: MapPin, color: 'bg-amber-50 text-amber-700' },
    { label: 'Blood Donors', value: data.kpis.totalDonors, sub: 'Emergency ready', icon: Droplets, color: 'bg-rose-50 text-rose-700' },
    { label: 'Businesses', value: data.kpis.totalBusinesses, sub: `${data.kpis.unreadMessages} unread msgs`, icon: Building2, color: 'bg-sky-50 text-sky-700' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-maroon-800">Community Analytics</h1>
          <p className="text-sm text-[#6C5853]">Real-time governance overview for Satapara Parivar</p>
        </div>
        {data.kpis.pendingApprovals > 0 && (
          <Link to="/approvals" className="admin-btn-primary">
            <ClipboardCheck className="h-4 w-4" /> Review {data.kpis.pendingApprovals} Pending Registrations
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => {
          const inner = (
            <div className="admin-card p-5 flex items-center justify-between gap-4 hover:shadow-md transition">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-[#8E7A74]">{c.label}</div>
                <div className="font-display text-3xl font-bold text-maroon-800 mt-1">{c.value}</div>
                <div className="text-xs text-[#6C5853] mt-0.5">{c.sub}</div>
              </div>
              <div className={`h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 ${c.color}`}>
                <c.icon className="h-6 w-6" />
              </div>
            </div>
          );
          return c.link ? <Link key={c.label} to={c.link}>{inner}</Link> : <div key={c.label}>{inner}</div>;
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Growth Trend */}
        <div className="admin-card p-6">
          <h3 className="font-display font-bold text-lg text-maroon-800 mb-4">Registration Growth Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.growthTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE6DA" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="members" stroke="#0F4C3A" fill="#0F4C3A" fillOpacity={0.18} />
                <Area type="monotone" dataKey="families" stroke="#6E1423" fill="#6E1423" fillOpacity={0.22} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Families by Village */}
        <div className="admin-card p-6">
          <h3 className="font-display font-bold text-lg text-maroon-800 mb-4">Families & Members by Village</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.byVillage.slice(0, 7)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE6DA" />
                <XAxis dataKey="name" fontSize={11} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Legend />
                <Bar dataKey="families" fill="#6E1423" radius={[6, 6, 0, 0]} />
                <Bar dataKey="members" fill="#C99A2E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Blood Groups */}
        <div className="admin-card p-6">
          <h3 className="font-display font-bold text-lg text-maroon-800 mb-4">Blood Group Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.byBloodGroup}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE6DA" />
                <XAxis dataKey="group" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" name="Members" fill="#8E1D31" radius={[6, 6, 0, 0]} />
                <Bar dataKey="donors" name="Active Donors" fill="#0F4C3A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gender Breakdown */}
        <div className="admin-card p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold text-lg text-maroon-800">Member Gender Breakdown</h3>
            <Link to="/messages" className="text-xs font-semibold text-maroon-600 inline-flex items-center gap-1">
              <MessageSquare className="h-3.5 w-3.5" /> {data.kpis.unreadMessages} unread
            </Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.genderBreakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={88} innerRadius={50} paddingAngle={4} label>
                  {data.genderBreakdown.map((_e, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
