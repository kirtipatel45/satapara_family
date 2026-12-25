import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Briefcase, GraduationCap, MapPin, MessageCircle, Phone, Search, ShieldCheck } from 'lucide-react';
import { api, getWhatsAppUrl } from '../services/api';
import type { RootState } from '../store';
import { calcAge, pick, type MatrimonialProfile, type Village } from '../types';
import { EmptyState, PageBanner, SkeletonCard } from '../components/UIHelpers';
import { t } from '../i18n/translations';

export const MatrimonialPage: React.FC = () => {
  const lang = useSelector((s: RootState) => s.prefs.lang);
  const [profiles, setProfiles] = useState<MatrimonialProfile[]>([]);
  const [villages, setVillages] = useState<Village[]>([]);
  const [gender, setGender] = useState('');
  const [villageId, setVillageId] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/villages').then((r) => setVillages(r.data.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get('/matrimonial', { params: { gender, villageId, search } })
      .then((res) => setProfiles(res.data.data))
      .finally(() => setLoading(false));
  }, [gender, villageId, search]);

  return (
    <div>
      <PageBanner
        badge={lang === 'gu' ? 'પ્રમાણિત બાયોડેટા' : 'Verified Biodatas'}
        title={lang === 'gu' ? 'લગ્ન વિષયક ડિરેક્ટરી' : 'Matrimonial Directory'}
        subtitle={lang === 'gu' ? 'એડમિન દ્વારા ચકાસાયેલા કડવા પાટીદાર સાતાપરા પરિવારના યુવક-યુવતીઓના પરિચય.' : 'Trusted, admin-verified matrimonial profiles within the Kadva Patidar community.'}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="card-heritage p-4 mb-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 absolute left-3.5 top-3.5 text-[#8E7A74]" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('common.search', lang)} className="input-heritage pl-10" />
          </div>
          <select value={gender} onChange={(e) => setGender(e.target.value)} className="input-heritage">
            <option value="">{lang === 'gu' ? 'યુવક અને યુવતી (બધા)' : 'All Profiles (Bride & Groom)'}</option>
            <option value="female">{lang === 'gu' ? 'કન્યા (Bride)' : 'Bride (Female)'}</option>
            <option value="male">{lang === 'gu' ? 'વર (Groom)' : 'Groom (Male)'}</option>
          </select>
          <select value={villageId} onChange={(e) => setVillageId(e.target.value)} className="input-heritage">
            <option value="">{t('common.allVillages', lang)}</option>
            {villages.map((v) => (
              <option key={v.id} value={v.id}>{pick(lang, v.nameEn, v.nameGu)}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <SkeletonCard count={4} />
        ) : profiles.length === 0 ? (
          <EmptyState title={t('common.noResults', lang)} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {profiles.map((p) => (
              <div key={p.id} className="card-heritage overflow-hidden flex flex-col sm:flex-row">
                <div className="sm:w-52 h-64 sm:h-auto shrink-0 relative bg-maroon-50">
                  <img
                    src={p.photoUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&q=80'}
                    alt={p.fullNameEn}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-forest-600 text-cream-50 text-[10px] font-semibold px-2.5 py-1 inline-flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3" /> {t('common.verified', lang)}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-gold-700 dark:text-gold-300">{p.profileId}</span>
                      <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-maroon-50 dark:bg-white/10 text-maroon-700 dark:text-gold-200">
                        {p.gender === 'female' ? (lang === 'gu' ? 'કન્યા' : 'Bride') : (lang === 'gu' ? 'વર' : 'Groom')}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-maroon-800 dark:text-cream-50">
                      {pick(lang, p.fullNameEn, p.fullNameGu)}
                    </h3>
                    <p className="text-xs font-medium text-[#6C5853] dark:text-[#C9B9B2]">
                      {calcAge(p.dob)} yrs • {p.height} • {p.familyType === 'joint' ? 'Joint Family' : 'Nuclear Family'} • {p.manglik ? 'Manglik' : 'Non-Manglik'}
                    </p>
                    <div className="space-y-1 pt-1 text-xs text-[#564346] dark:text-[#D1C3BC]">
                      <div className="flex items-center gap-1.5"><GraduationCap className="h-3.5 w-3.5 text-maroon-600 shrink-0" /> {pick(lang, p.educationEn, p.educationGu)}</div>
                      <div className="flex items-center gap-1.5"><Briefcase className="h-3.5 w-3.5 text-forest-600 shrink-0" /> {pick(lang, p.occupationEn, p.occupationGu)} ({p.incomeRange})</div>
                      <div className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-gold-600 shrink-0" /> {pick(lang, p.villageNameEn, p.villageNameGu)} → {pick(lang, p.currentCityEn, p.currentCityGu)}</div>
                    </div>
                    <p className="text-xs text-[#6C5853] dark:text-[#C9B9B2] pt-1 line-clamp-2">
                      {pick(lang, p.aboutEn, p.aboutGu)}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-cream-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-[#6C5853] dark:text-[#C9B9B2]">{p.contactPerson}</span>
                    <div className="flex gap-2">
                      <a href={`tel:${p.contactPhone}`} className="btn-outline py-1.5 px-3 text-xs"><Phone className="h-3.5 w-3.5" /> {t('common.call', lang)}</a>
                      <a href={getWhatsAppUrl(p.whatsappNumber || p.contactPhone, `Jay Maa Umiya! Inquiry regarding matrimonial profile ${p.profileId} (${p.fullNameEn}) on Satapara Parivar.`)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-xl bg-forest-600 text-cream-50 font-semibold px-3 py-1.5 text-xs hover:bg-forest-700">
                        <MessageCircle className="h-3.5 w-3.5" /> {t('common.whatsapp', lang)}
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
