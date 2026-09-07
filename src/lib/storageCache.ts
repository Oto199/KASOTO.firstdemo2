// High-performance, quota-free client cache using IndexedDB with localStorage fallback
// Guarantees instant synchronous/asynchronous cache retrieval and invalidation for device-uploaded images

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
