import React, { useState, useMemo } from 'react';
import { RotateCcw, ArrowRight, Instagram } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useProducts } from '../context/ProductContext';
import { FRANCHISES } from '../data/initialData';
import { AnimeSeries, Product } from '../types';
import { ProductCard } from './ProductCard';
import { ProductCardSkeleton } from './ProductCardSkeleton';

type BudgetTier = 'all' | 'under15' | '15to35' | 'over35';

interface HolidayGiftFinderProps {
  onQuickView: (product: Product) => void;
  onDirectOrder: (product: Product) => void;
  onExploreCatalog: (series?: string) => void;
}

const getEffectivePrice = (product: Product): number => {
  const isChibiMinifigure = product.figureType === 'minifigure' || !product.figureType;
  return product.price || (isChibiMinifigure ? 12 : 12);
};

const matchesBudget = (price: number, tier: BudgetTier): boolean => {
  switch (tier) {
    case 'under15':
      return price <= 15;
    case '15to35':
      return price > 15 && price <= 35;
    case 'over35':
      return price > 35;
    default:
      return true;
  }
};

export const HolidayGiftFinder: React.FC<HolidayGiftFinderProps> = ({
  onQuickView,
  onDirectOrder,
  onExploreCatalog,
}) => {
  const { lang, t } = useLanguage();
  const { products, isLoadingProducts } = useProducts();

  const [selectedBudget, setSelectedBudget] = useState<BudgetTier>('all');
  const [selectedAnime, setSelectedAnime] = useState<AnimeSeries | 'all'>('all');

  const franchisesList = useMemo(() => Object.keys(FRANCHISES) as AnimeSeries[], []);

  const budgetOptions: {
    id: BudgetTier;
    labelKa: string;
    labelEn: string;
  }[] = [
    { id: 'all', labelKa: 'ყველა ფასი', labelEn: 'Any price' },
    { id: 'under15', labelKa: '15 ₾-მდე', labelEn: 'Under 15 ₾' },
    { id: '15to35', labelKa: '15–35 ₾', labelEn: '15–35 ₾' },
    { id: 'over35', labelKa: '35 ₾+', labelEn: '35 ₾+' },
  ];

  const budgetMatchedProducts = useMemo(() => {
    return products.filter((p) => matchesBudget(getEffectivePrice(p), selectedBudget));
  }, [products, selectedBudget]);

  const matchedProducts = useMemo(() => {
    const filtered =
      selectedAnime === 'all'
        ? budgetMatchedProducts
        : budgetMatchedProducts.filter((p) => p.animeSeries === selectedAnime);

    return [...filtered].sort((a, b) => {
      const aScore = (a.isFeatured ? 2 : 0) + (a.onSale ? 1 : 0);
      const bScore = (b.isFeatured ? 2 : 0) + (b.onSale ? 1 : 0);
      if (bScore !== aScore) return bScore - aScore;
      return getEffectivePrice(a) - getEffectivePrice(b);
    });
  }, [budgetMatchedProducts, selectedAnime]);

  const displayedProducts = matchedProducts.slice(0, 8);
  const hasActiveFilters = selectedBudget !== 'all' || selectedAnime !== 'all';

  const handleReset = () => {
    setSelectedBudget('all');
    setSelectedAnime('all');
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#14532d] mb-1.5">
            {t('საახალწლო საჩუქრის შემრჩევი', 'Holiday Gift Finder')}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight font-brand">
            {t('შეარჩიე ბიუჯეტითა და ანიმეთი', 'Find the right figure')}
          </h2>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto text-xs text-slate-500">
          <span className="tabular-nums">
            {isLoadingProducts
              ? t('იტვირთება...', 'Loading...')
              : `${matchedProducts.length} ${t('ფიგურა', matchedProducts.length === 1 ? 'figure' : 'figures')}`}
          </span>

          {hasActiveFilters && (
            <>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-slate-700 hover:text-slate-950 font-medium transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t('გასუფთავება', 'Reset')}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Clean Flat Filter Bar (No nested boxes) */}
      <div className="space-y-3 pb-5 border-b border-slate-200/80">
        {/* Budget Row */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-medium text-slate-400 mr-1 whitespace-nowrap">
            {t('ბიუჯეტი:', 'Budget:')}
          </span>
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl flex-wrap">
            {budgetOptions.map((opt) => {
              const active = selectedBudget === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedBudget(opt.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {lang === 'ka' ? opt.labelKa : opt.labelEn}
                </button>
              );
            })}
          </div>
        </div>

        {/* Anime Row */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedAnime('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              selectedAnime === 'all'
                ? 'bg-slate-900 border-slate-900 text-white'
                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-950'
            }`}
          >
            {t('ყველა ანიმე', 'All Anime')}
          </button>

          {franchisesList.map((seriesKey) => {
            const meta = FRANCHISES[seriesKey];
            const count = budgetMatchedProducts.filter((p) => p.animeSeries === seriesKey).length;
            const active = selectedAnime === seriesKey;

            return (
              <button
                key={seriesKey}
                type="button"
                onClick={() => setSelectedAnime(seriesKey)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  active
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : count === 0 && !isLoadingProducts
                    ? 'bg-slate-50 border-slate-100 text-slate-400 hover:text-slate-600'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:text-slate-950'
                }`}
              >
                <span>{lang === 'ka' ? meta.titleKa : meta.titleEn}</span>
                {!isLoadingProducts && (
                  <span
                    className={`ml-1.5 text-[11px] tabular-nums ${
                      active ? 'text-white/70' : 'text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Grid */}
      {isLoadingProducts ? (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {Array.from({ length: 8 }).map((_, idx) => (
            <ProductCardSkeleton key={idx} />
          ))}
        </div>
      ) : displayedProducts.length > 0 ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {displayedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={onQuickView}
                onDirectOrder={onDirectOrder}
              />
            ))}
          </div>

          <div className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={() =>
                onExploreCatalog(selectedAnime !== 'all' ? selectedAnime : undefined)
              }
              className="px-6 py-3 bg-slate-900 hover:bg-[#b91c34] text-white font-medium text-sm rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <span>
                {matchedProducts.length > 8
                  ? t(
                      `ყველა ${matchedProducts.length} ფიგურის ნახვა`,
                      `View all ${matchedProducts.length} figures`
                    )
                  : t('სრული კატალოგის ნახვა', 'View full catalog')}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </>
      ) : (
        <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-6 sm:p-8 text-center max-w-xl mx-auto">
          <h3 className="text-base font-bold text-slate-900 font-brand mb-1.5">
            {t(
              'ამ ბიუჯეტში და ანიმეში ფიგურა ვერ მოიძებნა',
              'No figures match this budget and anime'
            )}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mb-5 leading-relaxed">
            {t(
              'სცადე სხვა ბიუჯეტი ან მოგვწერე Instagram-ზე და დაგეხმარებით სასურველი ფიგურის მოძიებაში.',
              'Try another budget range or message us on Instagram and we can help source the figure you want.'
            )}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setSelectedBudget('all')}
              className="px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-800 text-xs font-medium rounded-xl border border-slate-200 transition-colors cursor-pointer"
            >
              {t('ყველა ფასის ნახვა', 'Show all prices')}
            </button>
            <a
              href="https://instagram.com/kasoto.shop/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 bg-[#b91c34] hover:bg-[#991529] text-white text-xs font-semibold rounded-xl inline-flex items-center gap-2 transition-colors"
            >
              <Instagram className="w-4 h-4" />
              <span>{t('მოგვწერე სასურველი ფიგურა', 'Request on Instagram')}</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
