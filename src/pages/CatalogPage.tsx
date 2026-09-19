import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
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
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useProducts } from '../context/ProductContext';
import { ProductCard } from '../components/ProductCard';
import { Product, AnimeSeries, FilterState } from '../types';
import { FRANCHISES } from '../data/initialData';
import { SafeImage } from '../components/SafeImage';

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
  const { products, wishlist, toggleWishlist, isWishlisted } = useProducts();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showWishlistOnly, setShowWishlistOnly] = useState(initialSeries === 'wishlist');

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
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="text-xs font-mono text-neon-cyan uppercase tracking-wider mb-1">
            KASOTO CATALOG
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            {showWishlistOnly
              ? t('სურვილების სია', 'Wishlist Figures')
              : t('ანიმეს ფიგურების კატალოგი', 'Anime Collectibles Catalog')}
          </h1>
          <p className="text-xs font-mono text-slate-400 mt-1">
            {t(`სულ მოიძებნა ${filteredProducts.length} ფიგურა`, `Showing ${filteredProducts.length} collectibles`)}
          </p>
        </div>

        {/* Sorting Dropdown, Search Bar & View Mode Toggle */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Sort Dropdown - Placed to the LEFT of Search Input */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white flex items-center gap-1.5">
            <span className="text-slate-400 font-bold hidden sm:inline">{t('სორტირება:', 'Sort:')}</span>
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value as any })}
              className="bg-transparent text-white outline-none cursor-pointer text-xs font-mono"
            >
              <option value="featured" className="bg-slate-900">{t('რჩეული', 'Featured First')}</option>
              <option value="price-asc" className="bg-slate-900">{t('ფასი: დაბლიდან მაღლა', 'Price: Low to High')}</option>
              <option value="price-desc" className="bg-slate-900">{t('ფასი: მაღლიდან დაბლა', 'Price: High to Low')}</option>
              <option value="height-asc" className="bg-slate-900">{t('ზომა: პატარადან დიდისკენ', 'Height: Small to Large')}</option>
              <option value="height-desc" className="bg-slate-900">{t('ზომა: დიდიდან პატარისკენ', 'Height: Large to Small')}</option>
            </select>
          </div>

          {/* Search Bar */}
          <div className="relative flex-1 md:w-64 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 flex items-center gap-2 text-xs font-mono">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder={t('ძებნა ფიგურაში...', 'Search catalog...')}
              value={filters.searchQuery}
              onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
              className="w-full bg-transparent text-white placeholder:text-slate-500 outline-none"
            />
            {filters.searchQuery && (
              <button onClick={() => setFilters({ ...filters, searchQuery: '' })}>
                <X className="w-3.5 h-3.5 text-slate-400 hover:text-white" />
              </button>
            )}
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'grid' ? 'bg-neon-magenta text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'list' ? 'bg-neon-magenta text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Layout: Left Sidebar Filters + Right Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Filter Sidebar */}
        <div className="lg:col-span-3 space-y-6">
          <div className="p-5 bg-cyber-card border border-slate-800 rounded-2xl space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 font-mono text-xs">
              <span className="font-bold text-white uppercase flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4 text-neon-cyan" />
                {t('ფილტრები', 'Filters')}
              </span>
              {activeFilterCount > 0 && (
                <button
                  onClick={resetFilters}
                  className="text-slate-400 hover:text-rose-400 flex items-center gap-1 text-[11px]"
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
                className={`w-full p-2.5 rounded-xl text-xs font-mono font-bold border flex items-center justify-between transition-all ${
                  showWishlistOnly
                    ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Heart className={`w-4 h-4 ${showWishlistOnly ? 'fill-current text-rose-500' : ''}`} />
                  {t('მხოლოდ სურვილების სია', 'Wishlist Only')}
                </span>
                <span className="px-2 py-0.5 bg-slate-800 rounded text-[10px]">{wishlist.length}</span>
              </button>
            </div>

            {/* Franchise Category List */}
            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">
                {t('ფრენჩაიზი', 'Franchise')}
              </label>
              <div className="space-y-1 font-mono text-xs">
                <button
                  onClick={() => setFilters({ ...filters, series: 'all' })}
                  className={`w-full text-left px-3 py-2 rounded-xl transition-colors ${
                    filters.series === 'all'
                      ? 'bg-neon-cyan/20 border border-neon-cyan text-neon-cyan font-bold'
                      : 'text-slate-300 hover:bg-slate-900'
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
                      className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between transition-colors ${
                        filters.series === s
                          ? 'bg-neon-magenta/20 border border-neon-magenta text-neon-magenta font-bold'
                          : 'text-slate-300 hover:bg-slate-900'
                      }`}
                    >
                      <span>{lang === 'ka' ? meta.titleKa : meta.titleEn}</span>
                      <span className="text-slate-500 text-[10px]">({count})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Figure Type Filter */}
            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">
                {t('ფიგურის ტიპი / მასშტაბი', 'Figure Type / Scale')}
              </label>
              <div className="grid grid-cols-2 gap-1.5 font-mono text-xs">
                <button
                  onClick={() => setFilters({ ...filters, figureType: 'all' })}
                  className={`col-span-2 px-2 py-2 rounded-xl text-center text-[11px] font-bold transition-colors ${
                    filters.figureType === 'all'
                      ? 'bg-[#00e5ff]/20 border border-[#00e5ff] text-[#00e5ff]'
                      : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {t('ყველა ტიპი', 'All Types')} ({products.length})
                </button>
                <button
                  onClick={() => setFilters({ ...filters, figureType: 'minifigure' })}
                  className={`px-2 py-2 rounded-xl text-center text-[10px] font-bold transition-colors ${
                    filters.figureType === 'minifigure'
                      ? 'bg-[#00e5ff]/20 border border-[#00e5ff] text-[#00e5ff]'
                      : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {t('მინი (7-10 სმ)', 'Mini (7-10 cm)')}
                </button>
                <button
                  onClick={() => setFilters({ ...filters, figureType: 'standard' })}
                  className={`px-2 py-2 rounded-xl text-center text-[10px] font-bold transition-colors ${
                    filters.figureType === 'standard'
                      ? 'bg-[#00e5ff]/20 border border-[#00e5ff] text-[#00e5ff]'
                      : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {t('Pop Up Scale (14-16 სმ)', 'Pop Up Scale (14-16 cm)')}
                </button>
                <button
                  onClick={() => setFilters({ ...filters, figureType: 'masterlise' })}
                  className={`px-2 py-2 rounded-xl text-center text-[10px] font-bold transition-colors ${
                    filters.figureType === 'masterlise'
                      ? 'bg-[#00e5ff]/20 border border-[#00e5ff] text-[#00e5ff]'
                      : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {t('მასტერლაისი (18-25+ სმ)', 'Masterlise (18-25+ cm)')}
                </button>
                <button
                  onClick={() => setFilters({ ...filters, figureType: 'other' })}
                  className={`px-2 py-2 rounded-xl text-center text-[10px] font-bold transition-colors ${
                    filters.figureType === 'other'
                      ? 'bg-[#00e5ff]/20 border border-[#00e5ff] text-[#00e5ff]'
                      : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {t('სხვა / აქსესუარი', 'Other / Collectible')}
                </button>
              </div>
            </div>

            {/* Price Filter Slider */}
            <div>
              <div className="flex justify-between text-xs font-mono text-slate-400 mb-2">
                <span>{t('მაქს. ფასი', 'Max Price')}:</span>
                <span className="text-white font-bold">₾{filters.maxPrice} GEL</span>
              </div>
              <input
                type="range"
                min="10"
                max="300"
                step="5"
                value={filters.maxPrice}
                onChange={(e) => setFilters({ ...filters, maxPrice: Number(e.target.value) })}
                className="w-full accent-neon-cyan cursor-pointer"
              />
            </div>

            {/* Quick Checkboxes */}
            <div className="space-y-2 pt-2 border-t border-slate-800 text-xs font-mono">
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.limitedEditionOnly}
                  onChange={(e) =>
                    setFilters({ ...filters, limitedEditionOnly: e.target.checked })
                  }
                  className="rounded accent-neon-magenta"
                />
                <span>{t('მხოლოდ Limited Edition', 'Limited Edition Only')}</span>
              </label>

              <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.inStockOnly}
                  onChange={(e) => setFilters({ ...filters, inStockOnly: e.target.checked })}
                  className="rounded accent-neon-cyan"
                />
                <span>{t('მხოლოდ მარაგში', 'In Stock Only')}</span>
              </label>
            </div>
          </div>
        </div>

        {/* Right Catalog Results */}
        <div className="lg:col-span-9 space-y-6">
          {filteredProducts.length === 0 ? (
            <div className="p-12 bg-cyber-card border border-slate-800 rounded-2xl text-center text-slate-400 font-mono">
              <Sparkles className="w-10 h-10 mx-auto mb-3 text-slate-600" />
              <p className="text-base font-bold text-slate-200 mb-1">
                {t('ფიგურები ვერ მოიძებნა', 'No figures match criteria')}
              </p>
              <p className="text-xs text-slate-500 mb-4">
                {t('სცადეთ ფილტრების გასუფთავება', 'Try clearing or relaxing your filter parameters')}
              </p>
              <button
                onClick={resetFilters}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl border border-slate-700"
              >
                {t('ყველა ფილტრის გასუფთავება', 'Clear All Filters')}
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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
            <div className="space-y-4">
              {filteredProducts.map((product) => {
                const title = lang === 'ka' ? product.titleKa : product.titleEn;
                const char = lang === 'ka' ? product.characterKa : product.characterEn;
                const franchise = FRANCHISES[product.animeSeries];

                return (
                  <div
                    key={product.id}
                    className="bg-cyber-card border border-slate-800 hover:border-cyber-magenta/50 p-4 rounded-2xl flex flex-col sm:flex-row items-center gap-4 transition-all"
                  >
                    <SafeImage
                      src={product.imageFront}
                      alt={lang === 'ka' ? product.titleKa : product.titleEn}
                      animeSeries={product.animeSeries}
                      className="w-24 h-24 object-cover rounded-xl bg-black shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-1 text-center sm:text-left">
                      <div className="flex items-center justify-center sm:justify-start gap-2">
                        <span
                          className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded text-white"
                          style={{ backgroundColor: franchise?.badgeColor || '#d946ef' }}
                        >
                          {franchise ? (lang === 'ka' ? franchise.titleKa : franchise.titleEn) : product.animeSeries}
                        </span>
                        <span className="text-[11px] font-mono text-cyan-400">⚡ {product.heightCm} CM</span>
                      </div>
                      <h3 className="text-base font-bold text-white line-clamp-1">{title}</h3>
                      <p className="text-xs text-slate-400 line-clamp-1">{char} • {product.material}</p>
                    </div>

                    <div className="flex sm:flex-col items-center justify-between sm:items-end gap-3 w-full sm:w-auto font-mono">
                      <div className="text-xl font-black text-white">₾{product.price}</div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onQuickView(product)}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-lg border border-slate-700"
                        >
                          {t('ნახვა', 'View')}
                        </button>
                        <button
                          onClick={() => onDirectOrder(product)}
                          className="px-3 py-1.5 bg-neon-magenta hover:bg-fuchsia-500 text-slate-950 font-bold text-xs rounded-lg shadow-md"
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
        </div>
      </div>
    </div>
  );
};
