import React from 'react';
import { Instagram, Gift, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface CustomFigureRequestBannerProps {
  className?: string;
}

export const CustomFigureRequestBanner: React.FC<CustomFigureRequestBannerProps> = ({ className = '' }) => {
  const { t } = useLanguage();

  return (
    <section className={`relative rounded-3xl bg-white border border-emerald-900/15 hover:border-[#14532d]/50 p-6 sm:p-8 overflow-hidden shadow-xs transition-all ${className}`}>
      {/* Soft Holiday Ambient Accents */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-50/80 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute -bottom-10 left-10 w-60 h-60 bg-amber-50/90 rounded-full blur-2xl -z-10 pointer-events-none" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
        <div className="max-w-xl space-y-2.5">
          <div className="inline-flex items-center gap-2 text-[#14532d] text-[11px] font-mono font-bold tracking-wider uppercase">
            <Gift className="w-3.5 h-3.5 text-[#c81e3a]" />
            <span>{t('საახალწლო პერსონალური შეკვეთა · KASOTO CONCIERGE', 'Holiday Custom Order · Sourcing Service')}</span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black text-slate-900 font-brand tracking-tight">
            {t('ეძებ კონკრეტულ ფიგურას?', 'Looking for a specific figure?')}
          </h3>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">
            {t(
              'Kasoto-ს კატალოგში ვერ ნახე? მოგვწერე რომელი პერსონაჟის ან ფიგურის შეძენა გინდა და დაგეხმარებით მის მოძიებასა და ჩამოტანაში.',
              "Didn't find it in Kasoto's catalog? Tell us which character or figure you want and we'll help find and import it."
            )}
          </p>
        </div>

        <div className="shrink-0 flex items-center">
          <a
            href="https://instagram.com/kasoto.shop/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-6 py-3.5 bg-[#c81e3a] hover:bg-[#a6162e] text-white font-mono font-bold text-xs sm:text-sm rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2.5 cursor-pointer active:scale-98 group"
          >
            <Instagram className="w-4 h-4 text-white" />
            <span>{t('მოგვწერე', 'Message Us')}</span>
            <ArrowRight className="w-4 h-4 text-white transition-transform group-hover:translate-x-1" />
          </a>
        </div>
      </div>
    </section>
  );
};
