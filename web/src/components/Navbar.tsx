import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ChevronDown,
  Globe,
  LogOut,
  Menu,
  Moon,
  Sun,
  UserCircle2,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { logout, toggleDarkMode, toggleLang, type RootState } from '../store';
import { t } from '../i18n/translations';

export const Navbar: React.FC = () => {
  const { lang, darkMode } = useSelector((s: RootState) => s.prefs);
  const { user } = useSelector((s: RootState) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const primaryLinks = [
    { to: '/', label: t('nav.home', lang) },
    { to: '/families', label: t('nav.families', lang) },
    { to: '/villages', label: t('nav.villages', lang) },
    { to: '/family-tree', label: t('nav.tree', lang) },
    { to: '/matrimonial', label: t('nav.matrimonial', lang) },
    { to: '/blood-donors', label: t('nav.blood', lang) },
  ];

  const communityLinks = [
    { to: '/about', label: t('nav.about', lang) },
    { to: '/education', label: t('nav.education', lang) },
    { to: '/businesses', label: t('nav.business', lang) },
    { to: '/news', label: t('nav.news', lang) },
    { to: '/events', label: t('nav.events', lang) },
    { to: '/gallery', label: t('nav.gallery', lang) },
    { to: '/contact', label: t('nav.contact', lang) },
  ];

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-maroon-600/10 text-maroon-700 dark:bg-gold-500/15 dark:text-gold-200'
        : 'text-[#3F2D30] dark:text-[#DFD2CA] hover:text-maroon-700 dark:hover:text-gold-200 hover:bg-cream-200/60 dark:hover:bg-white/5'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-cream-50/95 dark:bg-[#181213]/95 backdrop-blur-md border-b border-cream-300/80 dark:border-white/10">
      {/* Top Heritage Strip */}
      <div className="bg-maroon-800 text-gold-200 text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <span className="truncate font-medium">
            {t('home.badge', lang)} — "{t('tagline', lang)}"
          </span>
          <a href="http://localhost:5174" target="_blank" rel="noreferrer" className="hidden sm:inline hover:text-cream-50 underline underline-offset-2 whitespace-nowrap">
            Admin Portal
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0">
          <BrandLogo />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {primaryLinks.map((item) => (
            <NavLink key={item.to} to={item.to} className={navClass} end={item.to === '/'}>
              {item.label}
            </NavLink>
          ))}
          <div className="relative">
            <button
              onClick={() => setMoreOpen((v) => !v)}
              onBlur={() => setTimeout(() => setMoreOpen(false), 180)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium text-[#3F2D30] dark:text-[#DFD2CA] hover:bg-cream-200/60 dark:hover:bg-white/5"
            >
              {t('nav.more', lang)}
              <ChevronDown className="h-4 w-4" />
            </button>
            {moreOpen && (
              <div className="absolute right-0 mt-2 w-48 card-heritage p-2 shadow-xl z-50">
                {communityLinks.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMoreOpen(false)}
                    className="block px-3 py-2 rounded-lg text-sm font-medium text-[#3F2D30] dark:text-[#DFD2CA] hover:bg-maroon-50 dark:hover:bg-white/10 hover:text-maroon-700"
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => dispatch(toggleLang())}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cream-300 dark:border-white/15 px-3 py-1.5 text-xs font-semibold text-maroon-700 dark:text-gold-200 hover:bg-cream-200/70 dark:hover:bg-white/10 transition"
            title="Switch Language"
          >
            <Globe className="h-3.5 w-3.5" />
            {lang === 'gu' ? 'EN' : 'ગુ'}
          </button>

          <button
            onClick={() => dispatch(toggleDarkMode())}
            className="h-9 w-9 rounded-xl border border-cream-300 dark:border-white/15 flex items-center justify-center text-maroon-700 dark:text-gold-200 hover:bg-cream-200/70 dark:hover:bg-white/10 transition"
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <div className="hidden sm:flex items-center gap-2">
            {user ? (
              <>
                <Link to="/my-family" className="btn-outline py-1.5 px-3 text-xs">
                  <UserCircle2 className="h-4 w-4" />
                  {t('nav.myFamily', lang)}
                </Link>
                <button
                  onClick={() => {
                    dispatch(logout());
                    navigate('/');
                  }}
                  className="h-9 w-9 rounded-xl border border-cream-300 dark:border-white/15 flex items-center justify-center text-maroon-600 hover:bg-maroon-50 dark:hover:bg-white/10"
                  title={t('nav.logout', lang)}
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-outline py-1.5 px-3.5 text-xs">
                  {t('nav.login', lang)}
                </Link>
                <Link to="/register" className="btn-maroon py-1.5 px-3.5 text-xs">
                  {t('nav.register', lang)}
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden h-9 w-9 rounded-xl border border-cream-300 dark:border-white/15 flex items-center justify-center text-maroon-700 dark:text-gold-200"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-cream-300/80 dark:border-white/10 bg-cream-50 dark:bg-[#181213] px-4 py-4 space-y-1 max-h-[80vh] overflow-y-auto">
          {[...primaryLinks, ...communityLinks].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-4 py-2.5 rounded-xl text-sm font-medium ${
                  isActive ? 'bg-maroon-600 text-cream-50' : 'text-[#3F2D30] dark:text-[#DFD2CA] hover:bg-cream-200 dark:hover:bg-white/5'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-3 mt-2 border-t border-cream-300 dark:border-white/10 flex gap-2">
            {user ? (
              <>
                <Link to="/my-family" onClick={() => setMobileOpen(false)} className="btn-maroon flex-1 text-sm">
                  {t('nav.myFamily', lang)}
                </Link>
                <button
                  onClick={() => {
                    dispatch(logout());
                    setMobileOpen(false);
                  }}
                  className="btn-outline text-sm"
                >
                  {t('nav.logout', lang)}
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-outline flex-1 text-sm">
                  {t('nav.login', lang)}
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-maroon flex-1 text-sm">
                  {t('nav.register', lang)}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
