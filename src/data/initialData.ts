import { Product, Article, AnimeSeries } from '../types';
import initialProductsData from './initialProducts.json';

export interface FranchiseMeta {
  id: AnimeSeries;
  titleEn: string;
  titleKa: string;
  japaneseTitle: string;
  badgeColor: string;
  accentColor: string;
  bgGradient: string;
  descriptionKa: string;
  descriptionEn: string;
  bannerImage: string;
  iconCharacter: string;
}

export const FRANCHISES: Record<AnimeSeries, FranchiseMeta> = {
  jjk: {
    id: 'jjk',
    titleEn: 'Jujutsu Kaisen',
    titleKa: 'ჯუჯუცუ კაისენი',
    japaneseTitle: '呪術廻戦',
    badgeColor: '#d946ef',
    accentColor: 'from-purple-600 to-fuchsia-500',
    bgGradient: 'from-purple-950/40 via-fuchsia-950/20 to-transparent',
    descriptionKa: 'წყევლებისა და ჯუჯუცუ სორსერერების სამყარო. გოჯოს, იუჯის და გეტოს პრემიუმ მინი ფიგურები თბილისში.',
    descriptionEn: 'The domain of curses and jujutsu sorcerers. Premium mini figures of Gojo, Yuji, Yuta & Geto in Tbilisi.',
    bannerImage: '/images/jjk_banner_1789475504626.png',
    iconCharacter: 'Satoru Gojo',
  },
  naruto: {
    id: 'naruto',
    titleEn: 'Naruto Shippuden',
    titleKa: 'ნარუტო შიპუდენი',
    japaneseTitle: 'NARUTO -ナルト- 疾風伝',
    badgeColor: '#f97316',
    accentColor: 'from-amber-500 to-orange-600',
    bgGradient: 'from-amber-950/40 via-orange-950/20 to-transparent',
    descriptionKa: 'ნინძების ლეგენდარული სამყარო. კაკაშის, ნარუტოს, სასუკეს და იტაჩის პრემიუმ კოლექციები.',
    descriptionEn: 'The legendary shinobi realm. Premium collections of Kakashi, Naruto, Sasuke, and Itachi.',
    bannerImage: '/images/naruto_banner_1789475524340.jpg',
    iconCharacter: 'Naruto Uzumaki',
  },
  hxh: {
    id: 'hxh',
    titleEn: 'Hunter x Hunter',
    titleKa: 'ჰანტერ x ჰანტერი',
    japaneseTitle: 'HUNTER×HUNTER',
    badgeColor: '#10b981',
    accentColor: 'from-emerald-500 to-teal-400',
    bgGradient: 'from-emerald-950/40 via-teal-950/20 to-transparent',
    descriptionKa: 'მონადირეების თავგადასავალი. კილუას, გონის, ჰისოკას, ქროლოს და ილუმის მინი ფიგურები.',
    descriptionEn: 'Hunter adventures. Detailed mini figures of Killua, Gon, Hisoka, Chrollo, and Illumi.',
    bannerImage: '/images/hxh_banner_1789475538945.jpg',
    iconCharacter: 'Killua Zoldyck',
  },
  onepiece: {
    id: 'onepiece',
    titleEn: 'One Piece',
    titleKa: 'ვან პისი',
    japaneseTitle: 'ONE PIECE',
    badgeColor: '#00e5ff',
    accentColor: 'from-cyan-500 to-blue-600',
    bgGradient: 'from-cyan-950/40 via-blue-950/20 to-transparent',
    descriptionKa: 'მეზღვაურთა და მეკობრეთა მეფის ძიება. ეისის, მიჰოუკის, დოფლამინგოს და ბოა ჰენკოკის ფიგურები.',
    descriptionEn: 'Grand Line pirates. Ace, Mihawk, Doflamingo, Jinbe, and Boa Hancock collectibles.',
    bannerImage: '/images/onepiece_banner_1789475552696.jpg',
    iconCharacter: 'Portgas D. Ace',
  },
  jojo: {
    id: 'jojo',
    titleEn: "JoJo's Bizarre Adventure",
    titleKa: 'ჯოჯოს უცნაური თავგადასავალი',
    japaneseTitle: 'ジョジョの奇妙な冒険',
    badgeColor: '#ec4899',
    accentColor: 'from-pink-500 to-purple-600',
    bgGradient: 'from-pink-950/40 via-purple-950/20 to-transparent',
    descriptionKa: 'სტენდების და ჯოსტარების დინასტია. ჯოტარო, დიო, კაკიოინი, კირა და ჯოსუკე.',
    descriptionEn: 'The Stand and Joestar saga. Jotaro, DIO, Kakyoin, Kira, and Josuke with iconic poses.',
    bannerImage: '/images/jojo_banner_1789475567841.jpg',
    iconCharacter: 'Jotaro Kujo',
  },
  demonslayer: {
    id: 'demonslayer',
    titleEn: 'Demon Slayer: Kimetsu no Yaiba',
    titleKa: 'დემონ სლეიერი',
    japaneseTitle: '鬼滅の刃',
    badgeColor: '#ef4444',
    accentColor: 'from-red-600 to-rose-500',
    bgGradient: 'from-red-950/40 via-rose-950/20 to-transparent',
    descriptionKa: 'მზის სუნთქვისა და დემონებზე მონადირეების ეპოსი. ტანჯირო, ნეზუკო, ზენიცუ და ჰაშირები.',
    descriptionEn: 'The Nichirin blades and Demon Slayer Corps. Tanjiro, Nezuko, Zenitsu, and Hashira collections.',
    bannerImage: '/images/franchises/demonslayer_banner.jpg',
    iconCharacter: 'Tanjiro Kamado',
  },
  deathnote: {
    id: 'deathnote',
    titleEn: 'Death Note',
    titleKa: 'დეს ნოუთი',
    japaneseTitle: 'デスノート',
    badgeColor: '#a855f7',
    accentColor: 'from-zinc-600 to-purple-800',
    bgGradient: 'from-zinc-950/50 via-purple-950/30 to-transparent',
    descriptionKa: 'სიკვდილის რვეული და ინტელექტუალური დუელი. ლაით იაგამი, L და შინიგამი რიუკი.',
    descriptionEn: 'The supernatural notebook and clash of geniuses. Light Yagami, L, and Shinigami Ryuk.',
    bannerImage: '/images/franchises/deathnote_banner.jpg',
    iconCharacter: 'L Lawliet',
  },
  dandadan: {
    id: 'dandadan',
    titleEn: 'Dandadan',
    titleKa: 'დანდადანი',
    japaneseTitle: 'ダンダダン',
    badgeColor: '#06b6d4',
    accentColor: 'from-cyan-400 to-fuchsia-500',
    bgGradient: 'from-cyan-950/40 via-fuchsia-950/20 to-transparent',
    descriptionKa: 'უცხოპლანეტელები, აჩრდილები და ოკულტური ქაოსი. მომო აიასე და ოკარუნი (კენ ტაკაკურა).',
    descriptionEn: 'Aliens, ghosts, and high-octane occult chaos. Momo Ayase, Okarun, and Turbo Granny.',
    bannerImage: '/images/dandadan_banner.jpg',
    iconCharacter: 'Ken Takakura (Okarun)',
  },
  chainsawman: {
    id: 'chainsawman',
    titleEn: 'Chainsaw Man',
    titleKa: 'ჩეინსოუ მენი',
    japaneseTitle: 'チェンソーマン',
    badgeColor: '#f97316',
    accentColor: 'from-orange-600 to-red-600',
    bgGradient: 'from-orange-950/40 via-red-950/20 to-transparent',
    descriptionKa: 'დემონებზე მონადირეების სისხლიანი სამყარო. დენჯი, პაუერი, მაკიმა და აკი ჰაიაკავა.',
    descriptionEn: 'Public Safety Devil Hunters. Denji, Power, Makima, and Aki Hayakawa collectible statues.',
    bannerImage: '/images/franchises/chainsawman_banner.jpg',
    iconCharacter: 'Denji (Chainsaw Man)',
  },
};

