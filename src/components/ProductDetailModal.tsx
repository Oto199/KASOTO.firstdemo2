import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  ShoppingBag,
  Instagram,
  Send,
  ShieldCheck,
  Ruler,
  Truck,
  Sparkles,
  Heart,
  ChevronRight,
  Check,
} from 'lucide-react';
import { Product } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useProducts } from '../context/ProductContext';
import { FRANCHISES } from '../data/initialData';
import { SafeImage } from './SafeImage';

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenDirectOrder: (product: Product) => void;
  onOpenScaleGuide: () => void;
  onSelectProduct: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isOpen,
  onClose,
  onOpenDirectOrder,
  onOpenScaleGuide,
  onSelectProduct,
}) => {
  const { lang, t } = useLanguage();
  const { products, addToCart, toggleWishlist, isWishlisted } = useProducts();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Reset selected thumbnail when product changes
  React.useEffect(() => {
    setSelectedImage(null);
  }, [product?.id]);

  if (!isOpen || !product) return null;

  const franchise = FRANCHISES[product.animeSeries];
  const favorited = isWishlisted(product.id);
  const title = lang === 'ka' ? product.titleKa : product.titleEn;
  const character = lang === 'ka' ? product.characterKa : product.characterEn;
  const description = lang === 'ka' ? product.descriptionKa : product.descriptionEn;

  const isChibiMinifigure = product.figureType === 'minifigure' || !product.figureType;
  const originalPrice = product.originalPrice || (isChibiMinifigure ? 15 : undefined);
  const currentPrice = product.price || (isChibiMinifigure ? 12 : 12);
  const hasDiscount = originalPrice && originalPrice > currentPrice;

  const allImages = [
    product.imageFront,
    product.imageBack && product.imageBack.trim() !== '' && product.imageBack !== product.imageFront ? product.imageBack : null,
    ...(product.detailImages || []),
  ].filter(Boolean) as string[];

  const activeImage = selectedImage || product.imageFront;

  // Related products from same franchise
  const relatedProducts = products
    .filter((p) => p.animeSeries === product.animeSeries && p.id !== product.id)
    .slice(0, 3);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-4xl bg-cyber-card border border-amber-500/40 rounded-2xl shadow-2xl overflow-hidden my-auto"
        >
          {/* Top Neon Border Bar */}
          <div className="h-1 bg-gradient-to-r from-amber-400 via-rose-500 to-cyan-400 animate-cyber-glow" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2 text-slate-400 hover:text-white bg-slate-900/80 rounded-full border border-slate-700 backdrop-blur-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="p-4 sm:p-8 max-h-[85vh] overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              {/* Left Column: Image Gallery */}
              <div className="flex flex-col gap-4">
                <div className="relative h-80 sm:h-96 w-full bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-inner group">
                  <SafeImage
                    src={activeImage}
                    alt={title}
                    animeSeries={product.animeSeries}
                    characterName={character}
                    className="w-full h-full object-cover object-center transition-all duration-300"
                  />
                  {hasDiscount && (
                    <div className="absolute top-3 left-3 px-3 py-1 bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 text-xs font-mono font-black rounded-lg shadow-lg flex items-center gap-1.5 animate-pulse">
                      <Sparkles className="w-3.5 h-3.5" />
                      🎒 BTS SALE (-20%)
                    </div>
                  )}

                  {product.isLimitedEdition && !hasDiscount && (
                    <div className="absolute top-3 left-3 px-3 py-1 bg-neon-magenta text-slate-950 text-xs font-mono font-bold rounded-lg shadow-lg flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      LIMITED EDITION
                    </div>
                  )}

                  <button
                    onClick={() => toggleWishlist(product.id)}
                    className={`absolute top-3 right-3 p-2.5 rounded-full border backdrop-blur-md transition-all ${
                      favorited
                        ? 'bg-rose-500/20 border-rose-500 text-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.4)]'
                        : 'bg-black/50 border-slate-700 text-slate-300 hover:text-white'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${favorited ? 'fill-current' : ''}`} />
                  </button>
                </div>

                {/* Thumbnails */}
                {allImages.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {allImages.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImage(img)}
                        className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                          activeImage === img
                            ? 'border-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.4)]'
                            : 'border-slate-800 opacity-60 hover:opacity-100'
                        }`}
                      >
                        <SafeImage
                          src={img}
                          alt=""
                          animeSeries={product.animeSeries}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column: Information HUD */}
              <div className="flex flex-col justify-between">
                <div>
                  {/* Franchise Header */}
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span
                      className="px-3 py-1 text-xs font-mono font-bold uppercase rounded-md text-white border border-white/10"
                      style={{ backgroundColor: franchise?.badgeColor || '#d946ef' }}
                    >
                      {franchise ? (lang === 'ka' ? franchise.titleKa : franchise.titleEn) : product.animeSeries}
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      ID: {product.authenticityCode || product.id}
                    </span>
                    {isChibiMinifigure && (
                      <span className="px-2 py-0.5 bg-amber-400/10 text-amber-300 border border-amber-400/30 rounded text-[11px] font-mono font-bold">
                        CHIBI MINI FIGURE
                      </span>
                    )}
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mb-2">
                    {title}
                  </h2>

                  <div className="text-sm font-mono text-cyan-400 mb-4 flex items-center gap-2">
                    <span>{character}</span>
                    <span className="text-slate-600">•</span>
                    <span className="text-slate-300">{product.material}</span>
                  </div>

                  {/* Price */}
                  <div className="mb-6 p-4 bg-slate-900/80 border border-amber-500/30 rounded-2xl flex items-center justify-between">
                    <div>
                      <div className="text-xs font-mono text-slate-400 flex items-center gap-2">
                        <span>{t('ფასი', 'Price')}</span>
                        {hasDiscount && (
                          <span className="line-through text-slate-500 text-sm">
                            ₾{originalPrice}
                          </span>
                        )}
                      </div>
                      <div className="text-3xl font-black text-amber-300 font-mono flex items-baseline gap-1.5">
                        <span className="text-amber-400">₾</span>
                        <span>{currentPrice}</span>
                        <span className="text-xs text-slate-400 font-normal">GEL</span>
                        {hasDiscount && (
                          <span className="text-xs font-bold text-rose-400 bg-rose-500/20 px-2 py-0.5 rounded border border-rose-500/30 ml-2">
                            {t('🎒 სასკოლო ფასი (-20%)', '🎒 School Sale (-20%)')}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-xs font-mono text-slate-400">{t('სტატუსი', 'Availability')}</div>
                      <div className="flex items-center gap-1.5 text-xs font-bold font-mono text-emerald-400 mt-0.5">
                        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        {t('მარაგშია (თბილისი)', 'In Stock (Tbilisi)')}
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-slate-300 leading-relaxed mb-6">
                    {description}
                  </p>

                  {/* Specifications HUD Table */}
                  <div className="mb-6 bg-slate-950/70 border border-slate-800 rounded-xl p-4 font-mono text-xs space-y-2.5">
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                      {t('ტექნიკური მახასიათებლები:', 'Technical Specifications:')}
                    </div>

                    <div className="flex justify-between py-1 border-b border-slate-800/60">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <Ruler className="w-3.5 h-3.5 text-neon-cyan" />
                        {t('სიმაღლე', 'Height')}:
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-white font-bold">{product.heightCm} CM</span>
                        <button
                          onClick={onOpenScaleGuide}
                          className="text-[10px] text-neon-cyan hover:underline"
                        >
                          ({t('ზომების გიდი', 'Scale Guide')})
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-between py-1 border-b border-slate-800/60">
                      <span className="text-slate-400">{t('სტილი / მასშტაბი', 'Style / Scale')}:</span>
                      <span className="text-amber-300 font-bold">{product.scale || 'Chibi Style'}</span>
                    </div>

                    <div className="flex justify-between py-1 border-b border-slate-800/60">
                      <span className="text-slate-400">{t('მასალა', 'Material')}:</span>
                      <span className="text-white font-bold">{product.material}</span>
                    </div>

                    <div className="flex justify-between py-1">
                      <span className="text-slate-400">{t('ხარისხის გარანტია', 'Quality Inspection')}:</span>
                      <span className="text-cyan-400 font-bold flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {t('შემოწმებული დეტალიზაცია', 'Quality Inspected')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Direct Action Buttons */}
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        onClose();
                        onOpenDirectOrder(product);
                      }}
                      className="py-3 px-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 transition-all"
                    >
                      <Instagram className="w-4 h-4" />
                      <span>Instagram DM</span>
                    </button>

                    <button
                      onClick={() => {
                        onClose();
                        onOpenDirectOrder(product);
                      }}
                      className="py-3 px-4 bg-gradient-to-r from-neon-cyan to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-neon-cyan/25 transition-all"
                    >
                      <Send className="w-4 h-4" />
                      <span>Messenger</span>
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      addToCart(product);
                    }}
                    className="w-full py-3.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-sm border border-slate-700 flex items-center justify-center gap-2 transition-colors"
                  >
                    <ShoppingBag className="w-4 h-4 text-neon-cyan" />
                    <span>{t('კალათაში დამატება', 'Add to Bag')}</span>
                  </button>

                  <div className="flex items-center justify-center gap-2 text-xs font-mono text-slate-400 pt-1">
                    <Truck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{t('მიწოდება ნებისმიერ ლოკაციაზე თბილისში', 'Delivery across all Tbilisi locations')}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Related Figures Section */}
            {relatedProducts.length > 0 && (
              <div className="pt-8 border-t border-slate-800">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-neon-magenta" />
                  <span>
                    {t(
                      `მეტი ფიგურა ${franchise ? (lang === 'ka' ? franchise.titleKa : franchise.titleEn) : ''}-დან`,
                      `More figures from ${franchise ? franchise.titleEn : ''}`
                    )}
                  </span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {relatedProducts.map((rel) => (
                    <div
                      key={rel.id}
                      onClick={() => onSelectProduct(rel)}
                      className="bg-slate-900/60 border border-slate-800 hover:border-amber-400/50 p-3 rounded-xl cursor-pointer transition-all flex items-center gap-3 group"
                    >
                      <SafeImage
                        src={rel.imageFront}
                        alt=""
                        animeSeries={rel.animeSeries}
                        className="w-16 h-16 object-cover rounded-lg bg-black shrink-0 group-hover:scale-105 transition-transform"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white line-clamp-1 group-hover:text-amber-400 transition-colors">
                          {lang === 'ka' ? rel.titleKa : rel.titleEn}
                        </div>
                        <div className="text-[11px] font-mono text-amber-400 font-bold">
                          {rel.heightCm}cm • ₾{rel.price}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

