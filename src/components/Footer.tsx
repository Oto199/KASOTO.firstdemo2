import React from 'react';
import { Gift, Truck, Instagram, Zap, Snowflake } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { KasotoLogo } from './KasotoLogo';

interface FooterProps {
  onNavigate: (tab: string, param?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { lang, t } = useLanguage();

  return (
    <footer className="bg-slate-50 border-t border-emerald-900/15 text-slate-600 font-sans pt-12 pb-8 relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#14532d] via-[#d4a24c] to-[#c81e3a]" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Top 3 Guarantee Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
          <div className="p-4 bg-white border border-slate-200 rounded-2xl flex items-center gap-3 shadow-xs">
            <div className="p-3 bg-red-50 text-[#c81e3a] rounded-xl shrink-0 border border-red-200">
              <Gift className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 font-mono">
                {t('საახალწლო საჩუქრის შეფუთვა', 'Gift-Ready Collector Quality')}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                {t('დეტალიზებული ფიგურები და უსაფრთხო სასაჩუქრე შეფუთვა', 'Detailed figures & careful gift-ready packaging')}
              </p>
            </div>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-2xl flex items-center gap-3 shadow-xs">
            <div className="p-3 bg-emerald-50 text-[#14532d] rounded-xl shrink-0 border border-emerald-200">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 font-mono">
                {t('მიწოდება თბილისში', 'Tbilisi-Wide Delivery')}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                {t('სწრაფი საახალწლო მიწოდება ნებისმიერ ლოკაციაზე თბილისში', 'Fast holiday delivery to any location across Tbilisi')}
              </p>
            </div>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-2xl flex items-center gap-3 shadow-xs">
            <div className="p-3 bg-amber-50 text-amber-700 rounded-xl shrink-0 border border-amber-200">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 font-mono">
                {t('პირდაპირი შეკვეთა Instagram-ზე', 'Direct Instagram Orders')}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                {t('Instagram DM @kasoto.shop სწრაფი მხარდაჭერა', 'Fast support via Instagram DM @kasoto.shop')}
              </p>
            </div>
          </div>
        </div>

        {/* Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12 pb-8 border-b border-slate-200">
          {/* Col 1: Brand Info */}
          <div className="space-y-4">
            <div>
              <KasotoLogo size="lg" variant="compact" showSubtitle={true} textColor="dark" />
            </div>

            <p className="text-xs leading-relaxed text-slate-500">
              {t(
                'Kasoto არის ანიმეს ფიგურებისა და კოლექციების ონლაინ მაღაზია თბილისში. შეკვეთებს გაწვდით ნებისმიერ ლოკაციაზე.',
                'Kasoto is an online anime collectibles store based in Tbilisi, Georgia. Delivering directly to any address.'
              )}
            </p>

            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://instagram.com/kasoto.shop/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-pink-50 via-rose-50 to-purple-50 hover:from-pink-100 hover:to-purple-100 text-rose-600 rounded-xl border border-rose-200 text-xs font-mono transition-all shadow-xs"
                title="Instagram @kasoto.shop"
              >
                <Instagram className="w-4 h-4" />
                <span className="font-bold">@kasoto.shop</span>
              </a>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div>
            <h5 className="text-xs font-mono font-bold text-slate-900 uppercase tracking-wider mb-4">
              {t('ნავიგაცია', 'Navigation')}
            </h5>
            <ul className="space-y-2 text-xs font-mono">
              <li>
                <button
                  onClick={() => onNavigate('catalog')}
                  className="hover:text-rose-600 transition-colors cursor-pointer"
                >
                  {t('ყველა ფიგურა', 'All Collectibles')}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('series', 'jjk')}
                  className="hover:text-rose-600 transition-colors cursor-pointer"
                >
                  Jujutsu Kaisen
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('series', 'naruto')}
                  className="hover:text-rose-600 transition-colors cursor-pointer"
                >
                  Naruto Shippuden
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('series', 'onepiece')}
                  className="hover:text-rose-600 transition-colors cursor-pointer"
                >
                  One Piece (Gear 5)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('journal')}
                  className="hover:text-rose-600 transition-colors cursor-pointer"
                >
                  {t('ანიმეს გიდი & სტატიები', 'Collector Articles')}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Franchise Hubs */}
          <div>
            <h5 className="text-xs font-mono font-bold text-slate-900 uppercase tracking-wider mb-4">
              {t('ფრენჩაიზები', 'Franchises')}
            </h5>
            <ul className="space-y-2 text-xs font-mono">
              <li>
                <button
                  onClick={() => onNavigate('series', 'hxh')}
                  className="hover:text-rose-600 transition-colors cursor-pointer"
                >
                  Hunter x Hunter (Killua, Gon)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('series', 'jojo')}
                  className="hover:text-rose-600 transition-colors cursor-pointer"
                >
                  JoJo's Bizarre Adventure (Jotaro, DIO)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('about')}
                  className="hover:text-rose-600 transition-colors cursor-pointer"
                >
                  {t('მიწოდების პირობები', 'Delivery & Terms')}
                </button>
              </li>
              <li>
                {/* Secret Invisible Footer Admin Trigger */}
                <button
                  onClick={() => onNavigate('admin')}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="w-12 h-5 opacity-0 cursor-default select-none block"
                >
                  &nbsp;
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact & Social */}
          <div>
            <h5 className="text-xs font-mono font-bold text-slate-900 uppercase tracking-wider mb-4">
              {t('კონტაქტი', 'Contact')}
            </h5>
            <div className="space-y-3 text-xs font-mono">
              <p className="text-slate-500 text-[11px] leading-relaxed">
                {t(
                  'შეკვეთებისა და კითხვებისთვის მოგვწერეთ Instagram DM-ში:',
                  'For orders, inquiries, or figure requests, reach us via Instagram DM:'
                )}
              </p>
              <a
                href="https://instagram.com/kasoto.shop/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-gradient-to-r from-pink-50 via-rose-50 to-purple-50 hover:from-pink-100 hover:to-purple-100 border border-rose-200 rounded-xl text-rose-600 font-bold transition-all group shadow-xs"
              >
                <Instagram className="w-4 h-4 text-rose-500 group-hover:scale-110 transition-transform" />
                <span>instagram.com/kasoto.shop/</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-slate-500 gap-4">
          <div className="flex items-center gap-2">
            <Snowflake className="w-3.5 h-3.5 text-[#14532d]" />
            <span>© 2026–2027 KASOTO Tbilisi. {t('გილოცავთ დამდეგ შობა-ახალ წელს!', 'Happy Holidays & New Year!')}</span>
          </div>

          <div className="flex items-center gap-4">
            <span>Anime Figure Hub</span>
            <span>·</span>
            <span className="text-slate-700 font-bold">Tbilisi · Georgia</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
