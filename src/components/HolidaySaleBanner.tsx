import React, { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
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
  }>({
    days: 0,
    hours: 0,
    minutes: 0,
  });

  useEffect(() => {
    const nextYear = new Date().getFullYear() + 1;
    const target = new Date(nextYear, 0, 1, 0, 0, 0, 0).getTime();

    const updateTimer = () => {
      const diff = Math.max(0, target - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      setTimeLeft({ days, hours, minutes });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-[#113524] text-white border-b border-white/10 z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap min-w-0">
          <span className="font-semibold text-[#fde68a] whitespace-nowrap">
            {t('საახალწლო აქცია -20%', 'Holiday Sale -20%')}
          </span>
          <span className="text-white/30 hidden sm:inline" aria-hidden="true">·</span>
          <span className="text-emerald-50/90 tabular-nums whitespace-nowrap">
            {t('ჩიბი', 'Chibi')}{' '}
            <span className="line-through text-white/45">15 ₾</span>{' '}
            <strong className="text-white font-semibold">12 ₾</strong>
          </span>
          <span className="text-white/30 hidden md:inline" aria-hidden="true">·</span>
          <span className="text-emerald-50/90 tabular-nums hidden md:inline whitespace-nowrap">
            Pop Up Scale{' '}
            <span className="line-through text-white/45">35 ₾</span>{' '}
            <strong className="text-white font-semibold">29 ₾</strong>
          </span>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <span className="hidden lg:inline text-emerald-100/75 tabular-nums whitespace-nowrap">
            {t('ახალ წლამდე:', 'Ends in')}{' '}
            <strong className="text-white font-medium">
              {timeLeft.days}{t('დ', 'd')} {String(timeLeft.hours).padStart(2, '0')}{t('სთ', 'h')} {String(timeLeft.minutes).padStart(2, '0')}{t('წთ', 'm')}
            </strong>
          </span>

          {onExploreSale && (
            <button
              id="banner-shop-sale-btn"
              onClick={onExploreSale}
              className="inline-flex items-center gap-1 font-medium text-[#fde68a] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{t('კატალოგი', 'Shop Sale')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
