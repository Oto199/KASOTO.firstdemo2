import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Zap, Flame, Clock, ArrowRight, Tag, Gift, School } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface BackToSchoolBannerProps {
  onExploreSale?: () => void;
}

export const BackToSchoolBanner: React.FC<BackToSchoolBannerProps> = ({ onExploreSale }) => {
  const { lang, t } = useLanguage();

  // October Cooldown Timer
  // Targets October 1st midnight (00:00:00 local time).
  // Calculated dynamically so from September 16, it correctly reflects the remaining days until October.
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isExpired: boolean;
  }>({
    days: 15,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false,
  });

  useEffect(() => {
    // Target: October 1, current year at midnight (00:00:00)
    const getTargetTimestamp = () => {
      const now = new Date();
      let targetYear = now.getFullYear();
      // Month 9 in JS Date is October (0-indexed: January is 0, September is 8, October is 9)
      let targetDate = new Date(targetYear, 9, 1, 0, 0, 0, 0);

      // If already past October 1st of the current year, target next year's October 1st
      if (now.getTime() > targetDate.getTime()) {
        targetDate = new Date(targetYear + 1, 9, 1, 0, 0, 0, 0);
      }
      return targetDate.getTime();
    };

    const target = getTargetTimestamp();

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
    <div className="relative overflow-hidden bg-gradient-to-r from-rose-950/70 via-purple-950/70 to-slate-950/80 border-y border-rose-500/30 backdrop-blur-xl shadow-[0_0_30px_rgba(225,29,72,0.2)] z-20">
      {/* Animated glow bar */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-rose-500 via-[#e11d48] to-[#c9a76d] animate-pulse" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3 flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Left Side: Campaign Badge & Title */}
        <div className="flex items-center gap-3 flex-wrap justify-center md:justify-start">
          <span className="px-3 py-1 bg-[#dc2626] text-[#fef08a] font-black text-xs font-mono uppercase rounded-full shadow-[0_0_15px_rgba(220,38,38,0.7)] border border-red-400/50 flex items-center gap-1.5 animate-pulse tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-[#fef08a]" />
            {t('სასკოლო აქცია', 'BACK TO SCHOOL SALE')}
          </span>

          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-white flex-wrap">
            <div className="flex items-center gap-1.5 px-2 py-1 bg-black/70 border border-red-500/40 rounded-xl font-mono shadow-inner">
              <span className="text-slate-300 text-[11px] font-sans font-semibold">{t('მინი:', 'Mini:')}</span>
              <span className="line-through text-slate-400 font-bold text-xs">₾15</span>
              <ArrowRight className="w-3 h-3 text-red-400" />
              <span className="text-white font-black text-sm tracking-tight">₾12</span>
            </div>

            <div className="flex items-center gap-1.5 px-2 py-1 bg-black/70 border border-cyan-500/40 rounded-xl font-mono shadow-inner">
              <span className="text-cyan-300 text-[11px] font-sans font-semibold">{t('Pop Up Scale:', 'Pop Up Scale:')}</span>
              <span className="line-through text-slate-400 font-bold text-xs">₾35</span>
              <ArrowRight className="w-3 h-3 text-cyan-400" />
              <span className="text-white font-black text-sm tracking-tight">₾29</span>
            </div>

            <span className="px-2 py-0.5 bg-[#dc2626] text-[#fef08a] font-black text-[10px] rounded-md shadow-[0_0_10px_rgba(220,38,38,0.7)] border border-red-400/40 tracking-wide uppercase">
              SALE
            </span>
          </div>
        </div>

        {/* Right Side: October Cooldown Countdown Clock & CTA */}
        <div className="flex items-center gap-3 sm:gap-4 flex-wrap justify-center">
          <div className="flex items-center gap-1.5 text-slate-300 text-xs font-mono">
            <Clock className="w-3.5 h-3.5 text-rose-400 animate-spin" style={{ animationDuration: '8s' }} />
            <span className="text-[11px] text-slate-400 uppercase hidden sm:inline">
              {t('აქციის ვადა:', 'Time Left:')}
            </span>
            
            {/* Countdown Boxes */}
            <div className="flex items-center gap-1 font-mono font-black text-xs">
              <div className="px-2 py-1 bg-black/80 border border-rose-500/40 rounded-md text-rose-300 flex flex-col items-center min-w-[34px]">
                <span>{String(timeLeft.days).padStart(2, '0')}</span>
                <span className="text-[8px] font-normal text-slate-400 -mt-1">{t('დღე', 'd')}</span>
              </div>
              <span className="text-rose-400 font-bold">:</span>
              <div className="px-2 py-1 bg-black/80 border border-rose-500/40 rounded-md text-rose-300 flex flex-col items-center min-w-[34px]">
                <span>{String(timeLeft.hours).padStart(2, '0')}</span>
                <span className="text-[8px] font-normal text-slate-400 -mt-1">{t('სთ', 'h')}</span>
              </div>
              <span className="text-rose-400 font-bold">:</span>
              <div className="px-2 py-1 bg-black/80 border border-rose-500/40 rounded-md text-rose-300 flex flex-col items-center min-w-[34px]">
                <span>{String(timeLeft.minutes).padStart(2, '0')}</span>
                <span className="text-[8px] font-normal text-slate-400 -mt-1">{t('წთ', 'm')}</span>
              </div>
              <span className="text-rose-400 font-bold">:</span>
              <div className="px-2 py-1 bg-black/80 border border-rose-500/40 rounded-md text-[#c9a76d] flex flex-col items-center min-w-[34px]">
                <span>{String(timeLeft.seconds).padStart(2, '0')}</span>
                <span className="text-[8px] font-normal text-slate-400 -mt-1">{t('წმ', 's')}</span>
              </div>
            </div>
          </div>

          {onExploreSale && (
            <button
              id="banner-shop-sale-btn"
              onClick={onExploreSale}
              className="px-4 py-2 bg-[#ff0055] hover:bg-[#e6004c] text-white font-black text-xs uppercase font-mono rounded-lg shadow-[0_0_20px_rgba(255,0,85,0.6)] hover:shadow-[0_0_28px_rgba(255,0,85,0.85)] transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
            >
              <span>{t('აქციის ფიგურები', 'Shop Sale')}</span>
              <ArrowRight className="w-3.5 h-3.5 text-white" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
