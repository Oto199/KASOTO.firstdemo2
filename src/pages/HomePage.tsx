import React, { useState, useEffect, useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useProducts } from '../context/ProductContext';
import { InfiniteSpiral } from '../components/InfiniteSpiral';
import { AccordionGallery, AccordionGalleryItem } from '../components/AccordionGallery';
import { FRANCHISES } from '../data/initialData';
import { Product, AnimeSeries } from '../types';
import { CustomFigureRequestBanner } from '../components/CustomFigureRequestBanner';
import { HolidayGiftFinder } from '../components/HolidayGiftFinder';

interface HomePageProps {
  onNavigate: (tab: string, param?: string) => void;
  onQuickView: (product: Product) => void;
  onDirectOrder: (product: Product) => void;
  onOpenScaleGuide: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onQuickView,
  onDirectOrder,
}) => {
  const { lang, t } = useLanguage();
  const { products, isLoadingProducts } = useProducts();

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const spiralItems = useMemo(() => {
    return products.map((p) => {
      const isChibi = p.figureType === 'minifigure' || !p.figureType;
      const originalPrice = p.originalPrice || (isChibi ? 15 : undefined);
      const currentPrice = p.price || (isChibi ? 12 : 12);
      const hasDiscount = Boolean(originalPrice && originalPrice > currentPrice);

      return {
        id: p.id,
        src: p.imageFront,
        alt: lang === 'ka' ? p.titleKa : p.titleEn,
        label: lang === 'ka' ? p.characterKa : p.characterEn,
        character: lang === 'ka' ? p.characterKa : p.characterEn,
        price: currentPrice,
        originalPrice,
        hasDiscount,
        heightCm: p.heightCm,
        figureType: p.figureType || 'minifigure',
        animeSeries: p.animeSeries,
        product: p,
      };
    });
  }, [products, lang]);

  const franchisesList: AnimeSeries[] = Object.keys(FRANCHISES) as AnimeSeries[];

  const accordionItems: AccordionGalleryItem[] = useMemo(() => {
    return franchisesList.map((seriesKey) => {
      const meta = FRANCHISES[seriesKey];
      const count = products.filter((p) => p.animeSeries === seriesKey).length;
      return {
        id: seriesKey,
        image: meta.bannerImage,
        label: lang === 'ka' ? meta.titleKa : meta.titleEn,
        subtitle: isLoadingProducts
          ? meta.japaneseTitle
          : `${meta.japaneseTitle} · ${count} ${lang === 'ka' ? 'ფიგურა' : 'figures'}`,
        badge: meta.iconCharacter,
        alt: meta.titleEn,
        onSelect: () => onNavigate('series', seriesKey),
      };
    });
  }, [lang, products, isLoadingProducts, onNavigate, franchisesList]);

  return (
    <div className="space-y-20 sm:space-y-24 pb-20">
      {/* SECTION 1 — EDITORIAL HERO */}
      <section className="pt-8 sm:pt-12 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Clean Copy & Direct Actions */}
          <div className="lg:col-span-5 space-y-6 text-left">
            <p className="text-xs font-medium tracking-wide text-[#14532d]">
              {t('საახალწლო კოლექცია · თბილისი', 'Holiday Collection · Tbilisi')}
            </p>

            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-slate-950 leading-[1.14] font-brand text-balance">
              {t(
                'საახალწლო ანიმე ფიგურები კოლექციისა და საჩუქრისთვის',
                'Collectible anime figures for fans and holiday gifting'
              )}
            </h1>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-md">
              {t(
                'Demon Slayer, Jujutsu Kaisen, Naruto, One Piece, Chainsaw Man, Dandadan და JoJo — ადგილზე თბილისში, სწრაფი მიწოდებით.',
                'Demon Slayer, Jujutsu Kaisen, Naruto, One Piece, Chainsaw Man, Dandadan, and JoJo — in stock in Tbilisi with fast delivery.'
              )}
            </p>

            {/* Clean Inline Sale Pricing */}
            <div className="flex items-baseline gap-3 pt-1 tabular-nums">
              <span className="text-xs font-medium text-slate-500">
                {t('ჩიბი ფიგურები', 'Chibi figures')}
              </span>
              <span className="text-sm text-slate-400 line-through">15 ₾</span>
              <span className="text-2xl font-bold text-slate-950 font-brand">12 ₾</span>
              <span className="text-xs font-semibold text-[#b91c34]">-20%</span>
            </div>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                id="hero-see-figures-btn"
                onClick={() => onNavigate('catalog')}
                className="px-6 py-3.5 bg-[#b91c34] hover:bg-[#991529] text-white font-semibold text-sm rounded-xl transition-colors flex items-center gap-2 group cursor-pointer whitespace-nowrap"
              >
                <span>{t('ფიგურების ნახვა', 'Browse Catalog')}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </button>

              <button
                id="hero-gift-finder-btn"
                onClick={() => {
                  const el = document.getElementById('holiday-gift-finder');
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth' });
                  } else {
                    onNavigate('catalog');
                  }
                }}
                className="px-5 py-3.5 bg-white hover:bg-slate-50 text-slate-800 font-medium text-sm rounded-xl border border-slate-200 hover:border-slate-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                {t('საჩუქრის შერჩევა', 'Gift Finder')}
              </button>
            </div>

            {/* Quiet Unboxed Trust Line */}
            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span>{t('მიწოდება თბილისში', 'Fast Tbilisi delivery')}</span>
              <span aria-hidden="true">·</span>
              <span>{t('სასაჩუქრე შეფუთვა', 'Gift-ready packaging')}</span>
              <span aria-hidden="true">·</span>
              <span>{t('შეკვეთა Instagram-ზე', 'Order via Instagram')}</span>
            </div>
          </div>

          {/* Right Column: Clean, Chrome-Free 3D Figure Showcase */}
          <div className="lg:col-span-7">
            <div className="relative w-full h-[380px] sm:h-[520px] lg:h-[560px] rounded-2xl bg-slate-50/80 border border-slate-200/80 overflow-hidden">
              {isLoadingProducts ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-400">
                  <div className="w-8 h-8 rounded-full border-2 border-slate-200 border-t-[#b91c34] animate-spin" />
                  <span className="text-xs text-slate-500">
                    {t('კოლექცია იტვირთება...', 'Loading collection...')}
                  </span>
                </div>
              ) : (
                <InfiniteSpiral
                  items={spiralItems}
                  animationMode="all"
                  speed={0.42}
                  direction="up"
                  radius={isMobile ? 118 : 180}
                  cardWidth={isMobile ? 96 : 124}
                  cardHeight={isMobile ? 126 : 160}
                  verticalSpacing={isMobile ? 54 : 66}
                  perspective={isMobile ? 800 : 980}
                  cardRadius={12}
                  centerScale={isMobile ? 1.14 : 1.2}
                  edgeBlur={isMobile ? 2 : 3}
                  cardsPerTurn={isMobile ? 6 : 7}
                  pauseOnHover
                  onItemClick={(item) => {
                    const prod = products.find((p) => p.id === item.id);
                    if (prod) onQuickView(prod);
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 — HOLIDAY GIFT FINDER & FEATURED COLLECTION */}
      <section
        id="holiday-gift-finder"
        className="max-w-7xl mx-auto px-4 sm:px-6 scroll-mt-24"
      >
        <HolidayGiftFinder
          onQuickView={onQuickView}
          onDirectOrder={onDirectOrder}
          onExploreCatalog={(series) =>
            series ? onNavigate('catalog', series) : onNavigate('catalog')
          }
        />
      </section>

      {/* SECTION 3 — SHOP BY ANIME */}
      <section id="shop-by-anime" className="max-w-7xl mx-auto px-4 sm:px-6 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-1.5">
              {t('ანიმეს სამყაროები', 'Collections')}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight font-brand">
              {t('აირჩიე შენი ანიმე', 'Shop by Anime')}
            </h2>
          </div>

          <button
            onClick={() => onNavigate('catalog')}
            className="text-sm font-medium text-[#b91c34] hover:text-[#991529] flex items-center gap-1 self-start sm:self-auto cursor-pointer transition-colors"
          >
            <span>{t('ყველა ფიგურა', 'View all figures')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div id="shop-by-anime-grid" className="w-full relative">
          <AccordionGallery
            items={accordionItems}
            defaultIndex={0}
            expandRatio={0.48}
            height={440}
            gap={12}
            radius={16}
            accentColor="#b91c34"
            overlayColor="#ffffff"
            textColor="#0f172a"
            trigger="hover"
            tilt={5}
            parallax={0.4}
            grayscale={true}
            onItemSelect={(item) => {
              if (item.id) onNavigate('series', item.id);
            }}
          />
        </div>
      </section>

      {/* SECTION 4 — CUSTOM FIGURE REQUEST */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <CustomFigureRequestBanner />
      </section>
    </div>
  );
};
