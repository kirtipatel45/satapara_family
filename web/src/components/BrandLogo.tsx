import React from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { t } from '../i18n/translations';

export const BrandLogo: React.FC<{ light?: boolean; compact?: boolean }> = ({ light = false, compact = false }) => {
  const lang = useSelector((s: RootState) => s.prefs.lang);
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative h-10 w-10 rounded-xl bg-gradient-to-br from-maroon-600 to-maroon-800 border border-gold-400/70 flex items-center justify-center shadow-gold shrink-0">
        <span className="font-display font-bold text-gold-200 text-lg leading-none">SP</span>
        <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full bg-gold-500 border-2 border-cream-50 dark:border-maroon-900" />
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className={`font-display font-bold tracking-wide text-base sm:text-lg ${light ? 'text-cream-50' : 'text-maroon-700 dark:text-gold-200'}`}>
            {t('brand', lang)}
          </div>
          <div className={`text-[10px] sm:text-[11px] font-medium ${light ? 'text-gold-200/90' : 'text-forest-600 dark:text-gold-400/90'}`}>
            {t('subtitle', lang)}
          </div>
        </div>
      )}
    </div>
  );
};
