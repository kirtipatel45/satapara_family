import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Calendar, CheckCircle2, Clock, MapPin, Users } from 'lucide-react';
import { api } from '../services/api';
import type { RootState } from '../store';
import { pick, type CommunityEvent } from '../types';
import { EmptyState, PageBanner, SkeletonCard } from '../components/UIHelpers';

export const EventsPage: React.FC = () => {
  const lang = useSelector((s: RootState) => s.prefs.lang);
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [rsvped, setRsvped] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/events').then((r) => setEvents(r.data.data)).finally(() => setLoading(false));
  }, []);

  const handleRsvp = async (id: string) => {
    const res = await api.post(`/events/${id}/rsvp`);
    setEvents((prev) => prev.map((e) => (e.id === id ? res.data.data : e)));
    setRsvped((prev) => [...prev, id]);
  };

  return (
    <div>
      <PageBanner
        title={lang === 'gu' ? 'આગામી કાર્યક્રમો' : 'Community Events'}
        subtitle={lang === 'gu' ? 'સ્નેહ મિલન, ક્રિકેટ ટુર્નામેન્ટ, બિઝનેસ સંમેલન અને સાંસ્કૃતિક મહોત્સવ.' : 'Join Sneh Milan, sports tournaments, health camps, and youth conclaves across villages.'}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {loading ? (
          <SkeletonCard count={3} />
        ) : events.length === 0 ? (
          <EmptyState title="No upcoming events" />
        ) : (
          <div className="space-y-6">
            {events.map((e) => {
              const done = rsvped.includes(e.id);
              return (
                <div key={e.id} className="card-heritage overflow-hidden grid md:grid-cols-12">
                  <div className="md:col-span-4 h-56 md:h-auto relative">
                    <img src={e.imageUrl} alt={e.titleEn} className="w-full h-full object-cover" />
                    <span className="absolute top-3 left-3 rounded-xl bg-maroon-800/90 text-gold-200 px-3 py-1.5 text-xs font-bold">
                      {e.eventDate}
                    </span>
                  </div>
                  <div className="md:col-span-8 p-6 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-gold-100 text-gold-700 dark:bg-gold-700/25 dark:text-gold-200">
                        {e.category.replace('_', ' ')}
                      </span>
                      <h3 className="font-display text-2xl font-bold text-maroon-800 dark:text-cream-50">
                        {pick(lang, e.titleEn, e.titleGu)}
                      </h3>
                      <p className="text-sm text-[#564346] dark:text-[#D1C3BC]">{pick(lang, e.descriptionEn, e.descriptionGu)}</p>
                      <div className="flex flex-wrap gap-4 text-xs text-[#6C5853] dark:text-[#C9B9B2] pt-2">
                        <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-maroon-600" /> {e.eventDate}</span>
                        <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-gold-600" /> {e.timeText}</span>
                        <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-forest-600" /> {pick(lang, e.venueEn, e.venueGu)}</span>
                        <span className="inline-flex items-center gap-1 font-semibold"><Users className="h-3.5 w-3.5 text-maroon-600" /> {e.registeredCount} / {e.expectedAttendees} RSVPs</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-4 pt-3 border-t border-cream-200 dark:border-white/10">
                      <span className="text-xs text-[#6C5853] dark:text-[#C9B9B2]">Organizer: {e.organizerName} ({e.contactPhone})</span>
                      <button onClick={() => handleRsvp(e.id)} disabled={done} className={done ? 'btn-outline text-xs border-forest-600 text-forest-600' : 'btn-maroon text-xs'}>
                        {done ? <><CheckCircle2 className="h-4 w-4" /> Confirmed</> : (lang === 'gu' ? 'હાજરી નોંધાવો (RSVP)' : 'Confirm RSVP')}
                      </button>
                    </div>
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
