import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface CookieBannerProps {
  onOpenPrivacy: () => void;
}

const CONSENT_KEY = 'kasoto_cookie_consent';

const loadAnalyticsIfConfigured = () => {
  const env = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
  const gaId = env?.VITE_GA_MEASUREMENT_ID;
  if (!gaId || typeof window === 'undefined') return;
  if (document.getElementById('kasoto-ga-script')) return;

  const script = document.createElement('script');
  script.id = 'kasoto-ga-script';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
  document.head.appendChild(script);

  const w = window as unknown as {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  };
  w.dataLayer = w.dataLayer || [];
  w.gtag = (...args: unknown[]) => {
    w.dataLayer?.push(args);
  };
  w.gtag('js', new Date());
  w.gtag('config', gaId, { anonymize_ip: true });
};

export const CookieBanner: React.FC<CookieBannerProps> = ({ onOpenPrivacy }) => {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_KEY);
      if (saved === 'accepted') {
        loadAnalyticsIfConfigured();
        return;
      }
      if (saved === 'essential') {
        return;
      }
    } catch {
      return;
    }

    const timer = window.setTimeout(() => setVisible(true), 2000);
    return () => window.clearTimeout(timer);
  }, []);

  const handleChoice = (choice: 'accepted' | 'essential') => {
    try {
      localStorage.setItem(CONSENT_KEY, choice);
    } catch {
      // ignore storage errors
    }
    if (choice === 'accepted') {
      loadAnalyticsIfConfigured();
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      role="dialog"
      aria-label={t('ქუქი-ფაილების პარამეტრები', 'Cookie preferences')}
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm z-40 bg-white border border-slate-200 rounded-2xl shadow-lg p-4 text-xs text-slate-600"
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <p className="font-semibold text-slate-900">
          {t('ქუქი-ფაილები და მეხსიერება', 'Cookies & Storage')}
        </p>
        <button
          type="button"
          onClick={() => handleChoice('essential')}
          className="text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
          aria-label={t('დახურვა', 'Close')}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="leading-relaxed mb-3.5">
        {t(
          'საიტი იყენებს აუცილებელ მეხსიერებას კალათისა და ენის შესანახად.',
          'We use essential storage to keep your bag, wishlist, and language preference.'
        )}{' '}
        <button
          type="button"
          onClick={onOpenPrivacy}
          className="text-slate-900 underline underline-offset-2 hover:text-[#b91c34] cursor-pointer"
        >
          {t('კონფიდენციალურობა', 'Privacy Policy')}
        </button>
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => handleChoice('essential')}
          className="flex-1 py-2 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium transition-colors cursor-pointer whitespace-nowrap"
        >
          {t('მხოლოდ აუცილებელი', 'Essential only')}
        </button>
        <button
          type="button"
          onClick={() => handleChoice('accepted')}
          className="flex-1 py-2 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium transition-colors cursor-pointer whitespace-nowrap"
        >
          {t('თანხმობა', 'Accept')}
        </button>
      </div>
    </aside>
  );
};
