import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const InstallAppBanner: React.FC = () => {
  const lang = useSelector((s: RootState) => s.prefs.lang);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    if (isStandalone) return;

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);

    const ua = window.navigator.userAgent.toLowerCase();
    const isIos = /iphone|ipad|ipod/.test(ua);
    const isSafari = /safari/.test(ua) && !/chrome/.test(ua);
    if (isIos && isSafari) setShowIosHint(true);

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (dismissed || (!deferredPrompt && !showIosHint)) return null;

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') setDeferredPrompt(null);
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-50 rounded-2xl bg-maroon-800 border border-gold-400/60 text-cream-50 shadow-2xl p-4 flex items-center gap-3">
      <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-maroon-600 to-maroon-900 border border-gold-400 flex items-center justify-center font-display font-bold text-gold-200 shrink-0">
        SP
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-display font-bold text-sm leading-tight">
          {lang === 'gu' ? 'સાતાપરા પરિવાર એપ ઇન્સ્ટોલ કરો' : 'Install Satapara Parivar App'}
        </div>
        <div className="text-[11px] text-gold-200/90 mt-0.5 leading-snug">
          {deferredPrompt
            ? lang === 'gu'
              ? 'તમારા ફોનમાં એપની જેમ ઝડપથી વાપરો.'
              : 'Add to your home screen for one-tap access.'
            : lang === 'gu'
            ? 'Safari Share → "Add to Home Screen" દબાવો.'
            : 'Tap Share → "Add to Home Screen" in Safari.'}
        </div>
      </div>
      {deferredPrompt && (
        <button onClick={handleInstall} className="btn-gold px-3 py-1.5 text-xs shrink-0">
          <Download className="h-3.5 w-3.5" /> {lang === 'gu' ? 'ઇન્સ્ટોલ' : 'Install'}
        </button>
      )}
      <button onClick={() => setDismissed(true)} className="text-cream-200/70 hover:text-white shrink-0" aria-label="Dismiss">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};
