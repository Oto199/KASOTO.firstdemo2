import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Instagram, Check, Copy, ExternalLink, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface OrderRedirectToastProps {
  isOpen: boolean;
  onClose: () => void;
  productTitle: string;
  orderMessage: string;
  imageUrl?: string;
  instagramUrl?: string;
}

export const OrderRedirectToast: React.FC<OrderRedirectToastProps> = ({
  isOpen,
  onClose,
  productTitle,
  orderMessage,
  imageUrl,
  instagramUrl = 'https://instagram.com/kasoto.shop/',
}) => {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  // Auto-dismiss after 7 seconds
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      onClose();
    }, 7000);
    return () => clearTimeout(timer);
  }, [isOpen, onClose]);

  const handleCopy = () => {
    try {
      if (navigator?.clipboard?.writeText) {
        navigator.clipboard.writeText(orderMessage);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = orderMessage;
        textArea.style.position = 'fixed';
        textArea.style.left = '-9999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-lg px-2 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="pointer-events-auto bg-white border-2 border-rose-400 rounded-2xl p-4 shadow-2xl overflow-hidden relative"
        >
          {/* Neon accent line */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 via-[#ff0055] to-purple-500" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 p-1.5 text-slate-400 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors cursor-pointer"
            title={t('დახურვა', 'Close')}
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-start gap-3">
            {imageUrl ? (
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                <img
                  src={imageUrl}
                  alt={productTitle}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0 text-rose-500">
                <Instagram className="w-6 h-6" />
              </div>
            )}

            <div className="flex-1 min-w-0 pr-6">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-rose-600 mb-0.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t('შეკვეთა Instagram-ზე', 'Order via Instagram')}</span>
              </div>

              <h4 className="text-sm sm:text-base font-bold text-slate-900 truncate font-brand">
                {productTitle}
              </h4>

              <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium mt-1">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{t('ტექსტი დაკოპირდა ბუფერში!', 'Text copied to clipboard!')}</span>
              </div>
            </div>
          </div>

          {/* Copied message snippet */}
          <div className="mt-3 bg-slate-50 border border-slate-200 rounded-xl p-2.5 flex items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-700 truncate select-all">
              {orderMessage}
            </span>
            <button
              onClick={handleCopy}
              className="shrink-0 flex items-center gap-1 px-2.5 py-1 text-[11px] font-mono font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg transition-colors cursor-pointer shadow-xs"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600" />
                  <span className="text-emerald-700">{t('დაკოპირდა', 'Copied')}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3 text-rose-500" />
                  <span>{t('კოპირება', 'Copy')}</span>
                </>
              )}
            </button>
          </div>

          {/* Action buttons */}
          <div className="mt-3 flex items-center gap-2">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#ff0055] hover:bg-[#e6004c] text-white font-mono font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors cursor-pointer active:scale-98"
            >
              <Instagram className="w-4 h-4" />
              <span>{t('Instagram DM-ში გადასვლა', 'Open Instagram DM')}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </a>
          </div>

          <p className="mt-2 text-[10px] text-slate-500 font-mono text-center">
            {t(
              'ჩააკოპირეთ (Paste) შეტყობინება პირადში და დაგიდასტურებთ შეკვეთას.',
              'Paste the copied message in DM and we will confirm your order.'
            )}
          </p>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
