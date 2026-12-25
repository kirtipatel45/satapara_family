import React from 'react';
import { useSelector } from 'react-redux';
import { Award, BookOpen, HeartHandshake, ShieldCheck, Users } from 'lucide-react';
import type { RootState } from '../store';
import { PageBanner } from '../components/UIHelpers';
import { t } from '../i18n/translations';

export const AboutPage: React.FC = () => {
  const lang = useSelector((s: RootState) => s.prefs.lang);
  const pillars = [
    { icon: Users, titleEn: 'Unity Across Villages', titleGu: 'ગામો વચ્ચે એકતા', descEn: 'Connecting every Satapara household from Mehsana, Unjha, Visnagar, Kadi, Patan, Ahmedabad, and Surat to global chapters.', descGu: 'ઊંઝા, મહેસાણા, વિસનગર, કડી, પાટણ, અમદાવાદ, સુરત અને વિદેશના દરેક પરિવારને જોડતું મંચ.' },
    { icon: BookOpen, titleEn: 'Education & Excellence', titleGu: 'શિક્ષણ અને તેજસ્વીતા', descEn: 'Scholarships, career mentorship, UPSC/GPSC guidance, and celebrating meritorious students every year.', descGu: 'શિષ્યવૃત્તિ, કારકિર્દી માર્ગદર્શન અને તેજસ્વી વિદ્યાર્થીઓનું વાર્ષિક સન્માન.' },
    { icon: HeartHandshake, titleEn: 'Cultural Heritage', titleGu: 'સાંસ્કૃતિક વારસો', descEn: 'Preserving Kadva Patidar values, Maa Umiya devotion, and multi-generational family trees.', descGu: 'મા ઉમિયા પ્રત્યેની શ્રદ્ધા, કડવા પાટીદાર સંસ્કાર અને ડિજિટલ વંશવૃક્ષનું જતન.' },
    { icon: ShieldCheck, titleEn: 'Verified Trust', titleGu: 'પ્રમાણિત વિશ્વાસ', descEn: 'Mobile OTP verification, duplicate prevention, and Super Admin approval protect community privacy.', descGu: 'મોબાઇલ OTP અને એડમિન ચકાસણી દ્વારા સુરક્ષિત અને વિશ્વસનીય માહિતી.' },
  ];

  return (
    <div>
      <PageBanner
        badge={t('home.badge', lang)}
        title={lang === 'gu' ? 'સાતાપરા પરિવાર પરિચય' : 'About Satapara Parivar'}
        subtitle={`“${t('tagline', lang)}”`}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-display text-3xl font-bold text-maroon-800 dark:text-gold-100">
              {lang === 'gu' ? 'આપણો ઇતિહાસ અને ધ્યેય' : 'Our Heritage & Vision'}
            </h2>
            <p className="text-[#564346] dark:text-[#D1C3BC] leading-relaxed">
              {lang === 'gu'
                ? 'કડવા પાટીદાર સમાજના ગૌરવશાળી સાતાપરા પરિવારની મૂળ ભાવના પરસ્પર સહકાર, શિક્ષણ, ઉદ્યોગસાહસિકતા અને વડીલો પ્રત્યેના આદરમાં રહેલી છે. સમયની સાથે વિશ્વભરમાં વસેલા પરિવારોને એક ડિજિટલ છત્ર નીચે લાવવા માટે આ પ્લેટફોર્મ બનાવવામાં આવ્યું છે.'
                : 'For generations, Satapara families of the Kadva Patidar community have stood for hard work, philanthropy, education, and devotion to Kuldevi Maa Umiya. This unified digital network safeguards our ancestry while empowering youth, entrepreneurs, and families in real time.'}
            </p>
            <div className="p-5 rounded-2xl bg-forest-50 dark:bg-forest-800/30 border border-forest-600/20 flex items-start gap-3">
              <Award className="h-6 w-6 text-forest-600 dark:text-gold-300 shrink-0 mt-0.5" />
              <div className="text-sm text-[#2E423C] dark:text-[#D6E6E0]">
                <strong>{lang === 'gu' ? 'સમાજનું વિઝન:' : 'Vision Statement:'}</strong>{' '}
                {lang === 'gu'
                  ? 'એક એવો સશક્ત અને સુશિક્ષિત સમાજ જ્યાં દરેક પરિવારને જરૂરિયાત સમયે સાથ, માર્ગદર્શન અને ગૌરવ પ્રાપ્ત થાય.'
                  : 'A connected, educated, and compassionate Satapara Parivar where every member is supported in health, career, matrimony, and community growth.'}
              </div>
            </div>
          </div>
          <div className="lg:col-span-6">
            <img
              src="https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=900&q=80"
              alt="Maa Umiya Heritage"
              className="rounded-3xl shadow-heritage border border-gold-300/40 w-full h-80 object-cover"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((p) => (
            <div key={p.titleEn} className="card-heritage p-6 space-y-3">
              <div className="h-12 w-12 rounded-2xl bg-maroon-50 dark:bg-maroon-900/40 text-maroon-600 dark:text-gold-300 flex items-center justify-center">
                <p.icon className="h-6 w-6" />
              </div>
              <h3 className="font-display font-bold text-lg text-maroon-800 dark:text-cream-50">
                {lang === 'gu' ? p.titleGu : p.titleEn}
              </h3>
              <p className="text-sm text-[#6C5853] dark:text-[#C9B9B2] leading-relaxed">
                {lang === 'gu' ? p.descGu : p.descEn}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
