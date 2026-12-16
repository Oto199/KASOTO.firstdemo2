import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Filter,
  Search,
  SlidersHorizontal,
  Grid,
  List,
  X,
  Sparkles,
  RotateCcw,
  ShoppingBag,
  Eye,
  Heart,
  Check,
  Instagram,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useProducts } from '../context/ProductContext';
import { ProductCard } from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/ProductCardSkeleton';
import { Product, AnimeSeries, FilterState } from '../types';
import { FRANCHISES } from '../data/initialData';
import { SafeImage } from '../components/SafeImage';
import { CustomFigureRequestBanner } from '../components/CustomFigureRequestBanner';

interface CatalogPageProps {
  initialSeries?: string;
  onQuickView: (product: Product) => void;
  onDirectOrder: (product: Product) => void;
}

export const CatalogPage: React.FC<CatalogPageProps> = ({
  initialSeries,
  onQuickView,
  onDirectOrder,
}) => {
  const { lang, t } = useLanguage();
  const { products, isLoadingProducts, wishlist, toggleWishlist, isWishlisted } = useProducts();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showWishlistOnly, setShowWishlistOnly] = useState(initialSeries === 'wishlist');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [filters, setFilters] = useState<FilterState>({
    series: (initialSeries && initialSeries !== 'wishlist' ? initialSeries : 'all') as AnimeSeries | 'all',
    searchQuery: '',
    maxPrice: 300,
    minHeight: 0,
    maxHeight: 25,
    inStockOnly: false,
    limitedEditionOnly: false,
    figureType: 'all',
    sortBy: 'featured',
  });

  // Filtered & Sorted Products
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (showWishlistOnly && !wishlist.includes(p.id)) return false;
        if (filters.series !== 'all' && p.animeSeries !== filters.series) return false;
        if (filters.figureType !== 'all' && (p.figureType || 'minifigure') !== filters.figureType) return false;
        if (p.price > filters.maxPrice) return false;
        if (p.heightCm < filters.minHeight || p.heightCm > filters.maxHeight) return false;
        if (filters.inStockOnly && !p.inStock) return false;
        if (filters.limitedEditionOnly && !p.isLimitedEdition) return false;

        if (filters.searchQuery.trim()) {
          const q = filters.searchQuery.toLowerCase();
          const matchTitle = (p.titleKa + p.titleEn).toLowerCase().includes(q);
          const matchChar = (p.characterKa + p.characterEn).toLowerCase().includes(q);
          if (!matchTitle && !matchChar) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (filters.sortBy === 'price-asc') return a.price - b.price;
        if (filters.sortBy === 'price-desc') return b.price - a.price;
        if (filters.sortBy === 'height-asc') return a.heightCm - b.heightCm;
        if (filters.sortBy === 'height-desc') return b.heightCm - a.heightCm;
        if (filters.sortBy === 'featured') return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
        return 0;
      });
  }, [products, filters, showWishlistOnly, wishlist]);

  const resetFilters = () => {
    setShowWishlistOnly(false);
    setFilters({
      series: 'all',
      searchQuery: '',
      maxPrice: 300,
      minHeight: 0,
      maxHeight: 25,
      inStockOnly: false,
      limitedEditionOnly: false,
      figureType: 'all',
      sortBy: 'featured',
    });
  };

  const activeFilterCount =
    (filters.series !== 'all' ? 1 : 0) +
    (filters.figureType !== 'all' ? 1 : 0) +
    (filters.searchQuery ? 1 : 0) +
    (filters.maxPrice < 300 ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0) +
    (filters.limitedEditionOnly ? 1 : 0) +
    (showWishlistOnly ? 1 : 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-300">
        <div>
          <div className="text-xs font-mono text-[#14532d] uppercase tracking-wider mb-1 font-bold">
            KASOTO HOLIDAY CATALOG ❄
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight font-brand">
            {showWishlistOnly
              ? t('სურვილების სია', 'Wishlist Figures')
              : t('ანიმეს ფიგურების კატალოგი', 'Anime Collectibles Catalog')}
          </h1>
          <p className="text-xs font-mono text-slate-500 mt-1">
            {isLoadingProducts
              ? t('კატალოგი იტვირთება...', 'Loading catalog...')
              : t(`სულ მოიძებნა ${filteredProducts.length} ფიგურა`, `Showing ${filteredProducts.length} collectibles`)}
          </p>
        </div>

        {/* Sorting Dropdown, Search Bar & View Mode Toggle */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Sort Dropdown - Placed to the LEFT of Search Input */}
          <div className="bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 flex items-center gap-1.5 shadow-xs">
            <span className="text-slate-500 font-bold hidden sm:inline">{t('სორტირება:', 'Sort:')}</span>
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value as any })}
              className="bg-transparent text-slate-900 outline-none cursor-pointer text-xs font-mono font-medium"
            >
              <option value="featured" className="bg-white text-slate-900">{t('რჩეული', 'Featured First')}</option>
              <option value="price-asc" className="bg-white text-slate-900">{t('ფასი: დაბლიდან მაღლა', 'Price: Low to High')}</option>
              <option value="price-desc" className="bg-white text-slate-900">{t('ფასი: მაღლიდან დაბლა', 'Price: High to Low')}</option>
              <option value="height-asc" className="bg-white text-slate-900">{t('ზომა: პატარადან დიდისკენ', 'Height: Small to Large')}</option>
              <option value="height-desc" className="bg-white text-slate-900">{t('ზომა: დიდიდან პატარისკენ', 'Height: Large to Small')}</option>
            </select>
          </div>

          {/* Search Bar */}
          <div className="relative flex-1 md:w-64 bg-white border border-slate-300 rounded-xl px-3 py-2 flex items-center gap-2 text-xs font-mono shadow-xs">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder={t('ძებნა ფიგურაში...', 'Search catalog...')}
              value={filters.searchQuery}
              onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
              className="w-full bg-transparent text-slate-900 placeholder:text-slate-400 outline-none"
            />
            {filters.searchQuery && (
              <button onClick={() => setFilters({ ...filters, searchQuery: '' })} className="cursor-pointer">
                <X className="w-3.5 h-3.5 text-slate-400 hover:text-slate-900" />
              </button>
            )}
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-white border border-slate-300 rounded-xl p-1 shadow-xs">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'grid' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'list' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Filter Button */}
          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden px-3 py-2 bg-white border border-slate-300 hover:border-slate-900 rounded-xl flex items-center gap-1.5 text-xs font-mono font-bold text-slate-800 shadow-xs cursor-pointer active:scale-95"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-rose-600" />
            <span>{t('ფილტრები', 'Filters')}</span>
            {activeFilterCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] flex items-center justify-center font-bold">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* 3. Product Catalog Custom Order Reminder */}
      <a
        href="https://instagram.com/kasoto.shop/"
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-50/75 via-white to-red-50/60 border border-emerald-900/15 hover:border-[#c81e3a] text-xs font-mono text-slate-700 hover:text-[#c81e3a] transition-all shadow-xs"
      >
        <div className="flex items-center gap-2">
          <span className="text-[#14532d] font-bold">❄</span>
          <span className="font-semibold text-slate-900 group-hover:text-[#c81e3a] transition-colors">
            {t(
              'ვერ იპოვე სასურველი ფიგურა? ჩვენ შეგვიძლია დაგეხმაროთ მის ჩამოტანაში →',
              "Can't find your desired figure? We can help import it →"
            )}
          </span>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-bold text-[#c81e3a] font-mono shrink-0">
          <Instagram className="w-3.5 h-3.5" />
          <span>@kasoto.shop</span>
        </span>
      </a>

      {/* Mobile Franchise Quick Chips Bar */}
      <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setFilters({ ...filters, series: 'all' })}
          className={`px-3 py-1.5 rounded-full border text-xs font-mono font-bold transition-all shrink-0 cursor-pointer ${
            filters.series === 'all'
              ? 'bg-[#c81e3a] text-white border-[#c81e3a] shadow-xs'
              : 'bg-white border-slate-300 text-slate-700 shadow-xs'
          }`}
        >
          {t('ყველა', 'All')} ({products.length})
        </button>
        {(Object.keys(FRANCHISES) as AnimeSeries[]).map((s) => {
          const meta = FRANCHISES[s];
          const count = products.filter((p) => p.animeSeries === s).length;
          const isSelected = filters.series === s;
          return (
            <button
              key={s}
              onClick={() => setFilters({ ...filters, series: isSelected ? 'all' : s })}
              className={`px-3 py-1.5 rounded-full border text-xs font-mono font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1 ${
                isSelected
                  ? 'bg-rose-50 text-rose-700 border-rose-400 font-bold shadow-xs'
                  : 'bg-white border-slate-300 text-slate-700 shadow-xs'
              }`}
            >
              <span>{lang === 'ka' ? meta.titleKa : meta.titleEn}</span>
              <span className="text-[10px] text-slate-400">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Main Layout: Left Sidebar Filters + Right Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Filter Sidebar (Desktop) */}
        <div className="hidden lg:block lg:col-span-3 space-y-6">
          <div className="p-5 bg-white border border-slate-300 rounded-2xl space-y-6 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-300 font-mono text-xs">
              <span className="font-bold text-slate-900 uppercase flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4 text-rose-600" />
                {t('ფილტრები', 'Filters')}
              </span>
              {activeFilterCount > 0 && (
                <button
                  onClick={resetFilters}
                  className="text-slate-500 hover:text-rose-600 flex items-center gap-1 text-[11px] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  {t('გასუფთავება', 'Reset')}
                </button>
              )}
            </div>

            {/* Wishlist Toggle Filter */}
            <div>
              <button
                onClick={() => setShowWishlistOnly(!showWishlistOnly)}
                className={`w-full p-2.5 rounded-xl text-xs font-mono font-bold border flex items-center justify-between transition-all cursor-pointer ${
                  showWishlistOnly
                    ? 'bg-rose-50 border-rose-400 text-rose-700 shadow-xs'
                    : 'bg-slate-50 border-slate-300 text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Heart className={`w-4 h-4 ${showWishlistOnly ? 'fill-current text-rose-600' : ''}`} />
                  {t('მხოლოდ სურვილების სია', 'Wishlist Only')}
                </span>
                <span className="px-2 py-0.5 bg-slate-200 text-slate-800 rounded text-[10px] font-bold">{wishlist.length}</span>
              </button>
            </div>

            {/* Franchise Category List */}
            <div>
              <label className="block text-xs font-mono text-slate-500 uppercase tracking-wider mb-2 font-semibold">
                {t('ფრენჩაიზი', 'Franchise')}
              </label>
              <div className="space-y-1 font-mono text-xs">
                <button
                  onClick={() => setFilters({ ...filters, series: 'all' })}
                  className={`w-full text-left px-3 py-2 rounded-xl transition-colors cursor-pointer ${
                    filters.series === 'all'
                      ? 'bg-rose-50 border border-rose-300 text-rose-700 font-bold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {t('ყველა ფრენჩაიზი', 'All Franchises')} ({products.length})
                </button>
                {(Object.keys(FRANCHISES) as AnimeSeries[]).map((s) => {
                  const meta = FRANCHISES[s];
                  const count = products.filter((p) => p.animeSeries === s).length;
                  return (
                    <button
                      key={s}
                      onClick={() => setFilters({ ...filters, series: s })}
                      className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between transition-colors cursor-pointer ${
                        filters.series === s
                          ? 'bg-rose-50 border border-rose-300 text-rose-700 font-bold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span>{lang === 'ka' ? meta.titleKa : meta.titleEn}</span>
                      <span className="text-slate-400 text-[10px] font-semibold">({count})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Figure Type Filter */}
            <div>
              <label className="block text-xs font-mono text-slate-500 uppercase tracking-wider mb-2 font-semibold">
                {t('ფიგურის ტიპი / მასშტაბი', 'Figure Type / Scale')}
              </label>
              <div className="grid grid-cols-2 gap-1.5 font-mono text-xs">
                <button
                  onClick={() => setFilters({ ...filters, figureType: 'all' })}
                  className={`col-span-2 px-2 py-2 rounded-xl text-center text-[11px] font-bold transition-colors cursor-pointer ${
                    filters.figureType === 'all'
                      ? 'bg-rose-50 border border-rose-300 text-rose-700'
                      : 'bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-300'
                  }`}
                >
                  {t('ყველა ტიპი', 'All Types')} ({products.length})
                </button>
                <button
                  onClick={() => setFilters({ ...filters, figureType: 'minifigure' })}
                  className={`px-2 py-2 rounded-xl text-center text-[10px] font-bold transition-colors cursor-pointer ${
                    filters.figureType === 'minifigure'
                      ? 'bg-rose-50 border border-rose-300 text-rose-700'
                      : 'bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-300'
                  }`}
                >
                  {t('მინი (7-10 სმ)', 'Mini (7-10 cm)')}
                </button>
                <button
                  onClick={() => setFilters({ ...filters, figureType: 'standard' })}
                  className={`px-2 py-2 rounded-xl text-center text-[10px] font-bold transition-colors cursor-pointer ${
                    filters.figureType === 'standard'
                      ? 'bg-rose-50 border border-rose-300 text-rose-700'
                      : 'bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-300'
                  }`}
                >
                  {t('Pop Up Scale (14-16 სმ)', 'Pop Up Scale (14-16 cm)')}
                </button>
                <button
                  onClick={() => setFilters({ ...filters, figureType: 'masterlise' })}
                  className={`px-2 py-2 rounded-xl text-center text-[10px] font-bold transition-colors cursor-pointer ${
                    filters.figureType === 'masterlise'
                      ? 'bg-rose-50 border border-rose-300 text-rose-700'
                      : 'bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-300'
                  }`}
                >
                  {t('მასტერლაისი (18-25+ სმ)', 'Masterlise (18-25+ cm)')}
                </button>
                <button
                  onClick={() => setFilters({ ...filters, figureType: 'other' })}
                  className={`px-2 py-2 rounded-xl text-center text-[10px] font-bold transition-colors cursor-pointer ${
                    filters.figureType === 'other'
                      ? 'bg-rose-50 border border-rose-300 text-rose-700'
                      : 'bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-300'
                  }`}
                >
                  {t('სხვა / აქსესუარი', 'Other / Collectible')}
                </button>
              </div>
            </div>

            {/* Price Filter Slider */}
            <div>
              <div className="flex justify-between text-xs font-mono text-slate-500 mb-2">
                <span>{t('მაქს. ფასი', 'Max Price')}:</span>
                <span className="text-slate-900 font-bold">₾{filters.maxPrice} GEL</span>
              </div>
              <input
                type="range"
                min="10"
                max="300"
                step="5"
                value={filters.maxPrice}
                onChange={(e) => setFilters({ ...filters, maxPrice: Number(e.target.value) })}
                className="w-full accent-rose-600 cursor-pointer"
              />
            </div>

            {/* Quick Checkboxes */}
            <div className="space-y-2 pt-2 border-t border-slate-200 text-xs font-mono">
              <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.limitedEditionOnly}
                  onChange={(e) =>
                    setFilters({ ...filters, limitedEditionOnly: e.target.checked })
                  }
                  className="rounded accent-rose-600"
                />
                <span>{t('მხოლოდ Limited Edition', 'Limited Edition Only')}</span>
              </label>

              <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.inStockOnly}
                  onChange={(e) => setFilters({ ...filters, inStockOnly: e.target.checked })}
                  className="rounded accent-rose-600"
                />
                <span>{t('მხოლოდ მარაგში', 'In Stock Only')}</span>
              </label>
            </div>
          </div>
        </div>

        {/* Right Catalog Results */}
        <div className="lg:col-span-9 space-y-6">
          {isLoadingProducts ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="p-8 sm:p-12 bg-white border border-slate-300 rounded-3xl text-center font-mono shadow-xs relative overflow-hidden">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-80 bg-rose-50/80 rounded-full blur-3xl pointer-events-none -z-10" />

              <div className="max-w-md mx-auto space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 text-rose-500 flex items-center justify-center mx-auto text-2xl shadow-xs">
                  👀
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 font-brand tracking-tight">
                    {t('ვერ იპოვე რასაც ეძებ? 👀', "Can't find what you're looking for? 👀")}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">
                    {t(
                      'თუ სასურველი ფიგურა ჩვენს კატალოგში არ არის, შეგვიძლია დაგეხმაროთ მის მოძიებასა და ჩამოტანაში.',
                      'If your desired figure is not in our catalog, we can help source and import it for you.'
                    )}
                  </p>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <a
                    href="https://instagram.com/kasoto.shop/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto px-6 py-3.5 bg-[#c81e3a] hover:bg-[#a6162e] text-white font-mono font-bold text-xs sm:text-sm rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                  >
                    <Instagram className="w-4 h-4 text-white" />
                    <span>{t('მოგვწერე სასურველი ფიგურა', 'Request Desired Figure')}</span>
                  </a>

                  <button
                    onClick={resetFilters}
                    className="w-full sm:w-auto px-4 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold font-mono rounded-xl border border-slate-300 hover:border-slate-800 transition-all cursor-pointer"
                  >
                    {t('ყველა ფილტრის გასუფთავება', 'Clear All Filters')}
                  </button>
                </div>
              </div>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={onQuickView}
                  onDirectOrder={onDirectOrder}
                />
              ))}
            </div>
          ) : (
            /* List View */
            <div className="space-y-3 sm:space-y-4">
              {filteredProducts.map((product) => {
                const title = lang === 'ka' ? product.titleKa : product.titleEn;
                const char = lang === 'ka' ? product.characterKa : product.characterEn;
                const franchise = FRANCHISES[product.animeSeries];

                return (
                  <div
                    key={product.id}
                    className="bg-white border border-slate-300 hover:border-slate-900 p-3 sm:p-4 rounded-2xl flex flex-col sm:flex-row items-center gap-3 sm:gap-4 transition-all shadow-xs hover:shadow-sm"
                  >
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                      <SafeImage
                        src={product.imageFront}
                        alt={lang === 'ka' ? product.titleKa : product.titleEn}
                        animeSeries={product.animeSeries}
                        className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-xl bg-slate-100 shrink-0 border border-slate-300"
                      />
                      <div className="flex-1 min-w-0 space-y-1 sm:hidden">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className="px-2 py-0.5 text-[9px] font-mono font-bold uppercase rounded text-white"
                            style={{ backgroundColor: franchise?.badgeColor || '#e11d48' }}
                          >
                            {franchise ? (lang === 'ka' ? franchise.titleKa : franchise.titleEn) : product.animeSeries}
                          </span>
                          <span className="text-[10px] font-mono text-rose-600 font-semibold">⚡ {product.heightCm} CM</span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 line-clamp-1">{title}</h3>
                        <div className="text-base font-black font-mono text-slate-950">₾{product.price}</div>
                      </div>
                    </div>

                    <div className="hidden sm:block flex-1 min-w-0 space-y-1 text-left">
                      <div className="flex items-center gap-2">
                        <span
                          className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded text-white"
                          style={{ backgroundColor: franchise?.badgeColor || '#e11d48' }}
                        >
                          {franchise ? (lang === 'ka' ? franchise.titleKa : franchise.titleEn) : product.animeSeries}
                        </span>
                        <span className="text-[11px] font-mono text-rose-600 font-semibold">⚡ {product.heightCm} CM</span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 line-clamp-1">{title}</h3>
                      <p className="text-xs text-slate-500 line-clamp-1">{char} • {product.material}</p>
                    </div>

                    <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2 w-full sm:w-auto font-mono pt-2 sm:pt-0 border-t border-slate-100 sm:border-t-0">
                      <div className="hidden sm:block text-xl font-black text-slate-950">₾{product.price}</div>
                      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                        <button
                          onClick={() => onQuickView(product)}
                          className="flex-1 sm:flex-none px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl border border-slate-300 hover:border-slate-900 cursor-pointer text-center"
                        >
                          {t('ნახვა', 'View')}
                        </button>
                        <button
                          onClick={() => onQuickView(product)}
                          className="flex-1 sm:flex-none px-3.5 py-2 bg-[#ff0055] hover:bg-[#e6004c] text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer text-center"
                        >
                          {t('შეკვეთა', 'Order')}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Custom Figure Request Section (Shown when browsing catalog) */}
          {filteredProducts.length > 0 && (
            <CustomFigureRequestBanner className="mt-8" />
          )}
        </div>
      </div>

      {/* Mobile Filters Slide-Up Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFiltersOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
            />

            {/* Bottom Sheet Drawer */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="relative z-10 bg-white rounded-t-3xl max-h-[85vh] flex flex-col shadow-2xl border-t border-slate-300"
            >
              {/* Header */}
              <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2 font-mono text-sm font-bold text-slate-900">
                  <SlidersHorizontal className="w-4 h-4 text-rose-600" />
                  <span>{t('ფილტრები', 'Filters')}</span>
                  {activeFilterCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-xs border border-rose-300">
                      {activeFilterCount}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  className="p-1.5 rounded-full bg-slate-100 text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Filter Body */}
              <div className="p-5 overflow-y-auto space-y-6 flex-1 text-xs font-mono">
                {/* Wishlist Toggle */}
                <button
                  onClick={() => setShowWishlistOnly(!showWishlistOnly)}
                  className={`w-full p-3 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                    showWishlistOnly
                      ? 'bg-rose-50 border-rose-400 text-rose-700 shadow-xs'
                      : 'bg-slate-50 border-slate-300 text-slate-700'
                  }`}
                >
                  <span className="flex items-center gap-2 font-bold">
                    <Heart className={`w-4 h-4 ${showWishlistOnly ? 'fill-current text-rose-600' : ''}`} />
                    {t('მხოლოდ სურვილების სია', 'Wishlist Only')}
                  </span>
                  <span className="px-2 py-0.5 bg-slate-200 text-slate-800 rounded font-bold">{wishlist.length}</span>
                </button>

                {/* Franchise selection */}
                <div>
                  <label className="block text-xs text-slate-500 uppercase tracking-wider mb-2 font-bold">
                    {t('ფრენჩაიზი', 'Franchise')}
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => setFilters({ ...filters, series: 'all' })}
                      className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                        filters.series === 'all'
                          ? 'bg-rose-50 border-rose-400 text-rose-700 font-bold'
                          : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      {t('ყველა', 'All')} ({products.length})
                    </button>
                    {(Object.keys(FRANCHISES) as AnimeSeries[]).map((s) => {
                      const meta = FRANCHISES[s];
                      const count = products.filter((p) => p.animeSeries === s).length;
                      return (
                        <button
                          key={s}
                          onClick={() => setFilters({ ...filters, series: s })}
                          className={`p-2 rounded-xl text-left border transition-all cursor-pointer line-clamp-1 ${
                            filters.series === s
                              ? 'bg-rose-50 border-rose-400 text-rose-700 font-bold'
                              : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        >
                          {lang === 'ka' ? meta.titleKa : meta.titleEn} ({count})
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Figure Type Filter */}
                <div>
                  <label className="block text-xs text-slate-500 uppercase tracking-wider mb-2 font-bold">
                    {t('ფიგურის ტიპი / მასშტაბი', 'Figure Type / Scale')}
                  </label>
                  <div className="space-y-1.5">
                    {[
                      { id: 'all', labelKa: 'ყველა ტიპი', labelEn: 'All Types' },
                      { id: 'minifigure', labelKa: '⚡ ჩიბი / მინიფიგურა (9-12cm)', labelEn: '⚡ Chibi / Minifigure (9-12cm)' },
                      { id: 'standard', labelKa: '🌟 Pop Up Standard (14-16cm)', labelEn: '🌟 Pop Up Standard (14-16cm)' },
                      { id: 'masterlise', labelKa: '🔥 Masterlise Grand (18-24cm)', labelEn: '🔥 Masterlise Grand (18-24cm)' },
                    ].map((tItem) => (
                      <button
                        key={tItem.id}
                        onClick={() => setFilters({ ...filters, figureType: tItem.id as any })}
                        className={`w-full p-2.5 rounded-xl text-left border transition-all cursor-pointer flex items-center justify-between ${
                          filters.figureType === tItem.id
                            ? 'bg-rose-50 border-rose-400 text-rose-700 font-bold'
                            : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        <span>{lang === 'ka' ? tItem.labelKa : tItem.labelEn}</span>
                        {filters.figureType === tItem.id && <Check className="w-3.5 h-3.5 text-rose-600" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Slider */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-slate-500 font-bold uppercase">{t('მაქსიმალური ფასი', 'Max Price')}</span>
                    <span className="text-rose-600 font-black text-sm">₾{filters.maxPrice}</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="300"
                    step="5"
                    value={filters.maxPrice}
                    onChange={(e) => setFilters({ ...filters, maxPrice: Number(e.target.value) })}
                    className="w-full accent-rose-600 cursor-pointer"
                  />
                </div>

                {/* Checkboxes */}
                <div className="space-y-3 pt-2 border-t border-slate-200">
                  <label className="flex items-center gap-2 text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.limitedEditionOnly}
                      onChange={(e) => setFilters({ ...filters, limitedEditionOnly: e.target.checked })}
                      className="rounded accent-rose-600 w-4 h-4"
                    />
                    <span>{t('მხოლოდ Limited Edition', 'Limited Edition Only')}</span>
                  </label>

                  <label className="flex items-center gap-2 text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.inStockOnly}
                      onChange={(e) => setFilters({ ...filters, inStockOnly: e.target.checked })}
                      className="rounded accent-rose-600 w-4 h-4"
                    />
                    <span>{t('მხოლოდ მარაგში', 'In Stock Only')}</span>
                  </label>
                </div>
              </div>

              {/* Bottom Sticky Action Buttons */}
              <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center gap-3">
                <button
                  onClick={() => {
                    resetFilters();
                  }}
                  className="px-4 py-3 bg-white border border-slate-300 text-slate-700 font-mono font-bold text-xs rounded-xl shadow-xs cursor-pointer active:scale-95"
                >
                  {t('გასუფთავება', 'Reset')}
                </button>
                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  className="flex-1 py-3 bg-slate-900 text-white font-mono font-bold text-xs rounded-xl shadow-md cursor-pointer active:scale-95 text-center"
                >
                  {t(`შედეგების ჩვენება (${filteredProducts.length})`, `Show Results (${filteredProducts.length})`)}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
