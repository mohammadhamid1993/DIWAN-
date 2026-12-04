import React from 'react';
import { Heart, Minus, Plus, ShieldAlert } from 'lucide-react';
import { Dish } from '../types/menu';
import { DishPlateImage } from './DishPlateImage';

interface DishCardProps {
  dish: Dish;
  isSelected?: boolean;
  isFavorite: boolean;
  cartQty: number;
  onOpen: (dish: Dish) => void;
  onToggleFavorite: (dishId: string) => void;
  onAdd: (dish: Dish) => void;
  onDecrement: (dishId: string) => void;
}

export const DishCard: React.FC<DishCardProps> = ({
  dish,
  isSelected = false,
  isFavorite,
  cartQty,
  onOpen,
  onToggleFavorite,
  onAdd,
  onDecrement
}) => {
  const highlightBorder = isSelected || dish.featured;

  return (
    <article
      onClick={() => onOpen(dish)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(dish);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`${dish.nameAr} — ${dish.price.toLocaleString('en-US')} د.ع`}
      className={`group relative flex flex-col justify-between bg-white rounded-[26px] p-4 sm:p-5 transition-all duration-200 cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(15,23,42,0.08)] focus-visible:outline-2 focus-visible:outline-[#2F8A16] ${
        highlightBorder
          ? 'ring-2 ring-[#E11D48]/85 shadow-[0_12px_32px_rgba(225,29,72,0.08)]'
          : 'border border-slate-900/[0.06] shadow-[0_10px_28px_rgba(15,23,42,0.045)]'
      }`}
    >
      {/* Top Row: Dish Title + Optional Rose Signature Circle (Screen 3 inspiration) */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-0.5">
          <h3 className="text-[15px] sm:text-base font-extrabold text-[#14171A] leading-snug line-clamp-2 group-hover:text-[#2F8A16] transition-colors">
            {dish.nameAr}
          </h3>
          <p className="text-[11px] font-medium text-slate-400 truncate" dir="ltr">
            {dish.nameEn}
          </p>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(dish.id);
          }}
          aria-label={isFavorite ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
          aria-pressed={isFavorite}
          className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center transition-colors cursor-pointer ${
            isFavorite
              ? 'bg-[#E11D48] text-white'
              : 'bg-slate-100/80 text-slate-500 hover:bg-rose-50 hover:text-[#E11D48]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Price & Quiet Unboxed Metadata */}
      <div className="mt-2.5 space-y-1">
        <div className="flex items-baseline gap-1">
          <span className="tabular-nums text-lg sm:text-xl font-extrabold text-[#14171A]">
            {dish.price.toLocaleString('en-US')}
          </span>
          <span className="text-[11px] font-semibold text-slate-500">د.ع</span>
        </div>

        <p className="text-[11px] text-slate-500 flex items-center gap-1.5 truncate">
          <span className="tabular-nums">{dish.portion}</span>
          <span aria-hidden="true">·</span>
          <span>{dish.prepTime}</span>
          {dish.allergens.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span
                className="inline-flex items-center gap-0.5 text-amber-700"
                title={`يحتوي على: ${dish.allergens.join('، ')}`}
              >
                <ShieldAlert className="w-3 h-3 shrink-0" />
                <span className="truncate">{dish.allergens[0]}</span>
              </span>
            </>
          )}
        </p>
      </div>

      {/* Bottom Row: Cart Action on Start + Circular Plated Dish on End (Screen 3 visual signature) */}
      <div className="mt-4 flex items-end justify-between gap-2">
        <div onClick={(e) => e.stopPropagation()} className="shrink-0">
          {cartQty <= 0 ? (
            <button
              type="button"
              onClick={() => onAdd(dish)}
              className="h-10 px-3.5 rounded-full bg-[#2F8A16]/10 hover:bg-[#2F8A16] text-[#2F8A16] hover:text-white text-xs font-extrabold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>أضف</span>
            </button>
          ) : (
            <div className="h-10 px-1.5 rounded-full bg-[#2F8A16] text-white inline-flex items-center gap-2 shadow-sm">
              <button
                type="button"
                onClick={() => onAdd(dish)}
                aria-label="زيادة الكمية"
                className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <span className="tabular-nums text-xs font-extrabold min-w-[14px] text-center">
                {cartQty}
              </span>
              <button
                type="button"
                onClick={() => onDecrement(dish.id)}
                aria-label="إنقاص الكمية"
                className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Circular Dish Cutout resting with plate shadow */}
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 bg-white shadow-[0_12px_28px_rgba(15,23,42,0.13)] ring-1 ring-slate-900/[0.06] group-hover:scale-105 transition-transform duration-300 shrink-0">
          <DishPlateImage
            src={dish.image}
            alt={dish.nameAr}
            className="w-full h-full rounded-full"
          />
          {dish.signatureTag && (
            <span
              className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-[#E11D48] text-white text-[9px] font-extrabold flex items-center justify-center shadow-md"
              title={dish.signatureTag}
            >
              شيف
            </span>
          )}
        </div>
      </div>
    </article>
  );
};
