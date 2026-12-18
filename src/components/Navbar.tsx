import React, { useState } from 'react';
import { KasotoLogo } from './KasotoLogo';
import {
  Search,
  ShoppingBag,
  Heart,
  Menu,
  X,
  ChevronDown,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useProducts } from '../context/ProductContext';
import { AnimeSeries } from '../types';
import { FRANCHISES } from '../data/initialData';

const GeorgiaFlag: React.FC<{ className?: string }> = ({ className = 'w-4 h-3' }) => (
  <svg
    viewBox="0 0 300 200"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <rect width="300" height="200" fill="#FFFFFF" />
    <rect x="125" y="0" width="50" height="200" fill="#DA291C" />
    <rect x="0" y="75" width="300" height="50" fill="#DA291C" />
    <g transform="translate(62.5, 37.5)">
      <path
        d="M-4,-18 C-2,-8 -2,-8 0,-4 C2,-8 2,-8 4,-18 H-4 Z M4,18 C2,8 2,8 0,4 C-2,8 -2,8 -4,18 H4 Z M-18,4 C-8,2 -8,2 -4,0 C-8,-2 -8,-2 -18,-4 V4 Z M18,-4 C8,-2 8,-2 4,0 C8,2 8,2 18,4 V-4 Z"
        fill="#DA291C"
      />
      <circle cx="0" cy="0" r="4.5" fill="#DA291C" />
    </g>
    <g transform="translate(237.5, 37.5)">
      <path
        d="M-4,-18 C-2,-8 -2,-8 0,-4 C2,-8 2,-8 4,-18 H-4 Z M4,18 C2,8 2,8 0,4 C-2,8 -2,8 -4,18 H4 Z M-18,4 C-8,2 -8,2 -4,0 C-8,-2 -8,-2 -18,-4 V4 Z M18,-4 C8,-2 8,-2 4,0 C8,2 8,2 18,4 V-4 Z"
        fill="#DA291C"
      />
      <circle cx="0" cy="0" r="4.5" fill="#DA291C" />
    </g>
    <g transform="translate(62.5, 162.5)">
      <path
        d="M-4,-18 C-2,-8 -2,-8 0,-4 C2,-8 2,-8 4,-18 H-4 Z M4,18 C2,8 2,8 0,4 C-2,8 -2,8 -4,18 H4 Z M-18,4 C-8,2 -8,2 -4,0 C-8,-2 -8,-2 -18,-4 V4 Z M18,-4 C8,-2 8,-2 4,0 C8,2 8,2 18,4 V-4 Z"
        fill="#DA291C"
      />
      <circle cx="0" cy="0" r="4.5" fill="#DA291C" />
    </g>
    <g transform="translate(237.5, 162.5)">
      <path
        d="M-4,-18 C-2,-8 -2,-8 0,-4 C2,-8 2,-8 4,-18 H-4 Z M4,18 C2,8 2,8 0,4 C-2,8 -2,8 -4,18 H4 Z M-18,4 C-8,2 -8,2 -4,0 C-8,-2 -8,-2 -18,-4 V4 Z M18,-4 C8,-2 8,-2 4,0 C8,2 8,2 18,4 V-4 Z"
        fill="#DA291C"
      />
      <circle cx="0" cy="0" r="4.5" fill="#DA291C" />
    </g>
  </svg>
);

const UKFlag: React.FC<{ className?: string }> = ({ className = 'w-4 h-3' }) => (
  <svg
    viewBox="0 0 60 30"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <rect width="60" height="30" fill="#012169" />
    <path d="M0,0 L60,30 M60,0 L0,30" stroke="#FFFFFF" strokeWidth="6" />
    <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="2" />
    <path d="M30,0 V30 M0,15 H60" stroke="#FFFFFF" strokeWidth="10" />
    <path d="M30,0 V30 M0,15 H60" stroke="#C8102E" strokeWidth="6" />
  </svg>
);

