import React from 'react';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface NotFoundPageProps {
  onNavigate: (tab: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onNavigate }) => {
  const { t } = useLanguage();

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 sm:py-28 text-center space-y-6">
      <p className="text-xs font-semibold tracking-widest uppercase text-[#b91c34] tabular-nums">
        404
      </p>

      <h1 className="text-3xl sm:text-4xl font-bold text-slate-950 font-brand tracking-tight text-balance">
        {t('გვერდი ვერ მოიძებნა', 'Page not found')}
      </h1>

      <p className="text-sm sm:text-base text-slate-600 max-w-md mx-auto leading-relaxed">
        {t(
          'სამწუხაროდ, ეს მისამართი არ არსებობს ან ფიგურა კატალოგიდან წაიშალა. შეგიძლია დაბრუნდე მთავარ გვერდზე ან დაათვალიერო სრული კატალოგი.',
          "Sorry, the page you're looking for doesn't exist or may have moved. Head back home or explore the full figure catalog."
        )}
      </p>

      <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('მთავარ გვერდზე დაბრუნება', 'Back to Home')}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className="px-5 py-3 bg-[#b91c34] hover:bg-[#991529] text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>{t('კატალოგის ნახვა', 'Browse Catalog')}</span>
        </button>
      </div>
    </div>
  );
};
