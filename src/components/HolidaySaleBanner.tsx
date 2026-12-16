import React, { useState, useEffect } from 'react';
import { Snowflake, Clock, ArrowRight, Gift } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface HolidaySaleBannerProps {
  onExploreSale?: () => void;
}

export const HolidaySaleBanner: React.FC<HolidaySaleBannerProps> = ({ onExploreSale }) => {
  const { t } = useLanguage();

  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    targetYear: number;
  }>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    targetYear: new Date().getFullYear() + 1,
  });

  useEffect(() => {
    const getTargetInfo = () => {
      const now = new Date();
      const nextYear = now.getFullYear() + 1;
      // Target January 1st midnight (New Year)
      const newYearDate = new Date(nextYear, 0, 1, 0, 0, 0, 0);
      return { timestamp: newYearDate.getTime(), targetYear: nextYear };
    };

    const { timestamp: target, targetYear } = getTargetInfo();

    const updateTimer = () => {
      const diff = Math.max(0, target - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds, targetYear });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-[#0c2d1f] via-[#133b2a] to-[#591122] border-y border-amber-300/30 text-white shadow-sm z-20">
      {/* Festive Gold & Crimson Top Trim */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-300 via-yellow-200 to-[#e11d48]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3 flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Left Side: Holiday Campaign Title & Exact Same Sale Prices */}
        <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap justify-center md:justify-start">
          <span className="px-3 py-1 bg-[#c81e3a] text-[#fef08a] font-black text-xs font-mono uppercase rounded-full shadow-xs border border-amber-300/40 flex items-center gap-1.5 tracking-wide whitespace-nowrap">
            <Snowflake className="w-3.5 h-3.5 text-[#fef08a]" />
            <span>{t('საახალწლო აქცია', 'CHRISTMAS & NEW YEAR SALE')}</span>
          </span>

          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold flex-wrap justify-center">
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl font-mono tabular-nums">
              <span className="text-emerald-100 text-[11px] font-sans font-semibold">{t('მინი:', 'Mini:')}</span>
              <span className="line-through text-white/55 font-bold text-xs">₾15</span>
              <ArrowRight className="w-3 h-3 text-amber-300" />
              <span className="text-[#fef08a] font-black text-sm tracking-tight">₾12</span>
            </div>

            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl font-mono tabular-nums">
              <span className="text-emerald-100 text-[11px] font-sans font-semibold">{t('Pop Up Scale:', 'Pop Up Scale:')}</span>
              <span className="line-through text-white/55 font-bold text-xs">₾35</span>
              <ArrowRight className="w-3 h-3 text-amber-300" />
              <span className="text-[#fef08a] font-black text-sm tracking-tight">₾29</span>
            </div>

            <span className="px-2 py-0.5 bg-amber-400/20 text-[#fef08a] font-black text-[10px] rounded-md border border-amber-300/40 tracking-wide uppercase whitespace-nowrap">
              -20% SALE
            </span>
          </div>
        </div>

        {/* Right Side: New Year Countdown Clock & CTA */}
        <div className="flex items-center gap-3 sm:gap-4 flex-wrap justify-center">
          <div className="flex items-center gap-1.5 text-emerald-50 text-xs font-mono">
            <Clock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="text-[11px] text-emerald-100/90 uppercase font-bold hidden sm:inline whitespace-nowrap">
              {t(`ახალ წლამდე (${timeLeft.targetYear}):`, `New Year ${timeLeft.targetYear}:`)}
            </span>

            {/* Countdown Boxes */}
            <div className="flex items-center gap-1 font-mono font-black text-xs tabular-nums">
              <div className="px-2 py-1 bg-black/25 border border-white/15 rounded-md text-white flex flex-col items-center min-w-[34px]">
                <span>{String(timeLeft.days).padStart(2, '0')}</span>
                <span className="text-[8px] font-normal text-emerald-200/80 -mt-1">{t('დღე', 'd')}</span>
              </div>
              <span className="text-amber-300 font-bold">:</span>
              <div className="px-2 py-1 bg-black/25 border border-white/15 rounded-md text-white flex flex-col items-center min-w-[34px]">
                <span>{String(timeLeft.hours).padStart(2, '0')}</span>
                <span className="text-[8px] font-normal text-emerald-200/80 -mt-1">{t('სთ', 'h')}</span>
              </div>
              <span className="text-amber-300 font-bold">:</span>
              <div className="px-2 py-1 bg-black/25 border border-white/15 rounded-md text-white flex flex-col items-center min-w-[34px]">
                <span>{String(timeLeft.minutes).padStart(2, '0')}</span>
                <span className="text-[8px] font-normal text-emerald-200/80 -mt-1">{t('წთ', 'm')}</span>
              </div>
              <span className="text-amber-300 font-bold">:</span>
              <div className="px-2 py-1 bg-black/25 border border-amber-300/35 rounded-md text-[#fef08a] flex flex-col items-center min-w-[34px]">
                <span>{String(timeLeft.seconds).padStart(2, '0')}</span>
                <span className="text-[8px] font-normal text-amber-200/80 -mt-1">{t('წმ', 's')}</span>
              </div>
            </div>
          </div>

          {onExploreSale && (
            <button
              id="banner-shop-sale-btn"
              onClick={onExploreSale}
              className="px-4 py-2 bg-[#c81e3a] hover:bg-[#a6162e] text-white font-black text-xs uppercase font-mono rounded-lg shadow-sm hover:shadow transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer border border-amber-300/30 whitespace-nowrap"
            >
              <Gift className="w-3.5 h-3.5 text-[#fef08a]" />
              <span>{t('საახალწლო აქცია', 'Shop Holiday Sale')}</span>
              <ArrowRight className="w-3.5 h-3.5 text-white" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
