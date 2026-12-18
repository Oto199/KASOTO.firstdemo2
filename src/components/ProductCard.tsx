import React from 'react';
import { motion } from 'motion/react';
import { Heart, ShoppingBag } from 'lucide-react';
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
  const { toggleWishlist, isWishlisted } = useProducts();
  const franchise = FRANCHISES[product.animeSeries];
  const favorited = isWishlisted(product.id);

  const title = lang === 'ka' ? product.titleKa : product.titleEn;
  const character = lang === 'ka' ? product.characterKa : product.characterEn;

  const isChibiMinifigure = product.figureType === 'minifigure' || !product.figureType;
  const originalPrice = product.originalPrice || (isChibiMinifigure ? 15 : undefined);
  const currentPrice = product.price || (isChibiMinifigure ? 12 : 12);
  const hasDiscount = Boolean(originalPrice && originalPrice > currentPrice);
  const discountPct =
    originalPrice && hasDiscount
      ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
      : 0;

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
      transition={{ duration: 0.25 }}
      onClick={() => onQuickView(product)}
      className="group relative bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl overflow-hidden transition-all duration-200 hover:shadow-md flex flex-col justify-between cursor-pointer select-none h-full"
    >
      {/* 1. PRODUCT PHOTO CONTAINER */}
      <div className="relative aspect-[4/5] w-full bg-slate-50 overflow-hidden shrink-0">
        {/* Primary Front Image */}
        <SafeImage
          src={product.imageFront}
          alt={title}
          animeSeries={product.animeSeries}
          characterName={character}
          className={`w-full h-full object-cover object-center transition-all duration-500 ease-out group-hover:scale-105 ${
            hasSecondaryImage ? 'sm:group-hover:opacity-0' : ''
          }`}
        />

        {/* Secondary Back/Alternate Image on Desktop Hover */}
        {hasSecondaryImage && product.imageBack && (
          <SafeImage
            src={product.imageBack}
            alt={`${title} - Alternate View`}
            animeSeries={product.animeSeries}
            characterName={character}
            className="hidden sm:block absolute inset-0 w-full h-full object-cover object-center transition-all duration-500 ease-out group-hover:scale-105 opacity-0 group-hover:opacity-100"
          />
        )}

        {/* Top Overlay Badges */}
        <div className="absolute top-2 left-2 right-2 sm:top-2.5 sm:left-2.5 sm:right-2.5 z-10 flex items-center justify-between pointer-events-none">
          {/* Discount Badge */}
          {hasDiscount ? (
            <span className="px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-xs font-semibold tabular-nums bg-[#b91c34] text-white rounded-md">
              -{discountPct}%
            </span>
          ) : (
            <span />
          )}

          {/* Desktop-only Wishlist Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            className={`hidden sm:flex pointer-events-auto p-1.5 rounded-full backdrop-blur-md border transition-all cursor-pointer shadow-xs ${
              favorited
                ? 'bg-red-50 border-red-200 text-[#c81e3a]'
                : 'bg-white/90 border-slate-200 text-slate-500 hover:text-[#c81e3a] hover:border-slate-400 hover:bg-white'
            }`}
            title={t('სურვილების სიაში დამატება', 'Add to wishlist')}
          >
            <Heart className={`w-3.5 h-3.5 ${favorited ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* 2. PRODUCT INFORMATION */}
      <div className="p-2.5 sm:p-3.5 flex-1 flex flex-col justify-between">
        <div>
          {/* Series / Anime Name */}
          <p className="text-[10px] sm:text-[11px] text-slate-500 font-medium truncate mb-0.5">
            {franchise ? (lang === 'ka' ? franchise.titleKa : franchise.titleEn) : product.animeSeries}
          </p>

          {/* Product / Character Title */}
          <h4
            className="text-xs sm:text-sm font-semibold text-slate-900 group-hover:text-[#b91c34] transition-colors line-clamp-2 h-[2.1rem] sm:h-[2.5rem] leading-snug font-brand"
            title={title}
          >
            {title}
          </h4>

          {/* 3. SIZE AND MATERIAL (Secondary Details) */}
          {product.heightCm || product.material ? (
            <p className="text-[10px] sm:text-[11px] text-slate-400 truncate mt-1">
              {product.heightCm ? `${product.heightCm} ${t('სმ', 'cm')}` : ''}
              {product.heightCm && product.material ? ' · ' : ''}
              {product.material || ''}
            </p>
          ) : (
            <div className="h-[15px] sm:h-[17px] mt-1" />
          )}
        </div>

        {/* 4 & 5. PRICE AND ORDER BUTTON ROW */}
        <div className="pt-2 sm:pt-2.5 border-t border-slate-100 flex items-center justify-between gap-1.5 mt-2">
          {/* Price */}
          <div className="flex flex-col min-w-0">
            {hasDiscount && originalPrice && (
              <span className="text-[10px] sm:text-[11px] text-slate-400 line-through leading-none tabular-nums">
                {originalPrice} ₾
              </span>
            )}
            <div className="flex items-baseline gap-0.5 tabular-nums">
              <span className="text-base sm:text-lg font-bold text-slate-950 tracking-tight leading-tight font-brand">
                {currentPrice}
              </span>
              <span className="text-xs sm:text-sm font-semibold text-[#b91c34]">₾</span>
            </div>
          </div>

          {/* Order Button (Opens Figure Page) */}
          <button
            id={`order-${product.id}`}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            className="shrink-0 px-2.5 sm:px-3 py-1.5 sm:py-2 bg-[#b91c34] hover:bg-[#991529] active:scale-95 text-white font-semibold rounded-lg text-[11px] sm:text-xs flex items-center gap-1 sm:gap-1.5 transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span>{t('შეკვეთა', 'Order')}</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
};
