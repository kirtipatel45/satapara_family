import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowRight, MapPin, Phone, Search, Users } from 'lucide-react';
import { api } from '../services/api';
import type { RootState } from '../store';
import { pick, type Village } from '../types';
import { EmptyState, PageBanner, SkeletonCard } from '../components/UIHelpers';
import { t } from '../i18n/translations';

export const VillagesPage: React.FC = () => {
  const lang = useSelector((s: RootState) => s.prefs.lang);
  const [villages, setVillages] = useState<Village[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get('/villages', { params: { search } })
      .then((res) => setVillages(res.data.data))
      .finally(() => setLoading(false));
  }, [search]);

  return (
    <div>
      <PageBanner
        title={lang === 'gu' ? 'ગામ ડિરેક્ટરી' : 'Village Directory'}
        subtitle={lang === 'gu' ? 'વતન ગામ મુજબ સાતાપરા પરિવારો અને સંયોજકોની માહિતી' : 'Explore ancestral Satapara Parivar village chapters and coordinators across Gujarat.'}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-md mb-8 relative">
          <Search className="h-4 w-4 absolute left-3.5 top-3.5 text-[#8E7A74]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={lang === 'gu' ? 'ગામ અથવા જિલ્લો શોધો...' : 'Search village or district...'}
            className="input-heritage pl-10"
          />
        </div>

        {loading ? (
          <SkeletonCard count={6} />
        ) : villages.length === 0 ? (
          <EmptyState title={t('common.noResults', lang)} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {villages.map((v) => (
              <div key={v.id} className="card-heritage overflow-hidden flex flex-col">
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={v.imageUrl || 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=600&q=80'}
                    alt={v.nameEn}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 rounded-lg bg-maroon-900/80 text-gold-200 text-xs font-bold px-2.5 py-1">
                    {v.code} • {v.pincode}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-display text-xl font-bold text-maroon-800 dark:text-cream-50">
                    {pick(lang, v.nameEn, v.nameGu)}
                  </h3>
                  <p className="text-xs text-forest-600 dark:text-gold-300 font-medium flex items-center gap-1 mt-1">
                    <MapPin className="h-3.5 w-3.5" /> {pick(lang, v.talukaEn, v.talukaGu)}, {pick(lang, v.districtEn, v.districtGu)}
                  </p>
                  <p className="text-sm text-[#6C5853] dark:text-[#C9B9B2] mt-3 line-clamp-2 flex-1">
                    {pick(lang, v.descriptionEn, v.descriptionGu)}
                  </p>
                  {v.coordinatorName && (
                    <div className="mt-4 pt-3 border-t border-cream-200 dark:border-white/10 text-xs text-[#6C5853] dark:text-[#C9B9B2] flex items-center justify-between gap-2">
                      <span>{v.coordinatorName}</span>
                      <a href={`tel:${v.coordinatorPhone}`} className="inline-flex items-center gap-1 text-maroon-600 dark:text-gold-300 font-semibold">
                        <Phone className="h-3.5 w-3.5" /> {v.coordinatorPhone}
                      </a>
                    </div>
                  )}
                  <Link
                    to={`/families?villageId=${v.id}`}
                    className="mt-4 btn-outline w-full text-xs"
                  >
                    <Users className="h-4 w-4" />
                    {v.familyCount || 0} {t('common.families', lang)} • {v.memberCount || 0} {t('common.members', lang)}
                    <ArrowRight className="h-3.5 w-3.5 ml-auto" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
