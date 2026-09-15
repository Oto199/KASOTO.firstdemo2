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

  const franchises: AnimeSeries[] = ['jjk', 'naruto', 'hxh', 'onepiece', 'jojo'];

  return (
    <header className="sticky top-0 z-40 bg-[#0a0a0f]/90 backdrop-blur-md border-b border-white/10">
      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <div
          onClick={() => onNavigate('home')}
          className="cursor-pointer group hover:opacity-90 transition-opacity"
        >
          <KasotoLogo size="md" variant="compact" showSubtitle={true} />
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-1">
          <button
            onClick={() => onNavigate('home')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition-colors ${
              currentTab === 'home'
                ? 'text-neon-cyan bg-cyan-950/40 border border-cyan-500/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-900'
            }`}
          >
            {t('მთავარი', 'Home')}
          </button>

          <button
            onClick={() => onNavigate('catalog')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition-colors ${
              currentTab === 'catalog'
                ? 'text-neon-cyan bg-cyan-950/40 border border-cyan-500/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-900'
            }`}
          >
            {t('კატალოგი', 'Catalog')}
          </button>

          {/* Franchise Hubs Dropdown */}
          <div className="relative">
            <button
              onClick={() => setFranchiseMenuOpen(!franchiseMenuOpen)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono flex items-center gap-1.5 transition-colors ${
                currentTab === 'series'
                  ? 'text-neon-magenta bg-purple-950/40 border border-purple-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <span>{t('ფრენჩაიზები', 'Franchises')}</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {franchiseMenuOpen && (
              <div
                className="absolute top-full left-0 mt-2 w-56 bg-cyber-card border border-slate-800 rounded-2xl p-2 shadow-2xl z-50 backdrop-blur-xl"
                onMouseLeave={() => setFranchiseMenuOpen(false)}
              >
                <div className="text-[10px] font-mono text-slate-500 uppercase px-2 py-1">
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
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-mono text-slate-300 hover:text-white hover:bg-slate-900 flex items-center justify-between group transition-colors"
                    >
                      <span>{lang === 'ka' ? meta.titleKa : meta.titleEn}</span>
                      <span
                        className="w-2 h-2 rounded-full"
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
            className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition-colors ${
              currentTab === 'journal'
                ? 'text-neon-cyan bg-cyan-950/40 border border-cyan-500/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-900'
            }`}
          >
            {t('ჟურნალი', 'Journal')}
          </button>

          <button
            onClick={() => onNavigate('about')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition-colors ${
              currentTab === 'about'
                ? 'text-neon-cyan bg-cyan-950/40 border border-cyan-500/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-900'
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
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-900/90 hover:bg-slate-800 text-slate-300 rounded-xl border border-slate-800 text-xs font-mono transition-colors"
            title="Search (/)"
          >
            <Search className="w-4 h-4 text-neon-cyan" />
            <span className="hidden sm:inline">{t('ძებნა', 'Search')}</span>
            <kbd className="hidden md:inline px-1.5 py-0.5 text-[10px] bg-slate-800 border border-slate-700 text-slate-400 rounded">
              /
            </kbd>
          </button>

          {/* Wishlist Icon */}
          <button
            onClick={() => onNavigate('catalog', 'wishlist')}
            className="relative p-2 bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl border border-slate-800 transition-colors"
            title={t('სურვილების სია', 'Wishlist')}
          >
            <Heart className="w-4 h-4 text-rose-400" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center font-mono">
                {wishlist.length}
              </span>
            )}
          </button>

          {/* Order Bag Button */}
          <button
            onClick={onOpenCart}
            className="relative flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-neon-magenta/20 to-neon-cyan/20 border border-neon-magenta/40 hover:border-neon-magenta text-white font-mono text-xs font-bold rounded-xl shadow-md transition-all active:scale-95"
          >
            <ShoppingBag className="w-4 h-4 text-neon-magenta" />
            <span className="hidden sm:inline">₾</span>
            {cartCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] bg-neon-magenta text-slate-950 font-black rounded-md">
                {cartCount}
              </span>
            )}
          </button>

          {/* Bilingual Switcher (KA / EN) */}
          <button
            onClick={toggleLang}
            className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl text-xs font-mono font-bold text-slate-200 flex items-center gap-1.5 transition-colors"
            title="Toggle Language Georgian / English"
          >
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            <span className="uppercase">{lang}</span>
          </button>

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-300 bg-slate-900 border border-slate-800 rounded-xl"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-cyber-card border-b border-slate-800 px-4 py-4 space-y-3 font-mono text-xs">
          {navLinks.filter((link) => link.id !== 'admin').map((link) => (
            <button
              key={link.id}
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate(link.id);
              }}
              className={`w-full text-left py-2.5 px-3 rounded-xl font-bold flex items-center justify-between ${
                currentTab === link.id
                  ? 'bg-neon-magenta/20 text-neon-magenta border border-neon-magenta/30'
                  : 'text-slate-300 hover:bg-slate-900'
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

          <div className="pt-2 border-t border-slate-800">
            <div className="text-[10px] font-mono text-slate-500 uppercase mb-2">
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
                    className="p-2 rounded-lg bg-slate-900 text-slate-300 hover:text-white border border-slate-800 text-left line-clamp-1"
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
