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
  { id: 'all', label: 'الكل' },
  { id: 'breakfast', label: 'الفطور' },
  { id: 'main', label: 'الغداء والعشاء' },
  { id: 'sweets_drinks', label: 'حلويات ومشروبات' }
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
    <section className="px-4 pt-1 pb-2 space-y-4">
      {/* Compact Screen-1 Editorial Title + Search + Period Pills */}
      <div className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-slate-400">اليوم في ديوان</p>
            <h1 className="text-2xl font-extrabold text-[#14171A] leading-tight">
              {current.nameAr}
            </h1>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="الطبق السابق"
              className="w-8 h-8 rounded-full bg-white border border-slate-900/[0.06] flex items-center justify-center text-slate-600 shadow-xs cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="الطبق التالي"
              className="w-8 h-8 rounded-full bg-white border border-slate-900/[0.06] flex items-center justify-center text-slate-600 shadow-xs cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Compact App Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ابحث عن طبق..."
            aria-label="ابحث في المنيو"
            className="w-full h-10 pr-10 pl-9 rounded-2xl bg-white border border-slate-900/[0.06] text-xs font-medium text-[#14171A] placeholder:text-slate-400 shadow-[0_4px_14px_rgba(15,23,42,0.03)] focus:outline-none focus:border-[#2F8A16]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="مسح البحث"
              className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 absolute left-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Period Switcher */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
          role="group"
          aria-label="فترة الوجبة"
        >
          {MEAL_PERIOD_OPTIONS.map((opt) => {
            const active = mealPeriod === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onMealPeriodChange(opt.id)}
                className={`whitespace-nowrap shrink-0 px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#14171A] text-white shadow-xs'
                    : 'bg-white/85 text-slate-500 border border-slate-900/[0.05]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Screen-1 Floating Spotlight Card: Circular Plate Breaks Outside Card Left Edge */}
      <div className="pl-5 pt-1">
        <div className="relative overflow-visible bg-white rounded-[28px] p-4 shadow-[0_16px_40px_rgba(15,23,42,0.06)] border border-slate-900/[0.05]">
          <div
            onClick={() => onOpenDish(current)}
            className="flex items-center justify-between gap-2 cursor-pointer group"
          >
            <div className="min-w-0 flex-1 space-y-1.5 pl-2">
              <p className="text-xs font-semibold text-slate-400 truncate" dir="ltr">
                {current.nameEn}
              </p>
              <div className="flex items-baseline gap-1">
                <span className="tabular-nums text-2xl font-extrabold text-[#14171A]">
                  {finalPrice.toLocaleString('en-US')}
                </span>
                <span className="text-[11px] font-bold text-slate-500">د.ع</span>
              </div>
              <p className="text-[11px] text-slate-400 tabular-nums">
                {current.portion} · {current.calories} سعرة
              </p>
            </div>

            {/* Dish Plate Protruding Outside the Card Left/End Boundary */}
            <div className="-ml-9 w-36 h-36 rounded-full p-1 bg-white shadow-[0_18px_38px_rgba(15,23,42,0.18)] ring-1 ring-slate-900/[0.06] group-hover:scale-[1.03] transition-transform duration-300 shrink-0">
              <DishPlateImage
                src={current.image}
                alt={current.nameAr}
                eager
                className="w-full h-full rounded-full"
              />
            </div>
          </div>

          {/* Mini Sauce Cards Overlapping Card Bottom Edge (Screen 1 Homage) */}
          {current.addons && current.addons.length > 0 && (
            <div className="mt-3 grid grid-cols-3 gap-2 -mb-6 relative z-10">
              {current.addons.slice(0, 3).map((addon) => {
                const isSelected = selectedAddons.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddon(addon.id)}
                    className={`flex items-center justify-between gap-1.5 p-2 rounded-2xl border text-right transition-all cursor-pointer shadow-[0_8px_18px_rgba(15,23,42,0.06)] ${
                      isSelected
                        ? 'bg-[#F0FBE9] border-[#2F8A16]'
                        : 'bg-white border-slate-900/[0.06]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold text-[#14171A] truncate">
                        {addon.nameAr}
                      </div>
                      <div className="tabular-nums text-[10px] font-extrabold text-slate-500">
                        +{addon.price.toLocaleString('en-US')}
                      </div>
                    </div>
                    <span
                      className="w-6 h-6 rounded-full shrink-0 shadow-inner ring-2 ring-white"
                      style={{ backgroundColor: addon.swatchColor }}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom Actions Row Under Card (Matches Screen 1 Footer Bar of Spotlight) */}
        <div
          className={`flex items-center justify-between gap-2.5 ${
            current.addons && current.addons.length > 0 ? 'mt-9' : 'mt-3.5'
          }`}
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onShareDish(current)}
              aria-label="مشاركة الطبق"
              className="w-10 h-10 rounded-full bg-white border border-slate-900/[0.06] shadow-xs flex items-center justify-center text-slate-600 cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onToggleFavorite(current.id)}
              aria-label={isLiked ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
              aria-pressed={isLiked}
              className={`w-10 h-10 rounded-full border shadow-xs flex items-center justify-center transition-colors cursor-pointer ${
                isLiked
                  ? 'bg-[#E11D48] border-[#E11D48] text-white'
                  : 'bg-white border-slate-900/[0.06] text-slate-600'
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
            className="flex-1 h-11 px-5 rounded-full bg-[#5AC420] hover:bg-[#49AD14] text-white font-bold text-xs inline-flex items-center justify-between gap-2 shadow-[0_10px_24px_rgba(90,196,32,0.32)] active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>أضف للطلب</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
