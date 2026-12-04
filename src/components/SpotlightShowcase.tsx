import React, { useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Heart, Search, Share2, X } from 'lucide-react';
import { Dish, MealPeriod } from '../types/menu';
import { DishPlateImage } from './DishPlateImage';

interface SpotlightShowcaseProps {
  featuredDishes: Dish[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  mealPeriod: MealPeriod;
  onMealPeriodChange: (period: MealPeriod) => void;
  favorites: string[];
  onToggleFavorite: (dishId: string) => void;
  onOpenDish: (dish: Dish) => void;
  onAddToCart: (dish: Dish, addonIds: string[]) => void;
  onShareDish: (dish: Dish) => void;
}

const MEAL_PERIOD_OPTIONS: { id: MealPeriod; label: string }[] = [
  { id: 'all', label: 'طوال اليوم' },
  { id: 'breakfast', label: 'الفطور' },
  { id: 'main', label: 'الغداء والعشاء' },
  { id: 'sweets_drinks', label: 'الحلويات والمشروبات' }
];

export const SpotlightShowcase: React.FC<SpotlightShowcaseProps> = ({
  featuredDishes,
  searchQuery,
  onSearchChange,
  mealPeriod,
  onMealPeriodChange,
  favorites,
  onToggleFavorite,
  onOpenDish,
  onAddToCart,
  onShareDish
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);

  const safeList = featuredDishes.length > 0 ? featuredDishes : [];
  const current = safeList[activeIndex % Math.max(safeList.length, 1)];

  const handleStep = (delta: number) => {
    if (!safeList.length) return;
    setSelectedAddons([]);
    setActiveIndex((prev) => (prev + delta + safeList.length) % safeList.length);
  };

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  if (!current) return null;

  const isLiked = favorites.includes(current.id);
  const addonsTotal = (current.addons || [])
    .filter((a) => selectedAddons.includes(a.id))
    .reduce((sum, a) => sum + a.price, 0);
  const finalPrice = current.price + addonsTotal;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Right/Start Column: Editorial Hero Title, Meal Period Switcher & Search */}
        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-1.5">
            <p className="text-sm sm:text-base font-medium text-slate-500">
              اليوم في <span className="font-editorial font-semibold text-[#14171A]">DIWAN</span>
            </p>
            <h1 className="text-3xl sm:text-4xl xl:text-5xl font-extrabold text-[#14171A] leading-[1.2] tracking-tight [text-wrap:balance]">
              نكهات عالمية
            </h1>
          </div>

