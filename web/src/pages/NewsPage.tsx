import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Calendar, Eye, Newspaper } from 'lucide-react';
import { api } from '../services/api';
import type { RootState } from '../store';
import { pick, type NewsArticle } from '../types';
import { EmptyState, PageBanner, SkeletonCard } from '../components/UIHelpers';

export const NewsPage: React.FC = () => {
  const lang = useSelector((s: RootState) => s.prefs.lang);
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/news').then((r) => setArticles(r.data.data)).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageBanner
        title={lang === 'gu' ? 'સમાજ સમાચાર' : 'Community News'}
        subtitle={lang === 'gu' ? 'સાતાપરા પરિવારની તાજી જાહેરાતો, સિદ્ધિઓ અને પ્રવૃત્તિઓ.' : 'Latest announcements, achievements, and cultural updates from Satapara Parivar.'}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {loading ? (
          <SkeletonCard count={3} />
        ) : articles.length === 0 ? (
          <EmptyState title="No news published yet" />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((a) => (
              <article key={a.id} className="card-heritage overflow-hidden flex flex-col">
                <img src={a.imageUrl} alt={a.titleEn} className="w-full h-48 object-cover" />
                <div className="p-5 flex-1 flex flex-col gap-3">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="inline-flex items-center gap-1 font-bold uppercase text-forest-600 dark:text-gold-300">
                      <Newspaper className="h-3.5 w-3.5" /> {a.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#8E7A74]">
                      <Eye className="h-3.5 w-3.5" /> {a.views}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-maroon-800 dark:text-cream-50">
                    {pick(lang, a.titleEn, a.titleGu)}
                  </h3>
                  <p className="text-sm text-[#564346] dark:text-[#D1C3BC] leading-relaxed">
                    {pick(lang, a.contentEn, a.contentGu)}
                  </p>
                  <div className="mt-auto pt-3 border-t border-cream-200 dark:border-white/10 flex items-center justify-between text-xs text-[#8E7A74]">
                    <span>{a.authorName}</span>
                    <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {a.publishedAt.slice(0, 10)}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
