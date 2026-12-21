import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, ArrowLeft, ShieldCheck, Truck, Zap } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useProducts } from '../context/ProductContext';
import { ProductCard } from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/ProductCardSkeleton';
import { Product, AnimeSeries } from '../types';
import { FRANCHISES } from '../data/initialData';
import { CustomFigureRequestBanner } from '../components/CustomFigureRequestBanner';

interface FranchisePageProps {
  seriesId: AnimeSeries;
  onNavigate: (tab: string, param?: string) => void;
  onQuickView: (product: Product) => void;
  onDirectOrder: (product: Product) => void;
}

export const FranchisePage: React.FC<FranchisePageProps> = ({
  seriesId,
  onNavigate,
  onQuickView,
  onDirectOrder,
}) => {
  const { lang, t } = useLanguage();
  const { products, isLoadingProducts } = useProducts();
  const meta = FRANCHISES[seriesId] || FRANCHISES.jjk;
  const [selectedCharacter, setSelectedCharacter] = useState<string>('all');

  const seriesProducts = products.filter((p) => p.animeSeries === seriesId);

  // Extract unique characters in this series
  const characters = Array.from(
    new Set(
      seriesProducts.map((p) => (lang === 'ka' ? p.characterKa : p.characterEn))
    )
  );

  const displayedProducts =
    selectedCharacter === 'all'
      ? seriesProducts
      : seriesProducts.filter((p) =>
          lang === 'ka'
            ? p.characterKa === selectedCharacter
            : p.characterEn === selectedCharacter
        );

  return (
    <div className="space-y-12 pb-16">
      {/* Franchise Hero Banner */}
      <section className="relative min-h-[340px] bg-slate-100 border-b border-slate-300 overflow-hidden flex items-end p-6 sm:p-12">
        <div className="absolute inset-0">
          <img
            src={meta.bannerImage}
            alt={lang === 'ka' ? meta.titleKa : meta.titleEn}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-white via-white/65 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full space-y-4">
          <button
            onClick={() => onNavigate('catalog')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-slate-800 text-xs font-mono text-slate-800 hover:text-slate-950 shadow-xs transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t('კატალოგში დაბრუნება', 'Back to Catalog')}</span>
          </button>

          <div className="flex items-center gap-3 flex-wrap">
            <span
              className="px-3.5 py-1 text-xs font-mono font-bold uppercase rounded-lg text-white shadow-sm"
              style={{ backgroundColor: meta.badgeColor }}
            >
              {meta.japaneseTitle}
            </span>
            <span className="text-xs font-mono text-cyan-700 font-bold">
              OFFICIAL JAPANESE LICENSE
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight uppercase">
            {lang === 'ka' ? meta.titleKa : meta.titleEn}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
            {lang === 'ka' ? meta.descriptionKa : meta.descriptionEn}
          </p>

          <div className="pt-2 flex items-center gap-4 text-xs font-mono text-slate-500">
            <span>
              {isLoadingProducts
                ? t('იტვირთება...', 'Loading...')
                : `${seriesProducts.length} ${t('ორიგინალი ფიგურა მარაგში', 'Authentic figures in stock')}`}
            </span>
            <span>•</span>
            <span>Tbilisi Hub Express</span>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Character Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 font-mono text-xs">
          <span className="text-slate-600 shrink-0 font-bold mr-1">{t('პერსონაჟი:', 'Character:')}</span>
          <button
            onClick={() => setSelectedCharacter('all')}
            className={`px-3.5 py-2 rounded-xl border transition-all shrink-0 cursor-pointer ${
              selectedCharacter === 'all'
                ? 'bg-rose-50 border-rose-400 text-rose-600 font-bold shadow-xs'
                : 'bg-white border-slate-300 text-slate-700 hover:text-slate-900 hover:border-slate-800'
            }`}
          >
            {t('ყველა', 'All')} ({seriesProducts.length})
          </button>
          {characters.map((char) => (
            <button
              key={char}
              onClick={() => setSelectedCharacter(char)}
              className={`px-3.5 py-2 rounded-xl border transition-all shrink-0 cursor-pointer ${
                selectedCharacter === char
                  ? 'bg-cyan-50 border-cyan-400 text-cyan-700 font-bold shadow-xs'
                  : 'bg-white border-slate-300 text-slate-700 hover:text-slate-900 hover:border-slate-800'
              }`}
            >
              {char}
            </button>
          ))}
        </div>

        {/* Figures Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {isLoadingProducts
            ? Array.from({ length: 4 }).map((_, idx) => <ProductCardSkeleton key={idx} />)
            : displayedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={onQuickView}
                  onDirectOrder={onDirectOrder}
                />
              ))}
        </div>

        {/* Custom Sourcing Request Banner */}
        <CustomFigureRequestBanner className="mt-8" />
      </div>
    </div>
  );
};
