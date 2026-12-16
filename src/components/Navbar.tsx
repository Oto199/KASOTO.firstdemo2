import React, { useState } from 'react';
import { KasotoLogo } from './KasotoLogo';
import {
  Search,
  ShoppingBag,
  Heart,
  Globe,
  Menu,
  X,
  Sparkles,
  ChevronDown,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useProducts } from '../context/ProductContext';
import { AnimeSeries } from '../types';
import { FRANCHISES } from '../data/initialData';

// Crisp inline country flag components for language selector
const GeorgiaFlag: React.FC<{ className?: string }> = ({ className = 'w-4 h-3' }) => (
  <svg
    viewBox="0 0 300 200"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <rect width="300" height="200" fill="#FFFFFF" />
    {/* Central St. George Cross */}
    <rect x="125" y="0" width="50" height="200" fill="#DA291C" />
    <rect x="0" y="75" width="300" height="50" fill="#DA291C" />
    {/* Top-Left Bolnisi Cross */}
    <g transform="translate(62.5, 37.5)">
      <path
        d="M-4,-18 C-2,-8 -2,-8 0,-4 C2,-8 2,-8 4,-18 H-4 Z M4,18 C2,8 2,8 0,4 C-2,8 -2,8 -4,18 H4 Z M-18,4 C-8,2 -8,2 -4,0 C-8,-2 -8,-2 -18,-4 V4 Z M18,-4 C8,-2 8,-2 4,0 C8,2 8,2 18,4 V-4 Z"
        fill="#DA291C"
      />
      <circle cx="0" cy="0" r="4.5" fill="#DA291C" />
    </g>
    {/* Top-Right Bolnisi Cross */}
    <g transform="translate(237.5, 37.5)">
      <path
        d="M-4,-18 C-2,-8 -2,-8 0,-4 C2,-8 2,-8 4,-18 H-4 Z M4,18 C2,8 2,8 0,4 C-2,8 -2,8 -4,18 H4 Z M-18,4 C-8,2 -8,2 -4,0 C-8,-2 -8,-2 -18,-4 V4 Z M18,-4 C8,-2 8,-2 4,0 C8,2 8,2 18,4 V-4 Z"
        fill="#DA291C"
      />
      <circle cx="0" cy="0" r="4.5" fill="#DA291C" />
    </g>
    {/* Bottom-Left Bolnisi Cross */}
    <g transform="translate(62.5, 162.5)">
      <path
        d="M-4,-18 C-2,-8 -2,-8 0,-4 C2,-8 2,-8 4,-18 H-4 Z M4,18 C2,8 2,8 0,4 C-2,8 -2,8 -4,18 H4 Z M-18,4 C-8,2 -8,2 -4,0 C-8,-2 -8,-2 -18,-4 V4 Z M18,-4 C8,-2 8,-2 4,0 C8,2 8,2 18,4 V-4 Z"
        fill="#DA291C"
      />
      <circle cx="0" cy="0" r="4.5" fill="#DA291C" />
    </g>
    {/* Bottom-Right Bolnisi Cross */}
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
    {/* White diagonals */}
    <path d="M0,0 L60,30 M60,0 L0,30" stroke="#FFFFFF" strokeWidth="6" />
    {/* Red diagonals */}
    <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="2" />
    {/* White central cross */}
    <path d="M30,0 V30 M0,15 H60" stroke="#FFFFFF" strokeWidth="10" />
    {/* Red central cross */}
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
    { id: 'journal', labelKa: 'ჟურნალი', labelEn: 'Journal' },
    { id: 'about', labelKa: 'მიწოდება & ჩვენს შესახებ', labelEn: 'About & Delivery' },
    { id: 'admin', labelKa: 'ადმინი', labelEn: 'Admin' },
  ];

  const franchises = Object.keys(FRANCHISES) as AnimeSeries[];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-emerald-900/15 shadow-xs">
      {/* Subtle Holiday Garland Hairline */}
      <div className="h-[2px] w-full bg-gradient-to-r from-[#14532d] via-[#c81e3a] to-[#d4a24c]" />
      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <div
          onClick={() => onNavigate('home')}
          className="cursor-pointer group hover:opacity-90 transition-opacity"
        >
          <KasotoLogo size="md" variant="compact" showSubtitle={true} textColor="dark" />
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-1">
          <button
            onClick={() => onNavigate('home')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition-colors cursor-pointer ${
              currentTab === 'home'
                ? 'text-[#c81e3a] bg-red-50 border border-red-200 font-black'
                : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
            }`}
          >
            {t('მთავარი', 'Home')}
          </button>

          <button
            onClick={() => onNavigate('catalog')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition-colors cursor-pointer ${
              currentTab === 'catalog'
                ? 'text-[#c81e3a] bg-red-50 border border-red-200 font-black'
                : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
            }`}
          >
            {t('კატალოგი', 'Catalog')}
          </button>

          {/* Franchise Hubs Dropdown */}
          <div className="relative">
            <button
              onClick={() => setFranchiseMenuOpen(!franchiseMenuOpen)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono flex items-center gap-1.5 transition-colors cursor-pointer ${
                currentTab === 'series'
                  ? 'text-[#c81e3a] bg-red-50 border border-red-200 font-black'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
              }`}
            >
              <span>{t('ფრენჩაიზები', 'Franchises')}</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {franchiseMenuOpen && (
              <div
                className="absolute top-full left-0 mt-2 w-56 bg-white border border-slate-300 rounded-2xl p-2 shadow-xl z-50 backdrop-blur-xl"
                onMouseLeave={() => setFranchiseMenuOpen(false)}
              >
                <div className="text-[10px] font-mono text-slate-500 uppercase px-2 py-1 font-bold">
                  {t('ანიმეს სამყაროები', 'Anime Universes')}
                </div>
                {franchises.map((s) => {
                  const meta = FRANCHISES[s];
                  return (
                    <button
                      key={s}
                      onClick={() => {
                        setFranchiseMenuOpen(false);
                        onNavigate('series', s);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-mono text-slate-700 hover:text-slate-950 hover:bg-slate-50 flex items-center justify-between group transition-colors cursor-pointer"
                    >
                      <span>{lang === 'ka' ? meta.titleKa : meta.titleEn}</span>
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: meta.badgeColor }}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            onClick={() => onNavigate('journal')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition-colors cursor-pointer ${
              currentTab === 'journal'
                ? 'text-[#c81e3a] bg-red-50 border border-red-200 font-black'
                : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
            }`}
          >
            {t('ჟურნალი', 'Journal')}
          </button>

          <button
            onClick={() => onNavigate('about')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition-colors cursor-pointer ${
              currentTab === 'about'
                ? 'text-[#c81e3a] bg-red-50 border border-red-200 font-black'
                : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
            }`}
          >
            {t('ჩვენს შესახებ', 'About & Delivery')}
          </button>

          {/* Secret Invisible Admin Trigger - Preserves exact position and dimensions, 100% invisible */}
          <button
            onClick={() => onNavigate('admin')}
            tabIndex={-1}
            aria-hidden="true"
            className="w-14 h-7 opacity-0 cursor-default select-none pointer-events-auto"
          >
            &nbsp;
          </button>
        </nav>

        {/* Right Actions: Search, Wishlist, Cart, Lang Toggle */}
        <div className="flex items-center gap-2">
          {/* Instant Search Button */}
          <button
            onClick={onOpenSearch}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl border border-slate-300 text-xs font-mono transition-colors cursor-pointer"
            title="Search (/)"
          >
            <Search className="w-4 h-4 text-[#c81e3a]" />
            <span className="hidden sm:inline font-bold">{t('ძებნა', 'Search')}</span>
            <kbd className="hidden md:inline px-1.5 py-0.5 text-[10px] bg-white border border-slate-300 text-slate-700 rounded font-bold">
              /
            </kbd>
          </button>

          {/* Wishlist Icon - Hidden on mobile, visible on sm+ */}
          <button
            onClick={() => onNavigate('catalog', 'wishlist')}
            className="hidden sm:flex relative p-2 bg-slate-100 hover:bg-slate-200 text-slate-800 hover:text-[#c81e3a] rounded-xl border border-slate-300 transition-colors cursor-pointer items-center justify-center"
            title={t('სურვილების სია', 'Wishlist')}
          >
            <Heart className="w-4 h-4 text-[#c81e3a]" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#c81e3a] text-white text-[10px] font-bold flex items-center justify-center font-mono shadow-xs">
                {wishlist.length}
              </span>
            )}
          </button>

          {/* Order Bag Button - Hidden on mobile, visible on sm+ */}
          <button
            onClick={onOpenCart}
            className="hidden sm:flex relative items-center gap-2 px-3 py-1.5 bg-red-50 hover:bg-red-100 border border-red-200 text-[#c81e3a] font-mono text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-[#c81e3a]" />
            <span className="hidden sm:inline font-black">₾</span>
            {cartCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] bg-[#c81e3a] text-white font-black rounded-md shadow-xs">
                {cartCount}
              </span>
            )}
          </button>

          {/* Bilingual Switcher (KA / EN) with Country Flag */}
          <button
            onClick={toggleLang}
            className="px-2.5 py-1.5 bg-slate-100 border border-slate-300 hover:bg-slate-200 rounded-xl text-xs font-mono font-bold text-slate-800 flex items-center gap-1.5 transition-colors cursor-pointer"
            title={lang === 'ka' ? 'Switch to English' : 'გადართვა ქართულზე'}
          >
            <span className="w-4.5 h-3 rounded-[2px] overflow-hidden shadow-xs border border-slate-300/80 inline-flex items-center justify-center shrink-0">
              {lang === 'ka' ? (
                <GeorgiaFlag className="w-full h-full object-cover" />
              ) : (
                <UKFlag className="w-full h-full object-cover" />
              )}
            </span>
            <span className="uppercase">{lang}</span>
          </button>

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-800 bg-slate-100 border border-slate-300 rounded-xl cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-300 px-4 py-4 space-y-3 font-mono text-xs shadow-lg">
          {/* Quick Bag & Wishlist Access for Mobile inside Drawer */}
          <div className="grid grid-cols-2 gap-2 pb-2 border-b border-slate-200 sm:hidden">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenCart();
              }}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-300 font-bold transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-rose-600" />
              <span>{t('კალათა', 'Bag')}</span>
              {cartCount > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] bg-[#e11d48] text-white font-black rounded-md">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('catalog', 'wishlist');
              }}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 font-bold transition-colors cursor-pointer"
            >
              <Heart className="w-4 h-4 text-rose-600" />
              <span>{t('სურვილები', 'Wishlist')}</span>
              {wishlist.length > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] bg-rose-600 text-white font-black rounded-md">
                  {wishlist.length}
                </span>
              )}
            </button>
          </div>

          {navLinks.filter((link) => link.id !== 'admin').map((link) => (
            <button
              key={link.id}
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate(link.id);
              }}
              className={`w-full text-left py-2.5 px-3 rounded-xl font-bold flex items-center justify-between cursor-pointer ${
                currentTab === link.id
                  ? 'bg-rose-50 text-rose-600 border border-rose-300'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>{lang === 'ka' ? link.labelKa : link.labelEn}</span>
            </button>
          ))}

          {/* Secret Invisible Mobile Admin Trigger - Exact same position below About */}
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

          <div className="pt-2 border-t border-slate-300">
            <div className="text-[10px] font-mono text-slate-500 uppercase mb-2 font-bold">
              {t('ფრენჩაიზების ჰაბი', 'Franchise Hubs')}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {franchises.map((s) => {
                const meta = FRANCHISES[s];
                return (
                  <button
                    key={s}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigate('series', s);
                    }}
                    className="p-2 rounded-lg bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-300 text-left line-clamp-1 cursor-pointer font-bold"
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
