import React from 'react';
import { ArrowLeft, Instagram } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
  onNavigate: (tab: string) => void;
}

export const LegalPage: React.FC<LegalPageProps> = ({ mode, onNavigate }) => {
  const { t } = useLanguage();

  const isPrivacy = mode === 'privacy';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-950 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>{t('მთავარ გვერდზე დაბრუნება', 'Back to Home')}</span>
      </button>

      <div className="space-y-2 pb-6 border-b border-slate-200">
        <p className="text-xs font-medium text-slate-400">
          {t('ბოლო განახლება: დეკემბერი 2026', 'Last updated: December 2026')}
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 font-brand tracking-tight">
          {isPrivacy
            ? t('კონფიდენციალურობის პოლიტიკა', 'Privacy Policy')
            : t('წესები და პირობები', 'Terms & Conditions')}
        </h1>
      </div>

      {isPrivacy ? (
        <div className="space-y-6 text-sm text-slate-700 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-950 font-brand">
              {t('1. რა მონაცემებს ვაგროვებთ', '1. Information We Collect')}
            </h2>
            <p>
              {t(
                'Kasoto არ ითხოვს რეგისტრაციას ან საბანკო ბარათის მონაცემების შეყვანას ვებგვერდზე. საკონტაქტო ფორმის შევსებისას ვინახავთ მხოლოდ თქვენს მიერ ნებაყოფლობით მითითებულ სახელს, საკონტაქტო პროფილს/ნომერს და შეტყობინებას, რათა გიპასუხოთ შეკვეთასთან დაკავშირებით.',
                'Kasoto does not require account registration or store payment card details on this website. When you submit the contact form, we collect only the name, contact handle or phone number, and message you voluntarily provide so we can respond to your inquiry.'
              )}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-950 font-brand">
              {t('2. ბრაუზერის მეხსიერება და ქუქი-ფაილები', '2. Browser Storage & Cookies')}
            </h2>
            <p>
              {t(
                'საიტი იყენებს ბრაუზერის ლოკალურ მეხსიერებას (localStorage) მხოლოდ აუცილებელი ფუნქციებისთვის: არჩეული ენის (ქართული/ინგლისური), კალათისა და სურვილების სიის დასამახსოვრებლად. თქვენი თანხმობის შემთხვევაში, შეიძლება გამოყენებულ იქნას ანონიმური ვიზიტების ანალიტიკა მაღაზიის გასაუმჯობესებლად.',
                'We use browser storage (localStorage) for essential storefront features including language preference, your shopping bag, and your wishlist. If you accept analytics cookies, anonymous visit metrics may be used to improve the store.'
              )}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-950 font-brand">
              {t('3. მონაცემთა გაზიარება და უსაფრთხოება', '3. Data Sharing & Security')}
            </h2>
            <p>
              {t(
                'თქვენი საკონტაქტო მონაცემები არ იყიდება და არ გადაეცემა მესამე პირებს მარკეტინგული მიზნებისთვის. ინფორმაცია გამოიყენება მხოლოდ შეკვეთის დამუშავებისა და თბილისში/რეგიონებში მიწოდების კოორდინაციისთვის.',
                'We never sell or share your personal contact information with third parties for marketing. Information is used strictly to confirm orders and coordinate delivery in Tbilisi and across Georgia.'
              )}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-950 font-brand">
              {t('4. კონტაქტი მონაცემების წაშლისთვის', '4. Contact & Data Requests')}
            </h2>
            <p>
              {t(
                'თუ გსურთ თქვენი გაგზავნილი შეტყობინების წაშლა ან გაქვთ კითხვა კონფიდენციალურობაზე, მოგვწერეთ ჩვენს ოფიციალურ Instagram გვერდზე @kasoto.shop.',
                'To request deletion of any submitted inquiry or ask questions about your privacy, message us anytime on our official Instagram page @kasoto.shop.'
              )}
            </p>
          </section>
        </div>
      ) : (
        <div className="space-y-6 text-sm text-slate-700 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-950 font-brand">
              {t('1. ზოგადი პირობები', '1. General Terms')}
            </h2>
            <p>
              {t(
                'Kasoto არის ონლაინ მაღაზია თბილისში (საქართველო), რომელიც ყიდის ანიმე ფიგურებსა და საკოლექციო ნივთებს. საიტზე მითითებული ყველა ფასი მოცემულია ქართულ ლარში (₾ / GEL).',
                'Kasoto is an online anime figure store operating in Tbilisi, Georgia. All catalog prices are displayed in Georgian Lari (₾ / GEL).'
              )}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-950 font-brand">
              {t('2. შეკვეთა და გადახდა', '2. Ordering & Payment')}
            </h2>
            <p>
              {t(
                'შეკვეთების დადასტურება ხდება Instagram DM-ის (@kasoto.shop) მეშვეობით. გადახდა შესაძლებელია მიღებისას ნაღდი ანგარიშსწორებით ან საბანკო გადარიცხვით (TBC / საქართველოს ბანკი). ფასდაკლებები მოქმედებს მარაგის ამოწურვამდე.',
                'Orders are confirmed directly via Instagram DM (@kasoto.shop). Payment is accepted via cash on delivery or local bank transfer (TBC / Bank of Georgia). Promotional discounts apply while stock lasts.'
              )}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-950 font-brand">
              {t('3. მიწოდება თბილისში და რეგიონებში', '3. Delivery Across Tbilisi & Georgia')}
            </h2>
            <p>
              {t(
                'თბილისის მასშტაბით შეკვეთები მიეწოდება პირადად შეთანხმებულ ლოკაციასა და დროს. საქართველოს რეგიონებში გაგზავნა ხდება საფოსტო ან საკურიერო სერვისით. თითოეული ფიგურა გაგზავნამდე მოწმდება და იფუთება დაზიანებისგან დასაცავად.',
                'Within Tbilisi, orders are delivered directly to your agreed location and time. Deliveries to other Georgian regions are dispatched via courier or postal service. Every figure is inspected and padded prior to dispatch.'
              )}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-950 font-brand">
              {t('4. შეცვლა და დაბრუნება', '4. Returns & Exchanges')}
            </h2>
            <p>
              {t(
                'თუ ფიგურას მიღებისას აღმოაჩნდა დაზიანება ან არ შეესაბამება შეკვეთილ მოდელს, გთხოვთ დაგვიკავშირდეთ მიღებიდან 48 საათის განმავლობაში — ნივთს უფასოდ შევცვლით ან დაგიბრუნებთ თანხას.',
                'If an item arrives damaged or does not match your confirmed order, please contact us within 48 hours of receipt for a free replacement or full refund.'
              )}
            </p>
          </section>
        </div>
      )}

      {/* Footer Switch & Contact */}
      <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate(isPrivacy ? 'terms' : 'privacy')}
          className="text-xs font-medium text-slate-600 hover:text-slate-950 underline underline-offset-4 cursor-pointer"
        >
          {isPrivacy
            ? t('იხილეთ წესები და პირობები', 'Read Terms & Conditions')
            : t('იხილეთ კონფიდენციალურობის პოლიტიკა', 'Read Privacy Policy')}
        </button>

        <a
          href="https://instagram.com/kasoto.shop/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#b91c34] hover:text-[#991529] transition-colors"
        >
          <Instagram className="w-4 h-4" />
          <span>@kasoto.shop</span>
        </a>
      </div>
    </div>
  );
};
