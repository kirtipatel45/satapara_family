import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowLeft,
  Download,
  Droplets,
  Edit3,
  GitFork,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { api, API_BASE_URL, getWhatsAppUrl } from '../services/api';
import type { RootState } from '../store';
import { calcAge, pick, type Family, type Member } from '../types';
import { SkeletonCard } from '../components/UIHelpers';
import { t } from '../i18n/translations';

export const FamilyDetailsPage: React.FC = () => {
  const { familyId } = useParams();
  const lang = useSelector((s: RootState) => s.prefs.lang);
  const authUser = useSelector((s: RootState) => s.auth.user);
  const [family, setFamily] = useState<Family | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/families/${familyId}`)
      .then((res) => {
        setFamily(res.data.data.family);
        setMembers(res.data.data.members);
      })
      .finally(() => setLoading(false));
  }, [familyId]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <SkeletonCard count={3} />
      </div>
    );
  }

  if (!family) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-display text-2xl font-bold text-maroon-800 dark:text-cream-50">Family not found</h2>
        <Link to="/families" className="btn-maroon">Back to Directory</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link to="/families" className="inline-flex items-center gap-2 text-sm font-semibold text-maroon-700 dark:text-gold-300 hover:underline">
        <ArrowLeft className="h-4 w-4" /> {t('common.back', lang)}
      </Link>

      {/* Hero Card */}
      <div className="card-heritage overflow-hidden grid lg:grid-cols-12">
        <div className="lg:col-span-5 h-72 lg:h-auto bg-maroon-100">
          <img
            src={family.photoUrl || 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=900&q=80'}
            alt={family.familyNameEn}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="rounded-lg bg-maroon-600 text-cream-50 text-xs font-bold px-3 py-1">
                {family.familyId}
              </span>
              <span className="rounded-full bg-forest-50 dark:bg-forest-800/60 text-forest-700 dark:text-emerald-200 text-xs font-semibold px-3 py-1 inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5" /> {t('common.verified', lang)}
              </span>
              <span className="rounded-full bg-gold-100 dark:bg-gold-700/25 text-gold-700 dark:text-gold-200 text-xs font-semibold px-3 py-1">
                {family.kuldevi || 'Maa Umiya (Unjha)'}
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-maroon-800 dark:text-cream-50">
              {pick(lang, family.familyNameEn, family.familyNameGu)}
            </h1>
            <p className="mt-2 text-sm text-[#6C5853] dark:text-[#C9B9B2]">
              {pick(lang, family.addressEn, family.addressGu)}
            </p>
            <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <div className="text-[11px] uppercase tracking-wide text-[#8E7A74]">{lang === 'gu' ? 'ગામ' : 'Native Village'}</div>
                <div className="font-semibold text-maroon-800 dark:text-cream-50 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-maroon-600" /> {pick(lang, family.villageNameEn, family.villageNameGu)}
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wide text-[#8E7A74]">{lang === 'gu' ? 'હાલનું શહેર' : 'Current City'}</div>
                <div className="font-semibold text-maroon-800 dark:text-cream-50">{pick(lang, family.currentCityEn, family.currentCityGu)}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wide text-[#8E7A74]">{lang === 'gu' ? 'કુલ સભ્યો' : 'Total Members'}</div>
                <div className="font-semibold text-forest-600 dark:text-emerald-300 flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" /> {members.length || family.memberCount}
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wide text-[#8E7A74]">{lang === 'gu' ? 'ગોત્ર' : 'Gotra'}</div>
                <div className="font-semibold text-maroon-800 dark:text-cream-50">{family.gotra || 'Kashyap'}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wide text-[#8E7A74]">{lang === 'gu' ? 'નોંધણી તારીખ' : 'Registered'}</div>
                <div className="font-semibold text-maroon-800 dark:text-cream-50">{family.registrationDate}</div>
              </div>
              {family.email && (
                <div>
                  <div className="text-[11px] uppercase tracking-wide text-[#8E7A74]">Email</div>
                  <div className="font-semibold text-maroon-800 dark:text-cream-50 truncate flex items-center gap-1">
                    <Mail className="h-3.5 w-3.5" /> {family.email}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-cream-200 dark:border-white/10">
            <a href={`tel:${family.primaryPhone}`} className="btn-maroon text-sm">
              <Phone className="h-4 w-4" /> {t('common.call', lang)}
            </a>
            <a href={getWhatsAppUrl(family.whatsappNumber || family.primaryPhone, `Jay Maa Umiya! Contacting ${family.headNameEn} (${family.familyId}) via Satapara Parivar.`)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-forest-600 hover:bg-forest-700 text-cream-50 font-semibold px-4 py-2.5 text-sm transition">
              <MessageCircle className="h-4 w-4" /> {t('common.whatsapp', lang)}
            </a>
            <Link to={`/family-tree?familyId=${family.familyId}`} className="btn-outline text-sm">
              <GitFork className="h-4 w-4" /> {t('nav.tree', lang)}
            </Link>
            <a href={`${API_BASE_URL}/families/${family.familyId}/export-pdf`} target="_blank" rel="noreferrer" className="btn-gold text-sm">
              <Download className="h-4 w-4" /> {t('common.downloadPdf', lang)}
            </a>
            {authUser && (authUser.familyId === family.familyId || ['super_admin', 'village_admin'].includes(authUser.role)) && (
              <Link to="/my-family" className="btn-outline text-sm border-gold-500 text-maroon-800 dark:text-gold-200">
                <Edit3 className="h-4 w-4" /> {lang === 'gu' ? 'મારો પરિવાર એડિટ' : 'Edit My Family'}
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Members Grid */}
      <div>
        <h2 className="font-display text-2xl font-bold text-maroon-800 dark:text-gold-100 mb-5">
          {lang === 'gu' ? `પરિવારના સભ્યો (${members.length})` : `Family Members (${members.length})`}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {members.map((m) => (
            <Link key={m.id} to={`/members/${m.memberId}`} className="card-heritage p-5 flex items-start gap-4 group">
              <img
                src={m.photoUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80'}
                alt={m.fullNameEn}
                className="h-16 w-16 rounded-2xl object-cover border-2 border-gold-300/60 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-gold-700 dark:text-gold-300">{m.memberId}</span>
                  {m.bloodGroup !== 'Unknown' && (
                    <span className="rounded-full bg-rose-50 dark:bg-rose-900/40 text-rose-700 dark:text-rose-200 text-[11px] font-bold px-2 py-0.5 inline-flex items-center gap-0.5">
                      <Droplets className="h-3 w-3" /> {m.bloodGroup}
                    </span>
                  )}
                </div>
                <h3 className="font-display font-bold text-base text-maroon-800 dark:text-cream-50 group-hover:text-maroon-600 mt-0.5 truncate">
                  {pick(lang, m.fullNameEn, m.fullNameGu)}
                </h3>
                <p className="text-xs font-medium text-forest-600 dark:text-emerald-300">
                  {pick(lang, m.relationToHeadEn, m.relationToHeadGu)} • {calcAge(m.dob)} yrs
                </p>
                <p className="text-xs text-[#6C5853] dark:text-[#C9B9B2] mt-1 truncate">
                  {pick(lang, m.educationEn, m.educationGu) || '—'}
                </p>
                <p className="text-xs text-[#6C5853] dark:text-[#C9B9B2] truncate">
                  {pick(lang, m.occupationEn, m.occupationGu) || '—'}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
