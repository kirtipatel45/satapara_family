import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Building2, Globe, MapPin, MessageCircle, Phone, Search, Star } from 'lucide-react';
import { api, getWhatsAppUrl } from '../services/api';
import type { RootState } from '../store';
import { pick, type BusinessListing } from '../types';
import { EmptyState, PageBanner, SkeletonCard } from '../components/UIHelpers';
import { t } from '../i18n/translations';

export const BusinessDirectoryPage: React.FC = () => {
  const lang = useSelector((s: RootState) => s.prefs.lang);
  const [businesses, setBusinesses] = useState<BusinessListing[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get('/businesses', { params: { search, category } })
      .then((res) => setBusinesses(res.data.data))
      .finally(() => setLoading(false));
  }, [search, category]);

  const categories = ['', 'Agriculture', 'Real Estate', 'Healthcare', 'Textiles'];

  return (
    <div>
      <PageBanner
        badge={lang === 'gu' ? 'સહકાર અને સમૃદ્ધિ' : 'Support Parivar Entrepreneurs'}
        title={lang === 'gu' ? 'વ્યવસાય ડિરેક્ટરી' : 'Business Directory'}
        subtitle={lang === 'gu' ? 'સાતાપરા પરિવારના ઉદ્યોગો, વ્યવસાયો અને સેવાઓ સાથે સીધા જોડાઓ.' : 'Discover and support trusted businesses founded by Satapara Parivar entrepreneurs.'}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="card-heritage p-4 mb-8 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 absolute left-3.5 top-3.5 text-[#8E7A74]" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={lang === 'gu' ? 'વ્યવસાય, માલિક અથવા શહેર શોધો...' : 'Search business, owner, or city...'} className="input-heritage pl-10" />
          </div>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-heritage sm:w-56">
            <option value="">{lang === 'gu' ? 'બધી કેટેગરી' : 'All Categories'}</option>
            {categories.filter(Boolean).map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <SkeletonCard count={4} />
        ) : businesses.length === 0 ? (
          <EmptyState title={t('common.noResults', lang)} />
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {businesses.map((b) => (
              <div key={b.id} className="card-heritage p-6 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-maroon-600 to-forest-700 text-gold-200 flex items-center justify-center shrink-0">
                      <Building2 className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold text-maroon-800 dark:text-cream-50">
                        {pick(lang, b.businessNameEn, b.businessNameGu)}
                      </h3>
                      <p className="text-xs font-semibold text-forest-600 dark:text-gold-300">
                        {pick(lang, b.categoryEn, b.categoryGu)} {b.establishedYear ? `• Est. ${b.establishedYear}` : ''}
                      </p>
                    </div>
                  </div>
                  {b.isFeatured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-gold-100 text-gold-700 text-[10px] font-bold px-2.5 py-1">
                      <Star className="h-3 w-3 fill-gold-500 text-gold-500" /> Featured
                    </span>
                  )}
                </div>
                <p className="text-sm font-medium text-maroon-700 dark:text-gold-200">{pick(lang, b.taglineEn, b.taglineGu)}</p>
                <p className="text-sm text-[#6C5853] dark:text-[#C9B9B2] leading-relaxed">{pick(lang, b.descriptionEn, b.descriptionGu)}</p>
                <div className="text-xs text-[#6C5853] dark:text-[#C9B9B2] space-y-1">
                  <div className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-maroon-600" /> {pick(lang, b.addressEn, b.addressGu)}</div>
                  <div><strong>{lang === 'gu' ? 'માલિક:' : 'Owner:'}</strong> {pick(lang, b.ownerNameEn, b.ownerNameGu)} ({pick(lang, b.villageNameEn, b.villageNameGu)})</div>
                </div>
                <div className="mt-auto pt-3 border-t border-cream-200 dark:border-white/10 flex flex-wrap gap-2">
                  <a href={`tel:${b.phone}`} className="btn-maroon py-1.5 px-3.5 text-xs"><Phone className="h-3.5 w-3.5" /> {t('common.call', lang)}</a>
                  <a href={getWhatsAppUrl(b.whatsappNumber || b.phone, `Jay Maa Umiya! Contacting ${b.businessNameEn} via Satapara Parivar Business Directory.`)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-xl bg-forest-600 hover:bg-forest-700 text-cream-50 font-semibold px-3.5 py-1.5 text-xs">
                    <MessageCircle className="h-3.5 w-3.5" /> {t('common.whatsapp', lang)}
                  </a>
                  {b.website && (
                    <a href={b.website} target="_blank" rel="noreferrer" className="btn-outline py-1.5 px-3.5 text-xs">
                      <Globe className="h-3.5 w-3.5" /> Website
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
