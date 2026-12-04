import React, { useEffect, useMemo, useState } from 'react';
import {
  FolderPlus,
  ImagePlus,
  Layers,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Save,
  ShieldCheck,
  Store,
  Trash2,
  UtensilsCrossed,
  X
} from 'lucide-react';
import { compressImageToWebP } from '../lib/imageOptimizer';
import type { CategoryMeta, Dish, MealPeriod, RestaurantProfile } from '../types/menu';

interface AdminModalProps {
  open: boolean;
  onClose: () => void;
  restaurant: RestaurantProfile;
  categories: CategoryMeta[];
  dishes: Dish[];
  onRestaurantUpdated: (restaurant: RestaurantProfile, version: number, etag: string, evictedUrl?: string) => void;
  onCategorySaved: (category: CategoryMeta, version: number, etag: string, evictedUrl?: string) => void;
  onCategoryDeleted: (deletedId: string, version: number, etag: string) => void;
  onDishSaved: (dish: Dish, version: number, etag: string, evictedUrl?: string) => void;
  onDishDeleted: (deletedId: string, version: number, etag: string) => void;
  onNotify: (msg: string) => void;
}

type AdminSectionTab = 'dishes' | 'categories' | 'restaurant';

interface DishFormState {
  id: string | null;
  categoryId: string;
  nameAr: string;
  nameEn: string;
  description: string;
  ingredientsText: string;
  preparation: string;
  portion: string;
  calories: number;
  prepTime: string;
  price: number;
  allergensText: string;
  image: string;
  featured: boolean;
  signatureTag: string;
  mealPeriod: Exclude<MealPeriod, 'all'>;
  visible: boolean;
}

interface CategoryFormState {
  id: string | null;
  nameAr: string;
  nameEn: string;
  subtitle: string;
  mealPeriod: Exclude<MealPeriod, 'all'>;
  image: string;
  sortOrder: number;
}

function dishToForm(dish: Dish): DishFormState {
  return {
    id: dish.id,
    categoryId: dish.categoryId,
    nameAr: dish.nameAr,
    nameEn: dish.nameEn,
    description: dish.description,
    ingredientsText: (dish.ingredients || []).join('، '),
    preparation: dish.preparation,
    portion: dish.portion,
    calories: dish.calories,
    prepTime: dish.prepTime,
    price: dish.price,
    allergensText: (dish.allergens || []).join('، '),
    image: dish.image,
    featured: Boolean(dish.featured),
    signatureTag: dish.signatureTag || '',
    mealPeriod: dish.mealPeriod,
    visible: dish.visible !== false
  };
}

function emptyDishForm(defaultCategoryId: string, defaultPeriod: Exclude<MealPeriod, 'all'>): DishFormState {
  return {
    id: null,
    categoryId: defaultCategoryId,
    nameAr: '',
    nameEn: '',
    description: '',
    ingredientsText: '',
    preparation: '',
    portion: '300 غرام',
    calories: 420,
    prepTime: '15 دقيقة',
    price: 10000,
    allergensText: '',
    image: '',
    featured: false,
    signatureTag: '',
    mealPeriod: defaultPeriod,
    visible: true
  };
}

function categoryToForm(cat: CategoryMeta): CategoryFormState {
  return {
    id: cat.id,
    nameAr: cat.nameAr,
    nameEn: cat.nameEn,
    subtitle: cat.subtitle,
    mealPeriod: cat.mealPeriod,
    image: cat.image || '',
    sortOrder: cat.sortOrder ?? 1
  };
}

