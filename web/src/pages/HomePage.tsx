import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  Droplets,
  GitFork,
  HeartHandshake,
  MapPin,
  Newspaper,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { api } from '../services/api';
import type { RootState } from '../store';
import { t } from '../i18n/translations';
import {
  calcAge,
  pick,
  type BusinessListing,
  type CommunityEvent,
  type Family,
  type MatrimonialProfile,
  type NewsArticle,
  type Village,
} from '../types';
import { SkeletonCard } from '../components/UIHelpers';

interface OverviewData {
  stats: {
    totalFamilies: number;
    totalMembers: number;
    totalVillages: number;
    totalBloodDonors: number;
    totalBusinesses: number;
    totalMatrimonial: number;
  };
  featuredFamilies: Family[];
  villagesPreview: Village[];
  latestNews: NewsArticle[];
  upcomingEvents: CommunityEvent[];
  matrimonialPreview: MatrimonialProfile[];
  businessesPreview: BusinessListing[];
}

export const HomePage: React.FC = () => {
  const lang = useSelector((s: RootState) => s.prefs.lang);
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard/overview')
      .then((res) => setData(res.data.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const stats = [
    { label: t('home.statFamilies', lang), value: data?.stats.totalFamilies ?? '—', icon: Users, color: 'text-maroon-600 bg-maroon-50 dark:bg-maroon-900/40 dark:text-gold-200' },
    { label: t('home.statMembers', lang), value: data?.stats.totalMembers ?? '—', icon: ShieldCheck, color: 'text-forest-600 bg-forest-50 dark:bg-forest-800/50 dark:text-emerald-200' },
    { label: t('home.statVillages', lang), value: data?.stats.totalVillages ?? '—', icon: MapPin, color: 'text-gold-700 bg-gold-100 dark:bg-gold-700/25 dark:text-gold-200' },
    { label: t('home.statDonors', lang), value: data?.stats.totalBloodDonors ?? '—', icon: Droplets, color: 'text-rose-700 bg-rose-50 dark:bg-rose-900/40 dark:text-rose-200' },
  ];

  const SectionHeader: React.FC<{ title: string; subtitle?: string; to: string }> = ({ title, subtitle, to }) => (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
      <div>
        <div className="h-1 w-12 rounded-full bg-gold-500 mb-3" />
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-maroon-800 dark:text-gold-100">{title}</h2>
        {subtitle && <p className="text-sm text-[#6C5853] dark:text-[#C9B9B2] mt-1">{subtitle}</p>}
      </div>
      <Link to={to} className="inline-flex items-center gap-1.5 text-sm font-semibold text-maroon-600 dark:text-gold-300 hover:gap-2.5 transition-all">
        {t('home.viewAll', lang)}
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-maroon-900 via-maroon-700 to-forest-800 text-cream-50">
        <div className="absolute inset-0 heritage-pattern opacity-45" />
        <div className="absolute -top-24 -right-24 h-80 w-80 rounded-full bg-gold-500/15 blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-gold-500/20 border border-gold-300/40 px-4 py-1.5 text-xs font-semibold text-gold-200">
              <Sparkles className="h-3.5 w-3.5" />
              {t('home.badge', lang)}
            </span>
            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.4rem] font-bold leading-[1.15] tracking-tight">
              {t('home.heroTitle', lang)}
            </h1>
            <p className="text-gold-200 font-display text-lg sm:text-xl italic">
              “{t('tagline', lang)}”
            </p>
            <p className="text-cream-200/90 text-sm sm:text-base max-w-2xl leading-relaxed">
              {t('home.heroDesc', lang)}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/families" className="btn-gold">
                {t('home.exploreDir', lang)}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/register" className="inline-flex items-center justify-center gap-2 rounded-xl border border-gold-200/60 hover:bg-white/10 text-cream-50 font-semibold px-5 py-2.5 transition">
                {t('home.registerNow', lang)}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative rounded-3xl overflow-hidden border-2 border-gold-400/50 shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1511895426328-dc8714191300?w=900&q=80"
                alt="Satapara Parivar Heritage"
                className="w-full h-72 sm:h-96 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-maroon-900/90 via-maroon-900/20 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-3 bg-maroon-900/75 backdrop-blur-md border border-gold-300/30 rounded-2xl p-4">
                <div>
                  <div className="text-xs text-gold-300 font-semibold uppercase tracking-wider">
                    {lang === 'gu' ? 'કુળદેવી શ્રી ઉમિયા માતાજી' : 'Kuldevi Maa Umiya'}
                  </div>
                  <div className="font-display font-bold text-base text-cream-50">
                    {lang === 'gu' ? 'સાતાપરા પરિવાર ડિરેક્ટરી' : 'Satapara Parivar Network'}
                  </div>
                </div>
                <Link to="/family-tree" className="h-11 w-11 rounded-xl bg-gold-500 text-maroon-900 flex items-center justify-center shrink-0 hover:bg-gold-400 transition" title="Digital Family Tree">
                  <GitFork className="h-5 w-5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div className="h-1.5 bg-gradient-to-r from-gold-600 via-gold-300 to-gold-600" />
      </section>

      {/* STATS BAR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="card-heritage p-5 flex items-center gap-4">
              <div className={`h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 ${s.color}`}>
                <s.icon className="h-6 w-6" />
              </div>
              <div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-maroon-800 dark:text-cream-50">
                  {s.value}
                </div>
                <div className="text-xs sm:text-sm font-medium text-[#6C5853] dark:text-[#C9B9B2]">{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* COMMUNITY INTRO */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="card-heritage p-8 sm:p-10 bg-gradient-to-r from-cream-50 to-gold-50/60 dark:from-[#1E1618] dark:to-[#241B17] grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-8 space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-forest-600 dark:text-gold-400">
              {t('nav.about', lang)}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-maroon-800 dark:text-gold-100">
              {t('home.introTitle', lang)}
            </h2>
            <p className="text-sm sm:text-base text-[#564346] dark:text-[#D1C3BC] leading-relaxed">
              {lang === 'gu'
                ? 'સાતાપરા પરિવાર કડવા પાટીદાર સમાજની એકતા, શિક્ષણ, આરોગ્ય અને સાંસ્કૃતિક મૂલ્યોનું પ્રતીક છે. આ ડિજિટલ પ્લેટફોર્મ દ્વારા આપણા તમામ ગામોના પરિવારો એકબીજાના સંપર્કમાં રહે છે અને આવનારી પેઢી માટે વંશાવળીનો અમૂલ્ય વારસો સચવાય છે.'
                : 'Rooted in the values of Maa Umiya and Kadva Patidar brotherhood, Satapara Parivar bridges villages, cities, and generations. Our unified platform empowers families with verified directories, digital family trees, matrimonial connections, blood emergency response, scholarships, and business growth.'}
            </p>
          </div>
          <div className="md:col-span-4 flex flex-wrap md:flex-col gap-3">
            <Link to="/about" className="btn-maroon w-full">
              {lang === 'gu' ? 'અમારો પરિચય વાંચો' : 'Read Our Story'}
            </Link>
            <Link to="/family-tree" className="btn-outline w-full">
              <GitFork className="h-4 w-4" />
              {t('nav.tree', lang)}
            </Link>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <SkeletonCard count={6} />
        </div>
      ) : (
        <>
          {/* FEATURED FAMILIES */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
            <SectionHeader title={t('home.familyPreview', lang)} subtitle={lang === 'gu' ? 'પ્રમાણિત અને નોંધાયેલા પરિવારો' : 'Verified registered families from our directory'} to="/families" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {data?.featuredFamilies.map((f) => (
                <Link key={f.id} to={`/families/${f.familyId}`} className="card-heritage overflow-hidden group flex flex-col">
                  <div className="relative h-44 bg-maroon-100 overflow-hidden">
                    <img
                      src={f.photoUrl || 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=600&q=80'}
                      alt={f.familyNameEn}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <span className="absolute top-3 right-3 rounded-full bg-forest-600 text-cream-50 text-[10px] font-semibold px-2.5 py-1 inline-flex items-center gap-1 shadow">
                      <ShieldCheck className="h-3 w-3" /> {t('common.verified', lang)}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <span className="text-[11px] font-bold text-gold-700 dark:text-gold-300 tracking-wide">{f.familyId}</span>
                    <h3 className="font-display font-bold text-lg text-maroon-800 dark:text-cream-50 mt-1 line-clamp-2">
                      {pick(lang, f.headNameEn, f.headNameGu)}
                    </h3>
                    <div className="mt-auto pt-3 flex items-center justify-between text-xs text-[#6C5853] dark:text-[#C9B9B2] border-t border-cream-200 dark:border-white/10">
                      <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-maroon-600" /> {pick(lang, f.villageNameEn, f.villageNameGu)}</span>
                      <span className="inline-flex items-center gap-1 font-semibold"><Users className="h-3.5 w-3.5 text-forest-600" /> {f.memberCount}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* VILLAGES PREVIEW */}
          <section className="bg-cream-200/55 dark:bg-white/[0.02] py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <SectionHeader title={t('home.villagePreview', lang)} to="/villages" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {data?.villagesPreview.map((v) => (
                  <Link key={v.id} to={`/families?villageId=${v.id}`} className="card-heritage p-5 flex items-center gap-4 group">
                    <img
                      src={v.imageUrl || 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=400&q=80'}
                      alt={v.nameEn}
                      className="h-20 w-20 rounded-xl object-cover shrink-0 border border-gold-300/40"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display font-bold text-lg text-maroon-800 dark:text-cream-50 group-hover:text-maroon-600 truncate">
                        {pick(lang, v.nameEn, v.nameGu)}
                      </h3>
                      <p className="text-xs text-[#6C5853] dark:text-[#C9B9B2] truncate">
                        {pick(lang, v.districtEn, v.districtGu)} • {v.pincode}
                      </p>
                      <div className="mt-2 flex items-center gap-3 text-xs font-semibold">
                        <span className="text-maroon-600 dark:text-gold-300">{v.familyCount || 0} {t('common.families', lang)}</span>
                        <span className="text-forest-600 dark:text-emerald-300">{v.memberCount || 0} {t('common.members', lang)}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* NEWS & EVENTS */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7">
              <SectionHeader title={t('home.newsPreview', lang)} to="/news" />
              <div className="space-y-4">
                {data?.latestNews.map((n) => (
                  <Link key={n.id} to="/news" className="card-heritage p-4 flex flex-col sm:flex-row gap-4 group">
                    <img src={n.imageUrl} alt={n.titleEn} className="w-full sm:w-40 h-32 rounded-xl object-cover shrink-0" />
                    <div className="flex flex-col justify-between flex-1">
                      <div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase text-forest-600 dark:text-gold-300">
                          <Newspaper className="h-3 w-3" /> {n.category}
                        </span>
                        <h3 className="font-display font-bold text-lg text-maroon-800 dark:text-cream-50 group-hover:text-maroon-600 mt-1 line-clamp-2">
                          {pick(lang, n.titleEn, n.titleGu)}
                        </h3>
                        <p className="text-xs text-[#6C5853] dark:text-[#C9B9B2] mt-1 line-clamp-2">
                          {pick(lang, n.summaryEn, n.summaryGu)}
                        </p>
                      </div>
                      <span className="text-[11px] text-[#8E7A74] mt-2">{n.publishedAt.slice(0, 10)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <SectionHeader title={t('home.eventsPreview', lang)} to="/events" />
              <div className="space-y-4">
                {data?.upcomingEvents.map((e) => (
                  <Link key={e.id} to="/events" className="card-heritage p-5 block group">
                    <div className="flex items-start gap-4">
                      <div className="rounded-xl bg-maroon-600 text-cream-50 px-3 py-2 text-center shrink-0 min-w-[64px]">
                        <div className="text-lg font-bold leading-none">{e.eventDate.slice(8, 10)}</div>
                        <div className="text-[10px] uppercase mt-1 text-gold-200">{e.eventDate.slice(0, 7)}</div>
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display font-bold text-base text-maroon-800 dark:text-cream-50 group-hover:text-maroon-600 line-clamp-2">
                          {pick(lang, e.titleEn, e.titleGu)}
                        </h3>
                        <p className="text-xs text-[#6C5853] dark:text-[#C9B9B2] mt-1 flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-gold-600" /> {e.timeText}
                        </p>
                        <p className="text-xs text-[#6C5853] dark:text-[#C9B9B2] mt-0.5 flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-maroon-600" /> {pick(lang, e.venueEn, e.venueGu)}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* MATRIMONIAL & BUSINESS PREVIEWS */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 grid lg:grid-cols-2 gap-10">
            <div>
              <SectionHeader title={t('home.matrimonialPreview', lang)} to="/matrimonial" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {data?.matrimonialPreview.map((m) => (
                  <Link key={m.id} to="/matrimonial" className="card-heritage p-4 flex items-center gap-3">
                    <img
                      src={m.photoUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80'}
                      alt={m.fullNameEn}
                      className="h-14 w-14 rounded-full object-cover border-2 border-gold-400 shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="font-semibold text-sm text-maroon-800 dark:text-cream-50 truncate">
                        {pick(lang, m.fullNameEn, m.fullNameGu)}
                      </h4>
                      <p className="text-xs text-[#6C5853] dark:text-[#C9B9B2] truncate">
                        {calcAge(m.dob)} yrs • {m.height} • {pick(lang, m.currentCityEn, m.currentCityGu)}
                      </p>
                      <span className="inline-flex items-center gap-1 text-[11px] text-forest-600 dark:text-gold-300 font-medium mt-0.5 truncate">
                        <HeartHandshake className="h-3 w-3" /> {pick(lang, m.educationEn, m.educationGu)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <SectionHeader title={t('home.businessPreview', lang)} to="/businesses" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {data?.businessesPreview.map((b) => (
                  <Link key={b.id} to="/businesses" className="card-heritage p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="h-9 w-9 rounded-xl bg-forest-50 dark:bg-forest-800/50 text-forest-600 dark:text-emerald-200 flex items-center justify-center">
                        <Building2 className="h-4 w-4" />
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-gold-700 dark:text-gold-300 bg-gold-50 dark:bg-gold-700/20 px-2 py-0.5 rounded-full">
                        {pick(lang, b.categoryEn, b.categoryGu)}
                      </span>
                    </div>
                    <h4 className="font-display font-bold text-base text-maroon-800 dark:text-cream-50 truncate">
                      {pick(lang, b.businessNameEn, b.businessNameGu)}
                    </h4>
                    <p className="text-xs text-[#6C5853] dark:text-[#C9B9B2] inline-flex items-center gap-1">
                      <Briefcase className="h-3 w-3 text-maroon-600" /> {pick(lang, b.ownerNameEn, b.ownerNameGu)} • {pick(lang, b.cityEn, b.cityGu)}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
