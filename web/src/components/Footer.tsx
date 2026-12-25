import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Heart, Mail, MapPin, Phone } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import type { RootState } from '../store';
import { t } from '../i18n/translations';

export const Footer: React.FC = () => {
  const lang = useSelector((s: RootState) => s.prefs.lang);
  return (
    <footer className="bg-maroon-900 text-cream-100 mt-20">
      <div className="h-1 bg-gradient-to-r from-gold-600 via-gold-300 to-gold-600" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4">
          <BrandLogo light />
          <p className="text-sm text-cream-200/80 leading-relaxed">
            "{t('tagline', lang)}"
          </p>
          <p className="text-xs text-cream-200/65 leading-relaxed">
            {lang === 'gu'
              ? 'મા ઉમિયાના આશીર્વાદથી વિશ્વભરમાં વસેલા સાતાપરા પરિવારોને ડિજિટલ માધ્યમથી જોડવાનો વિશ્વસનીય પ્રયાસ.'
              : 'Dedicated to uniting every Satapara family of the Kadva Patidar community with dignity, heritage, and modern technology.'}
          </p>
        </div>

        <div>
          <h4 className="font-display font-semibold text-gold-300 mb-4">
            {lang === 'gu' ? 'ડિરેક્ટરી' : 'Directories'}
          </h4>
          <ul className="space-y-2.5 text-sm text-cream-200/80">
            <li><Link to="/families" className="hover:text-gold-200 transition">{t('nav.families', lang)}</Link></li>
            <li><Link to="/villages" className="hover:text-gold-200 transition">{t('nav.villages', lang)}</Link></li>
            <li><Link to="/family-tree" className="hover:text-gold-200 transition">{t('nav.tree', lang)}</Link></li>
            <li><Link to="/matrimonial" className="hover:text-gold-200 transition">{t('nav.matrimonial', lang)}</Link></li>
            <li><Link to="/businesses" className="hover:text-gold-200 transition">{t('nav.business', lang)}</Link></li>
            <li><Link to="/blood-donors" className="hover:text-gold-200 transition">{t('nav.blood', lang)}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display font-semibold text-gold-300 mb-4">
            {lang === 'gu' ? 'સમાજ માહિતી' : 'Community'}
          </h4>
          <ul className="space-y-2.5 text-sm text-cream-200/80">
            <li><Link to="/about" className="hover:text-gold-200 transition">{t('nav.about', lang)}</Link></li>
            <li><Link to="/education" className="hover:text-gold-200 transition">{t('nav.education', lang)}</Link></li>
            <li><Link to="/news" className="hover:text-gold-200 transition">{t('nav.news', lang)}</Link></li>
            <li><Link to="/events" className="hover:text-gold-200 transition">{t('nav.events', lang)}</Link></li>
            <li><Link to="/gallery" className="hover:text-gold-200 transition">{t('nav.gallery', lang)}</Link></li>
            <li><Link to="/contact" className="hover:text-gold-200 transition">{t('nav.contact', lang)}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display font-semibold text-gold-300 mb-4">
            {lang === 'gu' ? 'સંપર્ક કાર્યાલય' : 'Central Office'}
          </h4>
          <ul className="space-y-3 text-sm text-cream-200/80">
            <li className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-gold-400 mt-0.5 shrink-0" />
              <span>Umiya Dham Road, Unjha, District Mehsana, Gujarat 384170</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-gold-400 shrink-0" />
              <span>+91 98250 11001</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-gold-400 shrink-0" />
              <span>office@sataparaparivar.in</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 px-4 text-center text-xs text-cream-200/65">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} SATAPARA PARIVAR – Kadva Patidar Digital Family Network</span>
          <span className="inline-flex items-center gap-1">
            Crafted with <Heart className="h-3.5 w-3.5 text-gold-400 fill-gold-400" /> for Maa Umiya's Parivar
          </span>
        </div>
      </div>
    </footer>
  );
};
