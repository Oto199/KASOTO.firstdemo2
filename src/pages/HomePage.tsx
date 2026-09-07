import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Zap,
  ShieldCheck,
  Truck,
  ArrowRight,
  Ruler,
  Star,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  ExternalLink,
  Eye,
  ShoppingBag,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useProducts } from '../context/ProductContext';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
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
  onOpenScaleGuide,
}) => {
  const { lang, t } = useLanguage();
  const { products, articles } = useProducts();
  const [activeTab, setActiveTab] = useState<AnimeSeries | 'all'>('all');
  const [heroIndex, setHeroIndex] = useState(0);

  // Featured Carousel items
  const heroProducts = products.filter((p) => p.isFeatured).length > 0
    ? products.filter((p) => p.isFeatured)
    : products.slice(0, 6);

  const currentHero = heroProducts[heroIndex % heroProducts.length] || products[0];

  const handleNextHero = () => {
    setHeroIndex((prev) => (prev + 1) % heroProducts.length);
  };

  const handlePrevHero = () => {
    setHeroIndex((prev) => (prev - 1 + heroProducts.length) % heroProducts.length);
  };

  const filteredProducts =
    activeTab === 'all'
      ? products.filter((p) => p.isFeatured).slice(0, 8)
      : products.filter((p) => p.animeSeries === activeTab);

  const franchisesList: AnimeSeries[] = ['jjk', 'naruto', 'hxh', 'onepiece', 'jojo'];

  const heroFranchise = FRANCHISES[currentHero?.animeSeries];

  return (
    <div className="space-y-12 pb-16 relative">
      {/* Background Bento Overlay */}
      <div className="absolute inset-0 opacity-10 bg-bento-grid pointer-events-none" />

      {/* HERO & SPOTLIGHT BENTO GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Bento Block 1: Main Hero Banner (Large 8-col) */}
          <div className="lg:col-span-8 bg-[#11111a] border border-amber-500/30 rounded-3xl p-6 sm:p-8 relative overflow-hidden group flex flex-col lg:flex-row items-center lg:items-center justify-between gap-6">
            {/* Glow Orbs */}
            <div className="absolute -right-20 -bottom-20 w-[450px] h-[450px] bg-gradient-to-t from-amber-500/20 to-transparent rounded-full blur-3xl pointer-events-none" />
            
            <div className="relative z-10 flex-1 space-y-4 max-w-lg">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 text-[10px] font-black uppercase tracking-wider rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)] flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  {t('🎒 სასკოლო აქცია (-20%)', '🎒 Back to School Sale')}
                </span>
                {currentHero && (
                  <span className="px-3 py-1 border border-amber-400/50 text-amber-300 text-[10px] font-black uppercase tracking-wider rounded-full">
                    {lang === 'ka' ? currentHero.characterKa : currentHero.characterEn}
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-5xl font-black italic tracking-tight leading-[0.98] text-white">
                {t('ყველაფერი ანიმეს', 'Everything in the')} <br />
                <span className="text-amber-300 drop-shadow-[0_0_15px_rgba(245,158,11,0.4)]">
                  {t('ორბიტის გარშემო', 'Anime Orbit')}
                </span>
              </h1>

              <p className="text-gray-400 font-mono text-xs sm:text-sm uppercase leading-relaxed">
                {t(
                  'ჩიბი & ანიმეს ფიგურები თბილისში 15₾ ➜ 12₾. მიწოდება ნებისმიერ ლოკაციაზე თბილისში.',
                  'Chibi anime collectibles in Tbilisi ₾15 ➜ ₾12. Delivery to any location in Tbilisi.'
                )}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={() => onNavigate('catalog')}
                  className="px-6 py-3 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-black uppercase italic text-xs sm:text-sm rounded-full transition-all shadow-lg active:scale-95 flex items-center gap-2"
                >
                  <span>{t('აქციის კატალოგი (12₾)', 'Shop Chibi Sale (₾12)')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {currentHero && (
                  <div className="flex items-baseline gap-1.5 font-mono">
                    <span className="line-through text-slate-500 text-sm">₾{currentHero.originalPrice || 15}</span>
                    <span className="text-xl font-mono text-amber-300 font-black">
                      ₾{currentHero.price}.00
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Featured Product Carousel Box with Catalogue Photo Dimensions */}
            {currentHero && (
              <div className="w-full sm:w-72 shrink-0 relative z-10">
                <div className="bg-cyber-card border border-amber-500/40 hover:border-amber-400/80 rounded-2xl overflow-hidden shadow-2xl transition-all duration-300">
                  {/* Image Container matching Catalogue ProductCard photo dimensions (h-64) */}
                  <div
                    onClick={() => onQuickView(currentHero)}
                    className="relative h-64 w-full bg-slate-950/80 overflow-hidden cursor-pointer group/img"
                  >
                    <SafeImage
                      key={currentHero.id}
                      src={currentHero.imageFront}
                      alt={lang === 'ka' ? currentHero.titleKa : currentHero.titleEn}
                      animeSeries={currentHero.animeSeries}
                      characterName={lang === 'ka' ? currentHero.characterKa : currentHero.characterEn}
                      className="w-full h-full object-cover object-center group-hover/img:scale-105 transition-transform duration-500"
                    />

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />

                    {/* Carousel Navigation Arrows Overlay */}
                    <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePrevHero();
                        }}
                        className="p-1.5 bg-black/60 hover:bg-amber-400 hover:text-black text-white rounded-full backdrop-blur-md border border-white/20 transition-all active:scale-95 shadow-md"
                        title={t('წინა', 'Previous')}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleNextHero();
                        }}
                        className="p-1.5 bg-black/60 hover:bg-amber-400 hover:text-black text-white rounded-full backdrop-blur-md border border-white/20 transition-all active:scale-95 shadow-md"
                        title={t('შემდეგი', 'Next')}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Franchise Badge Top Left */}
                    <div className="absolute top-3 left-3 z-20">
                      <span
                        className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase rounded-md backdrop-blur-md shadow-md text-white border border-white/10"
                        style={{ backgroundColor: `${heroFranchise?.badgeColor || '#d946ef'}dd` }}
                      >
                        {heroFranchise ? (lang === 'ka' ? heroFranchise.titleKa : heroFranchise.titleEn) : currentHero.animeSeries}
                      </span>
                    </div>

                    {/* Height & Specs Pill Bottom Overlay */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-mono z-10 pointer-events-none">
                      <span className="px-2 py-0.5 bg-black/70 backdrop-blur-md text-amber-300 border border-amber-500/30 rounded-md font-bold">
                        ⚡ {currentHero.heightCm} CM • CHIBI
                      </span>
                      <span className="px-2 py-0.5 bg-black/70 backdrop-blur-md text-slate-300 border border-slate-700 rounded-md">
                        {currentHero.material}
                      </span>
                    </div>
                  </div>

                  {/* Card Details & Footer */}
                  <div className="p-3 bg-slate-900/95 space-y-2">
                    <div
                      onClick={() => onQuickView(currentHero)}
                      className="cursor-pointer"
                    >
                      <div className="text-[10px] font-mono text-slate-400">
                        {lang === 'ka' ? currentHero.characterKa : currentHero.characterEn}
                      </div>
                      <h4 className="text-xs font-bold text-white hover:text-amber-400 transition-colors line-clamp-1">
                        {lang === 'ka' ? currentHero.titleKa : currentHero.titleEn}
                      </h4>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-800">
                      <div className="flex items-baseline gap-1.5">
                        <span className="line-through text-slate-500 text-xs font-mono">₾15</span>
                        <span className="text-sm font-black text-amber-300 font-mono">
                          ₾{currentHero.price}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => onQuickView(currentHero)}
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition-colors"
                          title={t('ნახვა', 'View')}
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDirectOrder(currentHero)}
                          className="px-2.5 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black rounded-lg text-[10px] uppercase font-mono shadow-sm hover:from-amber-400 hover:to-orange-400 active:scale-95 transition-all"
                        >
                          {t('შეკვეთა', 'Order')}
                        </button>
                      </div>
                    </div>

                    {/* Pagination Indicator Dots */}
                    <div className="flex items-center justify-center gap-1.5 pt-1">
                      {heroProducts.map((item, idx) => (
                        <button
                          key={item.id}
                          onClick={() => setHeroIndex(idx)}
                          className={`h-1.5 rounded-full transition-all ${
                            idx === (heroIndex % heroProducts.length)
                              ? 'w-5 bg-amber-400'
                              : 'w-1.5 bg-slate-700 hover:bg-slate-500'
                          }`}
                          title={lang === 'ka' ? item.titleKa : item.titleEn}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column Bento Blocks (4-col stacked) */}
          <div className="lg:col-span-4 grid grid-cols-1 gap-4">
            {/* Bento Block 2: Spotlight / New Arrival */}
            <div className="bg-[#11111a] border border-white/10 hover:border-[#00e5ff]/40 transition-colors rounded-3xl p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-mono text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 bg-[#d946ef] rounded-full animate-pulse" />
                  <span>{t('ახალი მიღება / NEW ARRIVAL', 'New Arrival')}</span>
                </h3>

                {products[1] && (
                  <div
                    onClick={() => onQuickView(products[1])}
                    className="flex items-center gap-4 cursor-pointer group"
                  >
                    <div className="w-20 h-20 bg-[#1a1a2e] rounded-2xl border border-white/10 overflow-hidden shrink-0">
                      <img
                        src={products[1].imageFront}
                        alt=""
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                      />
                    </div>
                    <div>
                      <p className="font-black text-sm uppercase italic text-white group-hover:text-[#00e5ff] transition-colors line-clamp-1">
                        {lang === 'ka' ? products[1].titleKa : products[1].titleEn}
                      </p>
                      <p className="text-[#00e5ff] font-mono text-xs">
                        {FRANCHISES[products[1].animeSeries]?.titleEn || products[1].animeSeries}
                      </p>
                      <p className="text-lg font-bold text-white font-mono mt-1">
                        ₾{products[1].price}.00
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs font-mono text-slate-400">
                <span>Collector Packaging Included</span>
                <button
                  onClick={onOpenScaleGuide}
                  className="text-cyan-400 hover:underline flex items-center gap-1"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>{t('ზომები (CM)', 'Size Guide')}</span>
                </button>
              </div>
            </div>

            {/* Bento Block 3: Online Store Highlight */}
            <div className="bg-[#d946ef]/10 border border-[#d946ef]/30 rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between">
              <div className="z-10 relative space-y-2">
                <h3 className="font-black text-2xl italic leading-none text-white">
                  ONLINE <br />
                  <span className="text-[#d946ef]">ANIME STORE</span>
                </h3>
                <p className="text-xs text-gray-300 font-mono leading-relaxed">
                  {t(
                    'ანიმეს ფიგურების ონლაინ მაღაზია. შეკვეთებს ვაწვდით პირადად ნებისმიერ ლოკაციაზე თბილისის მასშტაბით.',
                    'Online anime collectibles store. We deliver orders directly to any location across Tbilisi.'
                  )}
                </p>
              </div>

              <div className="pt-4 flex items-center gap-3 text-xs font-mono text-emerald-400 z-10">
                <ShieldCheck className="w-4 h-4" />
                <span>{t('მიწოდება მთელ თბილისში', 'Delivery Across Tbilisi')}</span>
              </div>

              <div className="absolute -bottom-8 -right-8 text-8xl text-white/5 font-black pointer-events-none">
                ✓
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FRANCHISE SHOWCASE BENTO GRID (5 Columns) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="flex items-end justify-between mb-4">
          <div>
            <div className="text-xs font-mono text-[#00e5ff] uppercase tracking-widest mb-1">
              FRANCHISE HUBS
            </div>
            <h2 className="text-2xl font-black italic text-white uppercase tracking-tight">
              {t('აირჩიე შენი ანიმეს სამყარო', 'Explore Anime Universes')}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {franchisesList.map((seriesKey, index) => {
            const meta = FRANCHISES[seriesKey];
            const seriesProductsCount = products.filter((p) => p.animeSeries === seriesKey).length;

            return (
              <motion.div
                key={seriesKey}
                whileHover={{ y: -4 }}
                onClick={() => onNavigate('series', seriesKey)}
                className="bg-[#11111a] border border-white/5 rounded-3xl p-5 flex flex-col justify-between hover:border-[#00e5ff]/50 transition-all cursor-pointer group min-h-[160px] relative overflow-hidden"
              >
                <div className="absolute inset-0 opacity-10 group-hover:opacity-25 transition-opacity pointer-events-none">
                  <img src={meta.bannerImage} alt="" className="w-full h-full object-cover" />
                </div>

                <div className="relative z-10 flex flex-col justify-between h-full space-y-4">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-mono text-gray-500 uppercase">
                      FRANCHISE_0{index + 1}
                    </span>
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: meta.badgeColor }}
                    />
                  </div>

                  <div>
                    <h4 className="font-black text-xl italic text-white group-hover:text-[#00e5ff] transition-colors uppercase">
                      {lang === 'ka' ? meta.titleKa : meta.titleEn}
                    </h4>
                    <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                      {meta.japaneseTitle}
                    </p>
                  </div>

                  <div className="flex justify-between items-end pt-2 border-t border-white/5">
                    <span className="text-[10px] font-mono font-bold text-gray-400">
                      {seriesProductsCount} ITEMS
                    </span>
                    <div className="w-7 h-7 rounded-full border border-white/10 group-hover:border-[#00e5ff] group-hover:bg-[#00e5ff] group-hover:text-black flex items-center justify-center text-xs transition-all text-white font-mono">
                      →
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* FEATURED ARTIFACTS CATALOG GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="text-xs font-mono text-[#d946ef] uppercase tracking-widest mb-1">
              {t('ორიგინალი კოლექციები', 'Original Collectibles')}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black italic text-white uppercase tracking-tight">
              {t('რჩეული ანიმეს ფიგურები', 'Featured Collectible Figures')}
            </h2>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 font-mono text-xs">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-full border transition-all shrink-0 ${
                activeTab === 'all'
                  ? 'bg-[#d946ef] text-slate-950 font-black border-[#d946ef] shadow-[0_0_12px_rgba(217,70,239,0.4)]'
                  : 'bg-[#11111a] border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {t('ყველა', 'All')}
            </button>
            {franchisesList.map((s) => (
              <button
                key={s}
                onClick={() => setActiveTab(s)}
                className={`px-4 py-2 rounded-full border transition-all shrink-0 ${
                  activeTab === s
                    ? 'bg-[#00e5ff] text-slate-950 font-black border-[#00e5ff] shadow-[0_0_12px_rgba(0,229,255,0.4)]'
                    : 'bg-[#11111a] border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {FRANCHISES[s].titleEn}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={onQuickView}
              onDirectOrder={onDirectOrder}
            />
          ))}
        </div>

        <div className="mt-10 text-center">
          <button
            onClick={() => onNavigate('catalog')}
            className="px-8 py-3.5 bg-white hover:bg-[#00e5ff] text-black font-mono font-black rounded-full transition-all text-xs sm:text-sm inline-flex items-center gap-2 uppercase tracking-wide"
          >
            <span>{t('სრული კატალოგის ნახვა (20+ ფიგურა)', 'View Full Catalog (20+ Figures)')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* ANIME JOURNAL BENTO BLOCK */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="p-8 sm:p-10 bg-[#11111a] border border-white/10 rounded-3xl space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-mono text-[#00e5ff] uppercase tracking-widest mb-1">
                KASOTO JOURNAL
              </div>
              <h2 className="text-2xl sm:text-3xl font-black italic text-white uppercase tracking-tight">
                {t('ანიმეს გიდი & კოლექციონერის სიახლეები', 'Collector Guides & Anime News')}
              </h2>
            </div>

            <button
              onClick={() => onNavigate('journal')}
              className="text-xs font-mono font-bold text-[#00e5ff] hover:underline flex items-center gap-1"
            >
              <span>{t('ყველა სტატია', 'Read All Articles')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {articles.slice(0, 2).map((article) => (
              <div
                key={article.id}
                onClick={() => onNavigate('journal', article.id)}
                className="bg-slate-950 border border-white/10 hover:border-[#00e5ff]/50 rounded-2xl p-5 cursor-pointer transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400 mb-3">
                    <span className="px-2.5 py-0.5 bg-[#d946ef]/20 text-[#d946ef] rounded-full border border-[#d946ef]/30 font-bold">
                      {lang === 'ka' ? article.categoryKa : article.categoryEn}
                    </span>
                    <span>•</span>
                    <span>{article.date}</span>
                  </div>

                  <h3 className="text-lg font-bold text-white group-hover:text-[#00e5ff] transition-colors mb-2">
                    {lang === 'ka' ? article.titleKa : article.titleEn}
                  </h3>

                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-2 font-sans">
                    {lang === 'ka' ? article.excerptKa : article.excerptEn}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between text-xs font-mono text-slate-400 group-hover:text-white">
                  <span>{article.author}</span>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-[#00e5ff] transition-colors" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
