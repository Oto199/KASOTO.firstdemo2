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
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useProducts } from '../context/ProductContext';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { InfiniteSpiral } from '../components/InfiniteSpiral';
import { AccordionGallery, AccordionGalleryItem } from '../components/AccordionGallery';
import { FRANCHISES } from '../data/initialData';
import { Product, AnimeSeries } from '../types';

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
  const { products, articles, isWishlisted, toggleWishlist } = useProducts();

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
        subtitle: `${meta.japaneseTitle} • ${count} ${lang === 'ka' ? 'ფიგურა' : 'FIGURES'}`,
        badge: meta.iconCharacter,
        alt: meta.titleEn,
        onSelect: () => onNavigate('series', seriesKey),
      };
    });
  }, [lang, products, onNavigate]);

  return (
    <div className="space-y-20 sm:space-y-28 pb-20 relative overflow-hidden">
      {/* Ambient Cyber Grid & Radial Glows */}
      <div className="absolute inset-0 bg-micro-grid opacity-15 pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-gradient-to-b from-purple-900/20 via-cyan-950/10 to-transparent blur-[140px] pointer-events-none -z-10" />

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
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-rose-500/15 to-purple-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono font-bold tracking-wider uppercase backdrop-blur-md shadow-[0_0_15px_rgba(225,29,72,0.2)]">
              <Sparkles className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
              <span>{t('ყველაფერი ანიმეს ორბიტაზე.', 'Everything in Anime Orbit.')}</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black italic tracking-tight text-white leading-[1.14] font-brand">
              <span className="bg-gradient-to-r from-white via-rose-100 to-rose-300 bg-clip-text text-transparent drop-shadow-[0_0_35px_rgba(225,29,72,0.4)]">
                {t('შენი საყვარელი პერსონაჟები ერთ კოლექციაში.', 'Your Favorite Characters in One Collection.')}
              </span>
            </h1>

            {/* Supporting Description */}
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-xl font-sans">
              {t(
                'გადაახვიე, აღმოაჩინე და იპოვე შენი შემდეგი ფავორიტი. Demon Slayer, Chainsaw Man, Dandadan, Death Note, JJK, Naruto, JoJo, One Piece და სხვა.',
                'Scroll, discover, and find your next favorite. Demon Slayer, Chainsaw Man, Dandadan, Death Note, JJK, Naruto, JoJo, One Piece, and more.'
              )}
            </p>

            {/* Interactive Control & Gesture Hints */}
            <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-[11px]">
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300 flex flex-col items-center text-center gap-1">
                <span className="text-rose-400 text-base">🖱️</span>
                <span className="font-bold text-white text-[10px] uppercase">
                  {t('გაასრიალე', 'Drag / Swipe')}
                </span>
                <span className="text-[9px] text-slate-400">
                  {t('თავისუფალი ბრუნვა', 'Free rotation')}
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300 flex flex-col items-center text-center gap-1">
                <span className="text-rose-300 text-base">📜</span>
                <span className="font-bold text-white text-[10px] uppercase">
                  {t('სქროლით მართვა', 'Scroll Spin')}
                </span>
                <span className="text-[9px] text-slate-400">
                  {t('გვერდის გადახვევა', 'Page scroll sync')}
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300 flex flex-col items-center text-center gap-1">
                <span className="text-[#c9a76d] text-base">🔍</span>
                <span className="font-bold text-white text-[10px] uppercase">
                  {t('დააკლიკე', 'Click Card')}
                </span>
                <span className="text-[9px] text-slate-400">
                  {t('მყისიერი დეტალები', 'Quick view / buy')}
                </span>
              </div>
            </div>

            {/* Value Callout: Chibi Sale with Optimized Urgency Tags & Enlarged Numerals */}
            <div className="inline-flex flex-wrap items-center gap-3.5 px-4 py-2.5 rounded-2xl bg-[#120e18]/95 border border-red-500/40 shadow-xl backdrop-blur-md">
              <span className="px-2.5 py-1 rounded-md bg-[#dc2626] text-[#fef08a] font-black text-xs uppercase font-mono shadow-[0_0_14px_rgba(220,38,38,0.75)] border border-red-400/50 tracking-wider">
                -20% SALE
              </span>
              <span className="text-xs font-mono text-slate-300 font-semibold">
                {t('სასკოლო აქცია: ჩიბი ფიგურები', 'Chibi Minifigures Sale')}:
              </span>
              <div className="flex items-center gap-2 font-mono">
                <span className="line-through text-slate-400 font-bold text-sm sm:text-base">₾15</span>
                <span className="text-red-400 font-bold">→</span>
                <span className="text-white font-black text-2xl sm:text-3xl tracking-tight drop-shadow-sm">
                  ₾12<span className="text-xs text-slate-300 font-semibold ml-1">GEL</span>
                </span>
              </div>
            </div>

            {/* Primary & Secondary CTAs - Strengthened CTA Hierarchy */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                id="hero-see-figures-btn"
                onClick={() => onNavigate('catalog')}
                className="px-8 py-4 bg-[#ff0055] hover:bg-[#e6004c] text-white font-black uppercase text-sm sm:text-base tracking-wider rounded-full transition-all duration-300 shadow-[0_0_28px_rgba(255,0,85,0.65),0_10px_20px_rgba(0,0,0,0.4)] hover:shadow-[0_0_42px_rgba(255,0,85,0.9),0_14px_28px_rgba(0,0,0,0.5)] hover:-translate-y-0.5 active:translate-y-0 active:scale-98 flex items-center gap-2.5 group cursor-pointer"
              >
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
                className="px-5 py-3.5 bg-slate-900/60 hover:bg-slate-800/80 text-slate-300 hover:text-white font-mono text-xs sm:text-sm font-medium rounded-full border border-slate-700/60 hover:border-slate-500 transition-all flex items-center gap-2 cursor-pointer shadow-none backdrop-blur-sm"
              >
                <Compass className="w-4 h-4 text-slate-400 group-hover:text-slate-200" />
                <span>{t('კოლექციების ნახვა', 'Browse Universes')}</span>
              </button>
            </div>

            {/* Micro-Trust Signals */}
            <div className="pt-3 flex flex-wrap items-center gap-6 text-xs font-mono text-slate-400 border-t border-white/5">
              <div className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-rose-400" />
                <span>{t('სწრაფი მიწოდება თბილისში', 'Fast Tbilisi Delivery')}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>{t('უსაფრთხო შეფუთვა', 'Safe Packaging')}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Star className="w-4 h-4 text-[#c9a76d] fill-[#c9a76d]" />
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
            {/* Cinematic Radial Backlight Aura */}
            <div
              className="absolute inset-0 rounded-3xl blur-3xl opacity-40 -z-10 transition-colors duration-700 pointer-events-none"
              style={{
                background: `radial-gradient(circle, #e11d48 0%, rgba(13,13,20,0) 70%)`,
              }}
            />

            {/* Outer Stage Container */}
            <div className="relative w-full h-[520px] sm:h-[580px] lg:h-[620px] rounded-3xl bg-[#0c0c14]/95 border border-white/10 hover:border-rose-500/40 shadow-2xl backdrop-blur-xl overflow-hidden flex flex-col justify-between p-3 sm:p-4 transition-all duration-300">
              
              {/* Top Navigation & Controls Bar */}
              <div className="relative z-20 flex items-center justify-between gap-2 px-3 py-2 bg-black/50 backdrop-blur-md rounded-2xl border border-white/10">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse shadow-[0_0_8px_rgba(225,29,72,0.8)]" />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-rose-300">
                    {t('ანიმეს ორბიტა', 'ANIME ORBIT')}
                  </span>
                  <span className="text-[10px] font-mono text-slate-300 bg-white/10 px-2.5 py-0.5 rounded-md font-bold">
                    {products.length} {t('ფიგურა', 'Figures')}
                  </span>
                </div>

                {/* Direction & Animation Mode Controls */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setSpiralDirection((prev) => (prev === 'up' ? 'down' : 'up'))}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 hover:border-rose-400 text-slate-200 hover:text-rose-300 text-[11px] font-mono font-bold transition-all flex items-center gap-1 cursor-pointer shadow-sm active:scale-95"
                    title={t('მიმართულების შეცვლა (ზემოთ/ქვემოთ)', 'Toggle spin direction')}
                  >
                    <RotateCw className="w-3 h-3 text-rose-400" />
                    <span>{spiralDirection === 'up' ? '↑ UP' : '↓ DOWN'}</span>
                  </button>

                  <button
                    onClick={() =>
                      setSpiralAnimationMode((prev) =>
                        prev === 'all' ? 'drag' : prev === 'drag' ? 'scroll' : prev === 'scroll' ? 'auto' : 'all'
                      )
                    }
                    className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 hover:border-rose-400 text-rose-300 text-[11px] font-mono font-bold transition-all cursor-pointer shadow-sm active:scale-95 hidden sm:inline-flex"
                    title={t('მოძრაობის რეჟიმი', 'Change interaction mode')}
                  >
                    MODE: {spiralAnimationMode.toUpperCase()}
                  </button>
                </div>
              </div>

              {/* 3D Infinite Spiral Core Component */}
              <div className="relative flex-1 w-full overflow-hidden my-1">
                <InfiniteSpiral
                  items={spiralItems}
                  animationMode={spiralAnimationMode}
                  speed={0.48}
                  direction={spiralDirection}
                  radius={185}
                  cardWidth={124}
                  cardHeight={160}
                  verticalSpacing={66}
                  perspective={980}
                  cardRadius={14}
                  centerScale={1.22}
                  edgeBlur={4}
                  cardsPerTurn={7}
                  pauseOnHover
                  onItemClick={(item) => {
                    const prod = products.find((p) => p.id === item.id);
                    if (prod) onQuickView(prod);
                  }}
                />
              </div>

              {/* Floating Bottom Prompt Bar */}
              <div className="relative z-20 flex items-center justify-between gap-2 px-3 py-2 bg-black/60 backdrop-blur-md rounded-2xl border border-white/10 text-[11px] font-mono text-slate-300">
                <div className="flex items-center gap-2">
                  <span className="text-rose-400 font-bold">✦</span>
                  <span>{t('გაასრიალე მაუსით • გადაახვიე • დააკლიკე ნებისმიერ ფიგურას', 'Drag with cursor • Scroll page • Click any figure to view')}</span>
                </div>
                <span className="text-rose-300 font-bold text-[10px] hidden sm:inline-block px-2 py-0.5 rounded bg-rose-950/40 border border-rose-500/20">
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
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-rose-400 uppercase tracking-widest mb-1.5">
              <Flame className="w-3.5 h-3.5 text-rose-500" />
              <span>{t('ფანების ფავორიტები', 'FAN FAVORITES')}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black italic text-white uppercase tracking-tight font-brand">
              {t('ყველაზე მოთხოვნადი ფიგურები', 'Trending Collectibles')}
            </h2>
            <p className="text-xs sm:text-sm font-sans text-slate-400 mt-1 max-w-lg">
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
                  ? 'bg-gradient-to-r from-rose-600 to-[#e11d48] text-white font-black border-rose-500 shadow-[0_0_15px_rgba(225,29,72,0.35)]'
                  : 'bg-[#11111a] border-white/10 text-slate-400 hover:text-white hover:border-slate-600'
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
                    ? 'bg-rose-500/20 text-rose-300 font-black border-rose-500 shadow-[0_0_15px_rgba(225,29,72,0.25)]'
                    : 'bg-[#11111a] border-white/10 text-slate-400 hover:text-white hover:border-slate-600'
                }`}
              >
                {FRANCHISES[s].titleEn}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {trendingProducts.map((product) => (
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
            className="px-8 py-3.5 bg-gradient-to-r from-slate-900 to-slate-800 hover:from-rose-600 hover:to-[#e11d48] text-white font-mono font-bold rounded-full border border-slate-700 hover:border-rose-500 transition-all text-xs sm:text-sm inline-flex items-center gap-2 uppercase tracking-wider shadow-lg cursor-pointer"
          >
            <span>{t('სრული კატალოგის ნახვა (20+ ფიგურა)', 'View Full Catalog (20+ Figures)')}</span>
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
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1.5">
              <Compass className="w-3.5 h-3.5 text-cyan-400" />
              <span>{t('ანიმეს სამყაროები', 'EXPLORE UNIVERSES')}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black italic text-white uppercase tracking-tight">
              {t('აირჩიე შენი ანიმე', 'Shop By Anime')}
            </h2>
            <p className="text-xs sm:text-sm font-sans text-slate-400 mt-1 max-w-lg">
              {t(
                'გადადი შენი საყვარელი ანიმეს გვერდზე და აღმოაჩინე პერსონაჟების სრული შემადგენლობა.',
                'Dive into your favorite anime universe and explore all available character figures.'
              )}
            </p>
          </div>

          <button
            onClick={() => onNavigate('series', 'jjk')}
            className="text-xs font-mono font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 self-start sm:self-auto cursor-pointer"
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
            accentColor="#f59e0b"
            overlayColor="#07070d"
            textColor="#ffffff"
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
        <div className="bg-gradient-to-b from-[#11111a] to-[#0a0a0f] border border-white/10 rounded-3xl p-6 sm:p-10 relative overflow-hidden">
          {/* Subtle Ambient Drop Glow */}
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-fuchsia-600/15 rounded-full blur-3xl pointer-events-none" />

          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-fuchsia-500/15 border border-fuchsia-500/30 text-fuchsia-300 text-xs font-mono font-bold tracking-wider uppercase mb-2">
                <Zap className="w-3 h-3 text-fuchsia-400" />
                <span>NEW ARRIVALS • NEW DROP</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-black italic text-white uppercase tracking-tight">
                {t('ახალი შემოსული ფიგურები', 'Fresh Collectible Drop')}
              </h2>
              <p className="text-xs sm:text-sm font-sans text-slate-400 mt-1 max-w-lg">
                {t(
                  'ახლად დამატებული ჩიბი და ლიმიტირებული ფიგურები. მოასწარი შენი საყვარელი პერსონაჟის შეკვეთა.',
                  'Newly added chibi figures & limited edition collectibles. Grab your favorites while in stock.'
                )}
              </p>
            </div>

            {/* Carousel Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setArrivalsIndex((prev) => Math.max(0, prev - 1))}
                disabled={arrivalsIndex === 0}
                className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-fuchsia-400 text-slate-300 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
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
                className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-fuchsia-400 text-slate-300 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
                title={t('შემდეგი', 'Next')}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* New Arrivals Product Grid / Track */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.slice(arrivalsIndex, arrivalsIndex + 4).map((product) => (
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
          <div className="inline-flex items-center gap-1.5 text-xs font-mono text-rose-400 uppercase tracking-widest mb-2">
            <Star className="w-3.5 h-3.5 fill-[#c9a76d] text-[#c9a76d]" />
            <span>{t('სანდოობა & ხარისხი', 'WHY CHOOSE KASOTO')}</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black italic text-white uppercase tracking-tight font-brand">
            {t('რატომ ირჩევენ KASOTO-ს?', 'Crafted for Anime Fans')}
          </h2>
          <p className="text-xs sm:text-sm font-sans text-slate-400 mt-2">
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
            className="bg-[#11111a] border border-white/10 hover:border-rose-500/50 rounded-3xl p-6 transition-all shadow-lg flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-5">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-base font-black text-white uppercase tracking-tight mb-2">
                {t('შერჩეული კოლექცია', 'Curated Collection')}
              </h3>
              <p className="text-xs font-sans text-slate-400 leading-relaxed">
                {t(
                  'ყველა ფიგურა გადის ხარისხის შემოწმებას. ზუსტი ფერები, პრემიუმ PVC/ABS მასალა და ავთენტური დეტალები.',
                  'Every figure undergoes quality inspection. Vibrant colors, durable PVC/ABS material, and authentic character sculpts.'
                )}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/5 text-[11px] font-mono text-rose-400 font-bold">
              ✓ Verified Quality
            </div>
          </motion.div>

          {/* Point 2 */}
          <motion.div
            whileHover={{ y: -4 }}
            className="bg-[#11111a] border border-white/10 hover:border-rose-400/50 rounded-3xl p-6 transition-all shadow-lg flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-5">
                <Truck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-black text-white uppercase tracking-tight mb-2">
                {t('სწრაფი მიწოდება თბილისში', 'Fast Tbilisi Delivery')}
              </h3>
              <p className="text-xs font-sans text-slate-400 leading-relaxed">
                {t(
                  'არანაირი კვირეობით ლოდინი საზღვარგარეთიდან. ფიგურები უკვე თბილისშია და მოგეწოდებათ უმოკლეს ვადაში.',
                  'No waiting weeks for international postage. Items are in Tbilisi ready for immediate handoff or door delivery.'
                )}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/5 text-[11px] font-mono text-rose-400 font-bold">
              ✓ Fast Handoff
            </div>
          </motion.div>

          {/* Point 3 */}
          <motion.div
            whileHover={{ y: -4 }}
            className="bg-[#11111a] border border-white/10 hover:border-emerald-400/50 rounded-3xl p-6 transition-all shadow-lg flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-5">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-black text-white uppercase tracking-tight mb-2">
                {t('უსაფრთხო შეფუთვა', 'Collector Packaging')}
              </h3>
              <p className="text-xs font-sans text-slate-400 leading-relaxed">
                {t(
                  'ვიცით, რამდენად ძვირფასია ფიგურის ყუთი და მდგომარეობა. ყველა ნივთი მყარად და დაცულად იფუთება.',
                  'Collectors care about undamaged boxes. Every item is padded and packaged safely for zero transit damage.'
                )}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/5 text-[11px] font-mono text-emerald-400 font-bold">
              ✓ Damage-Free Guarantee
            </div>
          </motion.div>

          {/* Point 4 */}
          <motion.div
            whileHover={{ y: -4 }}
            className="bg-[#11111a] border border-white/10 hover:border-[#c9a76d]/50 rounded-3xl p-6 transition-all shadow-lg flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#c9a76d]/10 border border-[#c9a76d]/30 flex items-center justify-center text-[#c9a76d] mb-5">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="text-base font-black text-white uppercase tracking-tight mb-2">
                {t('ანიმე ფანებისთვის შექმნილი', 'Built by Anime Fans')}
              </h3>
              <p className="text-xs font-sans text-slate-400 leading-relaxed">
                {t(
                  'ჩვენ ვიცით თითოეული სამყაროს ამბავი. შეგვიძლია გირჩიოთ სასურველი პერსონაჟი შენთვის ან საჩუქრად.',
                  'We live and breathe these anime worlds. We are always ready to help you pick the ideal collectible or gift.'
                )}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/5 text-[11px] font-mono text-[#c9a76d] font-bold">
              ✓ Fan Community
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          SECTION 6 — FINAL CTA
          "იპოვე შენი შემდეგი ფავორიტი."
          Clean, powerful, cinematic closer.
          ========================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#170e1a] via-[#1a1128] to-[#14121a] border border-rose-500/30 p-8 sm:p-14 text-center shadow-2xl">
          {/* Ambient Lighting Particles */}
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-rose-600/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute inset-0 bg-bento-grid opacity-10 pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-rose-300 text-xs font-mono font-bold tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5 text-rose-400" />
              <span>START YOUR COLLECTION</span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-black italic text-white uppercase tracking-tight leading-tight font-brand">
              {t('იპოვე შენი შემდეგი ფავორიტი.', 'Find Your Next Favorite.')}
            </h2>

            <p className="text-xs sm:text-base font-sans text-slate-300 leading-relaxed">
              {t(
                'ათეულობით პერსონაჟი შენი საყვარელი ანიმეებიდან გელოდება. შეარჩიე შენი ფავორიტი და შეავსე შენი თარო დღესვე.',
                'Dozens of characters from iconic anime series await. Pick your favorite and upgrade your shelf today.'
              )}
            </p>

            <div className="pt-3 flex flex-wrap items-center justify-center gap-4">
              <button
                id="bottom-see-figures-btn"
                onClick={() => onNavigate('catalog')}
                className="px-8 py-4 bg-[#ff0055] hover:bg-[#e6004c] text-white font-black uppercase text-sm sm:text-base tracking-wider rounded-full transition-all duration-300 shadow-[0_0_28px_rgba(255,0,85,0.65),0_10px_20px_rgba(0,0,0,0.4)] hover:shadow-[0_0_42px_rgba(255,0,85,0.9),0_14px_28px_rgba(0,0,0,0.5)] hover:-translate-y-0.5 active:translate-y-0 active:scale-98 flex items-center gap-2.5 group cursor-pointer"
              >
                <span className="font-black tracking-wide text-white">{t('ყველა ფიგურის ნახვა', 'See Figures')}</span>
                <ArrowRight className="w-4 h-4 text-white transition-transform group-hover:translate-x-1" />
              </button>

              <button
                id="bottom-terms-btn"
                onClick={() => onNavigate('about')}
                className="px-5 py-3.5 bg-slate-900/60 hover:bg-slate-800/80 text-slate-300 hover:text-white font-mono text-xs sm:text-sm font-medium rounded-full border border-slate-700/60 hover:border-slate-500 transition-all cursor-pointer shadow-none backdrop-blur-sm"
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
