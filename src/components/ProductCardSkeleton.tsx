import React from 'react';

export const ProductCardSkeleton: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between shadow-xs h-full animate-pulse"
    >
      {/* Photo placeholder matching aspect-[4/5] */}
      <div className="aspect-[4/5] w-full bg-slate-100 shrink-0" />

      {/* Info placeholder matching ProductCard */}
      <div className="p-2.5 sm:p-3.5 flex-1 flex flex-col justify-between">
        <div>
          <div className="h-2.5 sm:h-3 w-2/3 bg-slate-200 rounded mb-1.5" />
          <div className="space-y-1.5 h-[2.1rem] sm:h-[2.5rem]">
            <div className="h-3 sm:h-3.5 w-full bg-slate-200 rounded" />
            <div className="h-3 sm:h-3.5 w-3/4 bg-slate-100 rounded" />
          </div>
          <div className="h-2.5 w-1/2 bg-slate-100 rounded mt-1.5" />
        </div>

        {/* Bottom Price & Order Row */}
        <div className="pt-2 sm:pt-2.5 border-t border-slate-100 flex items-center justify-between gap-1.5 mt-2">
          <div className="space-y-1">
            <div className="h-2.5 w-8 bg-slate-100 rounded" />
            <div className="h-5 w-12 bg-slate-200 rounded" />
          </div>
          <div className="h-7 sm:h-8 w-20 sm:w-24 bg-slate-200 rounded-xl shrink-0" />
        </div>
      </div>
    </div>
  );
};
