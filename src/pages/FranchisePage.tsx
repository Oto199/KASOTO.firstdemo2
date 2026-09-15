import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, ArrowLeft, ShieldCheck, Truck, Zap } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useProducts } from '../context/ProductContext';
import { ProductCard } from '../components/ProductCard';
import { Product, AnimeSeries } from '../types';
import { FRANCHISES } from '../data/initialData';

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
  const { products } = useProducts();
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
      <section className="relative min-h-[360px] bg-cyber-darker border-b border-slate-800 overflow-hidden flex items-end p-6 sm:p-12">
        <div className="absolute inset-0">
          <img
            src={meta.bannerImage}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-30 blur-xs"
          />
          <div className={`absolute inset-0 bg-gradient-to-t ${meta.bgGradient}`} />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full space-y-4">
          <button
            onClick={() => onNavigate('catalog')}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-700 text-xs font-mono text-slate-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t('კატალოგში დაბრუნება', 'Back to Catalog')}</span>
          </button>

          <div className="flex items-center gap-3 flex-wrap">
            <span
              className="px-3.5 py-1 text-xs font-mono font-bold uppercase rounded-lg text-white shadow-lg"
              style={{ backgroundColor: meta.badgeColor }}
            >
              {meta.japaneseTitle}
            </span>
            <span className="text-xs font-mono text-cyan-400 font-bold">
              OFFICIAL JAPANESE LICENSE
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight uppercase">
            {lang === 'ka' ? meta.titleKa : meta.titleEn}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            {lang === 'ka' ? meta.descriptionKa : meta.descriptionEn}
          </p>

          <div className="pt-2 flex items-center gap-4 text-xs font-mono text-slate-400">
            <span>{seriesProducts.length} {t('ორიგინალი ფიგურა მარაგში', 'Authentic figures in stock')}</span>
            <span>•</span>
            <span>Tbilisi Hub Express</span>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Character Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 font-mono text-xs">
          <span className="text-slate-400 shrink-0 font-bold mr-1">{t('პერსონაჟი:', 'Character:')}</span>
          <button
            onClick={() => setSelectedCharacter('all')}
            className={`px-3.5 py-2 rounded-xl border transition-all shrink-0 ${
              selectedCharacter === 'all'
                ? 'bg-neon-magenta/20 border-neon-magenta text-neon-magenta font-bold'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {t('ყველა', 'All')} ({seriesProducts.length})
          </button>
          {characters.map((char) => (
            <button
              key={char}
              onClick={() => setSelectedCharacter(char)}
              className={`px-3.5 py-2 rounded-xl border transition-all shrink-0 ${
                selectedCharacter === char
                  ? 'bg-neon-cyan/20 border-neon-cyan text-neon-cyan font-bold'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {char}
            </button>
          ))}
        </div>

        {/* Figures Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {displayedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={onQuickView}
              onDirectOrder={onDirectOrder}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
