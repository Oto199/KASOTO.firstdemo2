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
            <div className="flex items-end justify-between h-52 border-b border-slate-800 pb-3 px-2 sm:px-4 gap-2 sm:gap-4">
              {/* 4cm Micro */}
              <div className="flex flex-col items-center gap-1.5 group">
                <div className="text-[10px] font-mono text-amber-400 font-bold">4.0 CM</div>
                <div className="w-9 h-10 bg-gradient-to-t from-amber-600 to-yellow-400 rounded-t-lg shadow-lg flex items-center justify-center text-[9px] font-bold text-slate-950 border border-amber-300/40">
                  Micro
                </div>
                <div className="text-[10px] font-mono text-slate-300 font-bold text-center">Iggy (იგი)</div>
              </div>

              {/* 7.5 - 8cm Mini */}
              <div className="flex flex-col items-center gap-1.5 group">
                <div className="text-[10px] font-mono text-[#00e5ff] font-bold">7.5-8 CM</div>
                <div className="w-11 h-20 bg-gradient-to-t from-cyan-600 to-teal-400 rounded-t-lg shadow-lg flex items-center justify-center text-[10px] font-bold text-slate-950 border border-cyan-300/40">
                  7.5-8cm
                </div>
                <div className="text-[10px] font-mono text-slate-300 font-bold text-center">JoJo / One Piece</div>
              </div>

              {/* 10cm Desktop Mini */}
              <div className="flex flex-col items-center gap-1.5 group">
                <div className="text-[10px] font-mono text-fuchsia-400 font-bold">10.0 CM</div>
                <div className="w-12 h-24 bg-gradient-to-t from-fuchsia-600 to-purple-400 rounded-t-lg shadow-lg flex items-center justify-center text-[10px] font-bold text-slate-950 border border-fuchsia-300/40">
                  10cm
                </div>
                <div className="text-[10px] font-mono text-slate-300 font-bold text-center">JJK / HxH / Naruto</div>
              </div>

              {/* Reference Phone (15cm) */}
              <div className="flex flex-col items-center gap-1.5 group opacity-75">
                <div className="text-[10px] font-mono text-slate-400">15.0 CM</div>
                <div className="w-10 h-36 bg-slate-800 rounded-t-lg border border-slate-600 flex items-center justify-center text-[9px] font-mono text-slate-300 text-center px-1">
                  iPhone (15cm)
                </div>
                <div className="text-[10px] font-mono text-slate-400">{t('სმარტფონი', 'Ref Phone')}</div>
              </div>

              {/* 18-20cm Full Scale */}
              <div className="flex flex-col items-center gap-1.5 group opacity-80">
                <div className="text-[10px] font-mono text-slate-400">18-20 CM</div>
                <div className="w-12 h-44 bg-slate-800/80 rounded-t-lg border border-slate-600 flex items-center justify-center text-[9px] font-mono text-slate-300 text-center px-1">
                  18-20cm
                </div>
                <div className="text-[10px] font-mono text-slate-400">Full Scale</div>
              </div>
            </div>

            <div className="text-[10px] text-center font-mono text-slate-400 mt-3">
              {t('*ზომების შედარებითი ილუსტრაცია სტანდარტულ 15-სანტიმეტრიან სმარტფონთან', '*Height size scale comparison against a standard 15cm smartphone')}
            </div>
          </div>

          {/* Explanation Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs mb-6">
            <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-xl">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <h4 className="font-bold text-amber-400">4.0 CM (Micro Mascot)</h4>
              </div>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                {t('კომპაქტური მიკრო მინიატურა (მაგ. იგი). იდეალურია მონიტორის ქვეშ ან კეისის თავზე.', 'Compact micro mascot (e.g. Iggy). Perfect under monitors or on mini shelves.')}
              </p>
            </div>

            <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-xl">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="w-2 h-2 rounded-full bg-[#00e5ff]" />
                <h4 className="font-bold text-[#00e5ff]">7.5 - 8.0 CM (Pocket Mini)</h4>
              </div>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                {t('JoJo და One Piece მინი სერია. სმარტფონის ნახევარი სიმაღლე, უნაკლო დეტალებით.', 'JoJo & One Piece mini series. About half phone height, super detailed desktop figures.')}
              </p>
            </div>

            <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-xl">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="w-2 h-2 rounded-full bg-fuchsia-400" />
                <h4 className="font-bold text-fuchsia-400">10.0 CM (Desktop Chibi)</h4>
              </div>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                {t('JJK, HxH და Naruto მინი ფიგურები. სმარტფონის 2/3 სიმაღლე, სამუშაო მაგიდის ფავორიტი.', 'Jujutsu Kaisen, HxH & Naruto figures. 2/3 phone height, ultimate collector favorite.')}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 bg-gradient-to-r from-neon-magenta to-neon-cyan text-slate-950 font-black rounded-xl hover:opacity-90 transition-opacity text-sm tracking-wide uppercase"
          >
            {t('გავიგე • დახურვა', 'Got It • Close Scale Guide')}
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
