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
  const isStandard = product.figureType === 'standard';
  const isMasterlise = product.figureType === 'masterlise';
  const originalPrice = product.originalPrice || (isChibiMinifigure ? 15 : undefined);
  const currentPrice = product.price || (isChibiMinifigure ? 12 : 12);
  const hasDiscount = originalPrice && originalPrice > currentPrice;
  const discountPct = originalPrice && hasDiscount ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100) : 0;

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
          className="relative w-full max-w-4xl bg-cyber-card border border-rose-500/40 rounded-2xl shadow-2xl overflow-hidden my-auto"
        >
          {/* Top Neon Border Bar */}
          <div className="h-1 bg-gradient-to-r from-rose-600 via-[#e11d48] to-[#c9a76d] animate-cyber-glow" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2 text-slate-400 hover:text-white bg-slate-900/80 rounded-full border border-slate-700 backdrop-blur-md transition-colors cursor-pointer"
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
                    <div className="absolute top-3 left-3 px-3 py-1.5 bg-[#dc2626] text-[#fef08a] text-xs font-mono font-black rounded-lg shadow-[0_0_16px_rgba(220,38,38,0.8)] border border-red-400/50 flex items-center gap-1.5 tracking-wider uppercase animate-pulse">
                      <Sparkles className="w-3.5 h-3.5 text-[#fef08a]" />
                      -20% SALE
                    </div>
                  )}

                  {product.isLimitedEdition && !hasDiscount && (
                    <div className="absolute top-3 left-3 px-3 py-1 bg-[#c9a76d] text-slate-950 text-xs font-mono font-bold rounded-lg shadow-lg flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      LIMITED EDITION
                    </div>
                  )}

                  <button
                    onClick={() => toggleWishlist(product.id)}
                    className={`absolute top-3 right-3 p-2.5 rounded-full border backdrop-blur-md transition-all cursor-pointer ${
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
                        className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                          activeImage === img
                            ? 'border-rose-400 shadow-[0_0_10px_rgba(225,29,72,0.4)]'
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
                      style={{ backgroundColor: franchise?.badgeColor || '#e11d48' }}
                    >
                      {franchise ? (lang === 'ka' ? franchise.titleKa : franchise.titleEn) : product.animeSeries}
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      ID: {product.authenticityCode || product.id}
                    </span>
                    {isChibiMinifigure && (
                      <span className="px-2 py-0.5 bg-rose-500/15 text-rose-300 border border-rose-500/30 rounded text-[11px] font-mono font-bold">
                        CHIBI MINI (7-10 CM)
                      </span>
                    )}
                    {isStandard && (
                      <span className="px-2 py-0.5 bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 rounded text-[11px] font-mono font-bold">
                        POP UP SCALE (14-16 CM)
                      </span>
                    )}
                    {isMasterlise && (
                      <span className="px-2 py-0.5 bg-purple-500/20 text-purple-300 border border-purple-500/40 rounded text-[11px] font-mono font-bold shadow-[0_0_10px_rgba(168,85,247,0.3)]">
                        MASTERLISE GRAND SCALE (18-25+ CM)
                      </span>
                    )}
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mb-2 font-brand">
                    {title}
                  </h2>

                  <div className="text-sm font-mono text-rose-300 mb-4 flex items-center gap-2">
                    <span>{character}</span>
                    <span className="text-slate-600">•</span>
                    <span className="text-slate-300">{product.material}</span>
                  </div>

                  {/* Price */}
                  <div className="mb-6 p-4 bg-slate-900/80 border border-rose-500/30 rounded-2xl flex items-center justify-between">
                    <div>
                      <div className="text-xs font-mono text-slate-400 flex items-center gap-2 mb-0.5">
                        <span>{t('ფასი', 'Price')}</span>
                        {hasDiscount && (
                          <span className="line-through text-slate-400 text-sm sm:text-base font-bold">
                            ₾{originalPrice}
                          </span>
                        )}
                      </div>
                      <div className="flex items-baseline gap-1.5 font-mono">
                        <span className="text-red-400 font-bold text-xl">₾</span>
                        <span className="text-3xl sm:text-4xl font-black text-white tracking-tight">{currentPrice}</span>
                        <span className="text-xs text-slate-400 font-normal">GEL</span>
                        {hasDiscount && (
                          <span className="px-2.5 py-0.5 bg-[#dc2626] text-[#fef08a] text-xs font-mono font-black rounded-md shadow-[0_0_12px_rgba(220,38,38,0.7)] border border-red-400/40 tracking-wider uppercase ml-2">
                            -{discountPct}% SALE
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
                        <Ruler className="w-3.5 h-3.5 text-rose-400" />
                        {t('სიმაღლე', 'Height')}:
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-white font-bold">{product.heightCm} CM</span>
                        <button
                          onClick={onOpenScaleGuide}
                          className="text-[10px] text-rose-300 hover:underline cursor-pointer"
                        >
                          ({t('ზომების გიდი', 'Scale Guide')})
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-between py-1 border-b border-slate-800/60">
                      <span className="text-slate-400">{t('სტილი / მასშტაბი', 'Style / Scale')}:</span>
                      <span className="text-rose-300 font-bold">{product.scale || 'Chibi Style'}</span>
                    </div>

                    <div className="flex justify-between py-1 border-b border-slate-800/60">
                      <span className="text-slate-400">{t('მასალა', 'Material')}:</span>
                      <span className="text-white font-bold">{product.material}</span>
                    </div>

                    <div className="flex justify-between py-1">
                      <span className="text-slate-400">{t('ხარისხის გარანტია', 'Quality Inspection')}:</span>
                      <span className="text-[#c9a76d] font-bold flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {t('შემოწმებული დეტალიზაცია', 'Quality Inspected')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Direct Action Buttons - Strengthened CTA Hierarchy */}
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    {/* Primary Action Button: Solid neon crimson padding, pure white typography, glowing elevation */}
                    <button
                      id="modal-primary-instagram-btn"
                      onClick={() => {
                        onClose();
                        onOpenDirectOrder(product);
                      }}
                      className="py-3.5 px-4 bg-[#ff0055] hover:bg-[#e6004c] text-white font-black uppercase tracking-wider rounded-xl text-xs flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(255,0,85,0.65)] hover:shadow-[0_0_35px_rgba(255,0,85,0.9)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
                    >
                      <Instagram className="w-4 h-4 text-white" />
                      <span className="text-white font-black">Instagram DM</span>
                    </button>

                    {/* Secondary Action Button: Balanced reduced visual weight */}
                    <button
                      id="modal-secondary-messenger-btn"
                      onClick={() => {
                        onClose();
                        onOpenDirectOrder(product);
                      }}
                      className="py-3.5 px-4 bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white font-mono text-xs font-semibold rounded-xl flex items-center justify-center gap-2 border border-slate-700/70 hover:border-slate-500 shadow-none transition-all cursor-pointer"
                    >
                      <Send className="w-4 h-4 text-slate-400" />
                      <span>Messenger</span>
                    </button>
                  </div>

                  {/* Secondary Action: Add to Bag with balanced reduced visual weight */}
                  <button
                    id="modal-secondary-add-to-bag-btn"
                    onClick={() => {
                      addToCart(product);
                    }}
                    className="w-full py-3.5 bg-slate-900/60 hover:bg-slate-800/90 text-slate-200 hover:text-white font-mono text-xs sm:text-sm font-medium rounded-xl border border-slate-700/60 hover:border-slate-500 flex items-center justify-center gap-2 shadow-none transition-all cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4 text-slate-400" />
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
                  <Sparkles className="w-4 h-4 text-rose-400" />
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
                      className="bg-slate-900/60 border border-slate-800 hover:border-rose-400/50 p-3 rounded-xl cursor-pointer transition-all flex items-center gap-3 group"
                    >
                      <SafeImage
                        src={rel.imageFront}
                        alt=""
                        animeSeries={rel.animeSeries}
                        className="w-16 h-16 object-cover rounded-lg bg-black shrink-0 group-hover:scale-105 transition-transform"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white line-clamp-1 group-hover:text-rose-400 transition-colors">
                          {lang === 'ka' ? rel.titleKa : rel.titleEn}
                        </div>
                        <div className="text-[11px] font-mono text-rose-300 font-bold">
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

