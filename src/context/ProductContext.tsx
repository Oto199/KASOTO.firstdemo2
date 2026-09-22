import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product, Article, CartItem } from '../types';
import { INITIAL_PRODUCTS, INITIAL_ARTICLES } from '../data/initialData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  deleteDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  saveProductsToLocalStore,
  loadProductsFromLocalStore,
  getSyncCachedProducts,
} from '../lib/storageCache';

interface ProductContextType {
  products: Product[];
  articles: Article[];
  cart: CartItem[];
  wishlist: string[];
  addProduct: (product: Omit<Product, 'id'>) => Promise<Product>;
  updateProduct: (product: Product) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  resetToDefaultData: () => Promise<void>;
  restoreBackup: (products: Product[]) => Promise<void>;
  syncRecoveredProducts: (recovered: Product[]) => Promise<{ success: number; failed: number }>;
  addArticle: (article: Omit<Article, 'id'>) => Article;
  updateArticle: (article: Article) => void;
  deleteArticle: (id: string) => void;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, qty: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  cartTotal: number;
  cartCount: number;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

// Helper to clean product document payload for Firestore to guarantee no undefined values exist
export function cleanProductForFirestore(product: Product): Record<string, any> {
  const clean: Record<string, any> = {
    id: product.id,
    titleKa: product.titleKa || '',
    titleEn: product.titleEn || '',
    animeSeries: product.animeSeries || 'jjk',
    characterKa: product.characterKa || '',
    characterEn: product.characterEn || '',
    heightCm: Number(product.heightCm) || 0,
    material: product.material || 'PVC/ABS',
    price: Number(product.price) || 0,
    originalPrice: product.originalPrice !== undefined ? Number(product.originalPrice) : (product.price ? product.price + 3 : 15),
    onSale: !!product.onSale,
    imageFront: product.imageFront || '',
    imageBack: typeof product.imageBack === 'string' ? product.imageBack : '',
    detailImages: Array.isArray(product.detailImages) ? product.detailImages : [],
    isFeatured: !!product.isFeatured,
    isLimitedEdition: !!product.isLimitedEdition,
    inStock: product.inStock !== undefined ? !!product.inStock : true,
    descriptionKa: product.descriptionKa || '',
    descriptionEn: product.descriptionEn || '',
    figureType: product.figureType || 'minifigure',
  };

  if (product.scale) clean.scale = product.scale;
  if (product.manufacturer) clean.manufacturer = product.manufacturer;
  if (product.releaseYear) clean.releaseYear = Number(product.releaseYear);
  if (product.authenticityCode) clean.authenticityCode = product.authenticityCode;

  return clean;
}

// Helper to sanitize any raw product data from Firestore or local storage
function sanitizeProduct(raw: any): { product: Product; needsDbSync: boolean } {
  const fallback = INITIAL_PRODUCTS.find((p) => p.id === raw.id) || INITIAL_PRODUCTS[0];
  let needsDbSync = false;

  let imageFront = raw.imageFront;
  if (typeof imageFront === 'string') {
    imageFront = imageFront.replace(/^[\\/]?(src[\\/]assets[\\/]images[\\/])/i, '/images/').replace(/\\/g, '/');
    if (!imageFront.startsWith('http') && !imageFront.startsWith('data:') && !imageFront.startsWith('/') && (imageFront.endsWith('.jpg') || imageFront.endsWith('.png') || imageFront.endsWith('.webp'))) {
      imageFront = '/images/' + imageFront;
    }
  }
  
  // A custom photo uploaded by the user via dropzone/file dialog (Base64 data URL, blob, or valid custom link)
  const isCustomUploadedFront =
    typeof imageFront === 'string' &&
    (imageFront.startsWith('data:image/') ||
      imageFront.startsWith('blob:') ||
      (imageFront.startsWith('http') && !imageFront.includes('1579783902614')));

  // Check if image is the corrupt legacy franchise banner that was accidentally duplicated to all products
  const isCorruptedBanner =
    typeof imageFront === 'string' &&
    (imageFront.includes('/images/franchises/') || imageFront.includes('_banner.jpg'));

  // Only heal with fallback if image is totally missing or legacy corrupted banner AND NOT a custom user upload
  if (!isCustomUploadedFront && (!imageFront || typeof imageFront !== 'string' || imageFront.trim() === '' || isCorruptedBanner)) {
    imageFront = fallback.imageFront;
    needsDbSync = true;
  }

  let imageBack = raw.imageBack;
  if (typeof imageBack === 'string') {
    imageBack = imageBack.replace(/^[\\/]?(src[\\/]assets[\\/]images[\\/])/i, '/images/').replace(/\\/g, '/');
    if (!imageBack.startsWith('http') && !imageBack.startsWith('data:') && !imageBack.startsWith('/') && (imageBack.endsWith('.jpg') || imageBack.endsWith('.png') || imageBack.endsWith('.webp'))) {
      imageBack = '/images/' + imageBack;
    }
  }
  const isCustomUploadedBack =
    typeof imageBack === 'string' &&
    (imageBack.startsWith('data:image/') ||
      imageBack.startsWith('blob:') ||
      (imageBack.startsWith('http') && !imageBack.includes('1579783902614')));

  const isBackCorruptedBanner =
    typeof imageBack === 'string' &&
    (imageBack.includes('/images/franchises/') || imageBack.includes('_banner.jpg'));

  if (!isCustomUploadedBack && typeof imageBack === 'string' && isBackCorruptedBanner) {
    imageBack = fallback.imageBack || '';
    needsDbSync = true;
  }

  const sanitizedImageBack =
    typeof imageBack === 'string'
      ? imageBack
      : typeof fallback.imageBack === 'string' && !fallback.imageBack.includes('banner')
      ? fallback.imageBack
      : '';

  const isPopUpScale =
    raw.id === 'fig-dan-01' || // Momo Ayase
    raw.id === 'fig-csm-01' || // Denji
    raw.id === 'fig-csm-03' || // Makima
    raw.id === 'fig-ds-03' || // Zenitsu Agatsuma
    raw.id === 'fig-ds-01' || // Tanjiro Kamado
    raw.id === 'fig-dn-03' || // Light Yagami
    (raw.figureType === 'standard' && (raw.titleKa?.includes('Pop Up') || fallback.scale?.includes('Pop Up')));

  const isChibi = !isPopUpScale && (raw.figureType === 'minifigure' || (!raw.figureType && fallback.figureType === 'minifigure'));
  
  // Respect user-edited prices if explicitly provided, else fallback to standard defaults
  const expectedPrice = typeof raw.price === 'number' && raw.price > 0 ? raw.price : (isChibi ? 12 : isPopUpScale ? 29 : 12);
  const expectedOriginalPrice = typeof raw.originalPrice === 'number' && raw.originalPrice > 0 ? raw.originalPrice : (isChibi ? 15 : isPopUpScale ? 35 : raw.originalPrice);

  // Preserve user-customized titles and descriptions
  const titleKa = raw.titleKa && typeof raw.titleKa === 'string' && raw.titleKa.trim() !== '' ? raw.titleKa : fallback.titleKa;
  const titleEn = raw.titleEn && typeof raw.titleEn === 'string' && raw.titleEn.trim() !== '' ? raw.titleEn : fallback.titleEn;
  const descriptionKa = raw.descriptionKa && typeof raw.descriptionKa === 'string' && raw.descriptionKa.trim() !== '' ? raw.descriptionKa : fallback.descriptionKa;
  const descriptionEn = raw.descriptionEn && typeof raw.descriptionEn === 'string' && raw.descriptionEn.trim() !== '' ? raw.descriptionEn : fallback.descriptionEn;

  const product: Product = {
    ...raw,
    id: raw.id || fallback.id,
    titleKa,
    titleEn,
    animeSeries: raw.animeSeries || fallback.animeSeries,
    characterKa: raw.characterKa || fallback.characterKa,
    characterEn: raw.characterEn || fallback.characterEn,
    heightCm: raw.heightCm || fallback.heightCm,
    scale: raw.scale || (isPopUpScale ? (fallback.scale || 'Pop Up Scale') : (isChibi ? 'Chibi Style' : fallback.scale)),
    material: raw.material || 'PVC/ABS',
    price: expectedPrice,
    originalPrice: expectedOriginalPrice,
    onSale: isChibi || isPopUpScale ? true : !!raw.onSale,
    imageFront,
    imageBack: sanitizedImageBack,
    detailImages: Array.isArray(raw.detailImages) ? raw.detailImages : (fallback.detailImages || []),
    isFeatured: raw.isFeatured !== undefined ? raw.isFeatured : fallback.isFeatured,
    isLimitedEdition: raw.isLimitedEdition !== undefined ? raw.isLimitedEdition : fallback.isLimitedEdition,
    inStock: raw.inStock !== undefined ? raw.inStock : true,
    manufacturer: raw.manufacturer || fallback.manufacturer || 'Bandai Spirits',
    figureType: raw.figureType || (isPopUpScale ? 'standard' : (isChibi ? 'minifigure' : 'minifigure')),
    descriptionKa,
    descriptionEn,
  };

  return { product, needsDbSync };
}

export const ProductProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => {
    const cached = getSyncCachedProducts();
    if (cached && cached.length > 0) {
      return cached.map((p) => sanitizeProduct(p).product);
    }
    return INITIAL_PRODUCTS.map((p) => sanitizeProduct(p).product);
  });

  // Asynchronously load from persistent IndexedDB store on boot
  useEffect(() => {
    loadProductsFromLocalStore().then((stored) => {
      if (stored && stored.length > 0) {
        setProducts(stored.map((p) => sanitizeProduct(p).product));
      }
    });
  }, []);

  const [articles, setArticles] = useState<Article[]>(() => {
    return INITIAL_ARTICLES;
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('kasoto_cart');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((item: CartItem) => ({
          ...item,
          product: sanitizeProduct(item.product).product,
        }));
      } catch (e) {
        console.error('Failed to parse cart', e);
      }
    }
    return [];
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    const saved = localStorage.getItem('kasoto_wishlist');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse wishlist', e);
      }
    }
    return [];
  });

  // Real-time Firestore sync for Products with auto-healing and local cache
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'products'),
      (snapshot) => {
        if (snapshot.empty) {
          // Seed database if empty
          const batch = writeBatch(db);
          INITIAL_PRODUCTS.forEach((p) => {
            const sanitized = sanitizeProduct(p).product;
            batch.set(doc(db, 'products', p.id), cleanProductForFirestore(sanitized));
          });
          batch.commit().catch((err) => handleFirestoreError(err, OperationType.WRITE, 'products'));
        } else {
          let batchSyncNeeded = false;
          const repairBatch = writeBatch(db);

          const loadedProducts: Product[] = snapshot.docs.map((d) => {
            const data = { ...d.data(), id: d.id };
            const { product, needsDbSync } = sanitizeProduct(data);
            if (needsDbSync) {
              batchSyncNeeded = true;
              repairBatch.set(doc(db, 'products', product.id), cleanProductForFirestore(product));
            }
            return product;
          });

          if (batchSyncNeeded) {
            repairBatch
              .commit()
              .then(() => console.log('Firestore products auto-healed'))
              .catch((err) => console.warn('Could not batch heal Firestore:', err));
          }

          setProducts(loadedProducts);
          saveProductsToLocalStore(loadedProducts);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'products');
      }
    );

    return () => unsubscribe();
  }, []);

  // Real-time Firestore sync for Articles
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'articles'),
      (snapshot) => {
        if (snapshot.empty) {
          // Seed articles if empty
          const batch = writeBatch(db);
          INITIAL_ARTICLES.forEach((a) => {
            batch.set(doc(db, 'articles', a.id), a);
          });
          batch.commit().catch((err) => handleFirestoreError(err, OperationType.WRITE, 'articles'));
        } else {
          const loadedArticles: Article[] = snapshot.docs.map((d) => ({
            ...(d.data() as Article),
            id: d.id,
          }));
          setArticles(loadedArticles);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'articles');
      }
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    localStorage.setItem('kasoto_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('kasoto_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // Product Actions (Optimistic State + Firestore Database linked)
  const addProduct = async (productData: Omit<Product, 'id'>): Promise<Product> => {
    const newId = `${productData.animeSeries.toLowerCase().replace(/\s+/g, '-')}-${Date.now().toString().slice(-4)}`;
    const sanitizedImageBack = typeof productData.imageBack === 'string' ? productData.imageBack : '';
    const newProduct: Product = {
      ...productData,
      id: newId,
      imageBack: sanitizedImageBack,
      figureType: productData.figureType || 'minifigure',
    };
    
    // 1. Instant Optimistic State & Cache update
    setProducts((prev) => {
      const updated = [newProduct, ...prev];
      saveProductsToLocalStore(updated);
      return updated;
    });

    // 2. Persist to Firestore database
    try {
      await setDoc(doc(db, 'products', newId), cleanProductForFirestore(newProduct));
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `products/${newId}`);
    }

    return newProduct;
  };

  const updateProduct = async (updated: Product): Promise<void> => {
    const sanitizedImageBack = typeof updated.imageBack === 'string' ? updated.imageBack : '';
    const prod: Product = {
      ...updated,
      imageBack: sanitizedImageBack,
      figureType: updated.figureType || 'minifigure',
    };
    
    // 1. Instant Optimistic State & Cache update
    setProducts((prev) => {
      const updatedList = prev.map((p) => (p.id === prod.id ? prod : p));
      saveProductsToLocalStore(updatedList);
      return updatedList;
    });

    // 2. Persist to Firestore database
    try {
      await setDoc(doc(db, 'products', updated.id), cleanProductForFirestore(prod), { merge: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `products/${updated.id}`);
    }
  };

  const deleteProduct = async (id: string): Promise<void> => {
    // 1. Instant Optimistic State & Cache update
    setProducts((prev) => {
      const updatedList = prev.filter((p) => p.id !== id);
      saveProductsToLocalStore(updatedList);
      return updatedList;
    });

    setCart((prev) => prev.filter((item) => item.product.id !== id));

    // 2. Delete from Firestore database
    try {
      await deleteDoc(doc(db, 'products', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${id}`);
    }
  };

  const resetToDefaultData = async () => {
    try {
      const defaultProducts = INITIAL_PRODUCTS.map((p) => sanitizeProduct(p).product);
      setProducts(defaultProducts);
      saveProductsToLocalStore(defaultProducts);

      const batch = writeBatch(db);
      defaultProducts.forEach((p) => {
        batch.set(doc(db, 'products', p.id), cleanProductForFirestore(p));
      });
      INITIAL_ARTICLES.forEach((a) => {
        batch.set(doc(db, 'articles', a.id), a);
      });
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products_and_articles_batch');
    }
  };

  /**
   * Restore products from a user backup file, applying to local state and persisting to Firestore
   */
  const restoreBackup = async (importedProducts: Product[]): Promise<void> => {
    if (!Array.isArray(importedProducts) || importedProducts.length === 0) {
      throw new Error('No valid products to restore.');
    }

    const sanitizedList = importedProducts.map((p) => sanitizeProduct(p).product);
    setProducts(sanitizedList);
    saveProductsToLocalStore(sanitizedList);

    // Commit to Firestore in chunks of up to 400 docs
    const CHUNK_SIZE = 400;
    for (let i = 0; i < sanitizedList.length; i += CHUNK_SIZE) {
      const chunk = sanitizedList.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      chunk.forEach((p) => {
        batch.set(doc(db, 'products', p.id), cleanProductForFirestore(p), { merge: true });
      });
      await batch.commit();
    }
  };

  /**
   * Push recovered products discovered from local device cache up to Firestore
   */
  const syncRecoveredProducts = async (
    recovered: Product[]
  ): Promise<{ success: number; failed: number }> => {
    let success = 0;
    let failed = 0;

    const currentMap = new Map(products.map((p) => [p.id, p]));
    for (const item of recovered) {
      currentMap.set(item.id, sanitizeProduct(item).product);
    }
    const merged = Array.from(currentMap.values());
    setProducts(merged);
    saveProductsToLocalStore(merged);

    // Sync recovered items to Firestore individually so single failures don't block others
    for (const item of recovered) {
      try {
        const clean = cleanProductForFirestore(sanitizeProduct(item).product);
        await setDoc(doc(db, 'products', item.id), clean, { merge: true });
        success++;
      } catch (err) {
        console.warn(`Failed to sync recovered product ${item.id} to Firestore:`, err);
        failed++;
      }
    }

    return { success, failed };
  };

  // Article Actions (Firestore Database linked)
  const addArticle = (articleData: Omit<Article, 'id'>): Article => {
    const newId = `art-${Date.now().toString().slice(-4)}`;
    const newArticle: Article = { ...articleData, id: newId };
    
    setDoc(doc(db, 'articles', newId), newArticle).catch((err) =>
      handleFirestoreError(err, OperationType.CREATE, `articles/${newId}`)
    );

    return newArticle;
  };

  const updateArticle = (updated: Article) => {
    setDoc(doc(db, 'articles', updated.id), updated, { merge: true }).catch((err) =>
      handleFirestoreError(err, OperationType.UPDATE, `articles/${updated.id}`)
    );
  };

  const deleteArticle = (id: string) => {
    deleteDoc(doc(db, 'articles', id)).catch((err) =>
      handleFirestoreError(err, OperationType.DELETE, `articles/${id}`)
    );
  };

  // Cart Actions
  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.product.id === product.id);
      if (existingIndex > -1) {
        const next = [...prev];
        next[existingIndex].quantity += quantity;
        return next;
      }
      return [...prev, { product, quantity }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateCartQuantity = (productId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, quantity: qty } : item))
    );
  };

  const clearCart = () => setCart([]);

  // Wishlist Actions
  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const isWishlisted = (productId: string) => wishlist.includes(productId);

  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <ProductContext.Provider
      value={{
        products,
        articles,
        cart,
        wishlist,
        addProduct,
        updateProduct,
        deleteProduct,
        resetToDefaultData,
        restoreBackup,
        syncRecoveredProducts,
        addArticle,
        updateArticle,
        deleteArticle,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        toggleWishlist,
        isWishlisted,
        cartTotal,
        cartCount,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};
