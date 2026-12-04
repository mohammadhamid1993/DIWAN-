import React from 'react';
import {
  Beef,
  CakeSlice,
  Coffee,
  Croissant,
  Fish,
  Flame,
  LayoutGrid,
  Pizza,
  Salad,
  Sun,
  UtensilsCrossed
} from 'lucide-react';
import { CategoryId, CategoryMeta } from '../types/menu';

interface CategoryStripProps {
  categories: CategoryMeta[];
  selectedCategoryId: CategoryId | string | 'all';
  onSelectCategory: (id: CategoryId | string | 'all') => void;
  countsByCategory: Record<string, number>;
  totalCount: number;
  sectionRef?: React.RefObject<HTMLDivElement | null>;
}

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'cat-oriental-breakfast': Sun,
  'cat-western-breakfast': Croissant,
  'cat-iraqi-gulf': Flame,
  'cat-turkish-levantine': UtensilsCrossed,
  'cat-italian': Pizza,
  'cat-american': Beef,
  'cat-asian': Fish,
  'cat-appetizers-salads': Salad,
  'cat-desserts': CakeSlice,
  'cat-drinks': Coffee
};

export const CategoryStrip: React.FC<CategoryStripProps> = ({
  categories,
  selectedCategoryId,
  onSelectCategory,
  countsByCategory,
  totalCount,
  sectionRef
}) => {
  return (
    <section
      ref={sectionRef}
      className="pt-3 pb-2"
      aria-label="تصنيفات المطبخ"
    >
      <div className="px-4 mb-2.5 flex items-center justify-between">
        <h2 className="text-sm font-extrabold text-[#14171A]">التصنيفات</h2>
        <span className="tabular-nums text-[11px] font-bold text-slate-400">
          {categories.length} أقسام
        </span>
      </div>

      <div className="flex items-start gap-3 overflow-x-auto no-scrollbar px-4 py-1.5">
        {/* All Categories Tile */}
        <button
          type="button"
          onClick={() => onSelectCategory('all')}
          className="group shrink-0 flex flex-col items-center gap-1.5 w-[70px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2F8A16] rounded-2xl"
        >
          <div
            className={`w-14 h-14 rounded-[20px] flex items-center justify-center transition-all duration-200 ${
              selectedCategoryId === 'all'
                ? 'bg-white text-[#2F8A16] shadow-[0_12px_24px_rgba(47,138,22,0.16)] ring-2 ring-[#2F8A16] -translate-y-0.5'
                : 'bg-white/90 text-slate-500 shadow-[0_6px_16px_rgba(15,23,42,0.04)] border border-slate-900/[0.05]'
            }`}
          >
            <LayoutGrid className="w-5 h-5" />
          </div>
          <span
            className={`text-[11px] font-bold whitespace-nowrap ${
              selectedCategoryId === 'all' ? 'text-[#2F8A16]' : 'text-slate-600'
            }`}
          >
            الكل ({totalCount})
          </span>
        </button>

        {/* Culinary Category Tiles with Dish Thumbnail Preview */}
        {categories.map((cat) => {
          const IconComponent = CATEGORY_ICONS[cat.id] || UtensilsCrossed;
          const active = selectedCategoryId === cat.id;
          const count = countsByCategory[cat.id] || 0;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className="group shrink-0 flex flex-col items-center gap-1 w-[76px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E11D48] rounded-2xl"
            >
              <div
                className={`relative w-14 h-14 rounded-[20px] p-1 flex items-center justify-center transition-all duration-200 overflow-hidden ${
                  active
                    ? 'bg-white shadow-[0_12px_24px_rgba(225,29,72,0.18)] ring-2 ring-[#E11D48] -translate-y-0.5'
                    : 'bg-white/90 shadow-[0_6px_16px_rgba(15,23,42,0.04)] border border-slate-900/[0.05]'
                }`}
              >
                {cat.image ? (
                  <img
                    src={cat.image}
                    alt={cat.nameAr}
                    loading="lazy"
                    className="w-full h-full rounded-[15px] object-cover"
                  />
                ) : (
                  <IconComponent className={`w-5 h-5 ${active ? 'text-[#E11D48]' : 'text-slate-500'}`} />
                )}
              </div>
              <span
                className={`text-[11px] font-bold leading-snug text-center line-clamp-1 w-full mt-0.5 ${
                  active ? 'text-[#E11D48]' : 'text-slate-600'
                }`}
              >
                {cat.nameAr}
              </span>
              <span className="tabular-nums text-[10px] font-semibold text-slate-400 leading-none">
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