interface NavbarProps {
  currentTab: string;
  onNavigate: (tab: string, param?: string) => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onNavigate,
  onOpenSearch,
  onOpenCart,
}) => {
  const { lang, toggleLang, t } = useLanguage();
  const { cartCount, wishlist } = useProducts();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [franchiseMenuOpen, setFranchiseMenuOpen] = useState(false);

  const navLinks = [
    { id: 'home', labelKa: 'მთავარი', labelEn: 'Home' },
    { id: 'catalog', labelKa: 'კატალოგი', labelEn: 'Catalog' },
    { id: 'about', labelKa: 'მიწოდება', labelEn: 'Delivery & About' },
    { id: 'admin', labelKa: 'ადმინი', labelEn: 'Admin' },
  ];

  const franchises = Object.keys(FRANCHISES) as AnimeSeries[];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="cursor-pointer hover:opacity-90 transition-opacity shrink-0"
        >
          <KasotoLogo size="md" variant="compact" showSubtitle={true} textColor="dark" />
        </button>

        {/* Desktop Nav Links: clean unboxed typography */}
        <nav className="hidden lg:flex items-center gap-7">
          <button
            onClick={() => onNavigate('home')}
            className={`text-sm font-medium transition-colors cursor-pointer whitespace-nowrap py-1 border-b-2 ${
              currentTab === 'home'
                ? 'text-slate-950 border-[#b91c34]'
                : 'text-slate-600 hover:text-slate-950 border-transparent'
            }`}
          >
            {t('მთავარი', 'Home')}
          </button>

          <button
            onClick={() => onNavigate('catalog')}
            className={`text-sm font-medium transition-colors cursor-pointer whitespace-nowrap py-1 border-b-2 ${
              currentTab === 'catalog'
                ? 'text-slate-950 border-[#b91c34]'
                : 'text-slate-600 hover:text-slate-950 border-transparent'
            }`}
          >
            {t('კატალოგი', 'Catalog')}
          </button>

          {/* Franchise Dropdown */}
          <div className="relative">
            <button
              onClick={() => setFranchiseMenuOpen(!franchiseMenuOpen)}
              className={`text-sm font-medium flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap py-1 border-b-2 ${
                currentTab === 'series'
                  ? 'text-slate-950 border-[#b91c34]'
                  : 'text-slate-600 hover:text-slate-950 border-transparent'
              }`}
            >
              <span>{t('ანიმეები', 'Anime')}</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-70" />
            </button>

            {franchiseMenuOpen && (
              <div
                className="absolute top-full left-0 mt-3 w-56 bg-white border border-slate-200 rounded-xl p-1.5 shadow-lg z-50"
                onMouseLeave={() => setFranchiseMenuOpen(false)}
              >
                {franchises.map((s) => {
                  const meta = FRANCHISES[s];
                  return (
                    <button
                      key={s}
                      onClick={() => {
                        setFranchiseMenuOpen(false);
                        onNavigate('series', s);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-700 hover:text-slate-950 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      {lang === 'ka' ? meta.titleKa : meta.titleEn}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            onClick={() => onNavigate('about')}
            className={`text-sm font-medium transition-colors cursor-pointer whitespace-nowrap py-1 border-b-2 ${
              currentTab === 'about'
                ? 'text-slate-950 border-[#b91c34]'
                : 'text-slate-600 hover:text-slate-950 border-transparent'
            }`}
          >
            {t('ჩვენს შესახებ', 'About & Delivery')}
          </button>

          {/* Secret Invisible Admin Trigger */}
          <button
            onClick={() => onNavigate('admin')}
            tabIndex={-1}
            aria-hidden="true"
            className="w-14 h-7 opacity-0 cursor-default select-none pointer-events-auto"
          >
            &nbsp;
          </button>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Search */}
          <button
            onClick={onOpenSearch}
            className="flex items-center gap-2 px-3 py-2 bg-slate-100/80 hover:bg-slate-200/80 text-slate-700 hover:text-slate-950 rounded-lg text-xs font-medium transition-colors cursor-pointer"
            title={t('ძებნა', 'Search')}
          >
            <Search className="w-4 h-4 text-slate-600" />
            <span className="hidden sm:inline">{t('ძებნა', 'Search')}</span>
          </button>

          {/* Wishlist - Hidden on mobile, visible on sm+ */}
          <button
            onClick={() => onNavigate('catalog', 'wishlist')}
            className="hidden sm:flex relative p-2 text-slate-600 hover:text-[#b91c34] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer items-center justify-center"
            title={t('სურვილების სია', 'Wishlist')}
          >
            <Heart className="w-4.5 h-4.5" />
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#b91c34] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {wishlist.length}
              </span>
            )}
          </button>

          {/* Bag - Hidden on mobile, visible on sm+ */}
          <button
            onClick={onOpenCart}
            className="hidden sm:flex relative items-center gap-1.5 px-3 py-2 text-slate-700 hover:text-slate-950 hover:bg-slate-100 rounded-lg text-xs font-medium transition-colors cursor-pointer"
            title={t('კალათა', 'Bag')}
          >
            <ShoppingBag className="w-4 h-4 text-slate-700" />
            {cartCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] bg-[#b91c34] text-white font-semibold rounded-full tabular-nums">
                {cartCount}
              </span>
            )}
          </button>

          {/* Bilingual Switcher (KA / EN) with Country Flag */}
          <button
            onClick={toggleLang}
            className="px-2.5 py-2 hover:bg-slate-100 rounded-lg text-xs font-medium text-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            title={lang === 'ka' ? 'Switch to English' : 'გადართვა ქართულზე'}
          >
            <span className="w-4.5 h-3 rounded-[2px] overflow-hidden border border-slate-200 inline-flex items-center justify-center shrink-0">
              {lang === 'ka' ? (
                <GeorgiaFlag className="w-full h-full object-cover" />
              ) : (
                <UKFlag className="w-full h-full object-cover" />
              )}
            </span>
            <span className="uppercase">{lang}</span>
          </button>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-2 text-sm shadow-lg">
          {/* Bag & Wishlist inside Mobile Drawer */}
          <div className="grid grid-cols-2 gap-2 pb-3 border-b border-slate-100 sm:hidden">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenCart();
              }}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-slate-100 text-slate-900 font-medium transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-[#b91c34]" />
              <span>{t('კალათა', 'Bag')}</span>
              {cartCount > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] bg-[#b91c34] text-white font-semibold rounded-full tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('catalog', 'wishlist');
              }}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-slate-100 text-slate-900 font-medium transition-colors cursor-pointer"
            >
              <Heart className="w-4 h-4 text-[#b91c34]" />
              <span>{t('სურვილები', 'Wishlist')}</span>
              {wishlist.length > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] bg-[#b91c34] text-white font-semibold rounded-full tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </button>
          </div>

          {navLinks
            .filter((link) => link.id !== 'admin')
            .map((link) => (
              <button
                key={link.id}
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate(link.id);
                }}
                className={`w-full text-left py-2.5 px-3 rounded-lg font-medium transition-colors cursor-pointer ${
                  currentTab === link.id
                    ? 'bg-red-50 text-[#b91c34]'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {lang === 'ka' ? link.labelKa : link.labelEn}
              </button>
            ))}

          {/* Secret Invisible Mobile Admin Trigger */}
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate('admin');
            }}
            tabIndex={-1}
            aria-hidden="true"
            className="w-full h-8 opacity-0 cursor-default select-none block"
          >
            &nbsp;
          </button>

          <div className="pt-3 border-t border-slate-100">
            <div className="text-xs text-slate-400 font-medium mb-2 px-1">
              {t('ანიმეები', 'Anime')}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {franchises.map((s) => {
                const meta = FRANCHISES[s];
                return (
                  <button
                    key={s}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigate('series', s);
                    }}
                    className="py-2 px-2.5 rounded-lg bg-slate-50 text-slate-700 hover:bg-slate-100 text-left text-xs font-medium truncate cursor-pointer"
                  >
                    {lang === 'ka' ? meta.titleKa : meta.titleEn}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
