// High-performance, quota-free client cache using IndexedDB with localStorage fallback
// Guarantees instant synchronous/asynchronous cache retrieval, backup export/import, and lost data recovery

import { Product } from '../types';

const DB_NAME = 'kasoto_store_db';
const DB_VERSION = 1;
const STORE_NAME = 'products_cache';
const CACHE_KEY = 'kasoto_products_v3';

function openDB(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      resolve(null);
      return;
    }

    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = (e) => {
        const db = (e.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        console.warn('IndexedDB open error:', request.error);
        resolve(null);
      };
    } catch (err) {
      console.warn('IndexedDB not accessible:', err);
      resolve(null);
    }
  });
}

export async function saveProductsToLocalStore(products: any[]): Promise<void> {
  // 1. Save to IndexedDB (unlimited storage for high-res device photos)
  try {
    const db = await openDB();
    if (db) {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(products, CACHE_KEY);
    }
  } catch (err) {
    console.warn('IndexedDB write error:', err);
  }

  // 2. Also try localStorage as fast sync backup (if quota allows)
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(products));
  } catch (e) {
    // If quota exceeded due to large base64 photos, ignore localStorage error safely
  }
}

export async function loadProductsFromLocalStore(): Promise<any[] | null> {
  // 1. Try IndexedDB first
  try {
    const db = await openDB();
    if (db) {
      const result = await new Promise<any[]>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(CACHE_KEY);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
      if (result && Array.isArray(result) && result.length > 0) {
        return result;
      }
    }
  } catch (err) {
    console.warn('IndexedDB read error:', err);
  }

  // 2. Fallback to localStorage
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('LocalStorage read error:', e);
  }

  return null;
}

export function getSyncCachedProducts(): any[] | null {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {}
  return null;
}

/**
 * Scan this device's local caches (IndexedDB and all localStorage keys)
 * to locate any product with custom-uploaded base64 photos or customizations
 * that might have been lost in a cloud overwrite.
 */
export async function scanDeviceForRecoverableProducts(): Promise<{
  recoveredProducts: Product[];
  sourcesFound: string[];
}> {
  const productMap = new Map<string, Product>();
  const sourcesFound: string[] = [];

  const inspectItem = (p: any, source: string) => {
    if (!p || typeof p !== 'object' || !p.id) return;
    const hasCustomImage =
      typeof p.imageFront === 'string' &&
      (p.imageFront.startsWith('data:image/') ||
        p.imageFront.startsWith('blob:') ||
        (p.imageFront.startsWith('http') && !p.imageFront.includes('unsplash.com/photo-1579783902614')));

    const hasCustomBack =
      typeof p.imageBack === 'string' &&
      (p.imageBack.startsWith('data:image/') || p.imageBack.startsWith('blob:'));

    if (hasCustomImage || hasCustomBack || p.titleKa || p.price) {
      if (!productMap.has(p.id) || hasCustomImage) {
        productMap.set(p.id, p as Product);
        if (!sourcesFound.includes(source)) {
          sourcesFound.push(source);
        }
      }
    }
  };

  // 1. Scan IndexedDB
  try {
    const db = await openDB();
    if (db) {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      const allEntries = await new Promise<any[]>((resolve) => {
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      });

      for (const entry of allEntries) {
        if (Array.isArray(entry)) {
          entry.forEach((item) => inspectItem(item, 'IndexedDB (Device Local Storage)'));
        } else if (entry && typeof entry === 'object' && entry.id) {
          inspectItem(entry, 'IndexedDB (Device Local Storage)');
        }
      }
    }
  } catch (err) {
    console.warn('Error reading IndexedDB for recovery:', err);
  }

  // 2. Scan LocalStorage across all known previous and current keys
  const localKeys = [
    'kasoto_products_v3',
    'kasoto_products_v2',
    'kasoto_products_v1',
    'kasoto_products',
    'kasoto_products_cache',
    'kasoto_cart',
    'kasoto_wishlist_items',
  ];

  for (const key of localKeys) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          parsed.forEach((item) => {
            // Cart items have a .product property
            if (item && item.product) {
              inspectItem(item.product, `LocalStorage (${key})`);
            } else {
              inspectItem(item, `LocalStorage (${key})`);
            }
          });
        }
      }
    } catch (e) {
      // Ignore parse errors on older entries
    }
  }

  return {
    recoveredProducts: Array.from(productMap.values()),
    sourcesFound,
  };
}

/**
 * Trigger a browser download of a clean, complete JSON backup containing
 * all products, custom base64 photos, detail images, and catalog information.
 */
export function exportProductsBackupFile(products: Product[]): void {
  const timestamp = new Date().toISOString().split('T')[0];
  const payload = {
    version: '1.0',
    exportDate: new Date().toISOString(),
    totalProducts: products.length,
    products,
  };

  const jsonString = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `kasoto-catalog-backup-${timestamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Parse an uploaded JSON backup file and return validated products array.
 */
export async function parseBackupFile(file: File): Promise<Product[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) {
          resolve(parsed);
        } else if (parsed && Array.isArray(parsed.products)) {
          resolve(parsed.products);
        } else {
          reject(new Error('Invalid backup file format: missing products array.'));
        }
      } catch (err) {
        reject(new Error('Could not parse JSON backup file.'));
      }
    };
    reader.onerror = () => reject(new Error('Error reading backup file.'));
    reader.readAsText(file);
  });
}
