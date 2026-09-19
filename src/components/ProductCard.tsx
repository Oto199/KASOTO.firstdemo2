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
      className="group relative bg-cyber-card border border-cyber-subtle hover:border-rose-500/60 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-[0_0_25px_rgba(225,29,72,0.25)] flex flex-col justify-between"
    >
      {/* Top Banner Badges */}
      <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Franchise Tag */}
          <span
            className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase rounded-md backdrop-blur-md shadow-md text-white border border-white/10"
            style={{ backgroundColor: `${franchise?.badgeColor || '#e11d48'}dd` }}
          >
            {franchise ? (lang === 'ka' ? franchise.titleKa : franchise.titleEn) : product.animeSeries}
          </span>

          {/* Dual Photo Indicator Badge */}
          {hasSecondaryImage && (
            <span
              className="px-2 py-0.5 text-[10px] font-mono font-bold bg-slate-900/90 text-rose-300 border border-rose-500/40 rounded-md shadow-md backdrop-blur-md flex items-center gap-1"
              title={t('მაუსის გადატარებით გამოჩნდება მე-2 ფოტო', 'Hover to see back/alternate view')}
            >
              <Layers className="w-3 h-3 text-rose-400" />
              <span>2 {t('ფოტო', 'PHOTOS')}</span>
            </span>
          )}

          {/* Back to School Sale Badge - High-visibility yellow on vibrant red badge */}
          {hasDiscount && (
            <span className="px-2.5 py-0.5 text-[10px] font-mono font-black bg-[#dc2626] text-[#fef08a] rounded-md shadow-[0_0_12px_rgba(220,38,38,0.75)] border border-red-400/50 flex items-center gap-1 tracking-wider uppercase">
              <Sparkles className="w-3 h-3 text-[#fef08a]" />
              -{discountPct}% SALE
            </span>
          )}

          {/* Scale Type Pill */}
          {isStandard && (
            <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 rounded-md shadow-md backdrop-blur-md">
              POP UP (14-16cm)
            </span>
          )}
          {isMasterlise && (
            <span className="px-2 py-0.5 text-[10px] font-mono font-black bg-purple-950/90 text-purple-200 border border-purple-400/50 rounded-md shadow-[0_0_10px_rgba(168,85,247,0.3)] backdrop-blur-md">
              MASTERLISE (18+cm)
            </span>
          )}

          {/* Limited Edition Badge */}
          {product.isLimitedEdition && !hasDiscount && (
            <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-[#c9a76d] text-slate-950 rounded-md shadow-lg flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              LIMITED
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className={`pointer-events-auto p-2 rounded-full backdrop-blur-md border transition-all ${
            favorited
              ? 'bg-rose-500/20 border-rose-500 text-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.4)]'
              : 'bg-black/40 border-slate-700 text-slate-400 hover:text-white hover:bg-black/70'
          }`}
          title={t('სურვილების სიაში დამატება', 'Add to wishlist')}
        >
          <Heart className={`w-4 h-4 ${favorited ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Image Container with E-Commerce Hover Switch */}
      <div
        onClick={() => onQuickView(product)}
        className="relative h-64 w-full bg-slate-950/80 overflow-hidden cursor-pointer group-hover:bg-slate-900/40 transition-colors select-none"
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

        {/* Subtle Cyber Grid Vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-cyber-card via-transparent to-transparent opacity-80 pointer-events-none" />

        {/* Interactive Dots for Dual Photos (allows touch toggle on mobile & clear visual cue) */}
        {hasSecondaryImage && (
          <div
            className="absolute top-14 right-3 z-10 flex flex-col gap-1.5 pointer-events-auto bg-black/60 backdrop-blur-md p-1.5 rounded-full border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActivePhotoIndex(0)}
              className={`w-2 h-2 rounded-full transition-all ${
                activePhotoIndex === 0 ? 'bg-cyan-400 scale-125 shadow-[0_0_6px_#00e5ff]' : 'bg-white/40 hover:bg-white'
              }`}
              title={t('ფოტო 1 (მთავარი)', 'Photo 1 (Front)')}
            />
            <button
              type="button"
              onClick={() => setActivePhotoIndex(1)}
              className={`w-2 h-2 rounded-full transition-all ${
                activePhotoIndex === 1 ? 'bg-cyan-400 scale-125 shadow-[0_0_6px_#00e5ff]' : 'bg-white/40 hover:bg-white'
              }`}
              title={t('ფოტო 2 (მეორე რაკურსი)', 'Photo 2 (Angle/Back)')}
            />
          </div>
        )}

        {/* Height & Material Specs Overlay Pills */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-mono pointer-events-none z-10">
          <span className="px-2 py-0.5 bg-black/70 backdrop-blur-md text-cyan-300 border border-cyan-500/30 rounded-md font-bold">
            ⚡ {product.heightCm} CM {isChibiMinifigure ? '• CHIBI' : isStandard ? '• STANDARD' : isMasterlise ? '• MASTERLISE' : ''}
          </span>
          <span className="px-2 py-0.5 bg-black/70 backdrop-blur-md text-slate-300 border border-slate-700 rounded-md">
            {product.material}
          </span>
        </div>
      </div>

      {/* Product Content Details */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="text-[11px] font-mono text-slate-400 mb-1 flex items-center justify-between">
            <span>{character}</span>
            {hasDiscount && (
              <span className="text-[10px] text-rose-400 font-mono font-bold">
                {t('🎒 სასკოლო ფასი', '🎒 School Sale')}
              </span>
            )}
          </div>

          <h4
            onClick={() => onQuickView(product)}
            className="text-base font-bold text-white hover:text-rose-400 transition-colors line-clamp-1 cursor-pointer mb-2"
          >
            {title}
          </h4>
        </div>

        {/* Price & Action Row - Enriched with enlarged bold numerals and vibrant red badge */}
        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between mt-2">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 mb-0.5">
              <span>{t('ფასი', 'Price')}</span>
              {hasDiscount && (
                <span className="line-through text-slate-400 font-bold text-xs">
                  ₾{originalPrice}
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-1.5 font-mono">
              <span className="text-red-400 font-bold text-sm">₾</span>
              <span className="text-2xl font-black text-white tracking-tight">{currentPrice}</span>
              {hasDiscount && (
                <span className="px-1.5 py-0.5 bg-[#dc2626] text-[#fef08a] font-black text-[9px] font-mono rounded border border-red-400/40 shadow-sm ml-1 tracking-wider uppercase">
                  -{discountPct}% SALE
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Quick View - Balanced reduced visual weight */}
            <button
              id={`quickview-${product.id}`}
              onClick={() => onQuickView(product)}
              className="p-2.5 bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl border border-slate-700/60 transition-colors cursor-pointer"
              title={t('დეტალურად ნახვა', 'Quick View')}
            >
              <Eye className="w-4 h-4" />
            </button>

            {/* Direct Order / Add to Bag - Solid neon crimson */}
            <button
              id={`order-${product.id}`}
              onClick={() => onDirectOrder(product)}
              className="px-3.5 py-2.5 bg-[#ff0055] hover:bg-[#e6004c] text-white font-black rounded-xl text-xs flex items-center gap-1.5 shadow-[0_0_16px_rgba(255,0,85,0.45)] hover:shadow-[0_0_24px_rgba(255,0,85,0.7)] transition-all active:scale-95 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{t('შეკვეთა', 'Order')}</span>
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

