import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { api } from '../services/api';
import type { RootState } from '../store';
import { PageBanner } from '../components/UIHelpers';

export const ContactPage: React.FC = () => {
  const lang = useSelector((s: RootState) => s.prefs.lang);
  const [form, setForm] = useState({ name: '', phone: '', email: '', village: '', subject: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle');
  const [err, setErr] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    setErr('');
    try {
      await api.post('/contact', form);
      setStatus('done');
      setForm({ name: '', phone: '', email: '', village: '', subject: '', message: '' });
    } catch (error: unknown) {
      setStatus('error');
      setErr((error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Submission failed');
    }
  };

  return (
    <div>
      <PageBanner
        title={lang === 'gu' ? 'અમારો સંપર્ક કરો' : 'Contact Satapara Parivar'}
        subtitle={lang === 'gu' ? 'નોંધણી સહાય, માહિતી સુધારા અથવા સૂચન માટે અમને સંદેશ મોકલો.' : 'Reach out for family verification, directory updates, sponsorship, or feedback.'}
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <div className="card-heritage p-6 space-y-5">
            <h3 className="font-display text-2xl font-bold text-maroon-800 dark:text-gold-100">
              {lang === 'gu' ? 'મધ્યસ્થ કાર્યાલય' : 'Parivar Office'}
            </h3>
            <div className="space-y-4 text-sm text-[#564346] dark:text-[#D1C3BC]">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-maroon-600 shrink-0 mt-0.5" />
                <span>Umiya Dham Road, Unjha, District Mehsana, Gujarat – 384170</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-forest-600 shrink-0" />
                <span>+91 98250 11001</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-gold-600 shrink-0" />
                <span>office@sataparaparivar.in</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="card-heritage p-6 sm:p-8 space-y-4">
            <h3 className="font-display text-2xl font-bold text-maroon-800 dark:text-cream-50">
              {lang === 'gu' ? 'સંદેશ મોકલો' : 'Send a Message'}
            </h3>
            {status === 'done' && (
              <div className="p-4 rounded-xl bg-forest-50 text-forest-700 text-sm font-medium flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5" /> Your message has been received. Our office team will contact you shortly!
              </div>
            )}
            {status === 'error' && (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-sm">{err}</div>
            )}
            <div className="grid sm:grid-cols-2 gap-4">
              <input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-heritage" />
              <input required placeholder="Mobile Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-heritage" />
              <input type="email" placeholder="Email (optional)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-heritage" />
              <input placeholder="Native Village" value={form.village} onChange={(e) => setForm({ ...form, village: e.target.value })} className="input-heritage" />
            </div>
            <input required placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="input-heritage" />
            <textarea required rows={4} placeholder="Write your message..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="input-heritage" />
            <button type="submit" disabled={status === 'submitting'} className="btn-maroon">
              <Send className="h-4 w-4" /> {status === 'submitting' ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
