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
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-xl bg-white border border-slate-300 rounded-3xl p-6 shadow-2xl overflow-hidden"
        >
          {/* Neon Top Glow */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-rose-600 via-[#e11d48] to-purple-600" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-600 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 rounded-full border border-slate-300 transition-colors cursor-pointer shadow-xs"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-rose-50 rounded-2xl border border-rose-300 text-rose-600 shadow-xs">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 tracking-wide font-brand">
                {t('სწრაფი შეკვეთა • KASOTO', 'Direct Social Order • KASOTO')}
              </h3>
              <p className="text-xs text-slate-500 font-mono">
                {t('თბილისი • Instagram & Messenger', 'Tbilisi Hub • Instagram & Messenger Direct')}
              </p>
            </div>
          </div>

          {/* Guarantee Badge */}
          <div className="mb-5 p-3 rounded-2xl bg-emerald-50 border border-emerald-300 flex items-center gap-3 text-xs text-emerald-900 shadow-xs">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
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
              <label className="block text-xs font-mono text-slate-700 font-semibold mb-1">
                {t('თქვენი სახელი / ტელეფონი', 'Your Name / Phone Number')}
              </label>
              <input
                type="text"
                placeholder={t('მაგ: გიორგი 599-XX-XX-XX', 'e.g. Giorgi +995 599-XX-XX-XX')}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 focus:border-slate-900 rounded-xl px-4 py-2.5 text-slate-900 placeholder:text-slate-400 outline-none transition-colors shadow-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-700 font-semibold mb-1">
                {t('მიწოდების მისამართი (თბილისი / რეგიონი)', 'Delivery Address (Tbilisi / Region)')}
              </label>
              <input
                type="text"
                placeholder={t('მაგ: საბურთალო, ვაჟა-ფშაველას 15, ბინა 4', 'e.g. Saburtalo, Vazha-Pshavela Ave 15, Apt 4')}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 focus:border-slate-900 rounded-xl px-4 py-2.5 text-slate-900 placeholder:text-slate-400 outline-none transition-colors shadow-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-700 font-semibold mb-1">
                {t('მიწოდების სერვისი', 'Delivery Method')}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDeliveryType('tbilisi')}
                  className={`px-3 py-2.5 rounded-xl text-xs font-medium border text-left transition-all cursor-pointer ${
                    deliveryType === 'tbilisi'
                      ? 'bg-rose-50 border-rose-400 text-rose-700 shadow-xs'
                      : 'bg-white border-slate-300 text-slate-700 hover:border-slate-800'
                  }`}
                >
                  <div className="font-bold text-slate-900">{t('მიწოდება თბილისში', 'Tbilisi Delivery')}</div>
                  <div className="text-[10px] text-slate-500 font-mono">{t('ნებისმიერ ლოკაციაზე (+7 ₾)', 'Any location (+7 ₾)')}</div>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryType('post')}
                  className={`px-3 py-2.5 rounded-xl text-xs font-medium border text-left transition-all cursor-pointer ${
                    deliveryType === 'post'
                      ? 'bg-purple-50 border-purple-400 text-purple-700 shadow-xs'
                      : 'bg-white border-slate-300 text-slate-700 hover:border-slate-800'
                  }`}
                >
                  <div className="font-bold text-slate-900">{t('საქართველოს ფოსტა', 'Georgia Post')}</div>
                  <div className="text-[10px] text-slate-500 font-mono">{t('რეგიონებში (+9 ₾)', 'Regions (+9 ₾)')}</div>
                </button>
              </div>
            </div>
          </div>

          {/* Generated Message Preview Box */}
          <div className="mb-5 bg-slate-50 border border-slate-300 rounded-2xl p-3.5 relative shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono text-slate-600 uppercase tracking-wider font-semibold">
                {t('ავტომატური ტექსტი სოციალურისთვის:', 'Auto-generated Social Order Text:')}
              </span>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-2.5 py-1 text-xs bg-white hover:bg-slate-100 text-slate-700 rounded-lg border border-slate-300 transition-colors shadow-xs cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700 font-bold">{t('დაკოპირდა!', 'Copied!')}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-rose-600" />
                    <span className="font-semibold">{t('დაკოპირება', 'Copy Text')}</span>
                  </>
                )}
              </button>
            </div>
            <pre className="text-xs text-slate-700 font-mono whitespace-pre-wrap max-h-32 overflow-y-auto pr-2">
              {generatedMessage}
            </pre>
          </div>

          {/* Total & Action Buttons */}
          <div className="pt-2 border-t border-slate-300 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="text-xs font-mono text-slate-500">{t('სულ გადასახდელი:', 'Grand Total:')}</div>
              <div className="text-2xl font-black text-slate-950 tracking-tight flex items-baseline gap-1">
                <span>₾{grandTotal}</span>
                <span className="text-xs font-semibold text-slate-500">GEL</span>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleCopy}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#ff0055] hover:bg-[#e6004c] text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all text-sm cursor-pointer"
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
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 hover:border-slate-800 font-bold rounded-xl shadow-xs transition-all text-sm cursor-pointer"
              >
                <Send className="w-4 h-4 text-blue-600" />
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