          {/* Search Input */}
          <div className="relative max-w-xl">
            <Search className="w-5 h-5 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ابحث عن وجبة، مكون، أو مطبخ (سلمون، قوزي، سوشي...)"
              aria-label="ابحث في منيو ديوان"
              className="w-full h-12 pr-12 pl-10 rounded-2xl bg-white border border-slate-900/[0.08] text-sm text-[#14171A] placeholder:text-slate-400 shadow-[0_6px_20px_rgba(15,23,42,0.04)] focus:outline-none focus:border-[#2F8A16] focus:ring-4 focus:ring-[#2F8A16]/10 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="مسح البحث"
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 absolute left-2 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* All-Day-Dining Interactive Filter Segmented Control */}
          <div
            className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-white border border-slate-900/[0.06] shadow-[0_4px_16px_rgba(15,23,42,0.03)]"
            role="group"
            aria-label="تصفية حسب وقت الوجبة"
          >
            {MEAL_PERIOD_OPTIONS.map((opt) => {
              const active = mealPeriod === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onMealPeriodChange(opt.id)}
                  className={`whitespace-nowrap shrink-0 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#14171A] text-white shadow-sm'
                      : 'text-slate-600 hover:text-[#14171A] hover:bg-slate-100/70'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Left/End Column: Signature Floating-Plate Card inspired by Reference Screen 1 */}
        <div className="lg:col-span-6">
          <div className="relative bg-white rounded-[30px] p-5 sm:p-7 shadow-[0_18px_48px_rgba(15,23,42,0.06)] border border-slate-900/[0.05]">
            {/* Top Carousel Header inside Spotlight */}
            <div className="flex items-center justify-between mb-4">
              <div className="text-xs font-semibold text-slate-500 flex items-center gap-2">
                <span>مختارات الشيف اليوم</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums text-[#E11D48] font-bold">
                  {activeIndex + 1} / {safeList.length}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  aria-label="الطبق السابق"
                  className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:text-[#14171A] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  aria-label="الطبق التالي"
                  className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:text-[#14171A] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Dish Info + Floating Circular Plate */}
            <div
              onClick={() => onOpenDish(current)}
              className="grid grid-cols-12 gap-4 items-center cursor-pointer group"
            >
              <div className="col-span-7 space-y-2">
                <h2 className="text-lg sm:text-2xl font-extrabold text-[#14171A] leading-snug group-hover:text-[#2F8A16] transition-colors [text-wrap:balance]">
                  {current.nameAr}
                </h2>
                <p className="font-editorial text-xs sm:text-sm text-slate-400 italic truncate">
                  {current.nameEn}
                </p>

                <div className="pt-1 flex items-baseline gap-1.5">
                  <span className="tabular-nums text-2xl sm:text-3xl font-extrabold text-[#14171A]">
                    {finalPrice.toLocaleString('en-US')}
                  </span>
                  <span className="text-xs font-bold text-slate-500">د.ع</span>
                </div>

                <p className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span className="tabular-nums">{current.portion}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{current.calories} سعرة</span>
                  <span aria-hidden="true">·</span>
                  <span>{current.prepTime}</span>
                </p>
              </div>

              <div className="col-span-5 flex justify-end">
                <div className="relative w-32 h-32 sm:w-44 sm:h-44 rounded-full p-1 bg-white shadow-[0_16px_38px_rgba(15,23,42,0.14)] ring-1 ring-slate-900/[0.06] group-hover:scale-[1.03] transition-transform duration-300">
                  <DishPlateImage
                    src={current.image}
                    alt={current.nameAr}
                    eager
                    className="w-full h-full rounded-full"
                  />
                </div>
              </div>
            </div>

            {/* Mini Circular Add-ons / Sauces Row (direct visual homage to Screen 1) */}
            {current.addons && current.addons.length > 0 && (
              <div className="mt-5 pt-4 border-t border-slate-100">
                <div className="text-[11px] font-semibold text-slate-400 mb-2.5">
                  إضافات وصلصات اختيارية
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {current.addons.slice(0, 3).map((addon) => {
                    const isSelected = selectedAddons.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon.id)}
                        className={`flex items-center justify-between gap-2 p-2.5 rounded-2xl border text-right transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#2F8A16]/[0.06] border-[#2F8A16] shadow-sm'
                            : 'bg-[#F8F9FB] border-slate-200/70 hover:border-slate-300'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-[#14171A] truncate">
                            {addon.nameAr}
                          </div>
                          <div className="tabular-nums text-[10px] font-semibold text-slate-500">
                            +{addon.price.toLocaleString('en-US')}
                          </div>
                        </div>
                        <span
                          className="w-7 h-7 rounded-full shrink-0 shadow-inner ring-2 ring-white"
                          style={{ backgroundColor: addon.swatchColor }}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Bottom Actions: Share + Favorite + Vibrant Green CTA */}
            <div className="mt-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onShareDish(current)}
                  aria-label="مشاركة الطبق"
                  className="w-11 h-11 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:text-[#14171A] transition-colors cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(current.id)}
                  aria-label={isLiked ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                  aria-pressed={isLiked}
                  className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                    isLiked
                      ? 'bg-[#E11D48] border-[#E11D48] text-white'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-[#E11D48]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToCart(current, selectedAddons);
                  setSelectedAddons([]);
                }}
                className="flex-1 sm:flex-none sm:min-w-[210px] h-12 px-6 rounded-full bg-[#2F8A16] hover:bg-[#257110] text-white font-bold text-sm inline-flex items-center justify-between gap-3 shadow-[0_10px_24px_rgba(47,138,22,0.28)] active:scale-[0.98] transition-all cursor-pointer"
              >
                <span>أضف للطلب</span>
                <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
                  <ArrowLeft className="w-4 h-4" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
