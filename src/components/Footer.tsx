import React from 'react';
import { ShieldCheck, Truck, Instagram, Send, MapPin, Phone, Mail, Zap, ExternalLink } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { KasotoLogo } from './KasotoLogo';

interface FooterProps {
  onNavigate: (tab: string, param?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { lang, t } = useLanguage();

  return (
    <footer className="bg-cyber-darker border-t border-slate-800 text-slate-400 font-sans pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Top 3 Guarantee Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
          <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-2xl flex items-center gap-3">
            <div className="p-3 bg-neon-magenta/20 text-neon-magenta rounded-xl shrink-0 border border-neon-magenta/30">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white font-mono">
                {t('მაღალი ხარისხი', 'High Quality Standards')}
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                {t('დეტალიზებული ფიგურები და ხარისხიანი შეფუთვა', 'Detailed figures & careful collector packaging')}
              </p>
            </div>
          </div>

          <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-2xl flex items-center gap-3">
            <div className="p-3 bg-neon-cyan/20 text-neon-cyan rounded-xl shrink-0 border border-neon-cyan/30">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white font-mono">
                {t('მიწოდება თბილისში', 'Tbilisi-Wide Delivery')}
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                {t('მიწოდება ნებისმიერ ლოკაციაზე თბილისში', 'Delivery to any location across Tbilisi')}
              </p>
            </div>
          </div>

          <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-2xl flex items-center gap-3">
            <div className="p-3 bg-purple-500/20 text-purple-400 rounded-xl shrink-0 border border-purple-500/30">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white font-mono">
                {t('პირდაპირი შეკვეთა Instagram-ზე', 'Direct Instagram Orders')}
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                {t('Instagram DM @kasoto.shop სწრაფი მხარდაჭერა', 'Fast support via Instagram DM @kasoto.shop')}
              </p>
            </div>
          </div>
        </div>

        {/* Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12 pb-8 border-b border-slate-800">
          {/* Col 1: Brand Info */}
          <div className="space-y-4">
            <div>
              <KasotoLogo size="lg" variant="compact" showSubtitle={true} />
            </div>

            <p className="text-xs leading-relaxed text-slate-400">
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
                className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-pink-500/20 to-purple-500/20 hover:from-pink-500/30 hover:to-purple-500/30 text-pink-400 rounded-xl border border-pink-500/30 text-xs font-mono transition-all"
                title="Instagram @kasoto.shop"
              >
                <Instagram className="w-4 h-4" />
                <span className="font-bold">@kasoto.shop</span>
              </a>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div>
            <h5 className="text-xs font-mono font-bold text-white uppercase tracking-wider mb-4">
              {t('ნავიგაცია', 'Navigation')}
            </h5>
            <ul className="space-y-2 text-xs font-mono">
              <li>
                <button
                  onClick={() => onNavigate('catalog')}
                  className="hover:text-neon-cyan transition-colors"
                >
                  {t('ყველა ფიგურა', 'All Collectibles')}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('series', 'jjk')}
                  className="hover:text-neon-cyan transition-colors"
                >
                  Jujutsu Kaisen
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('series', 'naruto')}
                  className="hover:text-neon-cyan transition-colors"
                >
                  Naruto Shippuden
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('series', 'onepiece')}
                  className="hover:text-neon-cyan transition-colors"
                >
                  One Piece (Gear 5)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('journal')}
                  className="hover:text-neon-cyan transition-colors"
                >
                  {t('ანიმეს გიდი & სტატიები', 'Collector Articles')}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Franchise Hubs */}
          <div>
            <h5 className="text-xs font-mono font-bold text-white uppercase tracking-wider mb-4">
              {t('ფრენჩაიზები', 'Franchises')}
            </h5>
            <ul className="space-y-2 text-xs font-mono">
              <li>
                <button
                  onClick={() => onNavigate('series', 'hxh')}
                  className="hover:text-neon-cyan transition-colors"
                >
                  Hunter x Hunter (Killua, Gon)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('series', 'jojo')}
                  className="hover:text-neon-cyan transition-colors"
                >
                  JoJo's Bizarre Adventure (Jotaro, DIO)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('about')}
                  className="hover:text-neon-cyan transition-colors"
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
            <h5 className="text-xs font-mono font-bold text-white uppercase tracking-wider mb-4">
              {t('კონტაქტი', 'Contact')}
            </h5>
            <div className="space-y-3 text-xs font-mono">
              <p className="text-slate-400 text-[11px] leading-relaxed">
                {t(
                  'შეკვეთებისა და კითხვებისთვის მოგვწერეთ Instagram DM-ში:',
                  'For orders, inquiries, or figure requests, reach us via Instagram DM:'
                )}
              </p>
              <a
                href="https://instagram.com/kasoto.shop/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-gradient-to-r from-pink-500/15 via-purple-500/15 to-indigo-500/15 hover:from-pink-500/25 hover:via-purple-500/25 hover:to-indigo-500/25 border border-pink-500/30 rounded-xl text-pink-300 font-bold hover:text-white transition-all group shadow-sm"
              >
                <Instagram className="w-4 h-4 text-pink-400 group-hover:scale-110 transition-transform" />
                <span>instagram.com/kasoto.shop/</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-slate-500 gap-4">
          <div>
            © 2026 KASOTO Tbilisi. {t('ყველა უფლება დაცულია.', 'All rights reserved.')}
          </div>

          <div className="flex items-center gap-4">
            <span>Made with Cyber Otaku Aesthetic</span>
            <span>•</span>
            <span className="text-slate-400 font-bold">Tbilisi • Georgia</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
