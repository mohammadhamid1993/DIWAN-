import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Heart, Search, WifiOff, X } from 'lucide-react';
import { AdminModal } from './components/AdminModal';
import { CartView } from './components/CartView';
import { CategoryStrip } from './components/CategoryStrip';
import { DishCard } from './components/DishCard';
import { DishDetailDrawer } from './components/DishDetailDrawer';
import { PWAInstallPrompt } from './components/PWAInstallPrompt';
import { RestaurantInfoView } from './components/RestaurantInfoView';
import { SpotlightShowcase } from './components/SpotlightShowcase';
import { TopBar } from './components/TopBar';
import {
  DIWAN_CATEGORIES,
  DIWAN_DISHES,
  DIWAN_RESTAURANT_DEFAULT
} from './data/diwanMenu';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { ViewportFocusProvider } from './hooks/useViewportFocusedDish';
import {
  applyUpdatedCatalogToSmartCache,
  loadCachedCatalog,
  syncMenuWithServer
} from './lib/smartCache';
import type {
  ActiveTab,
  CartEntry,
  CategoryId,
  CategoryMeta,
  Dish,
  MealPeriod,
  MenuCatalogPayload,
  RestaurantProfile
} from './types/menu';

const FAVORITES_KEY = 'diwan_favorites_v1';
const CART_KEY = 'diwan_cart_v1';

function normalizeArabic(text: string): string {
  return String(text || '')
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim();
}

function sameIdSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const sa = [...a].sort();
  const sb = [...b].sort();
  return sa.every((v, idx) => v === sb[idx]);
}

