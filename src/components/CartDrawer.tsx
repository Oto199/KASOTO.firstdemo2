import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingBag, Trash2, Plus, Minus, ArrowRight, ShieldCheck, Truck, Instagram } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useProducts } from '../context/ProductContext';
import { Product } from '../types';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenDirectOrder: (products: { product: Product; quantity: number }[], total: number) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  onOpenDirectOrder,
}) => {
  const { lang, t } = useLanguage();
  const { cart, removeFromCart, updateCartQuantity, clearCart, cartTotal, cartCount } = useProducts();

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="relative w-full max-w-md bg-white border-l border-slate-300 h-full flex flex-col justify-between shadow-2xl"
        >
          {/* Top Bar */}
          <div className="p-4 sm:p-6 border-b border-slate-300 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-rose-50 rounded-xl text-rose-600 border border-rose-300 shadow-xs">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 font-brand">
                  {t('შეკვეთის ჩანთა', 'Order Bag')}
                </h3>
                <div className="text-xs font-mono text-slate-500 font-semibold">
                  {cartCount} {t('ნივთი', 'items')}
                </div>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-slate-600 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 rounded-full border border-slate-300 transition-colors cursor-pointer shadow-xs"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {cart.length === 0 ? (
              <div className="py-16 text-center text-slate-400">
                <ShoppingBag className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p className="text-sm font-bold text-slate-800 mb-1">
                  {t('თქვენი ჩანთა ცარიელია', 'Your order bag is empty')}
                </p>
                <p className="text-xs font-mono text-slate-500">
                  {t('აირჩიეთ სასურველი ანიმეს ფიგურა კატალოგიდან', 'Select your favorite anime collectible from catalog')}
                </p>
              </div>
            ) : (
              cart.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="p-3 bg-slate-50 border border-slate-300 rounded-2xl flex gap-3 items-center justify-between shadow-xs"
                >
                  <SafeImage
                    src={product.imageFront}
                    alt={lang === 'ka' ? product.titleKa : product.titleEn}
                    animeSeries={product.animeSeries}
                    className="w-16 h-16 object-cover rounded-xl bg-slate-100 shrink-0 border border-slate-300"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-slate-900 line-clamp-1">
                      {lang === 'ka' ? product.titleKa : product.titleEn}
                    </h4>
                    <div className="text-[11px] font-mono text-slate-500 font-medium">
                      {product.heightCm}cm • ₾{product.price}
                    </div>

                    {/* Qty controls */}
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex items-center bg-white border border-slate-300 rounded-lg p-0.5 text-xs font-mono shadow-xs">
                        <button
                          onClick={() => updateCartQuantity(product.id, quantity - 1)}
                          className="p-1 text-slate-600 hover:text-slate-950 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 font-bold text-slate-900">{quantity}</span>
                        <button
                          onClick={() => updateCartQuantity(product.id, quantity + 1)}
                          className="p-1 text-slate-600 hover:text-slate-950 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(product.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                        title={t('წაშლა', 'Remove')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="text-right font-mono text-sm font-black text-rose-600">
                    ₾{product.price * quantity}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Cart Footer */}
          {cart.length > 0 && (
            <div className="p-4 sm:p-6 border-t border-slate-300 bg-slate-50 space-y-4">
              <div className="flex justify-between text-xs text-slate-600 font-mono">
                <span>{t('ექსპრეს მიწოდება თბილისში', 'Express Delivery Tbilisi')}:</span>
                <span className="text-emerald-700 font-bold">2 Hours (₾7)</span>
              </div>

              <div className="flex justify-between items-baseline font-mono border-t border-slate-300 pt-2">
                <span className="text-sm text-slate-700 font-bold">{t('სულ ჯამი:', 'Subtotal:')}</span>
                <div className="text-2xl font-black text-slate-950">
                  <span className="text-rose-600">₾</span>
                  <span>{cartTotal}</span>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => {
                    onClose();
                    onOpenDirectOrder(cart, cartTotal);
                  }}
                  className="w-full py-3.5 bg-[#ff0055] hover:bg-[#e6004c] text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-98"
                >
                  <Instagram className="w-4 h-4" />
                  <span>{t('შეკვეთა Instagram-ზე', 'Order on Instagram')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={clearCart}
                  className="w-full py-2 text-xs text-slate-500 hover:text-rose-600 font-mono text-center cursor-pointer transition-colors"
                >
                  {t('ჩანთის გასუფთავება', 'Clear Bag')}
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