export interface FigureTypeMeta {
  id: 'minifigure' | 'standard' | 'masterlise' | 'other';
  labelKa: string;
  labelEn: string;
  badgeKa: string;
  badgeEn: string;
  heightRange: string;
  descriptionKa: string;
  descriptionEn: string;
}

export const FIGURE_TYPES: Record<'minifigure' | 'standard' | 'masterlise' | 'other', FigureTypeMeta> = {
  minifigure: {
    id: 'minifigure',
    labelKa: 'მინი / ჩიბი (7-10 სმ)',
    labelEn: 'Mini Figure / Chibi (7-10 cm)',
    badgeKa: 'ჩიბი მინი (7-10 სმ)',
    badgeEn: 'Chibi Mini (7-10 cm)',
    heightRange: '7-10 cm',
    descriptionKa: 'კომპაქტური სამუშაო მაგიდის მინი-ფიგურები, სასკოლო აქციით 12 ლარი',
    descriptionEn: 'Compact desktop mini-figures on Back-to-School sale for 12 GEL',
  },
  standard: {
    id: 'standard',
    labelKa: 'Pop Up Scale (14-16 სმ)',
    labelEn: 'Pop Up Scale (14-16 cm)',
    badgeKa: 'Pop Up Scale (14-16 სმ)',
    badgeEn: 'Pop Up Scale (14-16 cm)',
    heightRange: '14-16 cm',
    descriptionKa: 'საშუალო ზომის დეტალური Pop Up Scale ფიგურები, სასკოლო აქციით 29 ლარი (35-ის ნაცვლად)',
    descriptionEn: 'Mid-scale authentic Pop Up Scale figures on Back-to-School sale for 29 GEL (instead of 35 GEL)',
  },
  masterlise: {
    id: 'masterlise',
    labelKa: 'მასტერლაისი / დიდი მასშტაბი (18-25+ სმ)',
    labelEn: 'Masterlise / Large Scale (18-25+ cm)',
    badgeKa: 'მასტერლაისი (18-25+ სმ)',
    badgeEn: 'Masterlise (18-25+ cm)',
    heightRange: '18-25+ cm',
    descriptionKa: 'დიდი ზომის პრემიუმ საკოლექციო ფიგურები და სტატუები (Masterlise / Grandista)',
    descriptionEn: 'Premium large-scale centerpiece statues (Masterlise / Grandista line)',
  },
  other: {
    id: 'other',
    labelKa: 'სხვა / აქსესუარი',
    labelEn: 'Other / Collectible',
    badgeKa: 'სხვა',
    badgeEn: 'Other',
    heightRange: 'Various',
    descriptionKa: 'დიორამები, გასაღების საკიდები და განსაკუთრებული აქსესუარები',
    descriptionEn: 'Dioramas, props, and special collectibles',
  },
};

