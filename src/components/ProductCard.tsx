import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Heart, ShoppingBag, Eye, Sparkles, Check, ExternalLink, Zap, Tag, Layers, RefreshCw } from 'lucide-react';
import { Product } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useProducts } from '../context/ProductContext';
import { FRANCHISES } from '../data/initialData';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  onQuickView: (product: Product) => void;
  onDirectOrder: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onQuickView,
  onDirectOrder,
}) => {
  const { lang, t } = useLanguage();
  const { addToCart, toggleWishlist, isWishlisted } = useProducts();
  const franchise = FRANCHISES[product.animeSeries];
  const favorited = isWishlisted(product.id);

  // Mobile/touch interactive view switch state
  const [activePhotoIndex, setActivePhotoIndex] = useState<0 | 1>(0);

  const title = lang === 'ka' ? product.titleKa : product.titleEn;
  const character = lang === 'ka' ? product.characterKa : product.characterEn;

  const isChibiMinifigure = product.figureType === 'minifigure' || !product.figureType;
  const isStandard = product.figureType === 'standard';
  const isMasterlise = product.figureType === 'masterlise';
  const originalPrice = product.originalPrice || (isChibiMinifigure ? 15 : undefined);
  const currentPrice = product.price || (isChibiMinifigure ? 12 : 12);
  const hasDiscount = originalPrice && originalPrice > currentPrice;
  const discountPct = originalPrice && hasDiscount ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100) : 0;

  // Check if a valid secondary image exists
  const hasSecondaryImage = Boolean(
    product.imageBack &&
      product.imageBack.trim() !== '' &&
      product.imageBack !== product.imageFront
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3 }}
      className="group relative bg-white border border-slate-300 hover:border-slate-900 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl flex flex-col justify-between shadow-xs"
    >
      {/* Top Banner Badges */}
      <div className="absolute top-2 left-2 right-2 sm:top-3 sm:left-3 sm:right-3 z-20 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
          {/* Franchise Tag */}
          <span
            className="px-2 sm:px-2.5 py-0.5 sm:py-1 text-[9px] sm:text-[10px] font-mono font-bold uppercase rounded-md backdrop-blur-md shadow-xs text-white border border-black/30"
            style={{ backgroundColor: `${franchise?.badgeColor || '#e11d48'}` }}
          >
            {franchise ? (lang === 'ka' ? franchise.titleKa : franchise.titleEn) : product.animeSeries}
          </span>

          {/* Dual Photo Indicator Badge */}
          {hasSecondaryImage && (
            <span
              className="px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-mono font-bold bg-white text-rose-700 border border-slate-300 rounded-md shadow-xs backdrop-blur-md flex items-center gap-1"
              title={t('მაუსის გადატარებით გამოჩნდება მე-2 ფოტო', 'Hover to see back/alternate view')}
            >
              <Layers className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-rose-600" />
              <span>2 {t('ფოტო', 'PHOTOS')}</span>
            </span>
          )}

          {/* Back to School Sale Badge */}
          {hasDiscount && (
            <span className="px-2 sm:px-2.5 py-0.5 text-[9px] sm:text-[10px] font-mono font-black bg-[#dc2626] text-[#fef08a] rounded-md shadow-xs border border-red-600 flex items-center gap-1 tracking-wider uppercase">
              <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#fef08a]" />
              -{discountPct}%
            </span>
          )}

          {/* Scale Type Pill */}
          {isStandard && (
            <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono font-bold bg-cyan-50 text-cyan-800 border border-slate-300 rounded-md shadow-xs backdrop-blur-md">
              POP UP (14-16cm)
            </span>
          )}
          {isMasterlise && (
            <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono font-black bg-purple-50 text-purple-800 border border-slate-300 rounded-md shadow-xs backdrop-blur-md">
              MASTERLISE (18+cm)
            </span>
          )}

          {/* Limited Edition Badge */}
          {product.isLimitedEdition && !hasDiscount && (
            <span className="px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-mono font-bold bg-amber-100 text-amber-950 border border-amber-400 rounded-md shadow-xs flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-800" />
              LTD
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className={`pointer-events-auto p-1.5 sm:p-2 rounded-full backdrop-blur-md border transition-all cursor-pointer shadow-xs ${
            favorited
              ? 'bg-rose-50 border-rose-400 text-rose-600 shadow-sm'
              : 'bg-white border-slate-300 text-slate-600 hover:text-rose-600 hover:border-slate-800 hover:bg-white'
          }`}
          title={t('სურვილების სიაში დამატება', 'Add to wishlist')}
        >
          <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${favorited ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Image Container with E-Commerce Hover Switch */}
      <div
        onClick={() => onQuickView(product)}
        className="relative h-44 sm:h-64 w-full bg-slate-50 overflow-hidden cursor-pointer group-hover:bg-slate-100/60 transition-colors select-none"
      >
        {/* Primary Front Image */}
        <SafeImage
          src={product.imageFront}
          alt={title}
          animeSeries={product.animeSeries}
          characterName={character}
          className={`w-full h-full object-cover object-center transition-all duration-500 ease-out group-hover:scale-105 ${
            hasSecondaryImage
              ? activePhotoIndex === 1
                ? 'opacity-0'
                : 'opacity-100 group-hover:opacity-0'
              : 'opacity-100'
          }`}
        />

        {/* Secondary Back/Alternate Image (Appears smoothly on Hover or Mobile Touch) */}
        {hasSecondaryImage && product.imageBack && (
          <SafeImage
            src={product.imageBack}
            alt={`${title} - Alternate / Back View`}
            animeSeries={product.animeSeries}
            characterName={character}
            className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-500 ease-out group-hover:scale-105 ${
              activePhotoIndex === 1
                ? 'opacity-100'
                : 'opacity-0 group-hover:opacity-100'
            }`}
          />
        )}

        {/* Subtle Light Vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-white/30 via-transparent to-transparent opacity-60 pointer-events-none" />

        {/* Interactive Dots for Dual Photos (allows touch toggle on mobile & clear visual cue) */}
        {hasSecondaryImage && (
          <div
            className="absolute top-14 right-3 z-10 flex flex-col gap-1.5 pointer-events-auto bg-white/95 backdrop-blur-md p-1.5 rounded-full border border-slate-300 shadow-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActivePhotoIndex(0)}
              className={`w-2 h-2 rounded-full transition-all cursor-pointer ${
                activePhotoIndex === 0 ? 'bg-rose-600 scale-125 shadow-xs' : 'bg-slate-300 hover:bg-slate-500'
              }`}
              title={t('ფოტო 1 (მთავარი)', 'Photo 1 (Front)')}
            />
            <button
              type="button"
              onClick={() => setActivePhotoIndex(1)}
              className={`w-2 h-2 rounded-full transition-all cursor-pointer ${
                activePhotoIndex === 1 ? 'bg-rose-600 scale-125 shadow-xs' : 'bg-slate-300 hover:bg-slate-500'
              }`}
              title={t('ფოტო 2 (მეორე რაკურსი)', 'Photo 2 (Angle/Back)')}
            />
          </div>
        )}

        {/* Height & Material Specs Overlay Pills */}
        <div className="absolute bottom-2 left-2 right-2 sm:bottom-3 sm:left-3 sm:right-3 flex items-center justify-between text-[9px] sm:text-[11px] font-mono pointer-events-none z-10">
          <span className="px-1.5 sm:px-2 py-0.5 bg-white/95 backdrop-blur-md text-slate-900 border border-slate-300 rounded font-bold shadow-xs">
            ⚡ {product.heightCm} CM
          </span>
          <span className="px-1.5 sm:px-2 py-0.5 bg-white/95 backdrop-blur-md text-slate-700 border border-slate-300 rounded font-medium shadow-xs">
            {product.material}
          </span>
        </div>
      </div>

      {/* Product Content Details */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="text-[10px] sm:text-[11px] font-mono text-slate-500 mb-0.5 sm:mb-1 flex items-center justify-between">
            <span className="line-clamp-1">{character}</span>
            {hasDiscount && (
              <span className="text-[9px] sm:text-[10px] text-rose-600 font-mono font-bold shrink-0 ml-1">
                🎒 {t('სასკოლო', 'Sale')}
              </span>
            )}
          </div>

          <h4
            onClick={() => onQuickView(product)}
            className="text-xs sm:text-base font-bold text-slate-900 hover:text-rose-600 transition-colors line-clamp-1 cursor-pointer mb-1.5 sm:mb-2"
          >
            {title}
          </h4>
        </div>

        {/* Price & Action Row */}
        <div className="pt-2 sm:pt-3 border-t border-slate-200 flex items-center justify-between mt-1 sm:mt-2 gap-1">
          <div className="min-w-0">
            <div className="flex items-center gap-1 text-[10px] sm:text-[11px] font-mono text-slate-500 mb-0.5">
              <span>{t('ფასი', 'Price')}</span>
              {hasDiscount && (
                <span className="line-through text-slate-400 font-bold text-[10px] sm:text-xs">
                  ₾{originalPrice}
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-1 font-mono">
              <span className="text-rose-600 font-bold text-xs sm:text-sm">₾</span>
              <span className="text-lg sm:text-2xl font-black text-slate-950 tracking-tight">{currentPrice}</span>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* Quick View */}
            <button
              id={`quickview-${product.id}`}
              onClick={() => onQuickView(product)}
              className="p-2 sm:p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-950 rounded-xl border border-slate-300 hover:border-slate-900 transition-colors cursor-pointer"
              title={t('დეტალურად ნახვა', 'Quick View')}
            >
              <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>

            {/* Direct Order / Add to Bag */}
            <button
              id={`order-${product.id}`}
              onClick={() => onDirectOrder(product)}
              className="px-2.5 sm:px-3.5 py-2 sm:py-2.5 bg-[#ff0055] hover:bg-[#e6004c] text-white font-black rounded-xl text-[11px] sm:text-xs flex items-center gap-1 sm:gap-1.5 shadow-sm hover:shadow transition-all active:scale-95 cursor-pointer"
            >
              <ShoppingBag className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>{t('შეკვეთა', 'Order')}</span>
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

