import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Ruler, Sparkles, CheckCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface ScaleGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ScaleGuideModal: React.FC<ScaleGuideModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-2xl bg-cyber-card border border-cyber-cyan/40 rounded-2xl p-6 shadow-2xl overflow-hidden my-auto"
        >
          {/* Top Cyber Accent Line */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-neon-cyan via-neon-magenta to-neon-cyan" />

          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-800/60 rounded-full border border-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-neon-cyan/20 rounded-xl border border-neon-cyan/40 text-neon-cyan">
              <Ruler className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">
                {t('მინი ფიგურების & ზომების გიდი', 'Mini Figures & Scale Dimensions Guide')}
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                {t('Kasoto.shop-ის კოლექციების რეალური ზომები სმარტფონთან შედარებით', 'Real size comparison of Kasoto.shop collections vs. standard objects')}
              </p>
            </div>
          </div>

          {/* Visual Diagram */}
          <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-5 mb-6">
            <div className="flex items-end justify-between h-56 border-b border-slate-800 pb-3 px-2 sm:px-4 gap-2 sm:gap-4">
              {/* 7.5 - 10cm Chibi Mini */}
              <div className="flex flex-col items-center gap-1.5 group">
                <div className="text-[10px] font-mono text-rose-400 font-bold">7.5-10 CM</div>
                <div className="w-12 h-20 bg-gradient-to-t from-rose-700 to-rose-500 rounded-t-lg shadow-lg flex flex-col items-center justify-center text-[10px] font-bold text-white border border-rose-400/40 p-1">
                  <span>Mini</span>
                  <span className="text-[8px] opacity-80">12 ₾</span>
                </div>
                <div className="text-[10px] font-mono text-slate-300 font-bold text-center">Chibi Mini</div>
              </div>

              {/* Reference Phone (15cm) */}
              <div className="flex flex-col items-center gap-1.5 group opacity-75">
                <div className="text-[10px] font-mono text-slate-400">15.0 CM</div>
                <div className="w-11 h-34 bg-slate-800 rounded-t-lg border border-slate-600 flex items-center justify-center text-[9px] font-mono text-slate-300 text-center px-1">
                  iPhone (15cm)
                </div>
                <div className="text-[10px] font-mono text-slate-400">{t('სმარტფონი', 'Ref Phone')}</div>
              </div>

              {/* 14 - 16cm Standard */}
              <div className="flex flex-col items-center gap-1.5 group">
                <div className="text-[10px] font-mono text-cyan-400 font-bold">14-16 CM</div>
                <div className="w-14 h-36 bg-gradient-to-t from-cyan-800 to-cyan-500 rounded-t-lg shadow-[0_0_12px_rgba(6,182,212,0.3)] flex flex-col items-center justify-center text-[10px] font-bold text-slate-950 border border-cyan-300/40 p-1">
                  <span>Standard</span>
                  <span className="text-[8px] font-black uppercase">Pop Up</span>
                </div>
                <div className="text-[10px] font-mono text-cyan-300 font-bold text-center">Standard Scale</div>
              </div>

              {/* 18-25+cm Masterlise */}
              <div className="flex flex-col items-center gap-1.5 group">
                <div className="text-[10px] font-mono text-purple-400 font-bold">18-25+ CM</div>
                <div className="w-16 h-48 bg-gradient-to-t from-purple-800 via-purple-600 to-fuchsia-500 rounded-t-lg shadow-[0_0_18px_rgba(168,85,247,0.4)] flex flex-col items-center justify-center text-[10px] font-bold text-white border border-purple-400/50 p-1">
                  <span>Masterlise</span>
                  <span className="text-[8px] text-yellow-300 font-black tracking-wider uppercase">Grand Scale</span>
                </div>
                <div className="text-[10px] font-mono text-purple-300 font-bold text-center">Masterlise</div>
              </div>
            </div>

            <div className="text-[10px] text-center font-mono text-slate-400 mt-3">
              {t('*ზომების შედარებითი ილუსტრაცია: Chibi Mini (7-10cm), Standard (14-16cm) და Masterlise (18-25+cm)', '*Height size scale comparison: Chibi Mini (7-10cm), Standard (14-16cm) vs Masterlise (18-25+cm)')}
            </div>
          </div>

          {/* Explanation Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs mb-6">
            <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-xl">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="w-2 h-2 rounded-full bg-rose-400" />
                <h4 className="font-bold text-rose-400">7.5 - 10 CM (Chibi Mini)</h4>
              </div>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                {t('მაგიდის კომპაქტური მინი-ფიგურები (JoJo, JJK, Naruto, One Piece). სასკოლო აქციით მხოლოდ 12 ₾.', 'Compact desktop mini collectibles (JoJo, JJK, Naruto, One Piece). Only 12 GEL on school promo.')}
              </p>
            </div>

            <div className="p-3 bg-slate-900/80 border border-cyan-500/30 rounded-xl">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                <h4 className="font-bold text-cyan-400">14 - 16 CM (Standard Scale)</h4>
              </div>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                {t('საშუალო ზომის დეტალური ფიგურები (Pop Up Parade / Prize): ტანჯირო, L ლაულიეტი, მომო აიასე, დენჯი.', 'Mid-scale authentic anime figures (Pop Up Parade / Prize): Tanjiro, L Lawliet, Momo Ayase, Denji.')}
              </p>
            </div>

            <div className="p-3 bg-slate-900/80 border border-purple-500/30 rounded-xl">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="w-2 h-2 rounded-full bg-purple-400" />
                <h4 className="font-bold text-purple-400">18 - 25+ CM (Masterlise)</h4>
              </div>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                {t('დიდი ზომის პრემიუმ საკოლექციო სტატუები (Masterlise / Grandista): ნეზუკო, რიუკი & ლაითი, ოკარუნი, პაუერი.', 'Premium large centerpiece statues (Masterlise / Grandista): Nezuko, Ryuk & Light, Okarun, Power.')}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 bg-gradient-to-r from-rose-600 via-rose-500 to-[#e11d48] text-white font-black rounded-xl hover:opacity-90 transition-opacity text-sm tracking-wide uppercase cursor-pointer"
          >
            {t('გავიგე • დახურვა', 'Got It • Close Scale Guide')}
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
