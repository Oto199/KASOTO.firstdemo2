import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Zap, Flame, Clock, ArrowRight, Tag, Gift, School } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface BackToSchoolBannerProps {
  onExploreSale?: () => void;
}

export const BackToSchoolBanner: React.FC<BackToSchoolBannerProps> = ({ onExploreSale }) => {
  const { lang, t } = useLanguage();

  // 16 Day Cooldown Timer
  // Store target end timestamp in localStorage to ensure persistent 16-day clock from initiation
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isExpired: boolean;
  }>({
    days: 16,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false,
  });

  useEffect(() => {
    const STORAGE_KEY = 'kasoto_bts_sale_deadline_v1';
    let deadlineStr = localStorage.getItem(STORAGE_KEY);
    
    // Set 16 days from first load if not set
    if (!deadlineStr) {
      const targetTime = Date.now() + 16 * 24 * 60 * 60 * 1000;
      deadlineStr = targetTime.toString();
      localStorage.setItem(STORAGE_KEY, deadlineStr);
    }

    const target = parseInt(deadlineStr, 10);

    const updateTimer = () => {
      const now = Date.now();
      const diff = target - now;

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true });
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds, isExpired: false });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-amber-950/60 via-purple-950/70 to-cyan-950/60 border-y border-amber-500/30 backdrop-blur-xl shadow-[0_0_30px_rgba(245,158,11,0.15)] z-20">
      {/* Animated glow bar */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-400 via-rose-500 to-cyan-400 animate-pulse" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3 flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Left Side: Campaign Badge & Title */}
        <div className="flex items-center gap-3 flex-wrap justify-center md:justify-start">
          <span className="px-3 py-1 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black text-xs font-mono uppercase rounded-full shadow-[0_0_12px_rgba(245,158,11,0.5)] flex items-center gap-1.5 animate-pulse">
            <Sparkles className="w-3.5 h-3.5" />
            {t('სასკოლო აქცია', 'BACK TO SCHOOL SALE')}
          </span>

          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-white">
            <span>
              {t(
                'ყველა ჩიბი/მინი ფიგურა',
                'All Chibi Anime Figures'
              )}
            </span>
            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-black/60 border border-amber-500/40 rounded-lg font-mono">
              <span className="line-through text-slate-400 text-xs">₾15</span>
              <ArrowRight className="w-3 h-3 text-amber-400" />
              <span className="text-amber-300 font-black text-sm">₾12 GEL</span>
              <span className="px-1.5 py-0.2 bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded text-[10px] font-bold">
                -20%
              </span>
            </div>
          </div>
        </div>

        {/* Right Side: 16-Day Cooldown Countdown Clock & CTA */}
        <div className="flex items-center gap-3 sm:gap-4 flex-wrap justify-center">
          <div className="flex items-center gap-1.5 text-slate-300 text-xs font-mono">
            <Clock className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '8s' }} />
            <span className="text-[11px] text-slate-400 uppercase hidden sm:inline">
              {t('აქციის ვადა:', 'Time Left:')}
            </span>
            
            {/* Countdown Boxes */}
            <div className="flex items-center gap-1 font-mono font-black text-xs">
              <div className="px-2 py-1 bg-black/80 border border-amber-500/50 rounded-md text-amber-300 flex flex-col items-center min-w-[34px]">
                <span>{String(timeLeft.days).padStart(2, '0')}</span>
                <span className="text-[8px] font-normal text-slate-400 -mt-1">{t('დღე', 'd')}</span>
              </div>
              <span className="text-amber-400 font-bold">:</span>
              <div className="px-2 py-1 bg-black/80 border border-amber-500/50 rounded-md text-amber-300 flex flex-col items-center min-w-[34px]">
                <span>{String(timeLeft.hours).padStart(2, '0')}</span>
                <span className="text-[8px] font-normal text-slate-400 -mt-1">{t('სთ', 'h')}</span>
              </div>
              <span className="text-amber-400 font-bold">:</span>
              <div className="px-2 py-1 bg-black/80 border border-amber-500/50 rounded-md text-amber-300 flex flex-col items-center min-w-[34px]">
                <span>{String(timeLeft.minutes).padStart(2, '0')}</span>
                <span className="text-[8px] font-normal text-slate-400 -mt-1">{t('წთ', 'm')}</span>
              </div>
              <span className="text-amber-400 font-bold">:</span>
              <div className="px-2 py-1 bg-black/80 border border-amber-500/50 rounded-md text-cyan-300 flex flex-col items-center min-w-[34px]">
                <span>{String(timeLeft.seconds).padStart(2, '0')}</span>
                <span className="text-[8px] font-normal text-slate-400 -mt-1">{t('წმ', 's')}</span>
              </div>
            </div>
          </div>

          {onExploreSale && (
            <button
              onClick={onExploreSale}
              className="px-3.5 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs uppercase font-mono rounded-lg shadow-md transition-all active:scale-95 flex items-center gap-1"
            >
              <span>{t('აქციის ფიგურები', 'Shop Sale')}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
