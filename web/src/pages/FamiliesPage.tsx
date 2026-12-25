import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { MapPin, Phone, Search, ShieldCheck, Users } from 'lucide-react';
import { api } from '../services/api';
import type { RootState } from '../store';
import { pick, type Family, type Village } from '../types';
import { EmptyState, PageBanner, Pagination, SkeletonCard } from '../components/UIHelpers';
import { t } from '../i18n/translations';

export const FamiliesPage: React.FC = () => {
  const lang = useSelector((s: RootState) => s.prefs.lang);
  const [params, setParams] = useSearchParams();
  const [families, setFamilies] = useState<Family[]>([]);
  const [villages, setVillages] = useState<Village[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [villageId, setVillageId] = useState(params.get('villageId') || '');
  const [size, setSize] = useState('');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    api.get('/villages').then((r) => setVillages(r.data.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get('/families', { params: { search, villageId, size, sort, page, limit: 9 } })
      .then((res) => {
        setFamilies(res.data.data.items);
        setTotalPages(res.data.data.pagination.totalPages);
      })
      .finally(() => setLoading(false));
  }, [search, villageId, size, sort, page]);

  const handleVillageChange = (val: string) => {
    setVillageId(val);
    setPage(1);
    if (val) setParams({ villageId: val });
    else setParams({});
  };

  return (
    <div>
      <PageBanner
        title={lang === 'gu' ? 'પરિવાર ડિરેક્ટરી' : 'Family Directory'}
        subtitle={lang === 'gu' ? 'મોભીનું નામ, અટક, ગામ અથવા પરિવાર ID દ્વારા શોધો' : 'Search verified Satapara families by head name, surname, village, family ID, or size.'}
        right={
          <Link to="/register" className="btn-gold">
            {t('nav.register', lang)}
          </Link>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Filter Bar */}
        <div className="card-heritage p-4 sm:p-5 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 absolute left-3.5 top-3.5 text-[#8E7A74]" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={lang === 'gu' ? 'નામ, ગામ, ID શોધો...' : 'Search head, surname, city, ID...'}
              className="input-heritage pl-10"
            />
          </div>
          <select value={villageId} onChange={(e) => handleVillageChange(e.target.value)} className="input-heritage">
            <option value="">{t('common.allVillages', lang)}</option>
            {villages.map((v) => (
              <option key={v.id} value={v.id}>
                {pick(lang, v.nameEn, v.nameGu)}
              </option>
            ))}
          </select>
          <select
            value={size}
            onChange={(e) => {
              setSize(e.target.value);
              setPage(1);
            }}
            className="input-heritage"
          >
            <option value="">{lang === 'gu' ? 'બધા કદના પરિવાર' : 'Any Family Size'}</option>
            <option value="small">{lang === 'gu' ? 'નાનો (૧–૩ સભ્યો)' : 'Small (1–3 members)'}</option>
            <option value="medium">{lang === 'gu' ? 'મધ્યમ (૪–૬ સભ્યો)' : 'Medium (4–6 members)'}</option>
            <option value="large">{lang === 'gu' ? 'સંયુક્ત/મોટો (૭+ સભ્યો)' : 'Large / Joint (7+ members)'}</option>
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="input-heritage">
            <option value="newest">{lang === 'gu' ? 'નવા નોંધાયેલા' : 'Newest First'}</option>
            <option value="name">{lang === 'gu' ? 'નામ (A-Z)' : 'Name (A–Z)'}</option>
            <option value="village">{lang === 'gu' ? 'ગામ મુજબ' : 'By Village'}</option>
            <option value="size_desc">{lang === 'gu' ? 'મોટા પરિવાર પહેલા' : 'Largest Family First'}</option>
          </select>
        </div>

        {loading ? (
          <SkeletonCard count={6} />
        ) : families.length === 0 ? (
          <EmptyState title={t('common.noResults', lang)} subtitle={lang === 'gu' ? 'ફિલ્ટર બદલીને ફરી પ્રયાસ કરો' : 'Try adjusting your search or village filter.'} />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {families.map((f) => (
                <Link key={f.id} to={`/families/${f.familyId}`} className="card-heritage overflow-hidden group flex flex-col">
                  <div className="relative h-48 overflow-hidden bg-maroon-50">
                    <img
                      src={f.photoUrl || 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=700&q=80'}
                      alt={f.familyNameEn}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute top-3 left-3 rounded-lg bg-maroon-900/80 text-gold-200 text-xs font-bold px-2.5 py-1">
                      {f.familyId}
                    </div>
                    <div className="absolute top-3 right-3 rounded-full bg-forest-600 text-cream-50 text-[11px] font-semibold px-2.5 py-1 inline-flex items-center gap-1">
                      <ShieldCheck className="h-3 w-3" /> {t('common.verified', lang)}
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="font-display font-bold text-xl text-maroon-800 dark:text-cream-50 group-hover:text-maroon-600">
                      {pick(lang, f.headNameEn, f.headNameGu)}
                    </h3>
                    <p className="text-xs text-[#6C5853] dark:text-[#C9B9B2] mt-1">
                      {pick(lang, f.currentCityEn, f.currentCityGu)} • {f.gotra || 'Kashyap'}
                    </p>
                    <div className="mt-4 pt-3 border-t border-cream-200 dark:border-white/10 flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 font-medium text-maroon-700 dark:text-gold-300">
                        <MapPin className="h-3.5 w-3.5" /> {pick(lang, f.villageNameEn, f.villageNameGu)}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-forest-600 dark:text-emerald-300">
                        <Users className="h-3.5 w-3.5" /> {f.memberCount} {t('common.members', lang)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#6C5853] dark:text-[#C9B9B2]">
                        <Phone className="h-3.5 w-3.5" /> {f.primaryPhone}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            <Pagination page={page} totalPages={totalPages} onChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
};
