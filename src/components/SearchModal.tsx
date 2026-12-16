import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X, ArrowRight, Sparkles, Filter, Instagram } from 'lucide-react';
import { Product, AnimeSeries } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useProducts } from '../context/ProductContext';
import { FRANCHISES } from '../data/initialData';
import { SafeImage } from './SafeImage';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onSelectSeries: (series: AnimeSeries) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectProduct,
  onSelectSeries,
}) => {
  const { lang, t } = useLanguage();
  const { products, isLoadingProducts } = useProducts();
  const [query, setQuery] = useState('');

  // Keyboard shortcut '/' to toggle search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && !isOpen && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        // search trigger will open
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filtered = products.filter((p) => {
    if (!query.trim()) return false;
    const q = query.toLowerCase();
    const titleKa = p.titleKa.toLowerCase();
    const titleEn = p.titleEn.toLowerCase();
    const charKa = p.characterKa.toLowerCase();
    const charEn = p.characterEn.toLowerCase();
    const series = p.animeSeries.toLowerCase();
    return (
      titleKa.includes(q) ||
      titleEn.includes(q) ||
      charKa.includes(q) ||
      charEn.includes(q) ||
      series.includes(q)
    );
  });

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.98 }}
          className="relative w-full max-w-2xl bg-white border border-slate-300 rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Top Line */}
          <div className="h-1 bg-gradient-to-r from-rose-500 via-rose-600 to-amber-500" />

          {/* Search Input Bar */}
          <div className="p-4 border-b border-slate-300 flex items-center gap-3">
            <Search className="w-5 h-5 text-rose-500 shrink-0" />
            <input
              type="text"
              autoFocus
              placeholder={t(
                'ძებნა პერსონაჟით, ფრენჩაიზით ან ფიგურით... (მაგ: გოჯო, ლუფი, Kakashi)',
                'Search by character, franchise or figure... (e.g. Gojo, Luffy, Kakashi)'
              )}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-transparent text-slate-900 placeholder:text-slate-400 font-medium outline-none text-base"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="text-xs text-slate-600 hover:text-slate-900 font-mono px-2 py-1 bg-slate-100 border border-slate-300 rounded-md"
              >
                {t('გასუფთავება', 'Clear')}
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-500 hover:text-slate-800 bg-slate-100 rounded-lg border border-slate-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Franchise Pills */}
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-300 flex items-center gap-2 overflow-x-auto text-xs font-mono">
            <span className="text-slate-600 shrink-0 flex items-center gap-1 font-bold">
              <Filter className="w-3 h-3 text-rose-500" />
              {t('სწრაფი ფილტრი:', 'Quick Category:')}
            </span>
            {(Object.keys(FRANCHISES) as AnimeSeries[]).map((s) => {
              const meta = FRANCHISES[s];
              return (
                <button
                  key={s}
                  onClick={() => {
                    onClose();
                    onSelectSeries(s);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 hover:border-slate-800 text-slate-700 hover:text-slate-900 shrink-0 transition-colors shadow-2xs"
                >
                  {lang === 'ka' ? meta.titleKa : meta.titleEn}
                </button>
              );
            })}
          </div>

          {/* Search Results Area */}
          <div className="max-h-96 overflow-y-auto p-4">
            {!query.trim() ? (
              <div className="py-8 text-center text-slate-400 text-xs font-mono">
                <Sparkles className="w-6 h-6 mx-auto mb-2 text-slate-300" />
                {t('ჩაწერეთ პერსონაჟის სახელი ძებნის დასაწყებად', 'Type a character name or anime series to search')}
              </div>
            ) : isLoadingProducts ? (
              <div className="py-8 text-center text-slate-500 text-xs font-mono flex flex-col items-center gap-2">
                <div className="w-6 h-6 rounded-full border-2 border-slate-200 border-t-[#ff0055] animate-spin" />
                <span>{t('ფიგურები იტვირთება...', 'Loading figures...')}</span>
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-6 px-4 text-center font-mono space-y-3 bg-slate-50/70 border border-slate-200 rounded-2xl my-2">
                <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-500 flex items-center justify-center mx-auto text-xl shadow-xs">
                  👀
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-slate-900 font-brand">
                    {t('ვერ იპოვე რასაც ეძებ? 👀', "Can't find what you're looking for? 👀")}
                  </h4>
                  <p className="text-xs text-slate-600 font-sans max-w-sm mx-auto leading-relaxed">
                    {t(
                      'თუ სასურველი ფიგურა ჩვენს კატალოგში არ არის, შეგვიძლია დაგეხმაროთ მის მოძიებასა და ჩამოტანაში.',
                      'If your desired figure is not in our catalog, we can help source and import it for you.'
                    )}
                  </p>
                </div>
                <div className="pt-1">
                  <a
                    href="https://instagram.com/kasoto.shop/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#ff0055] hover:bg-[#e6004c] text-white font-mono font-bold text-xs rounded-xl shadow-xs hover:shadow-md transition-all active:scale-98 cursor-pointer"
                  >
                    <Instagram className="w-3.5 h-3.5 text-white" />
                    <span>{t('მოგვწერე სასურველი ფიგურა', 'Request Desired Figure')}</span>
                  </a>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="text-[11px] font-mono text-slate-500 uppercase tracking-wider mb-2">
                  {t(`მოიძებნა ${filtered.length} ფიგურა`, `Found ${filtered.length} figures`)}
                </div>
                {filtered.map((product) => (
                  <div
                    key={product.id}
                    onClick={() => {
                      onClose();
                      onSelectProduct(product);
                    }}
                    className="p-3 rounded-xl bg-slate-50 hover:bg-rose-50/50 border border-slate-300 hover:border-slate-900 flex items-center justify-between cursor-pointer transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <SafeImage
                        src={product.imageFront}
                        alt={lang === 'ka' ? product.titleKa : product.titleEn}
                        animeSeries={product.animeSeries}
                        className="w-12 h-12 object-cover rounded-lg bg-slate-100 shrink-0 border border-slate-300"
                      />
                      <div>
                        <div className="text-sm font-bold text-slate-900 group-hover:text-rose-600 transition-colors">
                          {lang === 'ka' ? product.titleKa : product.titleEn}
                        </div>
                        <div className="text-xs font-mono text-slate-500 flex items-center gap-2">
                          <span>{lang === 'ka' ? product.characterKa : product.characterEn}</span>
                          <span>•</span>
                          <span>{product.heightCm} CM</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right font-mono">
                        <span className="text-sm font-bold text-slate-900">₾{product.price}</span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-rose-600 transition-colors" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
