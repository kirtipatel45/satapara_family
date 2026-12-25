import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Award, Briefcase, Calendar, GraduationCap, MapPin, Phone, Users } from 'lucide-react';
import { api } from '../services/api';
import type { RootState } from '../store';
import { pick, type EducationCareer } from '../types';
import { EmptyState, PageBanner, SkeletonCard } from '../components/UIHelpers';

export const EducationCareerPage: React.FC = () => {
  const lang = useSelector((s: RootState) => s.prefs.lang);
  const [items, setItems] = useState<EducationCareer[]>([]);
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get('/education', { params: { category } })
      .then((res) => setItems(res.data.data))
      .finally(() => setLoading(false));
  }, [category]);

  const tabs = [
    { id: '', labelEn: 'All', labelGu: 'બધું' },
    { id: 'scholarship', labelEn: 'Scholarships', labelGu: 'શિષ્યવૃત્તિ' },
    { id: 'job', labelEn: 'Jobs', labelGu: 'નોકરી' },
    { id: 'mentorship', labelEn: 'Mentorship', labelGu: 'માર્ગદર્શન' },
    { id: 'achievement', labelEn: 'Achievements', labelGu: 'સિદ્ધિઓ' },
  ];

  const iconFor = (cat: string) => {
    if (cat === 'job') return Briefcase;
    if (cat === 'achievement') return Award;
    if (cat === 'mentorship') return Users;
    return GraduationCap;
  };

  return (
    <div>
      <PageBanner
        badge={lang === 'gu' ? 'યુવા સશક્તિકરણ' : 'Youth Empowerment'}
        title={lang === 'gu' ? 'શિક્ષણ અને કારકિર્દી' : 'Education & Career'}
        subtitle={lang === 'gu' ? 'શિષ્યવૃત્તિ, રોજગાર તકો, માર્ગદર્શન અને તેજસ્વી સિદ્ધિઓ.' : 'Scholarships, career opportunities, mentorship circles, and proud community achievements.'}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-wrap gap-2 mb-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setCategory(tab.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                category === tab.id
                  ? 'bg-maroon-600 text-cream-50 shadow-sm'
                  : 'bg-cream-50 dark:bg-white/5 border border-cream-300 dark:border-white/10 text-maroon-700 dark:text-gold-200 hover:bg-cream-200/70'
              }`}
            >
              {lang === 'gu' ? tab.labelGu : tab.labelEn}
            </button>
          ))}
        </div>

        {loading ? (
          <SkeletonCard count={4} />
        ) : items.length === 0 ? (
          <EmptyState title="No listings found" />
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {items.map((item) => {
              const Icon = iconFor(item.category);
              return (
                <div key={item.id} className="card-heritage p-6 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <span className="h-11 w-11 rounded-2xl bg-forest-50 dark:bg-forest-800/50 text-forest-600 dark:text-emerald-200 flex items-center justify-center shrink-0">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-[11px] font-bold uppercase px-2.5 py-1 rounded-full bg-gold-100 dark:bg-gold-700/25 text-gold-700 dark:text-gold-200">
                      {item.category}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-maroon-800 dark:text-cream-50">
                    {pick(lang, item.titleEn, item.titleGu)}
                  </h3>
                  <p className="text-xs font-semibold text-forest-600 dark:text-gold-300">
                    {pick(lang, item.organizationEn, item.organizationGu)}
                  </p>
                  <p className="text-sm text-[#564346] dark:text-[#D1C3BC] leading-relaxed">
                    {pick(lang, item.descriptionEn, item.descriptionGu)}
                  </p>
                  {item.eligibilityEn && (
                    <div className="p-3 rounded-xl bg-cream-100 dark:bg-white/5 text-xs text-[#6C5853] dark:text-[#C9B9B2]">
                      <strong>{lang === 'gu' ? 'લાયકાત:' : 'Eligibility:'}</strong> {pick(lang, item.eligibilityEn, item.eligibilityGu)}
                    </div>
                  )}
                  <div className="mt-auto pt-3 border-t border-cream-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6C5853] dark:text-[#C9B9B2]">
                    <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-maroon-600" /> {pick(lang, item.locationEn, item.locationGu) || 'Gujarat'}</span>
                    {item.deadline && <span className="inline-flex items-center gap-1 text-rose-600 font-semibold"><Calendar className="h-3.5 w-3.5" /> Deadline: {item.deadline}</span>}
                    {item.contactPhone && <a href={`tel:${item.contactPhone}`} className="inline-flex items-center gap-1 font-semibold text-maroon-700 dark:text-gold-300"><Phone className="h-3.5 w-3.5" /> {item.contactName}</a>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
