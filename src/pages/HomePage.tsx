import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  ShieldCheck,
  Truck,
  ArrowRight,
  Eye,
  ShoppingBag,
  Heart,
  ChevronLeft,
  ChevronRight,
  Compass,
  Star,
  CheckCircle2,
  Package,
  Layers,
  Flame,
  Zap,
  RotateCw,
  Snowflake,
  Gift,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useProducts } from '../context/ProductContext';
import { ProductCard } from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/ProductCardSkeleton';
import { SafeImage } from '../components/SafeImage';
import { InfiniteSpiral } from '../components/InfiniteSpiral';
import { AccordionGallery, AccordionGalleryItem } from '../components/AccordionGallery';
import { FRANCHISES } from '../data/initialData';
import { Product, AnimeSeries } from '../types';
import { CustomFigureRequestBanner } from '../components/CustomFigureRequestBanner';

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
  const { products, isLoadingProducts, articles, isWishlisted, toggleWishlist } = useProducts();

  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 640 : false));

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // State for Trending filter
  const [trendingSeries, setTrendingSeries] = useState<AnimeSeries | 'all'>('all');

  // Infinite Spiral state & items
  const [spiralDirection, setSpiralDirection] = useState<'up' | 'down'>('up');
  const [spiralAnimationMode, setSpiralAnimationMode] = useState<'all' | 'auto' | 'drag' | 'scroll'>('all');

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

  // State for Hero Product Showcase
  const [heroIndex, setHeroIndex] = useState(0);

  // State for New Arrivals Carousel index
  const [arrivalsIndex, setArrivalsIndex] = useState(0);

  // Featured Hero Products: prefer featured figures with great imagery
  const heroCandidates = products.filter((p) => p.isFeatured).length >= 3
    ? products.filter((p) => p.isFeatured)
    : products.slice(0, 6);

  const currentHero = heroCandidates[heroIndex % (heroCandidates.length || 1)] || products[0];
  const heroFranchise = currentHero ? FRANCHISES[currentHero.animeSeries] : null;

  // Next/Prev for Hero Showcase
  const handleNextHero = () => {
    setHeroIndex((prev) => (prev + 1) % heroCandidates.length);
  };
  const handlePrevHero = () => {
    setHeroIndex((prev) => (prev - 1 + heroCandidates.length) % heroCandidates.length);
  };

  // Trending Products (filtered)
  const trendingProducts = (
    trendingSeries === 'all'
      ? products.filter((p) => p.isFeatured || p.price <= 15).slice(0, 8)
      : products.filter((p) => p.animeSeries === trendingSeries).slice(0, 8)
  );

  // New Arrivals (distinct list)
  const newArrivals = products
    .filter((p) => p.isLimitedEdition || p.onSale || p.id.includes('naruto') || p.id.includes('jojo') || p.id.includes('hxh'))
    .slice(0, 8);

  const franchisesList: AnimeSeries[] = Object.keys(FRANCHISES) as AnimeSeries[];

  // Franchise items mapped for AccordionGallery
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
          : `${meta.japaneseTitle} • ${count} ${lang === 'ka' ? 'ფიგურა' : 'FIGURES'}`,
        badge: meta.iconCharacter,
        alt: meta.titleEn,
        onSelect: () => onNavigate('series', seriesKey),
      };
    });
  }, [lang, products, isLoadingProducts, onNavigate]);

  return (
    <div className="space-y-20 sm:space-y-28 pb-20 relative overflow-hidden">
      {/* Ambient Holiday Winter Glows */}
      <div className="absolute inset-0 bg-micro-grid opacity-5 pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-gradient-to-b from-emerald-100/45 via-amber-50/40 to-transparent blur-[140px] pointer-events-none -z-10" />

      {/* =========================================================
          SECTION 1 — HERO WITH 3D INFINITE SPIRAL
          Interactive 3D helical gallery replacing traditional flat scroll.
          Drag, scroll, rotate, or click any figure for instant inspection.
          ========================================================= */}
      <section className="relative pt-4 sm:pt-8 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          
          {/* Left Column: Headline, Brand Context, Interactive Badges & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="lg:col-span-5 space-y-6 text-left"
          >
            {/* Holiday Kicker */}
            <div className="inline-flex items-center gap-2 text-[#14532d] text-xs font-mono font-bold tracking-wider uppercase">
              <Snowflake className="w-3.5 h-3.5 text-[#c81e3a]" />
              <span>{t('საახალწლო კოლექცია · ყველაფერი ანიმეს ორბიტაზე', 'Christmas & New Year · Everything in Anime Orbit')}</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black italic tracking-tight text-slate-900 leading-[1.14] font-brand text-balance">
              <span className="bg-gradient-to-r from-slate-950 via-[#14532d] to-[#c81e3a] bg-clip-text text-transparent">
                {t('საუკეთესო საახალწლო საჩუქარი ანიმეს ფანებისთვის.', 'The Ultimate Holiday Gift for Anime Fans.')}
              </span>
            </h1>

            {/* Supporting Description */}
            <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-xl font-sans">
              {t(
                'აირჩიე საყვარელი პერსონაჟი საახალწლო ფასდაკლებით — Demon Slayer, Chainsaw Man, Dandadan, Death Note, JJK, Naruto, JoJo, One Piece და სხვა.',
                'Pick your favorite character with Christmas & New Year savings — Demon Slayer, Chainsaw Man, Dandadan, Death Note, JJK, Naruto, JoJo, One Piece, and more.'
              )}
            </p>

            {/* Interactive Control & Gesture Hints */}
            <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-[11px]">
              <div className="p-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 flex flex-col items-center text-center gap-1 shadow-xs">
                <span className="text-rose-500 text-base">🖱️</span>
                <span className="font-bold text-slate-900 text-[10px] uppercase">
                  {t('გაასრიალე', 'Drag / Swipe')}
                </span>
                <span className="text-[9px] text-slate-500">
                  {t('თავისუფალი ბრუნვა', 'Free rotation')}
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 flex flex-col items-center text-center gap-1 shadow-xs">
                <span className="text-purple-600 text-base">📜</span>
                <span className="font-bold text-slate-900 text-[10px] uppercase">
                  {t('სქროლით მართვა', 'Scroll Spin')}
                </span>
                <span className="text-[9px] text-slate-500">
                  {t('გვერდის გადახვევა', 'Page scroll sync')}
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 flex flex-col items-center text-center gap-1 shadow-xs">
                <span className="text-amber-600 text-base">🔍</span>
                <span className="font-bold text-slate-900 text-[10px] uppercase">
                  {t('დააკლიკე', 'Click Card')}
                </span>
                <span className="text-[9px] text-slate-500">
                  {t('მყისიერი დეტალები', 'Quick view / buy')}
                </span>
              </div>
            </div>

            {/* Value Callout: Christmas & New Year Chibi Sale (Exact Same Prices) */}
            <div className="inline-flex flex-wrap items-center gap-3.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-50/90 via-white to-red-50/80 border border-emerald-900/15 shadow-xs backdrop-blur-md">
              <span className="px-2.5 py-1 rounded-md bg-[#c81e3a] text-[#fef08a] font-black text-xs uppercase font-mono shadow-xs border border-amber-300/40 tracking-wider">
                -20% SALE
              </span>
              <span className="text-xs font-mono text-slate-800 font-semibold">
                {t('საახალწლო აქცია: ჩიბი ფიგურები', 'Holiday Sale: Chibi Figures')}:
              </span>
              <div className="flex items-center gap-2 font-mono tabular-nums">
                <span className="line-through text-slate-400 font-bold text-sm sm:text-base">₾15</span>
                <span className="text-[#14532d] font-bold">→</span>
                <span className="text-slate-950 font-black text-2xl sm:text-3xl tracking-tight">
                  ₾12<span className="text-xs text-slate-500 font-semibold ml-1">GEL</span>
                </span>
              </div>
            </div>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                id="hero-see-figures-btn"
                onClick={() => onNavigate('catalog')}
                className="px-8 py-4 bg-[#c81e3a] hover:bg-[#a6162e] text-white font-black uppercase text-sm sm:text-base tracking-wider rounded-full transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:scale-98 flex items-center gap-2.5 group cursor-pointer"
              >
                <Gift className="w-4 h-4 text-[#fef08a]" />
                <span className="font-black tracking-wide text-white">{t('ფიგურების ნახვა', 'See Figures')}</span>
                <ArrowRight className="w-4 h-4 text-white transition-transform group-hover:translate-x-1" />
              </button>

              <button
                id="hero-browse-universes-btn"
                onClick={() => {
                  const el = document.getElementById('shop-by-anime');
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth' });
                  } else {
                    onNavigate('series', 'jjk');
                  }
                }}
                className="px-5 py-3.5 bg-white hover:bg-slate-50 text-slate-800 hover:text-slate-950 font-mono text-xs sm:text-sm font-semibold rounded-full border border-slate-300 hover:border-slate-800 transition-all flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <Compass className="w-4 h-4 text-slate-600 group-hover:text-slate-900" />
                <span>{t('კოლექციების ნახვა', 'Browse Universes')}</span>
              </button>
            </div>

            {/* Micro-Trust Signals */}
            <div className="pt-3 flex flex-wrap items-center gap-6 text-xs font-mono text-slate-600 border-t border-slate-300">
              <div className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-rose-500" />
                <span>{t('სწრაფი მიწოდება თბილისში', 'Fast Tbilisi Delivery')}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>{t('უსაფრთხო შეფუთვა', 'Safe Packaging')}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span>{t('100% ხარისხი', 'Premium Quality')}</span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: 3D Infinite Spiral Interactive Stage */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' }}
            className="lg:col-span-7 relative"
          >
            {/* Cinematic Holiday Backlight Aura */}
            <div
              className="absolute inset-0 rounded-3xl blur-3xl opacity-30 -z-10 transition-colors duration-700 pointer-events-none"
              style={{
                background: `radial-gradient(circle, #14532d 0%, rgba(200,30,58,0.35) 45%, rgba(255,255,255,0) 75%)`,
              }}
            />

            {/* Outer Stage Container */}
            <div className="relative w-full h-[400px] sm:h-[580px] lg:h-[620px] rounded-3xl bg-gradient-to-b from-slate-50/95 via-white/95 to-emerald-50/40 border-2 border-[#14532d]/80 hover:border-[#c81e3a] shadow-xl backdrop-blur-xl overflow-hidden flex flex-col justify-between p-2.5 sm:p-4 transition-all duration-300">
              
              {/* Top Navigation & Controls Bar */}
              <div className="relative z-20 flex items-center justify-between gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 bg-white/95 backdrop-blur-md rounded-2xl border border-[#14532d]/25 shadow-xs">
                <div className="flex items-center gap-1.5 sm:gap-2.5">
                  <Snowflake className="w-3.5 h-3.5 text-[#14532d]" />
                  <span className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider text-[#c81e3a]">
                    {t('საახალწლო ორბიტა', 'HOLIDAY ORBIT')}
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-mono text-slate-900 bg-slate-100 px-2 sm:px-2.5 py-0.5 rounded-md font-bold border border-slate-300">
                    {isLoadingProducts ? '...' : `${products.length} ${t('ფიგურა', 'Figures')}`}
                  </span>
                </div>

                {/* Direction & Animation Mode Controls */}
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <button
                    onClick={() => setSpiralDirection((prev) => (prev === 'up' ? 'down' : 'up'))}
                    className="px-2 sm:px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-300 hover:border-[#14532d] text-slate-800 hover:text-[#c81e3a] text-[10px] sm:text-[11px] font-mono font-bold transition-all flex items-center gap-1 cursor-pointer shadow-xs active:scale-95"
                    title={t('მიმართულების შეცვლა (ზემოთ/ქვემოთ)', 'Toggle spin direction')}
                  >
                    <RotateCw className="w-3 h-3 text-[#c81e3a]" />
                    <span>{spiralDirection === 'up' ? '↑ UP' : '↓ DOWN'}</span>
                  </button>

                  <button
                    onClick={() =>
                      setSpiralAnimationMode((prev) =>
                        prev === 'all' ? 'drag' : prev === 'drag' ? 'scroll' : prev === 'scroll' ? 'auto' : 'all'
                      )
                    }
                    className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-300 hover:border-[#14532d] text-[#14532d] text-[11px] font-mono font-bold transition-all cursor-pointer shadow-xs active:scale-95 hidden sm:inline-flex"
                    title={t('მოძრაობის რეჟიმი', 'Change interaction mode')}
                  >
                    MODE: {spiralAnimationMode.toUpperCase()}
                  </button>
                </div>
              </div>

              {/* 3D Infinite Spiral Core Component */}
              <div className="relative flex-1 w-full overflow-hidden my-1">
                {isLoadingProducts ? (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-400">
                    <div className="w-10 h-10 rounded-full border-2 border-slate-200 border-t-[#c81e3a] animate-spin" />
                    <span className="text-xs font-mono text-slate-500">
                      {t('კოლექცია იტვირთება...', 'Loading collection...')}
                    </span>
                  </div>
                ) : (
                  <InfiniteSpiral
                    items={spiralItems}
                    animationMode={spiralAnimationMode}
                    speed={0.48}
                    direction={spiralDirection}
                    radius={isMobile ? 122 : 185}
                    cardWidth={isMobile ? 96 : 124}
                    cardHeight={isMobile ? 126 : 160}
                    verticalSpacing={isMobile ? 54 : 66}
                    perspective={isMobile ? 800 : 980}
                    cardRadius={isMobile ? 12 : 14}
                    centerScale={isMobile ? 1.16 : 1.22}
                    edgeBlur={isMobile ? 2 : 4}
                    cardsPerTurn={isMobile ? 6 : 7}
                    pauseOnHover
                    onItemClick={(item) => {
                      const prod = products.find((p) => p.id === item.id);
                      if (prod) onQuickView(prod);
                    }}
                  />
                )}
              </div>

              {/* Floating Bottom Prompt Bar */}
              <div className="relative z-20 flex items-center justify-between gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 bg-white/95 backdrop-blur-md rounded-2xl border border-[#14532d]/25 text-[10px] sm:text-[11px] font-mono text-slate-700 shadow-xs">
                <div className="flex items-center gap-1.5">
                  <span className="text-[#c81e3a] font-bold">❄</span>
                  <span className="line-clamp-1">{t('დააკლიკე ნებისმიერ ფიგურას', 'Click any figure to view details')}</span>
                </div>
                <span className="text-[#14532d] font-bold text-[9px] sm:text-[10px] hidden sm:inline-block px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200">
                  {t('დაყოვნება = პაუზა', 'Hover to pause')}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          SECTION 2 — TRENDING / FEATURED FIGURES
          "ყველაზე მოთხოვნადი" / "ფანების ფავორიტები"
          Immediate product catalog focus right after Hero.
          ========================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-rose-600 uppercase tracking-widest mb-1.5">
              <Flame className="w-3.5 h-3.5 text-rose-500" />
              <span>{t('ფანების ფავორიტები', 'FAN FAVORITES')}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black italic text-slate-900 uppercase tracking-tight font-brand">
              {t('ყველაზე მოთხოვნადი ფიგურები', 'Trending Collectibles')}
            </h2>
            <p className="text-xs sm:text-sm font-sans text-slate-600 mt-1 max-w-lg">
              {t(
                'კოლექციონერების ყველაზე პოპულარული არჩევანი — დეტალური მინი ფიგურები უმაღლესი შეფასებებით.',
                'The most popular collector picks — high quality mini figures with standout detail.'
              )}
            </p>
          </div>

          {/* Franchise Quick Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0 font-mono text-xs scrollbar-none">
            <button
              onClick={() => setTrendingSeries('all')}
              className={`px-4 py-2 rounded-full border transition-all shrink-0 cursor-pointer ${
                trendingSeries === 'all'
                  ? 'bg-[#c81e3a] text-white font-black border-[#c81e3a] shadow-sm'
                  : 'bg-white border-slate-300 text-slate-700 hover:text-slate-950 hover:border-[#14532d] shadow-xs'
              }`}
            >
              {t('ყველა', 'All')}
            </button>
            {franchisesList.map((s) => (
              <button
                key={s}
                onClick={() => setTrendingSeries(s)}
                className={`px-4 py-2 rounded-full border transition-all shrink-0 cursor-pointer ${
                  trendingSeries === s
                    ? 'bg-emerald-50 text-[#14532d] font-black border-[#14532d]/40 shadow-xs'
                    : 'bg-white border-slate-300 text-slate-700 hover:text-slate-950 hover:border-[#14532d] shadow-xs'
                }`}
              >
                {FRANCHISES[s].titleEn}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {isLoadingProducts
            ? Array.from({ length: 8 }).map((_, idx) => <ProductCardSkeleton key={idx} />)
            : trendingProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={onQuickView}
                  onDirectOrder={onDirectOrder}
                />
              ))}
        </div>

        {/* View All CTA */}
        <div className="mt-12 text-center">
          <button
            onClick={() => onNavigate('catalog')}
            className="px-8 py-3.5 bg-[#14532d] hover:bg-[#c81e3a] text-white font-mono font-bold rounded-full border border-[#14532d] hover:border-[#c81e3a] transition-all text-xs sm:text-sm inline-flex items-center gap-2 uppercase tracking-wider shadow-md cursor-pointer"
          >
            <span>{t('სრული კატალოგის ნახვა', 'View Full Catalog')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* =========================================================
          SECTION 3 — SHOP BY ANIME
          "აირჩიე შენი ანიმე"
          Large interactive franchise world cards.
          ========================================================= */}
      <section id="shop-by-anime" className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-600 uppercase tracking-widest mb-1.5">
              <Compass className="w-3.5 h-3.5 text-cyan-600" />
              <span>{t('ანიმეს სამყაროები', 'EXPLORE UNIVERSES')}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black italic text-slate-900 uppercase tracking-tight">
              {t('აირჩიე შენი ანიმე', 'Shop By Anime')}
            </h2>
            <p className="text-xs sm:text-sm font-sans text-slate-600 mt-1 max-w-lg">
              {t(
                'გადადი შენი საყვარელი ანიმეს გვერდზე და აღმოაჩინე პერსონაჟების სრული შემადგენლობა.',
                'Dive into your favorite anime universe and explore all available character figures.'
              )}
            </p>
          </div>

          <button
            onClick={() => onNavigate('series', 'jjk')}
            className="text-xs font-mono font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1 self-start sm:self-auto cursor-pointer"
          >
            <span>{t('ყველა ფრენჩაიზი', 'All Franchises')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Franchise Interactive Accordion Gallery */}
        <div id="shop-by-anime-grid" className="w-full relative">
          <AccordionGallery
            items={accordionItems}
            defaultIndex={0}
            expandRatio={0.48}
            height={460}
            gap={12}
            radius={24}
            accentColor="#e11d48"
            overlayColor="#ffffff"
            textColor="#0f172a"
            trigger="hover"
            tilt={7}
            parallax={0.5}
            grayscale={true}
            onItemSelect={(item) => {
              if (item.id) onNavigate('series', item.id);
            }}
          />
        </div>
      </section>

      {/* =========================================================
          SECTION 4 — NEW ARRIVALS
          "ახალი შემოსული" / "NEW ARRIVALS"
          Fresh collectible drop excitement with carousel browsing.
          ========================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="bg-gradient-to-br from-emerald-50/45 via-slate-50 to-red-50/35 border border-emerald-900/15 rounded-3xl p-6 sm:p-10 relative overflow-hidden shadow-xs">
          {/* Subtle Holiday Drop Glow */}
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-100/60 rounded-full blur-3xl pointer-events-none" />

          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[#14532d] text-xs font-mono font-bold tracking-wider uppercase mb-2">
                <Snowflake className="w-3.5 h-3.5 text-[#c81e3a]" />
                <span>{t('საახალწლო სიახლეები · NEW YEAR DROP', 'NEW YEAR DROP · HOLIDAY COLLECTION')}</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-black italic text-slate-900 uppercase tracking-tight">
                {t('საახალწლო კოლექცია და სიახლეები', 'Holiday Drop & New Arrivals')}
              </h2>
              <p className="text-xs sm:text-sm font-sans text-slate-600 mt-1 max-w-lg">
                {t(
                  'ახლად დამატებული ჩიბი და ლიმიტირებული ფიგურები საახალწლო ფასდაკლებით — მოასწარი შენი ფავორიტის შეკვეთა.',
                  'Newly added chibi figures & limited edition collectibles on Holiday Sale — grab your favorites while in stock.'
                )}
              </p>
            </div>

            {/* Carousel Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setArrivalsIndex((prev) => Math.max(0, prev - 1))}
                disabled={arrivalsIndex === 0}
                className="p-2.5 rounded-xl bg-white border border-slate-300 hover:border-slate-800 text-slate-700 hover:text-slate-950 disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer shadow-xs"
                title={t('წინა', 'Previous')}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() =>
                  setArrivalsIndex((prev) =>
                    Math.min(newArrivals.length - 4, prev + 1)
                  )
                }
                disabled={arrivalsIndex >= Math.max(0, newArrivals.length - 4)}
                className="p-2.5 rounded-xl bg-white border border-slate-300 hover:border-slate-800 text-slate-700 hover:text-slate-950 disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer shadow-xs"
                title={t('შემდეგი', 'Next')}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* New Arrivals Product Grid / Track */}
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {isLoadingProducts
              ? Array.from({ length: 4 }).map((_, idx) => <ProductCardSkeleton key={idx} />)
              : newArrivals.slice(arrivalsIndex, arrivalsIndex + 4).map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onQuickView={onQuickView}
                    onDirectOrder={onDirectOrder}
                  />
                ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 5 — WHY KASOTO
          "რატომ KASOTO?"
          Simple, modern, authentic anime trust section.
          ========================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono text-rose-600 uppercase tracking-widest mb-2">
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <span>{t('სანდოობა & ხარისხი', 'WHY CHOOSE KASOTO')}</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black italic text-slate-900 uppercase tracking-tight font-brand">
            {t('რატომ ირჩევენ KASOTO-ს?', 'Crafted for Anime Fans')}
          </h2>
          <p className="text-xs sm:text-sm font-sans text-slate-600 mt-2">
            {t(
              'ჩვენთვის ანიმე უბრალო ჰობი არ არის. ჩვენ ვქმნით საიმედო სივრცეს ქართველი კოლექციონერებისთვის.',
              'Anime isn’t just merchandise to us. We build a trustworthy, premium hub for Georgian collectors.'
            )}
          </p>
        </div>

        {/* 4 Trust Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Point 1 */}
          <motion.div
            whileHover={{ y: -4 }}
            className="bg-white border border-slate-300 hover:border-slate-900 rounded-3xl p-6 transition-all shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-300 flex items-center justify-center text-rose-500 mb-5">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-base font-black text-slate-900 uppercase tracking-tight mb-2">
                {t('შერჩეული კოლექცია', 'Curated Collection')}
              </h3>
              <p className="text-xs font-sans text-slate-600 leading-relaxed">
                {t(
                  'ყველა ფიგურა გადის ხარისხის შემოწმებას. ზუსტი ფერები, პრემიუმ PVC/ABS მასალა და ავთენტური დეტალები.',
                  'Every figure undergoes quality inspection. Vibrant colors, durable PVC/ABS material, and authentic character sculpts.'
                )}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] font-mono text-rose-600 font-bold">
              ✓ Verified Quality
            </div>
          </motion.div>

          {/* Point 2 */}
          <motion.div
            whileHover={{ y: -4 }}
            className="bg-white border border-slate-300 hover:border-slate-900 rounded-3xl p-6 transition-all shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-300 flex items-center justify-center text-rose-500 mb-5">
                <Truck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-black text-slate-900 uppercase tracking-tight mb-2">
                {t('სწრაფი მიწოდება თბილისში', 'Fast Tbilisi Delivery')}
              </h3>
              <p className="text-xs font-sans text-slate-600 leading-relaxed">
                {t(
                  'არანაირი კვირეობით ლოდინი საზღვარგარეთიდან. ფიგურები უკვე თბილისშია და მოგეწოდებათ უმოკლეს ვადაში.',
                  'No waiting weeks for international postage. Items are in Tbilisi ready for immediate handoff or door delivery.'
                )}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] font-mono text-rose-600 font-bold">
              ✓ Fast Handoff
            </div>
          </motion.div>

          {/* Point 3 */}
          <motion.div
            whileHover={{ y: -4 }}
            className="bg-white border border-slate-300 hover:border-slate-900 rounded-3xl p-6 transition-all shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-300 flex items-center justify-center text-emerald-600 mb-5">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-black text-slate-900 uppercase tracking-tight mb-2">
                {t('უსაფრთხო შეფუთვა', 'Collector Packaging')}
              </h3>
              <p className="text-xs font-sans text-slate-600 leading-relaxed">
                {t(
                  'ვიცით, რამდენად ძვირფასია ფიგურის ყუთი და მდგომარეობა. ყველა ნივთი მყარად და დაცულად იფუთება.',
                  'Collectors care about undamaged boxes. Every item is padded and packaged safely for zero transit damage.'
                )}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] font-mono text-emerald-600 font-bold">
              ✓ Damage-Free Guarantee
            </div>
          </motion.div>

          {/* Point 4 */}
          <motion.div
            whileHover={{ y: -4 }}
            className="bg-white border border-slate-300 hover:border-slate-900 rounded-3xl p-6 transition-all shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-300 flex items-center justify-center text-amber-600 mb-5">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="text-base font-black text-slate-900 uppercase tracking-tight mb-2">
                {t('ანიმე ფანებისთვის შექმნილი', 'Built by Anime Fans')}
              </h3>
              <p className="text-xs font-sans text-slate-600 leading-relaxed">
                {t(
                  'ჩვენ ვიცით თითოეული სამყაროს ამბავი. შეგვიძლია გირჩიოთ სასურველი პერსონაჟი შენთვის ან საჩუქრად.',
                  'We live and breathe these anime worlds. We are always ready to help you pick the ideal collectible or gift.'
                )}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] font-mono text-amber-700 font-bold">
              ✓ Fan Community
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          CUSTOM FIGURE REQUEST SECTION
          "ეძებ კონკრეტულ ფიგურას?"
          ========================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <CustomFigureRequestBanner />
      </section>

      {/* =========================================================
          SECTION 6 — FINAL CTA
          "იპოვე შენი შემდეგი ფავორიტი."
          Clean, powerful, cinematic closer.
          ========================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#0c2d1f] via-[#133d2b] to-[#591122] border border-amber-300/30 p-8 sm:p-14 text-center shadow-lg text-white">
          {/* Top Gold Holiday Shimmer */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-300 via-yellow-200 to-[#e11d48]" />
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-300/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-5">
            <div className="inline-flex items-center gap-2 text-[#fef08a] text-xs font-mono font-bold tracking-wider uppercase">
              <Snowflake className="w-3.5 h-3.5 text-[#fef08a]" />
              <span>{t('შობა-ახალი წელი 2027 · KASOTO TBILISI', 'CHRISTMAS & NEW YEAR 2027 · KASOTO TBILISI')}</span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-black italic text-white uppercase tracking-tight leading-tight font-brand text-balance">
              {t('აჩუქე საყვარელი პერსონაჟი ახალ წელს.', 'Gift Their Favorite Character This New Year.')}
            </h2>

            <p className="text-xs sm:text-base font-sans text-emerald-50/90 leading-relaxed">
              {t(
                'ათეულობით ანიმე ფიგურა საახალწლო ფასდაკლებით გელოდება. შეარჩიე საჩუქარი შენთვის ან მეგობრისთვის დღესვე.',
                'Dozens of anime figures on Holiday Sale await. Pick the perfect gift for yourself or a fellow fan today.'
              )}
            </p>

            <div className="pt-3 flex flex-wrap items-center justify-center gap-4">
              <button
                id="bottom-see-figures-btn"
                onClick={() => onNavigate('catalog')}
                className="px-8 py-4 bg-[#c81e3a] hover:bg-[#a6162e] text-white font-black uppercase text-sm sm:text-base tracking-wider rounded-full transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:scale-98 flex items-center gap-2.5 group cursor-pointer border border-amber-300/35"
              >
                <Gift className="w-4 h-4 text-[#fef08a]" />
                <span className="font-black tracking-wide text-white">{t('საახალწლო აქციის ნახვა', 'Shop Holiday Sale')}</span>
                <ArrowRight className="w-4 h-4 text-white transition-transform group-hover:translate-x-1" />
              </button>

              <button
                id="bottom-terms-btn"
                onClick={() => onNavigate('about')}
                className="px-5 py-3.5 bg-white/10 hover:bg-white/20 text-white font-mono text-xs sm:text-sm font-semibold rounded-full border border-white/25 transition-all cursor-pointer backdrop-blur-sm"
              >
                {t('მიწოდების პირობები', 'Delivery & Terms')}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
