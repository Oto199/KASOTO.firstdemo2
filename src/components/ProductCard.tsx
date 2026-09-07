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
  const originalPrice = product.originalPrice || (isChibiMinifigure ? 15 : undefined);
  const currentPrice = product.price || (isChibiMinifigure ? 12 : 12);
  const hasDiscount = originalPrice && originalPrice > currentPrice;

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
      className="group relative bg-cyber-card border border-cyber-subtle hover:border-amber-400/60 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-[0_0_25px_rgba(245,158,11,0.2)] flex flex-col justify-between"
    >
      {/* Top Banner Badges */}
      <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Franchise Tag */}
          <span
            className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase rounded-md backdrop-blur-md shadow-md text-white border border-white/10"
            style={{ backgroundColor: `${franchise?.badgeColor || '#d946ef'}dd` }}
          >
            {franchise ? (lang === 'ka' ? franchise.titleKa : franchise.titleEn) : product.animeSeries}
          </span>

          {/* Dual Photo Indicator Badge */}
          {hasSecondaryImage && (
            <span
              className="px-2 py-0.5 text-[10px] font-mono font-bold bg-slate-900/90 text-cyan-300 border border-cyan-500/40 rounded-md shadow-md backdrop-blur-md flex items-center gap-1"
              title={t('მაუსის გადატარებით გამოჩნდება მე-2 ფოტო', 'Hover to see back/alternate view')}
            >
              <Layers className="w-3 h-3 text-cyan-400" />
              <span>2 {t('ფოტო', 'PHOTOS')}</span>
            </span>
          )}

          {/* Back to School Sale Badge */}
          {hasDiscount && (
            <span className="px-2 py-0.5 text-[10px] font-mono font-black bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 rounded-md shadow-lg flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              -20% BTS SALE
            </span>
          )}

          {/* Limited Edition Badge */}
          {product.isLimitedEdition && !hasDiscount && (
            <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-neon-magenta text-slate-950 rounded-md shadow-lg flex items-center gap-1">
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
          <span className="px-2 py-0.5 bg-black/70 backdrop-blur-md text-cyan-300 border border-cyan-500/30 rounded-md">
            ⚡ {product.heightCm} CM {isChibiMinifigure && '• CHIBI'}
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
              <span className="text-[10px] text-amber-400 font-mono font-bold">
                {t('🎒 სასკოლო ფასი', '🎒 School Sale')}
              </span>
            )}
          </div>

          <h4
            onClick={() => onQuickView(product)}
            className="text-base font-bold text-white hover:text-amber-400 transition-colors line-clamp-1 cursor-pointer mb-2"
          >
            {title}
          </h4>
        </div>

        {/* Price & Action Row */}
        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between mt-2">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
              <span>{t('ფასი', 'Price')}</span>
              {hasDiscount && (
                <span className="line-through text-slate-500 font-normal">
                  ₾{originalPrice}
                </span>
              )}
            </div>
            <div className="text-xl font-black text-white flex items-baseline gap-1 font-mono">
              <span className="text-amber-400 font-bold">₾</span>
              <span className="text-white">{currentPrice}</span>
              {hasDiscount && (
                <span className="text-[10px] text-amber-400 font-bold bg-amber-400/10 px-1.5 py-0.5 rounded border border-amber-400/30 ml-1">
                  12 GEL
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Quick View */}
            <button
              onClick={() => onQuickView(product)}
              className="p-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-slate-700 transition-colors"
              title={t('დეტალურად ნახვა', 'Quick View')}
            >
              <Eye className="w-4 h-4" />
            </button>

            {/* Direct Order / Add to Bag */}
            <button
              onClick={() => onDirectOrder(product)}
              className="px-3.5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all active:scale-95"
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

