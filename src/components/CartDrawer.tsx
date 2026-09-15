import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingBag, Trash2, Plus, Minus, ArrowRight, ShieldCheck, Truck } from 'lucide-react';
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
      <div className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="relative w-full max-w-md bg-cyber-card border-l border-cyber-magenta/40 h-full flex flex-col justify-between shadow-2xl"
        >
          {/* Top Bar */}
          <div className="p-4 sm:p-6 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-neon-magenta/20 rounded-xl text-neon-magenta border border-neon-magenta/30">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  {t('შეკვეთის ჩანთა', 'Order Bag')}
                </h3>
                <div className="text-xs font-mono text-slate-400">
                  {cartCount} {t('ნივთი', 'items')}
                </div>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white bg-slate-900 rounded-full border border-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {cart.length === 0 ? (
              <div className="py-16 text-center text-slate-400">
                <ShoppingBag className="w-12 h-12 mx-auto mb-3 text-slate-700" />
                <p className="text-sm font-bold text-slate-300 mb-1">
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
                  className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl flex gap-3 items-center justify-between"
                >
                  <SafeImage
                    src={product.imageFront}
                    alt={lang === 'ka' ? product.titleKa : product.titleEn}
                    animeSeries={product.animeSeries}
                    className="w-16 h-16 object-cover rounded-lg bg-black shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-white line-clamp-1">
                      {lang === 'ka' ? product.titleKa : product.titleEn}
                    </h4>
                    <div className="text-[11px] font-mono text-slate-400">
                      {product.heightCm}cm • ₾{product.price}
                    </div>

                    {/* Qty controls */}
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5 text-xs font-mono">
                        <button
                          onClick={() => updateCartQuantity(product.id, quantity - 1)}
                          className="p-1 text-slate-400 hover:text-white"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 font-bold text-white">{quantity}</span>
                        <button
                          onClick={() => updateCartQuantity(product.id, quantity + 1)}
                          className="p-1 text-slate-400 hover:text-white"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(product.id)}
                        className="p-1 text-slate-500 hover:text-rose-400"
                        title={t('წაშლა', 'Remove')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="text-right font-mono text-sm font-bold text-neon-cyan">
                    ₾{product.price * quantity}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Cart Footer */}
          {cart.length > 0 && (
            <div className="p-4 sm:p-6 border-t border-slate-800 bg-slate-950/90 space-y-4">
              <div className="flex justify-between text-xs text-slate-400 font-mono">
                <span>{t('ექსპრეს მიწოდება თბილისში', 'Express Delivery Tbilisi')}:</span>
                <span className="text-emerald-400 font-bold">2 Hours (₾7)</span>
              </div>

              <div className="flex justify-between items-baseline font-mono border-t border-slate-800/80 pt-2">
                <span className="text-sm text-slate-300 font-bold">{t('სულ ჯამი:', 'Subtotal:')}</span>
                <div className="text-2xl font-black text-white">
                  <span className="text-neon-cyan">₾</span>
                  <span>{cartTotal}</span>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => {
                    onClose();
                    onOpenDirectOrder(cart, cartTotal);
                  }}
                  className="w-full py-3.5 bg-gradient-to-r from-neon-magenta to-neon-cyan text-slate-950 font-black rounded-xl text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-neon-magenta/20 transition-all active:scale-95"
                >
                  <span>{t('გაფორმება • INSTAGRAM / MESSENGER', 'Direct Checkout')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={clearCart}
                  className="w-full py-2 text-xs text-slate-500 hover:text-slate-300 font-mono text-center"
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
