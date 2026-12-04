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
      className="sticky top-16 z-30 bg-[#F4F5F7]/92 backdrop-blur-md border-y border-slate-900/[0.05] py-3.5"
      aria-label="تصنيفات المطبخ"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-stretch gap-3 overflow-x-auto no-scrollbar pb-0.5">
          {/* All Categories Button */}
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className="group shrink-0 flex flex-col items-center gap-1.5 min-w-[76px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2F8A16] rounded-2xl p-1"
          >
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 ${
                selectedCategoryId === 'all'
                  ? 'bg-white text-[#14171A] shadow-[0_10px_24px_rgba(15,23,42,0.10)] ring-2 ring-[#2F8A16] -translate-y-0.5'
                  : 'bg-white/75 text-slate-500 border border-slate-900/[0.06] group-hover:bg-white group-hover:text-[#14171A]'
              }`}
            >
              <LayoutGrid className="w-5 h-5" />
            </div>
            <span
              className={`text-xs font-bold whitespace-nowrap ${
                selectedCategoryId === 'all' ? 'text-[#2F8A16]' : 'text-slate-600'
              }`}
            >
              الكل ({totalCount})
            </span>
          </button>

          {/* 10 Culinary Categories */}
          {categories.map((cat) => {
            const IconComponent = CATEGORY_ICONS[cat.id] || UtensilsCrossed;
            const active = selectedCategoryId === cat.id;
            const count = countsByCategory[cat.id] || 0;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className="group shrink-0 flex flex-col items-center gap-1.5 min-w-[84px] max-w-[126px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2F8A16] rounded-2xl p-1"
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 ${
                    active
                      ? 'bg-white text-[#14171A] shadow-[0_10px_24px_rgba(15,23,42,0.10)] ring-2 ring-[#E11D48] -translate-y-0.5'
                      : 'bg-white/75 text-slate-500 border border-slate-900/[0.06] group-hover:bg-white group-hover:text-[#14171A]'
                  }`}
                >
                  <IconComponent className="w-5 h-5" />
                </div>
                <span
                  className={`text-[11px] sm:text-xs font-bold whitespace-nowrap truncate max-w-full ${
                    active ? 'text-[#E11D48]' : 'text-slate-600'
                  }`}
                >
                  {cat.nameAr}
                  <span className="tabular-nums text-[10px] font-medium text-slate-400 mr-1">
                    {count}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
