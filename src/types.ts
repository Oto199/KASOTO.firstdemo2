export type Language = 'ka' | 'en';

export type AnimeSeries =
  | 'jjk'
  | 'naruto'
  | 'hxh'
  | 'onepiece'
  | 'jojo'
  | 'demonslayer'
  | 'deathnote'
  | 'dandadan'
  | 'chainsawman';

export type FigureType = 'minifigure' | 'standard' | 'masterlise' | 'other';

export interface Product {
  id: string;
  titleKa: string;
  titleEn: string;
  animeSeries: AnimeSeries;
  characterKa: string;
  characterEn: string;
  heightCm: number;
  scale?: string; // e.g. "1/8 Scale", "Non-scale", "Chibi Style", "Pop Up Parade", "Masterlise"
  material: 'PVC/ABS' | 'PVC' | 'Resin/PVC' | 'Diecast PVC';
  price: number; // Current sale price in GEL ₾ (12 GEL for Chibi Sale)
  originalPrice?: number; // Base/Original price in GEL ₾ (15 GEL)
  onSale?: boolean;
  imageFront: string;
  imageBack?: string;
  detailImages?: string[];
  isFeatured: boolean;
  isLimitedEdition: boolean;
  inStock: boolean;
  manufacturer?: string;
  figureType?: FigureType;
  descriptionKa: string;
  descriptionEn: string;
  releaseYear?: number;
  authenticityCode?: string;
}

export interface Article {
  id: string;
  titleKa: string;
  titleEn: string;
  slug: string;
  categoryKa: string;
  categoryEn: string;
  author: string;
  date: string;
  readTime: string;
  imageUrl: string;
  excerptKa: string;
  excerptEn: string;
  contentKa: string;
  contentEn: string;
  featured?: boolean;
}

export interface FilterState {
  series: AnimeSeries | 'all';
  searchQuery: string;
  maxPrice: number;
  minHeight: number;
  maxHeight: number;
  inStockOnly: boolean;
  limitedEditionOnly: boolean;
  figureType: 'all' | FigureType;
  sortBy: 'featured' | 'price-asc' | 'price-desc' | 'height-asc' | 'height-desc' | 'newest';
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface DirectOrderInfo {
  product: Product;
  platform: 'instagram' | 'messenger';
  deliveryZone: 'tbilisi-express' | 'tbilisi-pickup' | 'georgia-post';
  notes?: string;
}

export interface AdminMessage {
  id: string;
  name: string;
  contact: string;
  message: string;
  createdAt: string;
  status?: 'unread' | 'read' | 'replied';
}