export default function App() {
  const isOnline = useOnlineStatus();

  const [catalogMeta, setCatalogMeta] = useState<{ version: number; etag: string; updatedAt: string }>({
    version: 0,
    etag: '',
    updatedAt: ''
  });
  const [restaurant, setRestaurant] = useState<RestaurantProfile>(DIWAN_RESTAURANT_DEFAULT);
  const [categories, setCategories] = useState<CategoryMeta[]>(DIWAN_CATEGORIES);
  const [dishes, setDishes] = useState<Dish[]>(DIWAN_DISHES);

  const [activeTab, setActiveTab] = useState<ActiveTab>('menu');
  const [selectedCategoryId, setSelectedCategoryId] = useState<CategoryId | string | 'all'>('all');
  const [mealPeriod, setMealPeriod] = useState<MealPeriod>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectedDish, setInspectedDish] = useState<Dish | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const categorySectionRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const cachedCatalogRef = useRef<MenuCatalogPayload | null>(null);

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [cart, setCart] = useState<CartEntry[]>(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const applyCatalogState = useCallback((catalog: MenuCatalogPayload) => {
    cachedCatalogRef.current = catalog;
    setCatalogMeta({
      version: catalog.version,
      etag: catalog.etag,
      updatedAt: catalog.updatedAt
    });
    setRestaurant(catalog.restaurant);
    setCategories(catalog.categories);
    setDishes(catalog.dishes);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const cached = await loadCachedCatalog();
      if (!active) return;
      if (cached) {
        applyCatalogState(cached);
      }
      const synced = await syncMenuWithServer(cached);
      if (!active) return;
      if (synced.catalog) {
        applyCatalogState(synced.catalog);
      }
    })();
    return () => {
      active = false;
    };
  }, [applyCatalogState]);

  useEffect(() => {
    if (!isOnline) return;
    let active = true;
    (async () => {
      const current = cachedCatalogRef.current || (await loadCachedCatalog());
      if (!active || !current) return;
      const synced = await syncMenuWithServer(current);
      if (active && synced.catalog && synced.source === 'network-delta') {
        applyCatalogState(synced.catalog);
      }
    })();
    return () => {
      active = false;
    };
  }, [isOnline, applyCatalogState]);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const visibleDishes = useMemo(
    () => dishes.filter((d) => d.visible !== false),
    [dishes]
  );

  const featuredDishes = useMemo(() => {
    const picked = visibleDishes.filter((d) => d.featured);
    return picked.length > 0 ? picked : visibleDishes.slice(0, 8);
  }, [visibleDishes]);

  const countsByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    visibleDishes.forEach((d) => {
      if (mealPeriod === 'all' || d.mealPeriod === mealPeriod) {
        map[d.categoryId] = (map[d.categoryId] || 0) + 1;
      }
    });
    return map;
  }, [visibleDishes, mealPeriod]);

  const periodFilteredTotal = useMemo(
    () =>
      visibleDishes.filter((d) => mealPeriod === 'all' || d.mealPeriod === mealPeriod).length,
    [visibleDishes, mealPeriod]
  );

  const filteredDishes = useMemo(() => {
    const q = normalizeArabic(searchQuery);
    return visibleDishes.filter((dish) => {
      if (mealPeriod !== 'all' && dish.mealPeriod !== mealPeriod) return false;
      if (selectedCategoryId !== 'all' && dish.categoryId !== selectedCategoryId) return false;
      if (!q) return true;
      const hay = normalizeArabic(
        `${dish.nameAr} ${dish.nameEn} ${dish.description} ${dish.ingredients.join(' ')}`
      );
      return hay.includes(q);
    });
  }, [visibleDishes, mealPeriod, selectedCategoryId, searchQuery]);

  const visibleCategories = useMemo(() => {
    if (mealPeriod === 'all') return categories;
    return categories.filter((c) => c.mealPeriod === mealPeriod);
  }, [categories, mealPeriod]);

  const cartCount = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.qty, 0),
    [cart]
  );

  const getDishCartQty = (dishId: string) =>
    cart
      .filter((c) => c.dishId === dishId)
      .reduce((sum, c) => sum + c.qty, 0);

  const handleAddToCart = (dish: Dish, qty = 1, addonIds: string[] = []) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (entry) => entry.dishId === dish.id && sameIdSet(entry.selectedAddonIds, addonIds)
      );
      if (idx !== -1) {
        return prev.map((entry, i) =>
          i === idx ? { ...entry, qty: entry.qty + qty } : entry
        );
      }
      return [...prev, { dishId: dish.id, qty, selectedAddonIds: addonIds }];
    });
    showToast(`تمت إضافة "${dish.nameAr}" إلى السلة`);
  };

  const handleDecrementDish = (dishId: string) => {
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.dishId === dishId);
      if (idx === -1) return prev;
      const next = [...prev];
      if (next[idx].qty <= 1) {
        next.splice(idx, 1);
      } else {
        next[idx] = { ...next[idx], qty: next[idx].qty - 1 };
      }
      return next;
    });
  };

  const handleToggleFavorite = (dishId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(dishId);
      const next = exists ? prev.filter((id) => id !== dishId) : [...prev, dishId];
      showToast(exists ? 'تمت الإزالة من المفضلة' : 'تمت الإضافة إلى المفضلة');
      return next;
    });
  };

  const handleShareDish = async (dish: Dish) => {
    const shareText = `${dish.nameAr} (${dish.nameEn}) — ${dish.price.toLocaleString(
      'en-US'
    )} د.ع\n${dish.description}\n${restaurant.nameAr} | ${restaurant.nameEn}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${dish.nameAr} — ديوان`,
          text: shareText
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      showToast('تم نسخ تفاصيل الطبق للمشاركة');
    } catch {
      showToast('تعذر النسخ التلقائي');
    }
  };

  const persistMutation = (
    nextRestaurant: RestaurantProfile,
    nextCategories: CategoryMeta[],
    nextDishes: Dish[],
    version: number,
    etag: string,
    evictedUrl?: string,
    prefetchUrl?: string
  ) => {
    const payload: MenuCatalogPayload = {
      version: Math.max(version, catalogMeta.version),
      etag: etag || catalogMeta.etag,
      updatedAt: new Date().toISOString(),
      restaurant: nextRestaurant,
      categories: nextCategories,
      dishes: nextDishes
    };
    applyCatalogState(payload);
    void applyUpdatedCatalogToSmartCache(
      payload,
      evictedUrl ? [evictedUrl] : [],
      prefetchUrl ? [prefetchUrl] : []
    );
  };

  const getCategoryName = (catId: string) =>
    categories.find((c) => c.id === catId)?.nameAr || '';

  const relatedDishes = useMemo(() => {
    if (!inspectedDish) return [];
    return visibleDishes
      .filter((d) => d.categoryId === inspectedDish.categoryId && d.id !== inspectedDish.id)
      .slice(0, 3);
  }, [inspectedDish, visibleDishes]);

  const favoriteDishes = useMemo(
    () => visibleDishes.filter((d) => favorites.includes(d.id)),
    [visibleDishes, favorites]
  );

  const showGroupedSections =
    selectedCategoryId === 'all' && !searchQuery.trim();

  return (
    <MotionConfig reducedMotion="user">
      <ViewportFocusProvider>
        <div className="min-h-dvh bg-[#E8EBF0]">
          {/* Native Mobile-First App Shell (Zero Website Chrome / Zero Footer) */}
          <div className="max-w-[480px] mx-auto min-h-dvh bg-[#F4F5F7] shadow-[0_0_50px_rgba(15,23,42,0.08)] flex flex-col pb-24 relative overflow-x-clip">
        <TopBar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setActiveTab(tab);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          cartCount={cartCount}
          favoritesCount={favoriteDishes.length}
          onScrollToCategories={() => {
            categorySectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
        />

        {!isOnline && (
          <div
            role="status"
            className="mx-4 mt-1 mb-2 rounded-2xl bg-[#14171A] text-white text-[11px] font-bold py-2 px-3 flex items-center justify-center gap-2"
          >
            <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>الوضع دون إنترنت</span>
          </div>
        )}

        <main className="flex-1">
          {activeTab === 'menu' && (
            <>
              {/* Clean Standalone Search & Meal-Period Controls (Never Overlaps Spotlight) */}
              <section className="px-4 pt-1 pb-1 space-y-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث عن طبق أو مكون..."
                    aria-label="ابحث في المنيو"
                    className="w-full h-11 pr-10 pl-9 rounded-2xl bg-white border border-slate-900/[0.06] text-xs font-semibold text-[#14171A] placeholder:text-slate-400 shadow-[0_4px_14px_rgba(15,23,42,0.03)] focus:outline-none focus:border-[#2F8A16]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="مسح البحث"
                      className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 absolute left-2 top-1/2 -translate-y-1/2 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div
                  className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
                  role="group"
                  aria-label="فترة الوجبة"
                >
                  {(
                    [
                      { id: 'all', label: 'الكل' },
                      { id: 'breakfast', label: 'الفطور' },
                      { id: 'main', label: 'الغداء والعشاء' },
                      { id: 'sweets_drinks', label: 'حلويات ومشروبات' }
                    ] as const
                  ).map((opt) => {
                    const active = mealPeriod === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setMealPeriod(opt.id);
                          setSelectedCategoryId('all');
                        }}
                        className={`whitespace-nowrap shrink-0 px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                          active
                            ? 'bg-[#14171A] text-white shadow-xs'
                            : 'bg-white/90 text-slate-500 border border-slate-900/[0.05]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Upfront Categories Strip Immediately Visible to the Viewer */}
              <CategoryStrip
                sectionRef={categorySectionRef}
                categories={visibleCategories}
                selectedCategoryId={selectedCategoryId}
                onSelectCategory={setSelectedCategoryId}
                countsByCategory={countsByCategory}
                totalCount={periodFilteredTotal}
              />

              {/* Auto-Rotating Spotlight Featured Dish (Hidden during active filter/search for instant results) */}
              {showGroupedSections && (
                <SpotlightShowcase
                  featuredDishes={featuredDishes}
                  favorites={favorites}
                  onToggleFavorite={handleToggleFavorite}
                  onOpenDish={setInspectedDish}
                  onAddToCart={(dish, addons) => handleAddToCart(dish, 1, addons)}
                  onShareDish={handleShareDish}
                />
              )}

              {/* 2-Column Mobile Dish Cards with Overflowing Plates */}
              <section className="pt-4 pb-6 space-y-8">
                {filteredDishes.length === 0 ? (
                  <div className="mx-4 bg-white rounded-[26px] p-10 text-center border border-slate-900/[0.05] shadow-sm">
                    <p className="text-sm font-bold text-slate-600 mb-4">
                      لم نعثر على أطباق مطابقة.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategoryId('all');
                        setMealPeriod('all');
                      }}
                      className="px-6 py-2.5 rounded-full bg-[#2F8A16] text-white text-xs font-bold cursor-pointer"
                    >
                      عرض الكل
                    </button>
                  </div>
                ) : showGroupedSections ? (
                  visibleCategories.map((cat) => {
                    const catDishes = filteredDishes.filter((d) => d.categoryId === cat.id);
                    if (catDishes.length === 0) return null;
                    return (
                      <div key={cat.id} className="space-y-4">
                        <div className="px-4 flex items-center justify-between gap-2">
                          <h2 className="text-base font-extrabold text-[#14171A]">
                            {cat.nameAr}
                          </h2>
                          <span className="tabular-nums text-[11px] font-bold text-slate-400">
                            {catDishes.length} أصناف
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-x-5 gap-y-7 pl-5 pr-3.5">
                          {catDishes.map((dish, idx) => (
                            <DishCard
                              key={dish.id}
                              dish={dish}
                              orderIndex={idx}
                              isSelected={inspectedDish?.id === dish.id}
                              isFavorite={favorites.includes(dish.id)}
                              cartQty={getDishCartQty(dish.id)}
                              onOpen={setInspectedDish}
                              onToggleFavorite={handleToggleFavorite}
                              onAdd={(d) => handleAddToCart(d, 1, [])}
                              onDecrement={handleDecrementDish}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="space-y-4">
                    <div className="px-4 flex items-center justify-between">
                      <h2 className="text-lg font-extrabold text-[#14171A]">
                        {selectedCategoryId === 'all'
                          ? 'نتائج البحث'
                          : getCategoryName(selectedCategoryId)}
                      </h2>
                      <span className="tabular-nums text-xs font-bold text-slate-400">
                        {filteredDishes.length} صنف
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-5 gap-y-7 pl-5 pr-3.5">
                      {filteredDishes.map((dish, idx) => (
                        <DishCard
                          key={dish.id}
                          dish={dish}
                          orderIndex={idx}
                          isSelected={inspectedDish?.id === dish.id}
                          isFavorite={favorites.includes(dish.id)}
                          cartQty={getDishCartQty(dish.id)}
                          onOpen={setInspectedDish}
                          onToggleFavorite={handleToggleFavorite}
                          onAdd={(d) => handleAddToCart(d, 1, [])}
                          onDecrement={handleDecrementDish}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </section>
            </>
          )}

          {activeTab === 'favorites' && (
            <section className="py-4 space-y-5">
              <div className="px-4 flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-[#14171A]">المفضلة</h2>
                <span className="tabular-nums text-xs font-bold text-slate-400">
                  {favoriteDishes.length} أطباق
                </span>
              </div>

              {favoriteDishes.length === 0 ? (
                <div className="mx-4 bg-white rounded-[28px] p-10 text-center border border-slate-900/[0.05] shadow-sm">
                  <div className="w-14 h-14 rounded-full bg-rose-50 text-[#E11D48] flex items-center justify-center mx-auto mb-4">
                    <Heart className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-slate-600 mb-4">
                    المفضلة فارغة حالياً
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('menu')}
                    className="px-6 py-2.5 rounded-full bg-[#2F8A16] text-white text-xs font-bold cursor-pointer"
                  >
                    العودة للمنيو
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-x-5 gap-y-7 pl-5 pr-3.5">
                  {favoriteDishes.map((dish, idx) => (
                    <DishCard
                      key={dish.id}
                      dish={dish}
                      orderIndex={idx}
                      isSelected={inspectedDish?.id === dish.id}
                      isFavorite={true}
                      cartQty={getDishCartQty(dish.id)}
                      onOpen={setInspectedDish}
                      onToggleFavorite={handleToggleFavorite}
                      onAdd={(d) => handleAddToCart(d, 1, [])}
                      onDecrement={handleDecrementDish}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {activeTab === 'cart' && (
            <CartView
              cart={cart}
              dishes={visibleDishes}
              restaurant={restaurant}
              onUpdateQty={(idx, delta) => {
                setCart((prev) => {
                  const next = [...prev];
                  if (!next[idx]) return prev;
                  const newQty = next[idx].qty + delta;
                  if (newQty <= 0) next.splice(idx, 1);
                  else next[idx] = { ...next[idx], qty: newQty };
                  return next;
                });
              }}
              onRemoveItem={(idx) => {
                setCart((prev) => prev.filter((_, i) => i !== idx));
              }}
              onClearCart={() => setCart([])}
              onGoToMenu={() => setActiveTab('menu')}
              onNotify={showToast}
            />
          )}

          {activeTab === 'info' && (
            <RestaurantInfoView
              restaurant={restaurant}
              onOpenAdmin={() => setAdminOpen(true)}
            />
          )}
        </main>

        {/* Dish Detail Modal / Drawer */}
        <DishDetailDrawer
          dish={inspectedDish}
          categoryName={inspectedDish ? getCategoryName(inspectedDish.categoryId) : ''}
          relatedDishes={relatedDishes}
          isFavorite={inspectedDish ? favorites.includes(inspectedDish.id) : false}
          onClose={() => setInspectedDish(null)}
          onSelectDish={setInspectedDish}
          onToggleFavorite={handleToggleFavorite}
          onAddToCart={handleAddToCart}
          onShareDish={handleShareDish}
        />

        {/* Real Database & R2 Management Modal */}
        <AdminModal
          open={adminOpen}
          onClose={() => setAdminOpen(false)}
          restaurant={restaurant}
          categories={categories}
          dishes={dishes}
          onRestaurantUpdated={(nextRest, version, etag, evictedUrl) =>
            persistMutation(nextRest, categories, dishes, version, etag, evictedUrl, nextRest.heroImage)
          }
          onCategorySaved={(savedCat, version, etag, evictedUrl) => {
            const exists = categories.some((c) => c.id === savedCat.id);
            const nextCats = (exists
              ? categories.map((c) => (c.id === savedCat.id ? savedCat : c))
              : [...categories, savedCat]
            ).sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
            persistMutation(restaurant, nextCats, dishes, version, etag, evictedUrl, savedCat.image);
          }}
          onCategoryDeleted={(deletedId, version, etag) => {
            const oldCat = categories.find((c) => c.id === deletedId);
            const nextCats = categories.filter((c) => c.id !== deletedId);
            if (selectedCategoryId === deletedId) setSelectedCategoryId('all');
            persistMutation(restaurant, nextCats, dishes, version, etag, oldCat?.image);
          }}
          onDishSaved={(savedDish, version, etag, evictedUrl) => {
            const exists = dishes.some((d) => d.id === savedDish.id);
            const nextDishes = exists
              ? dishes.map((d) => (d.id === savedDish.id ? savedDish : d))
              : [savedDish, ...dishes];
            if (inspectedDish?.id === savedDish.id) setInspectedDish(savedDish);
            persistMutation(restaurant, categories, nextDishes, version, etag, evictedUrl, savedDish.image);
          }}
          onDishDeleted={(deletedId, version, etag) => {
            const oldDish = dishes.find((d) => d.id === deletedId);
            const nextDishes = dishes.filter((d) => d.id !== deletedId);
            if (inspectedDish?.id === deletedId) setInspectedDish(null);
            persistMutation(restaurant, categories, nextDishes, version, etag, oldDish?.image);
          }}
          onNotify={showToast}
        />

        {/* PWA Install Prompt (hidden in standalone mode) */}
        <PWAInstallPrompt />

        {/* Toast Notification */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#14171A] text-white text-xs font-bold shadow-xl whitespace-nowrap"
          >
            {toast}
          </div>
        )}
          </div>
        </div>
      </ViewportFocusProvider>
    </MotionConfig>
  );
}