export const AdminModal: React.FC<AdminModalProps> = ({
  open,
  onClose,
  restaurant,
  categories,
  dishes,
  onRestaurantUpdated,
  onCategorySaved,
  onCategoryDeleted,
  onDishSaved,
  onDishDeleted,
  onNotify
}) => {
  // Strictly kept in React memory only (never stored in localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [requiresClaim, setRequiresClaim] = useState(false);

  const [passInput, setPassInput] = useState('');
  const [confirmPassInput, setConfirmPassInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [sectionTab, setSectionTab] = useState<AdminSectionTab>('dishes');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const [editingDish, setEditingDish] = useState<DishFormState | null>(null);
  const [editingCategory, setEditingCategory] = useState<CategoryFormState | null>(null);
  const [confirmDeleteDishId, setConfirmDeleteDishId] = useState<string | null>(null);
  const [confirmDeleteCatId, setConfirmDeleteCatId] = useState<string | null>(null);

  const [draftRest, setDraftRest] = useState<RestaurantProfile>(restaurant);
  const [busy, setBusy] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [panelError, setPanelError] = useState('');

  useEffect(() => {
    if (!open) return;
    setDraftRest(restaurant);
    setPanelError('');
    setAuthError('');
    if (!token) {
      setStatusLoading(true);
      fetch('/api/admin/status', { cache: 'no-store' })
        .then((r) => r.json())
        .then((data: { requiresClaim?: boolean }) => {
          setRequiresClaim(Boolean(data.requiresClaim));
        })
        .catch(() => {
          setRequiresClaim(false);
        })
        .finally(() => setStatusLoading(false));
    }
  }, [open, restaurant, token]);

  const filteredDishes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dishes.filter((d) => {
      if (categoryFilter !== 'all' && d.categoryId !== categoryFilter) return false;
      if (!q) return true;
      return `${d.nameAr} ${d.nameEn}`.toLowerCase().includes(q);
    });
  }, [dishes, search, categoryFilter]);

  if (!open) return null;

  const authHeaders = (): Record<string, string> =>
    token ? { Authorization: `Bearer ${token}` } : {};

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (requiresClaim) {
      if (passInput.trim().length < 8) {
        setAuthError('يجب أن تتكون كلمة المرور من 8 أحرف على الأقل');
        return;
      }
      if (passInput !== confirmPassInput) {
        setAuthError('كلمتا المرور غير متطابقتين');
        return;
      }
    }

    setAuthSubmitting(true);
    try {
      const endpoint = requiresClaim ? '/api/admin/claim' : '/api/admin/login';
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({ password: passInput })
      });
      const data = (await resp.json().catch(() => ({}))) as {
        token?: string;
        error?: string;
      };
      if (!resp.ok || !data.token) {
        setAuthError(data.error || 'تعذر التحقق من بيانات الإدارة');
        return;
      }
      setToken(data.token);
      setRequiresClaim(false);
      setPassInput('');
      setConfirmPassInput('');
    } catch {
      setAuthError('تعذر الاتصال بالخادم');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: authHeaders(),
        cache: 'no-store'
      }).catch(() => undefined);
    }
    setToken(null);
    setEditingDish(null);
    setEditingCategory(null);
  };

  const handleImageFileUpload = async (
    file: File,
    scope: 'dish' | 'category' | 'hero',
    previousUrl: string | undefined,
    onUrlReady: (url: string) => void
  ) => {
    setUploadingImage(true);
    setPanelError('');
    try {
      const maxDim = scope === 'hero' ? 1280 : 800;
      const optimized = await compressImageToWebP(file, maxDim, 0.84);
      const params = new URLSearchParams({ scope });
      if (previousUrl) params.set('previousUrl', previousUrl);
      const resp = await fetch(`/api/admin/upload-image?${params.toString()}`, {
        method: 'POST',
        headers: {
          ...authHeaders(),
          'Content-Type': optimized.mimeType
        },
        cache: 'no-store',
        body: optimized.blob
      });
      const data = (await resp.json().catch(() => ({}))) as { url?: string; error?: string };
      if (resp.status === 401) {
        setToken(null);
        setAuthError('انتهت الجلسة، يرجى تسجيل الدخول مجدداً');
        return;
      }
      if (!resp.ok || !data.url) {
        setPanelError(data.error || 'فشل رفع الصورة');
        return;
      }
      onUrlReady(data.url);
      onNotify('تم ضغط الصورة بصيغة WebP ورفعها بنجاح');
    } catch {
      setPanelError('تعذر معالجة الصورة أو رفعها');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveDish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDish) return;
    setBusy(true);
    setPanelError('');
    try {
      const prevDish = editingDish.id ? dishes.find((d) => d.id === editingDish.id) : undefined;
      const payload = {
        categoryId: editingDish.categoryId,
        nameAr: editingDish.nameAr.trim(),
        nameEn: editingDish.nameEn.trim(),
        description: editingDish.description.trim(),
        ingredients: editingDish.ingredientsText
          .split(/[،,\n]/)
          .map((s) => s.trim())
          .filter(Boolean),
        preparation: editingDish.preparation.trim(),
        portion: editingDish.portion.trim(),
        calories: Number(editingDish.calories) || 0,
        prepTime: editingDish.prepTime.trim(),
        price: Number(editingDish.price) || 0,
        allergens: editingDish.allergensText
          .split(/[،,\n]/)
          .map((s) => s.trim())
          .filter(Boolean),
        image: editingDish.image.trim(),
        featured: editingDish.featured,
        signatureTag: editingDish.signatureTag.trim() || undefined,
        mealPeriod: editingDish.mealPeriod,
        visible: editingDish.visible
      };
      const isEdit = Boolean(editingDish.id);
      const url = isEdit
        ? `/api/admin/dishes/${encodeURIComponent(editingDish.id!)}`
        : '/api/admin/dishes';
      const resp = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: {
          ...authHeaders(),
          'Content-Type': 'application/json'
        },
        cache: 'no-store',
        body: JSON.stringify(payload)
      });
      const data = (await resp.json().catch(() => ({}))) as {
        dish?: Dish;
        version?: number;
        etag?: string;
        error?: string;
      };
      if (resp.status === 401) {
        setToken(null);
        return;
      }
      if (!resp.ok || !data.dish) {
        setPanelError(data.error || 'تعذر حفظ الطبق');
        return;
      }
      const evicted = prevDish?.image && prevDish.image !== data.dish.image ? prevDish.image : undefined;
      onDishSaved(data.dish, data.version || 1, data.etag || '', evicted);
      setEditingDish(null);
      onNotify(isEdit ? 'تم تحديث الطبق في قاعدة البيانات' : 'تمت إضافة الطبق الجديد بنجاح');
    } catch {
      setPanelError('تعذر الاتصال بالخادم');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleDishVisible = async (dish: Dish) => {
    setBusy(true);
    try {
      const resp = await fetch(`/api/admin/dishes/${encodeURIComponent(dish.id)}`, {
        method: 'PUT',
        headers: {
          ...authHeaders(),
          'Content-Type': 'application/json'
        },
        cache: 'no-store',
        body: JSON.stringify({ visible: dish.visible === false })
      });
      const data = (await resp.json().catch(() => ({}))) as {
        dish?: Dish;
        version?: number;
        etag?: string;
        error?: string;
      };
      if (resp.status === 401) {
        setToken(null);
        return;
      }
      if (resp.ok && data.dish) {
        onDishSaved(data.dish, data.version || 1, data.etag || '');
      } else {
        setPanelError(data.error || 'تعذر تحديث حالة التوفر');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteDish = async (dishId: string) => {
    setBusy(true);
    setPanelError('');
    try {
      const resp = await fetch(`/api/admin/dishes/${encodeURIComponent(dishId)}`, {
        method: 'DELETE',
        headers: authHeaders(),
        cache: 'no-store'
      });
      const data = (await resp.json().catch(() => ({}))) as {
        deletedId?: string;
        version?: number;
        etag?: string;
        error?: string;
      };
      if (resp.status === 401) {
        setToken(null);
        return;
      }
      if (!resp.ok) {
        setPanelError(data.error || 'تعذر حذف الطبق');
        return;
      }
      onDishDeleted(dishId, data.version || 1, data.etag || '');
      setConfirmDeleteDishId(null);
      onNotify('تم حذف الطبق وتحديث الكاش');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    setBusy(true);
    setPanelError('');
    try {
      const prevCat = editingCategory.id
        ? categories.find((c) => c.id === editingCategory.id)
        : undefined;
      const isEdit = Boolean(editingCategory.id);
      const url = isEdit
        ? `/api/admin/categories/${encodeURIComponent(editingCategory.id!)}`
        : '/api/admin/categories';
      const resp = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: {
          ...authHeaders(),
          'Content-Type': 'application/json'
        },
        cache: 'no-store',
        body: JSON.stringify({
          nameAr: editingCategory.nameAr.trim(),
          nameEn: editingCategory.nameEn.trim(),
          subtitle: editingCategory.subtitle.trim(),
          mealPeriod: editingCategory.mealPeriod,
          image: editingCategory.image.trim(),
          sortOrder: Number(editingCategory.sortOrder) || 1
        })
      });
      const data = (await resp.json().catch(() => ({}))) as {
        category?: CategoryMeta;
        version?: number;
        etag?: string;
        error?: string;
      };
      if (resp.status === 401) {
        setToken(null);
        return;
      }
      if (!resp.ok || !data.category) {
        setPanelError(data.error || 'تعذر حفظ التصنيف');
        return;
      }
      const evicted =
        prevCat?.image && prevCat.image !== data.category.image ? prevCat.image : undefined;
      onCategorySaved(data.category, data.version || 1, data.etag || '', evicted);
      setEditingCategory(null);
      onNotify(isEdit ? 'تم تحديث التصنيف بنجاح' : 'تمت إضافة التصنيف الجديد');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCategory = async (catId: string) => {
    setBusy(true);
    setPanelError('');
    try {
      const resp = await fetch(`/api/admin/categories/${encodeURIComponent(catId)}`, {
        method: 'DELETE',
        headers: authHeaders(),
        cache: 'no-store'
      });
      const data = (await resp.json().catch(() => ({}))) as {
        version?: number;
        etag?: string;
        error?: string;
      };
      if (resp.status === 401) {
        setToken(null);
        return;
      }
      if (!resp.ok) {
        setPanelError(data.error || 'تعذر حذف التصنيف');
        return;
      }
      onCategoryDeleted(catId, data.version || 1, data.etag || '');
      setConfirmDeleteCatId(null);
      onNotify('تم حذف التصنيف بنجاح');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveRestaurant = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setPanelError('');
    try {
      const resp = await fetch('/api/admin/restaurant', {
        method: 'PUT',
        headers: {
          ...authHeaders(),
          'Content-Type': 'application/json'
        },
        cache: 'no-store',
        body: JSON.stringify(draftRest)
      });
      const data = (await resp.json().catch(() => ({}))) as {
        restaurant?: RestaurantProfile;
        version?: number;
        etag?: string;
        error?: string;
      };
      if (resp.status === 401) {
        setToken(null);
        return;
      }
      if (!resp.ok || !data.restaurant) {
        setPanelError(data.error || 'تعذر حفظ إعدادات المطعم');
        return;
      }
      const evicted =
        restaurant.heroImage && restaurant.heroImage !== data.restaurant.heroImage
          ? restaurant.heroImage
          : undefined;
      onRestaurantUpdated(data.restaurant, data.version || 1, data.etag || '', evicted);
      onNotify('تم تحديث بيانات المطعم في قاعدة البيانات');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-sm p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="لوحة إدارة منيو ديوان"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[90dvh] bg-white rounded-[28px] shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h3 className="text-base sm:text-lg font-extrabold text-[#14171A]">
              لوحة إدارة منيو DIWAN | ديوان
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {token && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>خروج</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Auth Screen */}
        {!token ? (
          <form onSubmit={handleAuthSubmit} className="p-6 sm:p-8 max-w-md mx-auto w-full space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#2F8A16]/10 text-[#2F8A16] flex items-center justify-center mx-auto">
              {requiresClaim ? <ShieldCheck className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>

            {statusLoading ? (
              <p className="text-center text-xs text-slate-500">جاري التحقق من حالة الإدارة...</p>
            ) : (
              <>
                <div className="text-center space-y-1">
                  <h4 className="text-base font-extrabold text-[#14171A]">
                    {requiresClaim ? 'إعداد كلمة مرور الإدارة لأول مرة' : 'تسجيل دخول الإدارة'}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {requiresClaim
                      ? 'قم بتعيين كلمة مرور قوية لحفظها مشفرة في قاعدة البيانات.'
                      : 'أدخل كلمة مرور الإدارة للوصول إلى قاعدة البيانات والصور.'}
                  </p>
                </div>

                <input
                  type="password"
                  value={passInput}
                  onChange={(e) => setPassInput(e.target.value)}
                  placeholder="كلمة مرور الإدارة"
                  className="w-full h-11 px-4 rounded-xl bg-[#F8F9FB] border border-slate-200 text-sm focus:outline-none focus:border-[#2F8A16]"
                  autoFocus
                  required
                />

                {requiresClaim && (
                  <input
                    type="password"
                    value={confirmPassInput}
                    onChange={(e) => setConfirmPassInput(e.target.value)}
                    placeholder="تأكيد كلمة المرور"
                    className="w-full h-11 px-4 rounded-xl bg-[#F8F9FB] border border-slate-200 text-sm focus:outline-none focus:border-[#2F8A16]"
                    required
                  />
                )}

                {authError && <p className="text-xs font-bold text-[#E11D48]">{authError}</p>}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full h-11 rounded-full bg-[#2F8A16] hover:bg-[#257110] disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
                >
                  {authSubmitting ? 'جاري التحقق...' : requiresClaim ? 'حفظ والدخول' : 'دخول'}
                </button>
              </>
            )}
          </form>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="px-5 sm:px-6 pt-3 pb-2 border-b border-slate-100 flex items-center gap-2 overflow-x-auto">
              <button
                type="button"
                onClick={() => {
                  setSectionTab('dishes');
                  setEditingCategory(null);
                  setPanelError('');
                }}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${
                  sectionTab === 'dishes'
                    ? 'bg-[#14171A] text-white'
                    : 'bg-[#F4F5F7] text-slate-600 hover:text-[#14171A]'
                }`}
              >
                <UtensilsCrossed className="w-3.5 h-3.5" />
                <span>الأطباق ({dishes.length})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSectionTab('categories');
                  setEditingDish(null);
                  setPanelError('');
                }}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${
                  sectionTab === 'categories'
                    ? 'bg-[#14171A] text-white'
                    : 'bg-[#F4F5F7] text-slate-600 hover:text-[#14171A]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>التصنيفات ({categories.length})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSectionTab('restaurant');
                  setEditingDish(null);
                  setEditingCategory(null);
                  setPanelError('');
                }}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${
                  sectionTab === 'restaurant'
                    ? 'bg-[#14171A] text-white'
                    : 'bg-[#F4F5F7] text-slate-600 hover:text-[#14171A]'
                }`}
              >
                <Store className="w-3.5 h-3.5" />
                <span>بيانات المطعم</span>
              </button>
            </div>

            {panelError && (
              <div className="mx-5 sm:mx-6 mt-3 px-4 py-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-bold text-[#E11D48]">
                {panelError}
              </div>
            )}

            <div className="overflow-y-auto p-5 sm:p-6 flex-1 space-y-5">
              {/* TAB 1: DISHES CRUD */}
              {sectionTab === 'dishes' && !editingDish && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[220px]">
                      <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="ابحث باسم الطبق..."
                        className="h-10 px-3.5 rounded-xl bg-[#F8F9FB] border border-slate-200 text-xs flex-1 min-w-[160px]"
                      />
                      <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="h-10 px-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-xs font-semibold"
                      >
                        <option value="all">جميع التصنيفات</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.nameAr}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const firstCat = categories[0];
                        setEditingDish(
                          emptyDishForm(firstCat?.id || 'cat-oriental-breakfast', firstCat?.mealPeriod || 'main')
                        );
                      }}
                      className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full bg-[#2F8A16] hover:bg-[#257110] text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      <span>إضافة طبق</span>
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {filteredDishes.map((dish) => {
                      const isConfirming = confirmDeleteDishId === dish.id;
                      return (
                        <div
                          key={dish.id}
                          className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-3 rounded-2xl bg-[#F8F9FB] border border-slate-200/70"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            {dish.image ? (
                              <img
                                src={dish.image}
                                alt={dish.nameAr}
                                className="w-11 h-11 rounded-full object-cover shrink-0 ring-1 ring-black/5 bg-white"
                              />
                            ) : (
                              <div className="w-11 h-11 rounded-full bg-slate-200 shrink-0" />
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-[#14171A] truncate">
                                {dish.nameAr}
                              </div>
                              <div className="text-[11px] text-slate-400 truncate" dir="ltr">
                                {dish.nameEn}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="tabular-nums text-xs font-extrabold text-[#14171A] px-2">
                              {dish.price.toLocaleString('en-US')} د.ع
                            </span>

                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleToggleDishVisible(dish)}
                              className={`px-3 py-1.5 rounded-full text-[11px] font-bold cursor-pointer ${
                                dish.visible !== false
                                  ? 'bg-[#2F8A16]/12 text-[#2F8A16]'
                                  : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {dish.visible !== false ? 'متوفر' : 'مخفي'}
                            </button>

                            <button
                              type="button"
                              onClick={() => setEditingDish(dishToForm(dish))}
                              aria-label="تعديل الطبق"
                              className="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-[#14171A] flex items-center justify-center cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>

                            {isConfirming ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleDeleteDish(dish.id)}
                                  className="px-2.5 py-1 rounded-full bg-[#E11D48] text-white text-[11px] font-bold cursor-pointer"
                                >
                                  تأكيد الحذف
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteDishId(null)}
                                  className="px-2 py-1 rounded-full bg-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer"
                                >
                                  إلغاء
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteDishId(dish.id)}
                                aria-label="حذف الطبق"
                                className="w-8 h-8 rounded-full bg-white border border-slate-200 text-rose-500 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {/* DISH CREATE / EDIT FORM */}
              {sectionTab === 'dishes' && editingDish && (
                <form onSubmit={handleSaveDish} className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h4 className="text-sm font-extrabold text-[#14171A]">
                      {editingDish.id ? `تعديل: ${editingDish.nameAr}` : 'إضافة طبق جديد'}
                    </h4>
                    <button
                      type="button"
                      onClick={() => setEditingDish(null)}
                      className="text-xs font-bold text-slate-500 hover:text-[#14171A] cursor-pointer"
                    >
                      العودة للقائمة
                    </button>
                  </div>

                  {/* Dish Image Preview & R2 WebP Uploader */}
                  <div className="flex flex-wrap items-center gap-4 p-3.5 rounded-2xl bg-[#F8F9FB] border border-slate-200/70">
                    {editingDish.image ? (
                      <img
                        src={editingDish.image}
                        alt={editingDish.nameAr || 'صورة الطبق'}
                        className="w-20 h-20 rounded-full object-cover bg-white shadow-sm ring-1 ring-black/10 shrink-0"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                        <ImagePlus className="w-6 h-6" />
                      </div>
                    )}
                    <div className="flex-1 min-w-[200px] space-y-2">
                      <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#14171A] text-white text-xs font-bold cursor-pointer">
                        <ImagePlus className="w-4 h-4" />
                        <span>{uploadingImage ? 'جاري التحويل والرفع...' : 'رفع صورة جديدة (WebP)'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={uploadingImage}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              void handleImageFileUpload(
                                file,
                                'dish',
                                editingDish.image,
                                (url) => setEditingDish((prev) => (prev ? { ...prev, image: url } : prev))
                              );
                            }
                            e.target.value = '';
                          }}
                        />
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={editingDish.image}
                        onChange={(e) => setEditingDish({ ...editingDish, image: e.target.value })}
                        placeholder="/images/dishes/... أو رابط مباشر"
                        className="w-full h-9 px-3 rounded-xl bg-white border border-slate-200 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">الاسم بالعربية</label>
                      <input
                        type="text"
                        required
                        value={editingDish.nameAr}
                        onChange={(e) => setEditingDish({ ...editingDish, nameAr: e.target.value })}
                        className="w-full h-10 px-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">الاسم بالإنجليزية</label>
                      <input
                        type="text"
                        dir="ltr"
                        required
                        value={editingDish.nameEn}
                        onChange={(e) => setEditingDish({ ...editingDish, nameEn: e.target.value })}
                        className="w-full h-10 px-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">التصنيف</label>
                      <select
                        value={editingDish.categoryId}
                        onChange={(e) => {
                          const cat = categories.find((c) => c.id === e.target.value);
                          setEditingDish({
                            ...editingDish,
                            categoryId: e.target.value,
                            mealPeriod: cat?.mealPeriod || editingDish.mealPeriod
                          });
                        }}
                        className="w-full h-10 px-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-xs"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.nameAr}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">فترة التقديم</label>
                      <select
                        value={editingDish.mealPeriod}
                        onChange={(e) =>
                          setEditingDish({
                            ...editingDish,
                            mealPeriod: e.target.value as Exclude<MealPeriod, 'all'>
                          })
                        }
                        className="w-full h-10 px-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-xs"
                      >
                        <option value="breakfast">الفطور</option>
                        <option value="main">الغداء والعشاء</option>
                        <option value="sweets_drinks">الحلويات والمشروبات</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">السعر (د.ع)</label>
                      <input
                        type="number"
                        min={0}
                        step={250}
                        required
                        value={editingDish.price}
                        onChange={(e) =>
                          setEditingDish({ ...editingDish, price: Math.max(0, Number(e.target.value) || 0) })
                        }
                        className="w-full h-10 px-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-xs tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">الوزن أو الحصة</label>
                      <input
                        type="text"
                        value={editingDish.portion}
                        onChange={(e) => setEditingDish({ ...editingDish, portion: e.target.value })}
                        className="w-full h-10 px-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">السعرات الحرارية</label>
                      <input
                        type="number"
                        min={0}
                        value={editingDish.calories}
                        onChange={(e) =>
                          setEditingDish({ ...editingDish, calories: Math.max(0, Number(e.target.value) || 0) })
                        }
                        className="w-full h-10 px-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-xs tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">مدة التحضير</label>
                      <input
                        type="text"
                        value={editingDish.prepTime}
                        onChange={(e) => setEditingDish({ ...editingDish, prepTime: e.target.value })}
                        className="w-full h-10 px-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">الوصف</label>
                    <textarea
                      rows={2}
                      value={editingDish.description}
                      onChange={(e) => setEditingDish({ ...editingDish, description: e.target.value })}
                      className="w-full p-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        المكونات (مفصولة بفاصلة)
                      </label>
                      <textarea
                        rows={2}
                        value={editingDish.ingredientsText}
                        onChange={(e) => setEditingDish({ ...editingDish, ingredientsText: e.target.value })}
                        className="w-full p-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        مسببات الحساسية (مفصولة بفاصلة)
                      </label>
                      <textarea
                        rows={2}
                        value={editingDish.allergensText}
                        onChange={(e) => setEditingDish({ ...editingDish, allergensText: e.target.value })}
                        className="w-full p-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">طريقة التحضير</label>
                    <input
                      type="text"
                      value={editingDish.preparation}
                      onChange={(e) => setEditingDish({ ...editingDish, preparation: e.target.value })}
                      className="w-full h-10 px-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-xs"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-5 pt-1">
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingDish.visible}
                        onChange={(e) => setEditingDish({ ...editingDish, visible: e.target.checked })}
                      />
                      <span>متوفر في المنيو</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingDish.featured}
                        onChange={(e) => setEditingDish({ ...editingDish, featured: e.target.checked })}
                      />
                      <span>عرض في المختارات الرئيسية</span>
                    </label>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingDish(null)}
                      className="px-4 py-2 rounded-full text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      disabled={busy || uploadingImage}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#2F8A16] hover:bg-[#257110] disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>{busy ? 'جاري الحفظ...' : 'حفظ الطبق'}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 2: CATEGORIES CRUD */}
              {sectionTab === 'categories' && !editingCategory && (
                <>
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-extrabold text-[#14171A]">إدارة التصنيفات وصورها</h4>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingCategory({
                          id: null,
                          nameAr: '',
                          nameEn: '',
                          subtitle: '',
                          mealPeriod: 'main',
                          image: '',
                          sortOrder: categories.length + 1
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full bg-[#2F8A16] hover:bg-[#257110] text-white text-xs font-bold cursor-pointer"
                    >
                      <FolderPlus className="w-4 h-4" />
                      <span>إضافة تصنيف</span>
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {categories.map((cat) => {
                      const dishCount = dishes.filter((d) => d.categoryId === cat.id).length;
                      const confirming = confirmDeleteCatId === cat.id;
                      return (
                        <div
                          key={cat.id}
                          className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-3 rounded-2xl bg-[#F8F9FB] border border-slate-200/70"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            {cat.image ? (
                              <img
                                src={cat.image}
                                alt={cat.nameAr}
                                className="w-11 h-11 rounded-full object-cover shrink-0 bg-white ring-1 ring-black/5"
                              />
                            ) : (
                              <div className="w-11 h-11 rounded-full bg-slate-200 shrink-0" />
                            )}
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#14171A] truncate">
                                {cat.nameAr}
                              </div>
                              <div className="text-[11px] text-slate-400 truncate">
                                {cat.nameEn} · {dishCount} أطباق
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => setEditingCategory(categoryToForm(cat))}
                              aria-label="تعديل التصنيف"
                              className="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-[#14171A] flex items-center justify-center cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>

                            {confirming ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleDeleteCategory(cat.id)}
                                  className="px-2.5 py-1 rounded-full bg-[#E11D48] text-white text-[11px] font-bold cursor-pointer"
                                >
                                  تأكيد
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteCatId(null)}
                                  className="px-2 py-1 rounded-full bg-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer"
                                >
                                  إلغاء
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteCatId(cat.id)}
                                aria-label="حذف التصنيف"
                                className="w-8 h-8 rounded-full bg-white border border-slate-200 text-rose-500 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {/* CATEGORY CREATE / EDIT FORM */}
              {sectionTab === 'categories' && editingCategory && (
                <form onSubmit={handleSaveCategory} className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h4 className="text-sm font-extrabold text-[#14171A]">
                      {editingCategory.id ? `تعديل: ${editingCategory.nameAr}` : 'إضافة تصنيف جديد'}
                    </h4>
                    <button
                      type="button"
                      onClick={() => setEditingCategory(null)}
                      className="text-xs font-bold text-slate-500 hover:text-[#14171A] cursor-pointer"
                    >
                      العودة للتصنيفات
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 p-3.5 rounded-2xl bg-[#F8F9FB] border border-slate-200/70">
                    {editingCategory.image ? (
                      <img
                        src={editingCategory.image}
                        alt={editingCategory.nameAr || 'صورة التصنيف'}
                        className="w-16 h-16 rounded-full object-cover bg-white shadow-sm ring-1 ring-black/10 shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                        <ImagePlus className="w-5 h-5" />
                      </div>
                    )}
                    <div className="flex-1 min-w-[200px] space-y-2">
                      <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#14171A] text-white text-xs font-bold cursor-pointer">
                        <ImagePlus className="w-4 h-4" />
                        <span>{uploadingImage ? 'جاري الرفع...' : 'رفع صورة التصنيف (WebP)'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={uploadingImage}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              void handleImageFileUpload(
                                file,
                                'category',
                                editingCategory.image,
                                (url) =>
                                  setEditingCategory((prev) => (prev ? { ...prev, image: url } : prev))
                              );
                            }
                            e.target.value = '';
                          }}
                        />
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={editingCategory.image}
                        onChange={(e) => setEditingCategory({ ...editingCategory, image: e.target.value })}
                        placeholder="/images/dishes/... أو رابط مباشر"
                        className="w-full h-9 px-3 rounded-xl bg-white border border-slate-200 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">اسم التصنيف بالعربية</label>
                      <input
                        type="text"
                        required
                        value={editingCategory.nameAr}
                        onChange={(e) => setEditingCategory({ ...editingCategory, nameAr: e.target.value })}
                        className="w-full h-10 px-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">اسم التصنيف بالإنجليزية</label>
                      <input
                        type="text"
                        dir="ltr"
                        required
                        value={editingCategory.nameEn}
                        onChange={(e) => setEditingCategory({ ...editingCategory, nameEn: e.target.value })}
                        className="w-full h-10 px-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">الفترة</label>
                      <select
                        value={editingCategory.mealPeriod}
                        onChange={(e) =>
                          setEditingCategory({
                            ...editingCategory,
                            mealPeriod: e.target.value as Exclude<MealPeriod, 'all'>
                          })
                        }
                        className="w-full h-10 px-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-xs"
                      >
                        <option value="breakfast">الفطور</option>
                        <option value="main">الغداء والعشاء</option>
                        <option value="sweets_drinks">الحلويات والمشروبات</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">الترتيب</label>
                      <input
                        type="number"
                        min={1}
                        value={editingCategory.sortOrder}
                        onChange={(e) =>
                          setEditingCategory({
                            ...editingCategory,
                            sortOrder: Math.max(1, Number(e.target.value) || 1)
                          })
                        }
                        className="w-full h-10 px-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-xs tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">الوصف المختصر</label>
                    <input
                      type="text"
                      value={editingCategory.subtitle}
                      onChange={(e) => setEditingCategory({ ...editingCategory, subtitle: e.target.value })}
                      className="w-full h-10 px-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-xs"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingCategory(null)}
                      className="px-4 py-2 rounded-full text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      disabled={busy || uploadingImage}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#2F8A16] hover:bg-[#257110] disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>{busy ? 'جاري الحفظ...' : 'حفظ التصنيف'}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 3: RESTAURANT PROFILE */}
              {sectionTab === 'restaurant' && (
                <form onSubmit={handleSaveRestaurant} className="space-y-4">
                  <div className="flex flex-wrap items-center gap-4 p-3.5 rounded-2xl bg-[#F8F9FB] border border-slate-200/70">
                    <img
                      src={draftRest.heroImage}
                      alt={draftRest.nameAr}
                      className="w-24 h-16 rounded-2xl object-cover bg-white shrink-0"
                    />
                    <div className="flex-1 min-w-[200px] space-y-2">
                      <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#14171A] text-white text-xs font-bold cursor-pointer">
                        <ImagePlus className="w-4 h-4" />
                        <span>{uploadingImage ? 'جاري الرفع...' : 'تغيير صورة الواجهة (WebP)'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={uploadingImage}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              void handleImageFileUpload(file, 'hero', draftRest.heroImage, (url) =>
                                setDraftRest((prev) => ({ ...prev, heroImage: url }))
                              );
                            }
                            e.target.value = '';
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">رقم واتساب الطلبات</label>
                      <input
                        type="tel"
                        dir="ltr"
                        value={draftRest.whatsapp}
                        onChange={(e) => setDraftRest({ ...draftRest, whatsapp: e.target.value })}
                        className="w-full h-10 px-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">أجور التوصيل (د.ع)</label>
                      <input
                        type="number"
                        min={0}
                        step={250}
                        value={draftRest.deliveryFee}
                        onChange={(e) =>
                          setDraftRest({
                            ...draftRest,
                            deliveryFee: Math.max(0, Number(e.target.value) || 0)
                          })
                        }
                        className="w-full h-10 px-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">هاتف الاتصال</label>
                      <input
                        type="tel"
                        dir="ltr"
                        value={draftRest.phone}
                        onChange={(e) => setDraftRest({ ...draftRest, phone: e.target.value })}
                        className="w-full h-10 px-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">العنوان</label>
                      <input
                        type="text"
                        value={draftRest.address}
                        onChange={(e) => setDraftRest({ ...draftRest, address: e.target.value })}
                        className="w-full h-10 px-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ساعات العمل</label>
                      <input
                        type="text"
                        value={draftRest.workingHours}
                        onChange={(e) => setDraftRest({ ...draftRest, workingHours: e.target.value })}
                        className="w-full h-10 px-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">إنستغرام</label>
                      <input
                        type="text"
                        dir="ltr"
                        value={draftRest.instagram}
                        onChange={(e) => setDraftRest({ ...draftRest, instagram: e.target.value })}
                        className="w-full h-10 px-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">نبذة المطعم</label>
                    <textarea
                      rows={3}
                      value={draftRest.aboutText}
                      onChange={(e) => setDraftRest({ ...draftRest, aboutText: e.target.value })}
                      className="w-full p-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-xs"
                    />
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={busy || uploadingImage}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#2F8A16] hover:bg-[#257110] disabled:opacity-60 text-white text-xs sm:text-sm font-bold cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>{busy ? 'جاري الحفظ...' : 'حفظ بيانات المطعم'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
