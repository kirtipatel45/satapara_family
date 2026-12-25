import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Droplets, MapPin, MessageCircle, Phone, Search } from 'lucide-react';
import { api, getWhatsAppUrl } from '../services/api';
import type { RootState } from '../store';
import { pick, type BloodDonor, type Village } from '../types';
import { EmptyState, PageBanner, SkeletonCard } from '../components/UIHelpers';
import { t } from '../i18n/translations';

const GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const BloodDonorsPage: React.FC = () => {
  const lang = useSelector((s: RootState) => s.prefs.lang);
  const [donors, setDonors] = useState<BloodDonor[]>([]);
  const [villages, setVillages] = useState<Village[]>([]);
  const [bloodGroup, setBloodGroup] = useState('');
  const [villageId, setVillageId] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/villages').then((r) => setVillages(r.data.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get('/blood-donors', { params: { bloodGroup, villageId, search } })
      .then((res) => setDonors(res.data.data))
      .finally(() => setLoading(false));
  }, [bloodGroup, villageId, search]);

  return (
    <div>
      <PageBanner
        badge={lang === 'gu' ? 'રક્તદાન મહાદાન' : 'Life-Saving Emergency Directory'}
        title={lang === 'gu' ? 'રક્તદાતા ડિરેક્ટરી' : 'Blood Donor Directory'}
        subtitle={lang === 'gu' ? 'તાત્કાલિક રક્તની જરૂરિયાત સમયે બ્લડ ગ્રુપ અને ગામ મુજબ ઉપલબ્ધ રક્તદાતાઓનો સંપર્ક કરો.' : 'Instantly find and contact verified Satapara Parivar blood donors by blood group and village.'}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {/* Blood Group Quick Chips */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setBloodGroup('')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition ${
              !bloodGroup ? 'bg-rose-700 text-white shadow' : 'card-heritage text-rose-700 dark:text-rose-200'
            }`}
          >
            {lang === 'gu' ? 'બધા ગ્રુપ' : 'All Groups'}
          </button>
          {GROUPS.map((g) => (
            <button
              key={g}
              onClick={() => setBloodGroup(g)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition inline-flex items-center gap-1 ${
                bloodGroup === g ? 'bg-rose-700 text-white shadow' : 'card-heritage text-rose-700 dark:text-rose-200 hover:bg-rose-50'
              }`}
            >
              <Droplets className="h-3.5 w-3.5" /> {g}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-3 max-w-2xl">
          <div className="relative">
            <Search className="h-4 w-4 absolute left-3.5 top-3.5 text-[#8E7A74]" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('common.search', lang)} className="input-heritage pl-10" />
          </div>
          <select value={villageId} onChange={(e) => setVillageId(e.target.value)} className="input-heritage">
            <option value="">{t('common.allVillages', lang)}</option>
            {villages.map((v) => (
              <option key={v.id} value={v.id}>{pick(lang, v.nameEn, v.nameGu)}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <SkeletonCard count={6} />
        ) : donors.length === 0 ? (
          <EmptyState title={t('common.noResults', lang)} />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {donors.map((d) => (
              <div key={d.id} className="card-heritage p-5 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="h-14 w-14 rounded-2xl bg-rose-700 text-white font-display font-bold text-xl flex items-center justify-center shadow">
                    {d.bloodGroup}
                  </div>
                  <span className={`rounded-full text-[11px] font-bold px-3 py-1 ${d.isAvailable ? 'bg-forest-50 text-forest-700 dark:bg-forest-800/50 dark:text-emerald-200' : 'bg-cream-200 text-[#6C5853]'}`}>
                    {d.isAvailable ? (lang === 'gu' ? 'ઉપલબ્ધ' : 'Available') : 'Unavailable'}
                  </span>
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg text-maroon-800 dark:text-cream-50">
                    {pick(lang, d.fullNameEn, d.fullNameGu)}
                  </h3>
                  <p className="text-xs text-[#6C5853] dark:text-[#C9B9B2] mt-1 flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-maroon-600" /> {pick(lang, d.villageNameEn, d.villageNameGu)} ({pick(lang, d.cityEn, d.cityGu)})
                  </p>
                  <p className="text-xs text-[#6C5853] dark:text-[#C9B9B2] mt-0.5">
                    {d.age} yrs • {d.totalDonations} donations {d.lastDonationDate ? `• Last: ${d.lastDonationDate}` : ''}
                  </p>
                </div>
                <div className="mt-auto pt-3 border-t border-cream-200 dark:border-white/10 flex gap-2">
                  <a href={`tel:${d.phone}`} className="btn-maroon flex-1 py-2 text-xs"><Phone className="h-3.5 w-3.5" /> {t('common.call', lang)}</a>
                  <a href={getWhatsAppUrl(d.whatsappNumber || d.phone, `URGENT: Looking for ${d.bloodGroup} blood donor. Reaching out via Satapara Parivar Blood Donor Directory.`)} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-1.5 flex-1 rounded-xl bg-forest-600 hover:bg-forest-700 text-cream-50 font-semibold py-2 text-xs">
                    <MessageCircle className="h-3.5 w-3.5" /> {t('common.whatsapp', lang)}
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
