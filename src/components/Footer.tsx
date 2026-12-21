import React from 'react';
import { Instagram } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { KasotoLogo } from './KasotoLogo';

interface FooterProps {
  onNavigate: (tab: string, param?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { t } = useLanguage();

  return (
    <footer className="bg-white border-t border-slate-200 text-slate-600 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-100">
          {/* Col 1: Brand Info */}
          <div className="space-y-4">
            <KasotoLogo size="md" variant="compact" showSubtitle={true} textColor="dark" />

            <p className="text-xs leading-relaxed text-slate-500 max-w-xs">
              {t(
                'Kasoto — ანიმეს ფიგურების ონლაინ მაღაზია თბილისში. სწრაფი მიწოდება ნებისმიერ ლოკაციაზე.',
                'Kasoto — online anime figure store in Tbilisi, Georgia with fast delivery across the city.'
              )}
            </p>

            <a
              href="https://instagram.com/kasoto.shop/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-medium text-slate-800 hover:text-[#b91c34] transition-colors"
              title="Instagram @kasoto.shop"
            >
              <Instagram className="w-4 h-4" />
              <span>@kasoto.shop</span>
            </a>
          </div>

          {/* Col 2: Shop */}
          <div>
            <h5 className="text-xs font-semibold text-slate-950 mb-4">
              {t('ნავიგაცია', 'Shop')}
            </h5>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  onClick={() => onNavigate('catalog')}
                  className="hover:text-slate-950 transition-colors cursor-pointer"
                >
                  {t('ყველა ფიგურა', 'All Figures')}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('home', 'gift-finder')}
                  className="hover:text-slate-950 transition-colors cursor-pointer"
                >
                  {t('საახალწლო საჩუქრის შემრჩევი', 'Holiday Gift Finder')}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('about')}
                  className="hover:text-slate-950 transition-colors cursor-pointer"
                >
                  {t('მიწოდების პირობები', 'Delivery & Terms')}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Popular Anime */}
          <div>
            <h5 className="text-xs font-semibold text-slate-950 mb-4">
              {t('ანიმეები', 'Anime')}
            </h5>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  onClick={() => onNavigate('series', 'jjk')}
                  className="hover:text-slate-950 transition-colors cursor-pointer"
                >
                  Jujutsu Kaisen
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('series', 'naruto')}
                  className="hover:text-slate-950 transition-colors cursor-pointer"
                >
                  Naruto Shippuden
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('series', 'onepiece')}
                  className="hover:text-slate-950 transition-colors cursor-pointer"
                >
                  One Piece
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('series', 'jojo')}
                  className="hover:text-slate-950 transition-colors cursor-pointer"
                >
                  JoJo&apos;s Bizarre Adventure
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

          {/* Col 4: Contact */}
          <div>
            <h5 className="text-xs font-semibold text-slate-950 mb-4">
              {t('კონტაქტი', 'Contact')}
            </h5>
            <p className="text-xs text-slate-500 leading-relaxed mb-3">
              {t(
                'შეკვეთებისა და პერსონალური მოთხოვნებისთვის მოგვწერეთ Instagram DM-ში.',
                'For orders or custom figure requests, message us on Instagram DM.'
              )}
            </p>
            <a
              href="https://instagram.com/kasoto.shop/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-100 hover:bg-slate-200/80 text-slate-900 rounded-lg text-xs font-medium transition-colors"
            >
              <Instagram className="w-3.5 h-3.5 text-[#b91c34]" />
              <span>instagram.com/kasoto.shop</span>
            </a>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-3">
          <span>© 2026–2027 Kasoto · {t('თბილისი, საქართველო', 'Tbilisi, Georgia')}</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('privacy')}
              className="hover:text-slate-700 transition-colors cursor-pointer"
            >
              {t('კონფიდენციალურობა', 'Privacy Policy')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('terms')}
              className="hover:text-slate-700 transition-colors cursor-pointer"
            >
              {t('წესები და პირობები', 'Terms')}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
