import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  ShoppingBag,
  Instagram,
  ShieldCheck,
  Ruler,
  Truck,
  Sparkles,
  Heart,
  ChevronRight,
  Check,
  Gift,
  Share2,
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
  const [addedToBag, setAddedToBag] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  // Reset selected thumbnail and feedback states when product changes
  React.useEffect(() => {
    setSelectedImage(null);
    setAddedToBag(false);
    setLinkCopied(false);
  }, [product?.id]);

  const handleCopyProductLink = () => {
    if (!product) return;
    const shareUrl = `${window.location.origin}${window.location.pathname}#product=${product.id}`;
    try {
      if (navigator?.clipboard?.writeText) {
        navigator.clipboard.writeText(shareUrl);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = shareUrl;
        textArea.style.position = 'fixed';
        textArea.style.left = '-9999px';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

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
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-4xl bg-white border border-slate-300 rounded-3xl shadow-2xl overflow-hidden my-auto"
        >
          {/* Top Holiday Accent Bar */}
          <div className="h-1.5 bg-gradient-to-r from-[#14532d] via-[#d4a24c] to-[#c81e3a]" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2 text-slate-600 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 rounded-full border border-slate-300 backdrop-blur-md transition-colors cursor-pointer shadow-xs"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="p-3.5 sm:p-8 max-h-[88vh] overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8 mb-6 sm:mb-8">
              {/* Left Column: Image Gallery */}
              <div className="flex flex-col gap-3 sm:gap-4">
                <div className="relative h-64 sm:h-96 w-full bg-slate-50 rounded-2xl overflow-hidden border border-slate-300 shadow-inner group">
                  <SafeImage
                    src={activeImage}
                    alt={title}
                    animeSeries={product.animeSeries}
                    characterName={character}
                    className="w-full h-full object-cover object-center transition-all duration-300"
                  />
                  {hasDiscount && (
                    <div className="absolute top-3 left-3 px-3 py-1.5 bg-[#c81e3a] text-[#fef08a] text-xs font-mono font-black rounded-lg shadow-sm border border-amber-300/40 flex items-center gap-1.5 tracking-wider uppercase">
                      <Sparkles className="w-3.5 h-3.5 text-[#fef08a]" />
                      -{discountPct}% SALE
                    </div>
                  )}

                  {product.isLimitedEdition && !hasDiscount && (
                    <div className="absolute top-3 left-3 px-3 py-1 bg-amber-500 text-white text-xs font-mono font-bold rounded-lg shadow-sm flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      LIMITED EDITION
                    </div>
                  )}

                  <div className="absolute top-3 right-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyProductLink}
                      className={`p-2.5 rounded-full border backdrop-blur-md transition-all cursor-pointer shadow-xs ${
                        linkCopied
                          ? 'bg-emerald-50 border-[#14532d]/40 text-[#14532d]'
                          : 'bg-white/95 border-slate-300 text-slate-600 hover:text-[#14532d] hover:border-slate-800'
                      }`}
                      title={t('ბმულის კოპირება', 'Copy share link')}
                    >
                      {linkCopied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      className={`p-2.5 rounded-full border backdrop-blur-md transition-all cursor-pointer shadow-xs ${
                        favorited
                          ? 'bg-red-50 border-red-300 text-[#c81e3a]'
                          : 'bg-white/95 border-slate-300 text-slate-600 hover:text-[#c81e3a] hover:border-slate-800'
                      }`}
                      title={t('სურვილების სია', 'Wishlist')}
                    >
                      <Heart className={`w-4 h-4 ${favorited ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Thumbnails */}
                {allImages.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {allImages.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImage(img)}
                        className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer shadow-xs ${
                          activeImage === img
                            ? 'border-[#c81e3a] ring-2 ring-red-200'
                            : 'border-slate-300 hover:border-slate-800'
                        }`}
                      >
                        <SafeImage
                          src={img}
                          alt={`${title} — ${t('ხედი', 'view')} ${idx + 1}`}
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
                      className="px-3 py-1 text-xs font-mono font-bold uppercase rounded-md text-white shadow-xs"
                      style={{ backgroundColor: franchise?.badgeColor || '#e11d48' }}
                    >
                      {franchise ? (lang === 'ka' ? franchise.titleKa : franchise.titleEn) : product.animeSeries}
                    </span>
                    <span className="text-xs font-mono text-slate-500">
                      ID: {product.authenticityCode || product.id}
                    </span>
                    {isChibiMinifigure && (
                      <span className="px-2 py-0.5 bg-rose-50 text-rose-600 border border-rose-200 rounded text-[11px] font-mono font-bold">
                        CHIBI MINI (7-10 CM)
                      </span>
                    )}
                    {isStandard && (
                      <span className="px-2 py-0.5 bg-cyan-50 text-cyan-700 border border-cyan-200 rounded text-[11px] font-mono font-bold">
                        POP UP SCALE (14-16 CM)
                      </span>
                    )}
                    {isMasterlise && (
                      <span className="px-2 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 rounded text-[11px] font-mono font-bold">
                        MASTERLISE GRAND SCALE (18-25+ CM)
                      </span>
                    )}
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-2 font-brand">
                    {title}
                  </h2>

                  <div className="text-sm font-mono text-rose-600 mb-4 flex items-center gap-2">
                    <span className="font-semibold">{character}</span>
                    <span className="text-slate-300">•</span>
                    <span className="text-slate-600">{product.material}</span>
                  </div>

                  {/* Price */}
                  <div className="mb-6 p-4 bg-slate-50 border border-slate-300 rounded-2xl flex items-center justify-between shadow-xs">
                    <div>
                      <div className="text-xs font-mono text-slate-500 flex items-center gap-2 mb-0.5">
                        <span>{t('ფასი', 'Price')}</span>
                        {hasDiscount && (
                          <span className="line-through text-slate-400 text-sm sm:text-base font-bold">
                            ₾{originalPrice}
                          </span>
                        )}
                      </div>
                      <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
                        <span className="text-[#c81e3a] font-bold text-xl">₾</span>
                        <span className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">{currentPrice}</span>
                        <span className="text-xs text-slate-500 font-semibold">GEL</span>
                        {hasDiscount && (
                          <span className="px-2.5 py-0.5 bg-[#c81e3a] text-[#fef08a] text-xs font-mono font-black rounded-md shadow-xs border border-amber-300/40 tracking-wider uppercase ml-2">
                            -{discountPct}% SALE
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-xs font-mono text-slate-500">{t('სტატუსი', 'Availability')}</div>
                      <div className="flex items-center gap-1.5 text-xs font-bold font-mono text-[#14532d] bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 mt-1">
                        <Check className="w-3.5 h-3.5 text-[#14532d]" />
                        {t('მარაგშია (თბილისი)', 'In Stock (Tbilisi)')}
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-slate-600 leading-relaxed mb-6">
                    {description}
                  </p>

                  {/* Specifications HUD Table */}
                  <div className="mb-6 bg-slate-50 border border-slate-300 rounded-xl p-4 font-mono text-xs space-y-2.5">
                    <div className="text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2">
                      {t('ტექნიკური მახასიათებლები:', 'Technical Specifications:')}
                    </div>

                    <div className="flex justify-between py-1 border-b border-slate-200">
                      <span className="text-slate-600 flex items-center gap-1.5">
                        <Ruler className="w-3.5 h-3.5 text-rose-500" />
                        {t('სიმაღლე', 'Height')}:
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-900 font-bold">{product.heightCm} CM</span>
                        <button
                          onClick={onOpenScaleGuide}
                          className="text-[10px] text-rose-600 hover:underline cursor-pointer font-bold"
                        >
                          ({t('ზომების გიდი', 'Scale Guide')})
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-between py-1 border-b border-slate-200">
                      <span className="text-slate-600">{t('სტილი / მასშტაბი', 'Style / Scale')}:</span>
                      <span className="text-rose-600 font-bold">{product.scale || 'Chibi Style'}</span>
                    </div>

                    <div className="flex justify-between py-1 border-b border-slate-200">
                      <span className="text-slate-600">{t('მასალა', 'Material')}:</span>
                      <span className="text-slate-900 font-bold">{product.material}</span>
                    </div>

                    <div className="flex justify-between py-1">
                      <span className="text-slate-600">{t('ხარისხის გარანტია', 'Quality Inspection')}:</span>
                      <span className="text-amber-800 font-bold flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                        {t('შემოწმებული დეტალიზაცია', 'Quality Inspected')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Direct Action Buttons */}
                <div className="space-y-2.5">
                  {/* Primary Action Button: Direct Order on Instagram */}
                  <button
                    id="modal-primary-instagram-btn"
                    onClick={() => {
                      onClose();
                      onOpenDirectOrder(product);
                    }}
                    className="w-full py-3.5 px-4 bg-[#c81e3a] hover:bg-[#a6162e] text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer font-brand tracking-wide"
                  >
                    <Instagram className="w-4 h-4 text-white" />
                    <span>{t('შეკვეთა Instagram-ზე', 'Order on Instagram')}</span>
                  </button>

                  {/* Secondary Action: Add to Bag with Instant Confirmation */}
                  <button
                    id="modal-secondary-add-to-bag-btn"
                    onClick={() => {
                      addToCart(product);
                      setAddedToBag(true);
                      window.setTimeout(() => setAddedToBag(false), 1800);
                    }}
                    className={`w-full py-3 font-mono text-xs sm:text-sm font-semibold rounded-xl border flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer ${
                      addedToBag
                        ? 'bg-emerald-50 text-[#14532d] border-[#14532d]/40'
                        : 'bg-[#14532d] hover:bg-[#0f3f22] text-white border-[#14532d]'
                    }`}
                  >
                    {addedToBag ? (
                      <>
                        <Check className="w-4 h-4 text-[#14532d]" />
                        <span>{t('კალათაში დაემატა!', 'Added to Bag!')}</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
                        <span>{t('კალათაში დამატება', 'Add to Bag')}</span>
                      </>
                    )}
                  </button>

                  <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-mono text-slate-500 pt-1">
                    <span className="inline-flex items-center gap-1.5">
                      <Gift className="w-3.5 h-3.5 text-[#c81e3a]" />
                      <span>{t('სასაჩუქრე შეფუთვა', 'Gift-ready packaging')}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-[#14532d]" />
                      <span>{t('მიწოდება თბილისში', 'Fast Tbilisi delivery')}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Related Figures Section */}
            {relatedProducts.length > 0 && (
              <div className="pt-8 border-t border-slate-300">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-rose-500" />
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
                      className="bg-slate-50 hover:bg-white border border-slate-300 hover:border-slate-900 p-3 rounded-2xl cursor-pointer transition-all flex items-center gap-3 group shadow-xs hover:shadow-sm"
                    >
                      <SafeImage
                        src={rel.imageFront}
                        alt={lang === 'ka' ? rel.titleKa : rel.titleEn}
                        animeSeries={rel.animeSeries}
                        className="w-16 h-16 object-cover rounded-xl bg-slate-100 shrink-0 group-hover:scale-105 transition-transform border border-slate-300"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 line-clamp-1 group-hover:text-rose-600 transition-colors">
                          {lang === 'ka' ? rel.titleKa : rel.titleEn}
                        </div>
                        <div className="text-[11px] font-mono text-rose-600 font-bold">
                          {rel.heightCm}cm • ₾{rel.price}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sticky Mobile Order Bar */}
          <div className="md:hidden sticky bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex flex-col leading-tight tabular-nums">
              {hasDiscount && originalPrice && (
                <span className="text-[11px] text-slate-400 line-through">
                  {originalPrice} ₾
                </span>
              )}
              <span className="text-lg font-bold text-slate-950 font-brand">
                {currentPrice} <span className="text-sm text-[#b91c34]">₾</span>
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDirectOrder(product);
              }}
              className="flex-1 py-2.5 px-4 bg-[#b91c34] hover:bg-[#991529] text-white font-semibold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Instagram className="w-4 h-4 text-white shrink-0" />
              <span className="whitespace-nowrap">{t('შეკვეთა Instagram-ზე', 'Order on Instagram')}</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

