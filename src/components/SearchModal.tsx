import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X, ArrowRight, Sparkles, Filter } from 'lucide-react';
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
  const { products } = useProducts();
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
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.98 }}
          className="relative w-full max-w-2xl bg-cyber-card border border-cyber-cyan/40 rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Neon Bar */}
          <div className="h-1 bg-gradient-to-r from-neon-cyan via-neon-magenta to-neon-cyan animate-cyber-glow" />

          {/* Search Input Bar */}
          <div className="p-4 border-b border-slate-800 flex items-center gap-3">
            <Search className="w-5 h-5 text-neon-cyan shrink-0" />
            <input
              type="text"
              autoFocus
              placeholder={t(
                'ძებნა პერსონაჟით, ფრენჩაიზით ან ფიგურით... (მაგ: გოჯო, ლუფი, Kakashi)',
                'Search by character, franchise or figure... (e.g. Gojo, Luffy, Kakashi)'
              )}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-transparent text-white placeholder:text-slate-500 font-medium outline-none text-base"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="text-xs text-slate-400 hover:text-white font-mono px-2 py-1 bg-slate-800 rounded-md"
              >
                {t('გასუფთავება', 'Clear')}
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white bg-slate-800/60 rounded-lg border border-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Franchise Pills */}
          <div className="px-4 py-3 bg-slate-950/60 border-b border-slate-800/60 flex items-center gap-2 overflow-x-auto text-xs font-mono">
            <span className="text-slate-400 shrink-0 flex items-center gap-1">
              <Filter className="w-3 h-3 text-neon-magenta" />
              {t('სწრაფი ფილტრი:', 'Quick Category:')}
            </span>
            {(['jjk', 'naruto', 'hxh', 'onepiece', 'jojo'] as AnimeSeries[]).map((s) => {
              const meta = FRANCHISES[s];
              return (
                <button
                  key={s}
                  onClick={() => {
                    onClose();
                    onSelectSeries(s);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white shrink-0 transition-colors"
                >
                  {lang === 'ka' ? meta.titleKa : meta.titleEn}
                </button>
              );
            })}
          </div>

          {/* Search Results Area */}
          <div className="max-h-96 overflow-y-auto p-4">
            {!query.trim() ? (
              <div className="py-8 text-center text-slate-500 text-xs font-mono">
                <Sparkles className="w-6 h-6 mx-auto mb-2 text-slate-600" />
                {t('ჩაწერეთ პერსონაჟის სახელი ძებნის დასაწყებად', 'Type a character name or anime series to search')}
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-sm">
                {t('ფიგურა ვერ მოიძებნა.', 'No figures found matching your query.')}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-2">
                  {t(`მოიძებნა ${filtered.length} ფიგურა`, `Found ${filtered.length} figures`)}
                </div>
                {filtered.map((product) => (
                  <div
                    key={product.id}
                    onClick={() => {
                      onClose();
                      onSelectProduct(product);
                    }}
                    className="p-3 rounded-xl bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800 hover:border-neon-cyan/50 flex items-center justify-between cursor-pointer transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <SafeImage
                        src={product.imageFront}
                        alt={lang === 'ka' ? product.titleKa : product.titleEn}
                        animeSeries={product.animeSeries}
                        className="w-12 h-12 object-cover rounded-lg bg-black shrink-0"
                      />
                      <div>
                        <div className="text-sm font-bold text-white group-hover:text-neon-cyan transition-colors">
                          {lang === 'ka' ? product.titleKa : product.titleEn}
                        </div>
                        <div className="text-xs font-mono text-slate-400 flex items-center gap-2">
                          <span>{lang === 'ka' ? product.characterKa : product.characterEn}</span>
                          <span>•</span>
                          <span>{product.heightCm} CM</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right font-mono">
                        <span className="text-sm font-bold text-white">₾{product.price}</span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-neon-cyan transition-colors" />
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
