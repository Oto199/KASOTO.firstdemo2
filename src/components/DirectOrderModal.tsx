import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Instagram, Send, Check, MapPin, Sparkles, Copy, ExternalLink, ShieldCheck } from 'lucide-react';
import { Product } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface DirectOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: { product: Product; quantity: number }[];
  totalPrice: number;
}

export const DirectOrderModal: React.FC<DirectOrderModalProps> = ({
  isOpen,
  onClose,
  products,
  totalPrice,
}) => {
  const { lang, t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryType, setDeliveryType] = useState<'tbilisi' | 'post'>('tbilisi');
  const [platform, setPlatform] = useState<'instagram' | 'messenger'>('instagram');

  if (!isOpen) return null;

  const deliveryCost = deliveryType === 'tbilisi' ? 7 : 9;
  const grandTotal = totalPrice + deliveryCost;

  const itemsListText = products
    .map(
      (item) =>
        `• ${lang === 'ka' ? item.product.titleKa : item.product.titleEn} (${item.product.heightCm}cm, ${item.product.material}) x${item.quantity} = ${item.product.price * item.quantity} GEL`
    )
    .join('\n');

  const deliveryLabel =
    deliveryType === 'tbilisi'
      ? t('თბილისში მიწოდება (ნებისმიერ ლოკაციაზე) - 7 GEL', 'Tbilisi Delivery (Any location) - 7 GEL')
      : t('საქართველოს ფოსტა (რეგიონები) - 9 GEL', 'Georgia Post (Regions) - 9 GEL');

  const generatedMessage =
    lang === 'ka'
      ? `გამარჯობა KASOTO! მინდა შევუკვეთო ანიმეს ფიგურა:\n\n${itemsListText}\n\n📍 მიწოდება: ${deliveryLabel}\n👤 სახელი/ტელეფონი: ${customerName || '—'}\n🏠 მისამართი: ${address || '—'}\n💰 სულ ჯამი: ${grandTotal} GEL\n\nგთხოვთ დამიდასტუროთ შეკვეთა!`
      : `Hello KASOTO! I would like to order anime collectibles:\n\n${itemsListText}\n\n📍 Delivery: ${deliveryLabel}\n👤 Name/Phone: ${customerName || '—'}\n🏠 Address: ${address || '—'}\n💰 Grand Total: ${grandTotal} GEL\n\nPlease confirm availability and payment details!`;

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const instagramUrl = `https://instagram.com/kasoto.shop/`;
  const messengerUrl = `https://m.me/kasoto.figures`;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-xl bg-cyber-card border border-cyber-magenta/50 rounded-2xl p-6 shadow-2xl overflow-hidden"
        >
          {/* Neon Top Glow */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-neon-magenta via-neon-cyan to-neon-magenta animate-cyber-glow" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-800/60 rounded-full border border-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-neon-magenta/20 rounded-xl border border-neon-magenta/40 text-neon-magenta">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white tracking-wide">
                {t('სწრაფი შეკვეთა • KASOTO', 'Direct Social Order • KASOTO')}
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                {t('თბილისი • Instagram & Messenger', 'Tbilisi Hub • Instagram & Messenger Direct')}
              </p>
            </div>
          </div>

          {/* Guarantee Badge */}
          <div className="mb-5 p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex items-center gap-3 text-xs text-emerald-300">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>
              {t(
                'ანიმეს ფიგურების სწრაფი მიწოდება. გადახდა კურიერთან მიღებისას ან ჩარიცხვით.',
                'Fast delivery for anime figures. Pay on courier delivery or bank transfer.'
              )}
            </span>
          </div>

          {/* Form */}
          <div className="space-y-4 mb-5 text-sm">
            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">
                {t('თქვენი სახელი / ტელეფონი', 'Your Name / Phone Number')}
              </label>
              <input
                type="text"
                placeholder={t('მაგ: გიორგი 599-XX-XX-XX', 'e.g. Giorgi +995 599-XX-XX-XX')}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-700 focus:border-neon-cyan rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">
                {t('მიწოდების მისამართი (თბილისი / რეგიონი)', 'Delivery Address (Tbilisi / Region)')}
              </label>
              <input
                type="text"
                placeholder={t('მაგ: საბურთალო, ვაჟა-ფშაველას 15, ბინა 4', 'e.g. Saburtalo, Vazha-Pshavela Ave 15, Apt 4')}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-700 focus:border-neon-cyan rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">
                {t('მიწოდების სერვისი', 'Delivery Method')}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDeliveryType('tbilisi')}
                  className={`px-3 py-2.5 rounded-xl text-xs font-medium border text-left transition-all ${
                    deliveryType === 'tbilisi'
                      ? 'bg-neon-cyan/20 border-neon-cyan text-neon-cyan shadow-[0_0_12px_rgba(0,229,255,0.3)]'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="font-bold">{t('მიწოდება თბილისში', 'Tbilisi Delivery')}</div>
                  <div className="text-[10px] text-slate-400 font-mono">{t('ნებისმიერ ლოკაციაზე (+7 ₾)', 'Any location (+7 ₾)')}</div>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryType('post')}
                  className={`px-3 py-2.5 rounded-xl text-xs font-medium border text-left transition-all ${
                    deliveryType === 'post'
                      ? 'bg-purple-900/30 border-purple-500 text-purple-300 shadow-[0_0_12px_rgba(168,85,247,0.3)]'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="font-bold">{t('საქართველოს ფოსტა', 'Georgia Post')}</div>
                  <div className="text-[10px] text-slate-400 font-mono">{t('რეგიონებში (+9 ₾)', 'Regions (+9 ₾)')}</div>
                </button>
              </div>
            </div>
          </div>

          {/* Generated Message Preview Box */}
          <div className="mb-5 bg-slate-950/80 border border-slate-800 rounded-xl p-3 relative">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                {t('ავტომატური ტექსტი სოციალურისთვის:', 'Auto-generated Social Order Text:')}
              </span>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400 font-bold">{t('დაკოპირდა!', 'Copied!')}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{t('დაკოპირება', 'Copy Text')}</span>
                  </>
                )}
              </button>
            </div>
            <pre className="text-xs text-slate-300 font-mono whitespace-pre-wrap max-h-32 overflow-y-auto pr-2">
              {generatedMessage}
            </pre>
          </div>

          {/* Total & Action Buttons */}
          <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="text-xs font-mono text-slate-400">{t('სულ გადასახდელი:', 'Grand Total:')}</div>
              <div className="text-2xl font-black text-white tracking-tight flex items-baseline gap-1">
                <span>₾{grandTotal}</span>
                <span className="text-xs font-normal text-slate-400">GEL</span>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleCopy}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 text-white font-bold rounded-xl shadow-lg hover:shadow-pink-500/25 transition-all text-sm"
              >
                <Instagram className="w-4 h-4" />
                <span>Instagram DM</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-70" />
              </a>

              <a
                href={messengerUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleCopy}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold rounded-xl shadow-lg hover:shadow-cyan-500/25 transition-all text-sm"
              >
                <Send className="w-4 h-4" />
                <span>Messenger</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-70" />
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
