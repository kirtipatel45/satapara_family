import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { X } from 'lucide-react';
import { api } from '../services/api';
import type { RootState } from '../store';
import { pick, type GalleryItem } from '../types';
import { PageBanner, SkeletonCard } from '../components/UIHelpers';

export const GalleryPage: React.FC = () => {
  const lang = useSelector((s: RootState) => s.prefs.lang);
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [category, setCategory] = useState('');
  const [active, setActive] = useState<GalleryItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get('/gallery', { params: { category } }).then((r) => setItems(r.data.data)).finally(() => setLoading(false));
  }, [category]);

  const cats = ['', 'sneh_milan', 'temple', 'education', 'cultural', 'youth', 'village'];

  return (
    <div>
      <PageBanner
        title={lang === 'gu' ? 'ફોટો ગેલેરી' : 'Community Gallery'}
        subtitle={lang === 'gu' ? 'સ્નેહ મિલન, ધાર્મિક પ્રસંગો અને સમાજની યાદગાર ક્ષણો.' : 'Cherished moments from Sneh Milan, temple aarti, youth summits, and village gatherings.'}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-wrap gap-2 mb-8">
          {cats.map((c) => (
            <button
              key={c || 'all'}
              onClick={() => setCategory(c)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize transition ${
                category === c ? 'bg-maroon-600 text-cream-50' : 'card-heritage text-maroon-700 dark:text-gold-200'
              }`}
            >
              {c ? c.replace('_', ' ') : 'All'}
            </button>
          ))}
        </div>

        {loading ? (
          <SkeletonCard count={6} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((g) => (
              <button
                key={g.id}
                onClick={() => setActive(g)}
                className="card-heritage overflow-hidden text-left group"
              >
                <div className="relative h-60 overflow-hidden">
                  <img src={g.imageUrl} alt={g.titleEn} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  <span className="absolute bottom-3 left-3 rounded-lg bg-maroon-900/80 text-gold-200 text-[11px] font-bold px-2.5 py-1">
                    {g.year} • {pick(lang, g.villageNameEn, g.villageNameGu)}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-display font-bold text-base text-maroon-800 dark:text-cream-50">{pick(lang, g.titleEn, g.titleGu)}</h3>
                  <p className="text-xs text-[#6C5853] dark:text-[#C9B9B2] mt-1">{pick(lang, g.captionEn, g.captionGu)}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {active && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={() => setActive(null)}>
          <div className="relative max-w-4xl w-full card-heritage overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setActive(null)} className="absolute top-3 right-3 h-9 w-9 rounded-full bg-black/60 text-white flex items-center justify-center">
              <X className="h-5 w-5" />
            </button>
            <img src={active.imageUrl} alt={active.titleEn} className="w-full max-h-[70vh] object-contain bg-black" />
            <div className="p-5">
              <h3 className="font-display text-xl font-bold text-maroon-800 dark:text-cream-50">{pick(lang, active.titleEn, active.titleGu)}</h3>
              <p className="text-sm text-[#6C5853] dark:text-[#C9B9B2] mt-1">{pick(lang, active.captionEn, active.captionGu)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
