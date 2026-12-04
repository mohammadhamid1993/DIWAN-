import React from 'react';
import { Heart, Minus, Plus } from 'lucide-react';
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
      className={`group relative overflow-visible flex flex-col justify-between bg-white rounded-[24px] p-3.5 pb-5 min-h-[172px] transition-all duration-200 cursor-pointer active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[#2F8A16] ${
        highlightBorder
          ? 'ring-2 ring-[#E11D48] shadow-[0_12px_28px_rgba(225,29,72,0.09)]'
          : 'border border-slate-900/[0.05] shadow-[0_10px_26px_rgba(15,23,42,0.045)]'
      }`}
    >
      {/* Top-left floating badge (Screen 3 rose circle) or favorite heart */}
      <div className="flex items-start justify-between gap-1.5">
        <h3 className="text-[13px] font-extrabold text-[#14171A] leading-snug line-clamp-2 flex-1 group-hover:text-[#2F8A16] transition-colors">
          {dish.nameAr}
        </h3>

        {dish.signatureTag ? (
          <span
            className="w-7 h-7 rounded-full bg-[#E11D48] text-white text-[9px] font-extrabold flex items-center justify-center shrink-0 shadow-sm -mt-1 -ml-1"
            title={dish.signatureTag}
          >
            شيف
          </span>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(dish.id);
            }}
            aria-label={isFavorite ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
            aria-pressed={isFavorite}
            className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center transition-colors cursor-pointer ${
              isFavorite
                ? 'bg-[#E11D48] text-white'
                : 'bg-slate-100/80 text-slate-400 hover:text-[#E11D48]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      {/* Price */}
      <div className="mt-1.5 flex items-baseline gap-1">
        <span className="tabular-nums text-[15px] font-extrabold text-[#14171A]">
          {dish.price.toLocaleString('en-US')}
        </span>
        <span className="text-[10px] font-bold text-slate-400">د.ع</span>
      </div>

      {/* Bottom Start: Compact Cart Action */}
      <div className="mt-auto pt-4 flex items-end justify-between">
        <div onClick={(e) => e.stopPropagation()} className="relative z-10">
          {cartQty <= 0 ? (
            <button
              type="button"
              onClick={() => onAdd(dish)}
              aria-label={`إضافة ${dish.nameAr}`}
              className="w-8 h-8 rounded-full bg-[#2F8A16]/12 hover:bg-[#2F8A16] text-[#2F8A16] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          ) : (
            <div className="h-8 px-1 rounded-full bg-[#2F8A16] text-white inline-flex items-center gap-1.5 shadow-sm">
              <button
                type="button"
                onClick={() => onAdd(dish)}
                aria-label="زيادة الكمية"
                className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-3 h-3" />
              </button>
              <span className="tabular-nums text-[11px] font-extrabold min-w-[12px] text-center">
                {cartQty}
              </span>
              <button
                type="button"
                onClick={() => onDecrement(dish.id)}
                aria-label="إنقاص الكمية"
                className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Circular Dish Plate Overflowing OUTSIDE the Bottom-Left Corner of the Card */}
      <div className="absolute -left-3 -bottom-4 w-24 h-24 rounded-full p-1 bg-white shadow-[0_14px_28px_rgba(15,23,42,0.18)] ring-1 ring-slate-900/[0.06] group-hover:scale-105 transition-transform duration-300 pointer-events-none">
        <DishPlateImage
          src={dish.image}
          alt={dish.nameAr}
          className="w-full h-full rounded-full"
        />
      </div>
    </article>
  );
};
