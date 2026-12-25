import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  Building2,
  ClipboardCheck,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  MapPin,
  MessageSquare,
  Newspaper,
  ShieldCheck,
  Users,
} from 'lucide-react';

export const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('sp_admin_user') || '{}');

  const navItems = [
    { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/approvals', label: 'Approvals', icon: ClipboardCheck },
    { to: '/families', label: 'Families', icon: Users },
    { to: '/villages', label: 'Villages', icon: MapPin },
    { to: '/verifications', label: 'Directory & Content', icon: Building2 },
    { to: '/notifications', label: 'Push Broadcast', icon: Bell },
    { to: '/messages', label: 'Messages & Logs', icon: MessageSquare },
  ];

  const handleLogout = () => {
    localStorage.removeItem('sp_admin_token');
    localStorage.removeItem('sp_admin_user');
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-[#F6F2EC]">
      {/* Sidebar */}
      <aside className="w-64 bg-maroon-900 text-cream-100 flex flex-col shrink-0 sticky top-0 h-screen">
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gold-500 text-maroon-900 font-display font-bold text-lg flex items-center justify-center shrink-0">
            SP
          </div>
          <div className="min-w-0">
            <div className="font-display font-bold text-sm tracking-wide text-cream-50 truncate">SATAPARA PARIVAR</div>
            <div className="text-[11px] text-gold-300 font-medium inline-flex items-center gap-1">
              <ShieldCheck className="h-3 w-3" /> Super Admin
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-gold-500 text-maroon-900 font-semibold shadow'
                    : 'text-cream-200/85 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2">
          <a
            href="http://localhost:5173"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs text-gold-200 hover:bg-white/10 transition"
          >
            <span className="inline-flex items-center gap-2"><Newspaper className="h-3.5 w-3.5" /> Public Website</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <div className="px-3.5 py-2 rounded-xl bg-white/5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate">{user.fullNameEn || 'Super Admin'}</div>
              <div className="text-[10px] text-cream-200/60 truncate">{user.phone || '9999999999'}</div>
            </div>
            <button onClick={handleLogout} title="Sign Out" className="text-gold-300 hover:text-white">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-6 lg:p-8 overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  );
};
