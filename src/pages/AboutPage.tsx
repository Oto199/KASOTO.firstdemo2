import React from 'react';
import {
  MapPin,
  Clock,
  ShieldCheck,
  Truck,
  Phone,
  Mail,
  Instagram,
  Send,
  Sparkles,
  HelpCircle,
  CheckCircle,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const AboutPage: React.FC = () => {
  const { lang, t } = useLanguage();

  const faqs = [
    {
      qKa: 'როგორ მოწმდება ფიგურის ხარისხი?',
      qEn: 'How is figure quality inspected?',
      aKa: 'Kasoto-ს თითოეული ფიგურა გადის გულდასმით შემოწმებას. ყუთი და დეტალები საიმედოდ არის დაცული.',
      aEn: 'Every Kasoto figure is thoroughly inspected. Packaging and details are secured safely before dispatch.',
    },
    {
      qKa: 'როგორ მუშაობს მიწოდება თბილისში?',
      qEn: 'How does delivery work in Tbilisi?',
      aKa: 'ჩვენ ვართ ონლაინ მაღაზია და შეკვეთებს ვაწვდით პირადად ნებისმიერ ლოკაციაზე თბილისის მასშტაბით. შეკვეთის გაფორმების შემდეგ გიკავშირდებით და ვათანხმებთ თქვენთვის მოსახერხებელ დროს.',
      aEn: 'We are an online store and personally deliver orders to any location in Tbilisi. After placing an order, we coordinate with you for a convenient delivery time.',
    },
    {
      qKa: 'როგორ ხდება გადახდა?',
      qEn: 'What payment methods are supported?',
      aKa: 'გადახდა შეგიძლიათ განახორციელოთ კურიერთან მიღებისას ნაღდი ანგარიშსწორებით ან საბანკო გადარიცხვით (TBC / Bank of Georgia).',
      aEn: 'Pay upon delivery via cash or direct bank transfer (TBC / Bank of Georgia).',
    },
    {
      qKa: 'გაქვთ თუ არა ფიზიკური შოურუმი?',
      qEn: 'Do you have a physical showroom?',
      aKa: 'არა, Kasoto არის 100% ონლაინ მაღაზია. შეკვეთებს იღებთ პირდაპირ სასურველ მისამართზე მიტანით თბილისში, ან ფოსტით რეგიონებში.',
      aEn: 'No, Kasoto is an online-only store. All orders are delivered directly to your preferred address in Tbilisi or via post to regions.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-neon-cyan/20 border border-neon-cyan/40 text-neon-cyan text-xs font-mono font-bold rounded-full">
          <Sparkles className="w-3.5 h-3.5" />
          <span>ABOUT KASOTO ONLINE STORE</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white uppercase tracking-tight">
          {t('ჩვენს შესახებ & ონლაინ მაღაზია', 'About Kasoto Online Store')}
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-sans">
          {t(
            'Kasoto არის ანიმეს ფიგურებისა და კოლექციების ონლაინ მაღაზია თბილისში. შეკვეთებს ვაწვდით პირადად ნებისმიერ ლოკაციაზე.',
            'Kasoto is an online anime collectibles shop based in Tbilisi. We deliver orders personally to any location across Tbilisi.'
          )}
        </p>
      </div>

      {/* 3 Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-cyber-card border border-slate-800 p-6 rounded-2xl space-y-3 text-center">
          <div className="w-12 h-12 bg-neon-magenta/20 text-neon-magenta rounded-2xl mx-auto flex items-center justify-center border border-neon-magenta/40">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white font-mono">
            {t('მაღალი ხარისხი', 'High Quality')}
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            {t(
              'საუკეთესო დეტალიზაციისა და ხარისხის ანიმეს ფიგურები.',
              'Top detailed and high-quality anime figures.'
            )}
          </p>
        </div>

        <div className="bg-cyber-card border border-slate-800 p-6 rounded-2xl space-y-3 text-center">
          <div className="w-12 h-12 bg-neon-cyan/20 text-neon-cyan rounded-2xl mx-auto flex items-center justify-center border border-cyan-500/40">
            <Truck className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white font-mono">
            {t('მიწოდება თბილისში', 'Tbilisi Delivery')}
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            {t(
              'პირადი მიწოდება ნებისმიერ ლოკაციაზე თბილისის მასშტაბით (საბურთალო, ვაკე, გლდანი, ისანი და ა.შ.), ასევე რეგიონებში ფოსტით.',
              'Personal delivery to any address in Tbilisi, as well as postal delivery across Georgian regions.'
            )}
          </p>
        </div>

        <div className="bg-cyber-card border border-slate-800 p-6 rounded-2xl space-y-3 text-center">
          <div className="w-12 h-12 bg-purple-500/20 text-purple-400 rounded-2xl mx-auto flex items-center justify-center border border-purple-500/40">
            <Clock className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white font-mono">
            {t('Instagram შეკვეთები', 'Instagram Direct Orders')}
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            {t(
              'სწრაფი კომუნიკაცია და შეკვეთები Instagram-ზე: instagram.com/kasoto.shop/',
              'Fast communication & orders via Instagram: instagram.com/kasoto.shop/'
            )}
          </p>
        </div>
      </div>

      {/* Online Store & Contact Info */}
      <div className="bg-cyber-card border border-slate-800 rounded-3xl p-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="space-y-4">
          <div className="text-xs font-mono text-pink-400 uppercase tracking-wider">
            OFFICIAL ONLINE STORE & CONTACT
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            {t('დაგვიკავშირდით Instagram-ზე', 'Connect with us on Instagram')}
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            {t(
              'ჩვენ ვართ ონლაინ მაღაზია. ყველა შეკვეთა, ფიგურების დეტალები და მიწოდების კოორდინაცია ხდება ჩვენი ოფიციალური Instagram გვერდის მეშვეობით.',
              'We are an online store. All figure inquiries, orders, and delivery coordination are handled directly through our official Instagram page.'
            )}
          </p>

          <div className="pt-2">
            <a
              href="https://instagram.com/kasoto.shop/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-5 py-3 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white rounded-xl font-mono font-bold text-xs shadow-lg transition-all"
            >
              <Instagram className="w-4 h-4" />
              <span>instagram.com/kasoto.shop/</span>
            </a>
          </div>
        </div>

        <div className="h-64 sm:h-80 bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden relative flex items-center justify-center p-6 text-center">
          <div className="space-y-3">
            <a
              href="https://instagram.com/kasoto.shop/"
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 bg-pink-500/20 text-pink-400 hover:text-white hover:bg-pink-500/30 rounded-full w-16 h-16 mx-auto flex items-center justify-center border border-pink-500/40 transition-all inline-flex"
            >
              <Instagram className="w-8 h-8" />
            </a>
            <div className="font-mono text-sm font-bold text-white">@kasoto.shop</div>
            <div className="text-xs font-mono text-slate-400">Instagram Official Hub</div>
          </div>
        </div>
      </div>

      {/* FAQ Accordion */}
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="text-center">
          <h2 className="text-2xl font-black text-white font-mono uppercase">
            {t('ხშირად დასმული შეკითხვები (FAQ)', 'Frequently Asked Questions')}
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="p-5 bg-cyber-card border border-slate-800 rounded-2xl space-y-2"
            >
              <h4 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
                <HelpCircle className="w-4 h-4 text-neon-cyan shrink-0" />
                <span>{lang === 'ka' ? faq.qKa : faq.qEn}</span>
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed pl-6">
                {lang === 'ka' ? faq.aKa : faq.aEn}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
