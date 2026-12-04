import type {
  CategoryMeta,
  Dish,
  MenuCatalogPayload,
  MenuDeltaPayload
} from '../types/menu';

const IDB_NAME = 'diwan-menu-idb';
const IDB_VERSION = 1;
const STORE_NAME = 'catalog';
const ACTIVE_KEY = 'active';
export const DISH_IMAGE_CACHE_NAME = 'diwan-dish-images-v1';

interface StoredCatalogRecord extends MenuCatalogPayload {
  id: string;
}

function openMenuDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
  });
}

export async function loadCachedCatalog(): Promise<MenuCatalogPayload | null> {
  try {
    const db = await openMenuDb();
    return await new Promise<MenuCatalogPayload | null>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(ACTIVE_KEY);
      req.onsuccess = () => {
        const rec = req.result as StoredCatalogRecord | undefined;
        if (!rec) {
          resolve(null);
          return;
        }
        resolve({
          version: rec.version,
          etag: rec.etag,
          updatedAt: rec.updatedAt,
          restaurant: rec.restaurant,
          categories: rec.categories,
          dishes: rec.dishes
        });
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function saveCachedCatalog(catalog: MenuCatalogPayload): Promise<void> {
  try {
    const db = await openMenuDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const rec: StoredCatalogRecord = { id: ACTIVE_KEY, ...catalog };
      store.put(rec);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore storage quota errors gracefully
  }
}

async function evictImagesFromCache(urls: string[]): Promise<void> {
  if (typeof caches === 'undefined' || urls.length === 0) return;
  try {
    const cache = await caches.open(DISH_IMAGE_CACHE_NAME);
    const unique = Array.from(new Set(urls.filter(Boolean)));
    await Promise.all(unique.map((url) => cache.delete(url)));
  } catch {
    // ignore cache errors
  }
}

export async function warmImagesInCache(urls: string[]): Promise<void> {
  if (typeof caches === 'undefined' || urls.length === 0) return;
  try {
    const cache = await caches.open(DISH_IMAGE_CACHE_NAME);
    const unique = Array.from(new Set(urls.filter(Boolean)));
    const missing: string[] = [];
    for (const url of unique) {
      const match = await cache.match(url);
      if (!match) missing.push(url);
    }

    const batchSize = 6;
    for (let i = 0; i < missing.length; i += batchSize) {
      const slice = missing.slice(i, i + batchSize);
      await Promise.all(
        slice.map(async (url) => {
          try {
            const resp = await fetch(url, { cache: 'default' });
            if (resp.ok) {
              await cache.put(url, resp.clone());
            }
          } catch {
            // skip offline failures silently
          }
        })
      );
    }
  } catch {
    // ignore cache errors
  }
}

function mergeDeltaCatalog(
  base: MenuCatalogPayload,
  delta: MenuDeltaPayload
): {
  next: MenuCatalogPayload;
  evictUrls: string[];
  prefetchUrls: string[];
} {
  const evictUrls: string[] = [];
  const prefetchUrls: string[] = [];

  const nextRestaurant = delta.restaurant ? delta.restaurant : base.restaurant;
  if (
    delta.restaurant &&
    base.restaurant.heroImage &&
    delta.restaurant.heroImage !== base.restaurant.heroImage
  ) {
    evictUrls.push(base.restaurant.heroImage);
    prefetchUrls.push(delta.restaurant.heroImage);
  }

  // Merge categories
  const catMap = new Map<string, CategoryMeta>();
  base.categories.forEach((c) => catMap.set(c.id, c));
  (delta.deletedCategoryIds || []).forEach((delId) => {
    const oldCat = catMap.get(delId);
    if (oldCat?.image) evictUrls.push(oldCat.image);
    catMap.delete(delId);
  });
  (delta.categories || []).forEach((updCat) => {
    const prevCat = catMap.get(updCat.id);
    if (prevCat?.image && prevCat.image !== updCat.image) {
      evictUrls.push(prevCat.image);
    }
    if (updCat.image && updCat.image !== prevCat?.image) {
      prefetchUrls.push(updCat.image);
    }
    catMap.set(updCat.id, updCat);
  });
  const nextCategories = Array.from(catMap.values()).sort(
    (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
  );

  // Merge dishes
  const dishMap = new Map<string, Dish>();
  base.dishes.forEach((d) => dishMap.set(d.id, d));
  (delta.deletedDishIds || []).forEach((delId) => {
    const oldDish = dishMap.get(delId);
    if (oldDish?.image) evictUrls.push(oldDish.image);
    dishMap.delete(delId);
  });
  (delta.updatedDishes || []).forEach((updDish) => {
    const prevDish = dishMap.get(updDish.id);
    if (prevDish?.image && prevDish.image !== updDish.image) {
      evictUrls.push(prevDish.image);
    }
    if (updDish.image && updDish.image !== prevDish?.image) {
      prefetchUrls.push(updDish.image);
    }
    dishMap.set(updDish.id, updDish);
  });

  const next: MenuCatalogPayload = {
    version: delta.version,
    etag: delta.etag,
    updatedAt: delta.updatedAt,
    restaurant: nextRestaurant,
    categories: nextCategories,
    dishes: Array.from(dishMap.values())
  };

  return { next, evictUrls, prefetchUrls };
}

export async function syncMenuWithServer(
  currentCached: MenuCatalogPayload | null
): Promise<{
  catalog: MenuCatalogPayload | null;
  source: 'network-full' | 'network-delta' | 'not-modified' | 'offline';
}> {
  // First visit or empty IndexedDB: fetch full catalog
  if (!currentCached) {
    try {
      const resp = await fetch('/api/menu', { cache: 'no-store' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const full = (await resp.json()) as MenuCatalogPayload;
      await saveCachedCatalog(full);
      const allImageUrls = [
        full.restaurant.heroImage,
        ...full.categories.map((c) => c.image || ''),
        ...full.dishes.map((d) => d.image || '')
      ];
      void warmImagesInCache(allImageUrls);
      return { catalog: full, source: 'network-full' };
    } catch {
      return { catalog: null, source: 'offline' };
    }
  }

  // Subsequent visit: incremental delta sync using ETag + sinceVersion
  try {
    const resp = await fetch(
      `/api/menu/delta?sinceVersion=${encodeURIComponent(String(currentCached.version))}`,
      {
        headers: currentCached.etag ? { 'If-None-Match': currentCached.etag } : {},
        cache: 'no-store'
      }
    );

    if (resp.status === 304) {
      return { catalog: currentCached, source: 'not-modified' };
    }

    if (!resp.ok) {
      return { catalog: currentCached, source: 'offline' };
    }

    const delta = (await resp.json()) as MenuDeltaPayload;
    if (delta.unchanged) {
      if (delta.etag !== currentCached.etag || delta.version !== currentCached.version) {
        const refreshed = {
          ...currentCached,
          version: delta.version,
          etag: delta.etag,
          updatedAt: delta.updatedAt
        };
        await saveCachedCatalog(refreshed);
        return { catalog: refreshed, source: 'not-modified' };
      }
      return { catalog: currentCached, source: 'not-modified' };
    }

    const { next, evictUrls, prefetchUrls } = mergeDeltaCatalog(currentCached, delta);
    await saveCachedCatalog(next);
    if (evictUrls.length > 0) {
      void evictImagesFromCache(evictUrls);
    }
    if (prefetchUrls.length > 0) {
      void warmImagesInCache(prefetchUrls);
    }
    return { catalog: next, source: 'network-delta' };
  } catch {
    return { catalog: currentCached, source: 'offline' };
  }
}

export async function applyUpdatedCatalogToSmartCache(
  nextCatalog: MenuCatalogPayload,
  evictUrls: string[] = [],
  prefetchUrls: string[] = []
): Promise<void> {
  await saveCachedCatalog(nextCatalog);
  if (evictUrls.length > 0) {
    await evictImagesFromCache(evictUrls);
  }
  if (prefetchUrls.length > 0) {
    void warmImagesInCache(prefetchUrls);
  }
}
