import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Flame,
  Heart,
  Minus,
  Plus,
  Share2,
  ShieldAlert
} from 'lucide-react';
import { Dish } from '../types/menu';
import { DishPlateImage } from './DishPlateImage';

interface DishDetailDrawerProps {
  dish: Dish | null;
  categoryName: string;
  relatedDishes: Dish[];
  isFavorite: boolean;
  onClose: () => void;
  onSelectDish: (dish: Dish) => void;
  onToggleFavorite: (dishId: string) => void;
  onAddToCart: (dish: Dish, qty: number, addonIds: string[]) => void;
  onShareDish: (dish: Dish) => void;
}

export const DishDetailDrawer: React.FC<DishDetailDrawerProps> = ({
  dish,
  categoryName,
  relatedDishes,
  isFavorite,
  onClose,
  onSelectDish,
  onToggleFavorite,
  onAddToCart,
  onShareDish
}) => {
  const [qty, setQty] = useState(1);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);

  useEffect(() => {
    setQty(1);
    setSelectedAddons([]);
  }, [dish?.id]);

  useEffect(() => {
    if (!dish) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [dish, onClose]);

  if (!dish) return null;

  const addonsCost = (dish.addons || [])
    .filter((a) => selectedAddons.includes(a.id))
    .reduce((sum, a) => sum + a.price, 0);
  const totalUnitPrice = dish.price + addonsCost;
  const totalPrice = totalUnitPrice * qty;

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/55 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-detail-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[480px] max-h-[92dvh] bg-white rounded-t-[32px] sm:rounded-[32px] shadow-[0_28px_72px_rgba(15,23,42,0.28)] flex flex-col overflow-hidden"
      >
        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1">
          {/* Top Stage with Floating Back Button & Overhead Circular Plate (Screen 2 visual match) */}
          <div className="relative bg-[#F5F6F8] pt-5 pb-6 px-5 flex flex-col items-center">
            <div className="w-full flex items-center justify-between mb-2">
              <button
                type="button"
                onClick={onClose}
                aria-label="العودة"
                className="w-11 h-11 rounded-full bg-white shadow-sm border border-slate-900/[0.06] flex items-center justify-center text-[#14171A] hover:bg-slate-50 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onShareDish(dish)}
                  aria-label="مشاركة الطبق"
                  className="w-11 h-11 rounded-full bg-white shadow-sm border border-slate-900/[0.06] flex items-center justify-center text-slate-600 hover:text-[#14171A] cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(dish.id)}
                  aria-label={isFavorite ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                  aria-pressed={isFavorite}
                  className={`w-11 h-11 rounded-full shadow-sm border flex items-center justify-center transition-colors cursor-pointer ${
                    isFavorite
                      ? 'bg-[#E11D48] border-[#E11D48] text-white'
                      : 'bg-white border-slate-900/[0.06] text-slate-600 hover:text-[#E11D48]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>

            <div className="w-52 h-52 sm:w-60 sm:h-60 rounded-full p-1.5 bg-white shadow-[0_22px_50px_rgba(15,23,42,0.16)] ring-1 ring-slate-900/[0.06]">
              <DishPlateImage
                src={dish.image}
                alt={dish.nameAr}
                eager
                className="w-full h-full rounded-full"
              />
            </div>
          </div>

          {/* Dish Details Body */}
          <div className="p-5 sm:p-7 space-y-6">
            {/* Title, English Name & Unboxed Metadata */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#2F8A16]">{categoryName}</div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2
                    id="dish-detail-title"
                    className="text-xl sm:text-2xl font-extrabold text-[#14171A] leading-snug"
                  >
                    {dish.nameAr}
                  </h2>
                  <p className="font-editorial text-sm text-slate-400 italic" dir="ltr">
                    {dish.nameEn}
                  </p>
                </div>
                <div className="text-left shrink-0">
                  <span className="tabular-nums text-2xl font-extrabold text-[#14171A]">
                    {totalUnitPrice.toLocaleString('en-US')}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 mr-1">د.ع</span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-500 flex flex-wrap items-center gap-2 pt-1">
                <span className="tabular-nums">الحصة: {dish.portion}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{dish.calories} سعرة حرارية</span>
                <span aria-hidden="true">·</span>
                <span>التحضير: {dish.prepTime}</span>
              </p>
            </div>

            {/* Chef Description */}
            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              {dish.description}
            </p>

            {/* Two-Column Ingredients + Interactive Sauce/Add-on Swatches (Screen 2 Signature) */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 pt-2 border-t border-slate-100">
              <div className={dish.addons && dish.addons.length > 0 ? 'sm:col-span-7' : 'sm:col-span-12'}>
                <h3 className="text-sm font-extrabold text-[#14171A] mb-3">المكونات الأساسية</h3>
                <ul className="space-y-2">
                  {dish.ingredients.map((ing, idx) => (
                    <li
                      key={idx}
                      className="flex items-center gap-2.5 text-sm text-slate-600"
                    >
                      <span className="w-2 h-2 rounded-full bg-slate-200 shrink-0" aria-hidden="true" />
                      <span>{ing}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {dish.addons && dish.addons.length > 0 && (
                <div className="sm:col-span-5">
                  <h3 className="text-sm font-extrabold text-[#14171A] mb-3">
                    صلصات وإضافات مقترحة
                  </h3>
                  <div className="space-y-2.5">
                    {dish.addons.map((addon) => {
                      const active = selectedAddons.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleAddon(addon.id)}
                          className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-2xl border transition-all cursor-pointer ${
                            active
                              ? 'bg-[#2F8A16]/[0.06] border-[#2F8A16]'
                              : 'bg-[#F8F9FB] border-slate-200/70 hover:border-slate-300'
                          }`}
                        >
                          <div className="text-right">
                            <div className="text-xs font-bold text-[#14171A]">{addon.nameAr}</div>
                            <div className="tabular-nums text-[11px] font-semibold text-slate-500">
                              +{addon.price.toLocaleString('en-US')} د.ع
                            </div>
                          </div>
                          <span
                            className="w-9 h-9 rounded-full shrink-0 shadow-inner ring-2 ring-white"
                            style={{ backgroundColor: addon.swatchColor }}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Preparation Method & Allergens */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
              <div className="space-y-1.5">
                <h3 className="text-xs font-extrabold text-[#14171A] flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-[#2F8A16]" />
                  <span>طريقة التحضير</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {dish.preparation}
                </p>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xs font-extrabold text-[#14171A] flex items-center gap-1.5">
                  <ShieldAlert
                    className={`w-4 h-4 ${
                      dish.allergens.length > 0 ? 'text-amber-600' : 'text-[#2F8A16]'
                    }`}
                  />
                  <span>معلومات الحساسية الغذائية</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {dish.allergens.length > 0
                    ? `يحتوي هذا الطبق على: ${dish.allergens.join(' · ')}.`
                    : 'خالٍ من مسببات الحساسية الشائعة (الجلوتين، الألبان، المكسرات، القشريات).'}
                </p>
              </div>
            </div>

            {/* Recommended Pairings / Similar Dishes (Bottom of Screen 2) */}
            {relatedDishes.length > 0 && (
              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-sm font-extrabold text-[#14171A] mb-3">
                  أطباق مشابهة من نفس المطبخ
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {relatedDishes.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => onSelectDish(rel)}
                      className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[#F7F8FA] hover:bg-slate-100 border border-slate-900/[0.05] text-right transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#14171A] line-clamp-2 leading-snug">
                          {rel.nameAr}
                        </div>
                        <div className="tabular-nums text-xs font-extrabold text-[#2F8A16] mt-1">
                          {rel.price.toLocaleString('en-US')} د.ع
                        </div>
                      </div>
                      <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 bg-white shadow-sm ring-1 ring-black/5">
                        <DishPlateImage
                          src={rel.image}
                          alt={rel.nameAr}
                          className="w-full h-full rounded-full"
                        />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Bottom CTA Bar inside Drawer */}
        <div className="border-t border-slate-100 bg-white px-5 py-3.5 flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 bg-[#F4F5F7] rounded-full p-1">
            <button
              type="button"
              onClick={() => setQty((q) => q + 1)}
              aria-label="زيادة الكمية"
              className="w-9 h-9 rounded-full bg-white shadow-sm flex items-center justify-center text-[#14171A] hover:bg-slate-50 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
            <span className="tabular-nums text-sm font-extrabold min-w-[24px] text-center">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="إنقاص الكمية"
              className="w-9 h-9 rounded-full bg-white shadow-sm flex items-center justify-center text-[#14171A] hover:bg-slate-50 cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onAddToCart(dish, qty, selectedAddons);
              onClose();
            }}
            className="flex-1 h-12 px-5 rounded-full bg-[#2F8A16] hover:bg-[#257110] text-white font-bold text-sm inline-flex items-center justify-between gap-3 shadow-[0_10px_24px_rgba(47,138,22,0.28)] active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>أضف للسلة</span>
            <span className="inline-flex items-center gap-2 tabular-nums">
              <span>{totalPrice.toLocaleString('en-US')} د.ع</span>
              <ArrowLeft className="w-4 h-4" />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
