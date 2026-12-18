import React from 'react';
import { Instagram, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface CustomFigureRequestBannerProps {
  className?: string;
}

export const CustomFigureRequestBanner: React.FC<CustomFigureRequestBannerProps> = ({
  className = '',
}) => {
  const { t } = useLanguage();

  return (
    <div
      className={`rounded-2xl bg-slate-50 border border-slate-200/90 p-6 sm:p-8 transition-colors ${className}`}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-xl space-y-2">
          <h3 className="text-xl sm:text-2xl font-bold text-slate-950 font-brand tracking-tight">
            {t('ეძებ კონკრეტულ ფიგურას?', 'Looking for a specific figure?')}
          </h3>

          <p className="text-sm text-slate-600 leading-relaxed">
            {t(
              'Kasoto-ს კატალოგში ვერ ნახე? მოგვწერე რომელი პერსონაჟის ან ფიგურის შეძენა გინდა და დაგეხმარებით მის მოძიებასა და ჩამოტანაში.',
              "Didn't find it in Kasoto's catalog? Tell us which character or figure you want and we'll help find and import it."
            )}
          </p>
        </div>

        <div className="shrink-0">
          <a
            href="https://instagram.com/kasoto.shop/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-5 py-3 bg-[#b91c34] hover:bg-[#991529] text-white font-semibold text-sm rounded-xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer group"
          >
            <Instagram className="w-4 h-4 text-white" />
            <span>{t('მოგვწერე', 'Message Us')}</span>
            <ArrowRight className="w-4 h-4 text-white transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
