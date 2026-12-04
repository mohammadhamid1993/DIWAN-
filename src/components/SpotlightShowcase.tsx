import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ChevronLeft, ChevronRight, Heart, Share2, Sparkles } from 'lucide-react';
import { Dish } from '../types/menu';
import { DishPlateImage } from './DishPlateImage';

interface SpotlightShowcaseProps {
  featuredDishes: Dish[];
  favorites: string[];
  onToggleFavorite: (dishId: string) => void;
  onOpenDish: (dish: Dish) => void;
  onAddToCart: (dish: Dish, addonIds: string[]) => void;
  onShareDish: (dish: Dish) => void;
}

export const SpotlightShowcase: React.FC<SpotlightShowcaseProps> = ({
  featuredDishes,
  favorites,
  onToggleFavorite,
  onOpenDish,
  onAddToCart,
  onShareDish
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [paused, setPaused] = useState(false);

  const safeList = featuredDishes.length > 0 ? featuredDishes : [];
  const safeIndex = activeIndex % Math.max(safeList.length, 1);
  const current = safeList[safeIndex];

  // Smooth automatic carousel rotation every 4.5 seconds (pauses during interaction)
  useEffect(() => {
    if (safeList.length <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setSelectedAddons([]);
      setActiveIndex((prev) => (prev + 1) % safeList.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [safeList.length, paused]);

  const handleStep = (delta: 1 | -1) => {
    if (!safeList.length) return;
    setDirection(delta);
    setSelectedAddons([]);
    setActiveIndex((prev) => (prev + delta + safeList.length) % safeList.length);
  };

  const handleSelectDot = (idx: number) => {
    setDirection(idx >= safeIndex ? 1 : -1);
    setSelectedAddons([]);
    setActiveIndex(idx);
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
    <section
      className="px-4 pt-3 pb-2"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      aria-label="مختارات اليوم في ديوان"
    >
      {/* Clean Dedicated Spotlight Header — Zero Overlap with Search */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-xl bg-[#2F8A16]/10 text-[#2F8A16] flex items-center justify-center shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-slate-400 leading-none mb-1">
              اليوم في ديوان
            </p>
            <h2 className="text-base font-extrabold text-[#14171A] leading-tight truncate">
              مختارات الشيف
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            aria-label="الطبق السابق"
            className="w-8 h-8 rounded-full bg-white border border-slate-900/[0.06] flex items-center justify-center text-slate-600 shadow-xs hover:text-[#14171A] active:scale-95 transition-all cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label="الطبق التالي"
            className="w-8 h-8 rounded-full bg-white border border-slate-900/[0.06] flex items-center justify-center text-slate-600 shadow-xs hover:text-[#14171A] active:scale-95 transition-all cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Floating Spotlight Card with Animated Transitions & Protruding Plate */}
      <div className="pl-5 pt-1">
        <div className="relative overflow-visible bg-white rounded-[28px] p-4 shadow-[0_18px_42px_rgba(15,23,42,0.07)] border border-slate-900/[0.05]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: direction > 0 ? -18 : 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction > 0 ? 18 : -18 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => onOpenDish(current)}
              className="flex items-center justify-between gap-2 cursor-pointer group"
            >
              <div className="min-w-0 flex-1 space-y-1.5 pl-2">
                <h3 className="text-lg font-extrabold text-[#14171A] leading-snug line-clamp-2 group-hover:text-[#2F8A16] transition-colors">
                  {current.nameAr}
                </h3>
                <p className="font-editorial text-[11px] text-slate-400 italic truncate" dir="ltr">
                  {current.nameEn}
                </p>
                <div className="flex items-baseline gap-1 pt-0.5">
                  <span className="tabular-nums text-2xl font-extrabold text-[#14171A]">
                    {finalPrice.toLocaleString('en-US')}
                  </span>
                  <span className="text-[11px] font-bold text-slate-500">د.ع</span>
                </div>
                <p className="text-[11px] text-slate-400 tabular-nums">
                  {current.portion} · {current.calories} سعرة
                </p>
              </div>

              {/* Dish Plate Protruding Cleanly Outside Card Edge with Gentle Motion */}
              <motion.div
                initial={{ scale: 0.86, rotate: direction > 0 ? -18 : 18 }}
                animate={{
                  scale: [1, 1.04, 1],
                  rotate: [0, 8, 0]
                }}
                transition={{
                  scale: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
                  rotate: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' }
                }}
                className="-ml-9 w-36 h-36 rounded-full p-1 bg-white shadow-[0_18px_38px_rgba(15,23,42,0.18)] ring-1 ring-slate-900/[0.06] shrink-0"
              >
                <DishPlateImage
                  src={current.image}
                  alt={current.nameAr}
                  eager
                  className="w-full h-full rounded-full"
                />
              </motion.div>
            </motion.div>
          </AnimatePresence>

          {/* Mini Sauce Cards Overlapping Card Bottom Edge */}
          {current.addons && current.addons.length > 0 && (
            <div className="mt-3.5 grid grid-cols-3 gap-2 -mb-6 relative z-10">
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

        {/* Bottom Actions + Carousel Progress Dots */}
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

        {/* Slide Indicator Dots */}
        {safeList.length > 1 && (
          <div className="flex items-center justify-center gap-1.5 pt-3">
            {safeList.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectDot(idx)}
                aria-label={`عرض ${item.nameAr}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === safeIndex ? 'w-5 bg-[#2F8A16]' : 'w-1.5 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