const JOJO_IMG = '/images/jojo_banner_1789475567841.jpg';
const JJK_IMG = '/images/jjk_banner_1789475504626.png';
const HXH_IMG = '/images/hxh_banner_1789475538945.jpg';
const OP_IMG = '/images/onepiece_banner_1789475552696.jpg';
const NARUTO_IMG = '/images/naruto_banner_1789475524340.jpg';

export const INITIAL_PRODUCTS: Product[] = initialProductsData as Product[];

export const INITIAL_ARTICLES: Article[] = [
  {
    id: 'art-01',
    titleKa: 'JoJo Stardust Crusaders & Diamond is Unbreakable კოლექციის მიმოხილვა',
    titleEn: "JoJo Stardust Crusaders & Diamond is Unbreakable Collection Review",
    slug: 'jojo-collection-review',
    categoryKa: 'კოლექციონერის გიდი',
    categoryEn: 'Collector Guide',
    author: 'KASOTO Team',
    date: '2026-08-01',
    readTime: '4 წუთი',
    imageUrl: JOJO_IMG,
    excerptKa: 'ჯოტაროს, დიოს, კაკიოინის და კირას უნიკალური 7.5cm-8cm მინი ფიგურების დეტალური მიმოხილვა.',
    excerptEn: 'Detailed review of 7.5cm-8cm mini figures featuring Jotaro, DIO, Kakyoin, and Kira.',
    contentKa: 'Kasoto.shop-ის ახალ კოლექციაში წარმოდგენილია 45-ზე მეტი უნიკალური ანიმე მინი ფიგურა...',
    contentEn: 'Kasoto.shop presents over 45 unique anime mini figures in our latest batch...',
    featured: true
  }
];
