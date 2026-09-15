import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product, Article, CartItem } from '../types';
import { INITIAL_PRODUCTS, INITIAL_ARTICLES } from '../data/initialData';
import { db } from '../lib/firebase';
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
  // If image is missing, empty, or points to removed local files or obsolete 404 asset
  if (
    !imageFront ||
    typeof imageFront !== 'string' ||
    imageFront.startsWith('/images/products/') ||
    imageFront.trim() === '' ||
    imageFront.includes('1579783902614')
  ) {
    imageFront = fallback.imageFront;
    needsDbSync = true;
  }

  let imageBack = raw.imageBack;
  if (
    typeof imageBack === 'string' &&
    (imageBack.startsWith('/images/products/') || imageBack.includes('1579783902614'))
  ) {
    imageBack = fallback.imageBack || '';
    needsDbSync = true;
  }

  const sanitizedImageBack =
    typeof imageBack === 'string'
      ? imageBack
      : fallback.imageBack &&
        typeof fallback.imageBack === 'string' &&
        !fallback.imageBack.startsWith('/images/products/') &&
        !fallback.imageBack.includes('1579783902614')
      ? fallback.imageBack
      : '';

  const isChibi = raw.figureType === 'minifigure' || !raw.figureType;
  const expectedPrice = isChibi ? 12 : (raw.price || 12);
  const expectedOriginalPrice = isChibi ? 15 : raw.originalPrice;

  if (raw.price !== expectedPrice || raw.originalPrice !== expectedOriginalPrice) {
    needsDbSync = true;
  }

  const product: Product = {
    ...raw,
    id: raw.id || fallback.id,
    titleKa: raw.titleKa || fallback.titleKa,
    titleEn: raw.titleEn || fallback.titleEn,
    animeSeries: raw.animeSeries || fallback.animeSeries,
    characterKa: raw.characterKa || fallback.characterKa,
    characterEn: raw.characterEn || fallback.characterEn,
    heightCm: raw.heightCm || fallback.heightCm,
    scale: raw.scale || (isChibi ? 'Chibi Style' : fallback.scale),
    material: raw.material || 'PVC/ABS',
    price: expectedPrice,
    originalPrice: expectedOriginalPrice,
    onSale: isChibi ? true : !!raw.onSale,
    imageFront,
    imageBack: sanitizedImageBack,
    detailImages: raw.detailImages || fallback.detailImages || [],
    isFeatured: raw.isFeatured !== undefined ? raw.isFeatured : fallback.isFeatured,
    isLimitedEdition: raw.isLimitedEdition !== undefined ? raw.isLimitedEdition : fallback.isLimitedEdition,
    inStock: raw.inStock !== undefined ? raw.inStock : true,
    manufacturer: raw.manufacturer || fallback.manufacturer || 'Bandai Spirits',
    figureType: isChibi ? 'minifigure' : raw.figureType,
    descriptionKa: raw.descriptionKa || fallback.descriptionKa,
    descriptionEn: raw.descriptionEn || fallback.descriptionEn,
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
          batch.commit().catch((err) => console.error('Error seeding products to Firestore:', err));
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
        console.error('Firestore products listener error:', error);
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
          batch.commit().catch((err) => console.error('Error seeding articles to Firestore:', err));
        } else {
          const loadedArticles: Article[] = snapshot.docs.map((d) => ({
            ...(d.data() as Article),
            id: d.id,
          }));
          setArticles(loadedArticles);
        }
      },
      (error) => {
        console.error('Firestore articles listener error:', error);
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
      console.error('Failed to add product to Firestore:', err);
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
      console.error('Failed to update product in Firestore:', err);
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
      console.error('Failed to delete product from Firestore:', err);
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
      console.error('Failed to reset data in Firestore:', err);
    }
  };

  // Article Actions (Firestore Database linked)
  const addArticle = (articleData: Omit<Article, 'id'>): Article => {
    const newId = `art-${Date.now().toString().slice(-4)}`;
    const newArticle: Article = { ...articleData, id: newId };
    
    setDoc(doc(db, 'articles', newId), newArticle).catch((err) =>
      console.error('Failed to add article to Firestore:', err)
    );

    return newArticle;
  };

  const updateArticle = (updated: Article) => {
    setDoc(doc(db, 'articles', updated.id), updated, { merge: true }).catch((err) =>
      console.error('Failed to update article in Firestore:', err)
    );
  };

  const deleteArticle = (id: string) => {
    deleteDoc(doc(db, 'articles', id)).catch((err) =>
      console.error('Failed to delete article from Firestore:', err)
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
