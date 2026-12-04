import React from 'react';
import { Heart, LayoutGrid, ShoppingBag, Store, UtensilsCrossed } from 'lucide-react';
import { ActiveTab } from '../types/menu';

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  cartCount: number;
  favoritesCount: number;
  onScrollToCategories: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  cartCount,
  favoritesCount,
  onScrollToCategories
}) => {
  return (
    <>
      {/* Native Mobile App Top Bar (No Website Navbar) */}
      <header className="sticky top-0 z-40 bg-[#F4F5F7]/92 backdrop-blur-md px-4 pt-3 pb-2.5">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              onSelectTab('menu');
              setTimeout(onScrollToCategories, 40);
            }}
            aria-label="التصنيفات"
            className="w-11 h-11 rounded-2xl bg-white shadow-[0_6px_18px_rgba(15,23,42,0.06)] border border-slate-900/[0.05] flex items-center justify-center text-[#14171A] active:scale-95 transition-transform cursor-pointer shrink-0"
          >
            <LayoutGrid className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('menu')}
            className="text-base font-extrabold tracking-tight text-[#14171A] whitespace-nowrap flex items-center gap-1.5 cursor-pointer"
          >
            <span>ديوان</span>
            <span className="text-slate-300 font-normal">|</span>
            <span className="font-editorial tracking-wide text-sm">DIWAN</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('cart')}
            aria-label="سلة الطلب"
            className="relative w-11 h-11 rounded-full bg-white shadow-[0_6px_18px_rgba(15,23,42,0.06)] border border-slate-900/[0.05] flex items-center justify-center text-[#14171A] active:scale-95 transition-transform cursor-pointer shrink-0"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="tabular-nums absolute -top-1 -left-1 min-w-[20px] h-5 px-1 rounded-full bg-[#2F8A16] text-white text-[10px] font-extrabold flex items-center justify-center shadow-sm">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Persistent Native App Bottom Tab Bar */}
      <nav
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-40 h-16 bg-white/95 backdrop-blur-md border-t border-slate-900/[0.06] shadow-[0_-8px_28px_rgba(15,23,42,0.07)] grid grid-cols-4 items-center px-2 pb-[env(safe-area-inset-bottom)]"
        aria-label="تنقل التطبيق"
      >
        <button
          type="button"
          onClick={() => onSelectTab('menu')}
          className={`flex flex-col items-center justify-center gap-1 h-full text-[11px] font-bold transition-colors cursor-pointer ${
            activeTab === 'menu' ? 'text-[#2F8A16]' : 'text-slate-400'
          }`}
        >
          <UtensilsCrossed className="w-5 h-5" />
          <span>المنيو</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('favorites')}
          className={`relative flex flex-col items-center justify-center gap-1 h-full text-[11px] font-bold transition-colors cursor-pointer ${
            activeTab === 'favorites' ? 'text-[#E11D48]' : 'text-slate-400'
          }`}
        >
          <div className="relative">
            <Heart className="w-5 h-5" />
            {favoritesCount > 0 && (
              <span className="tabular-nums absolute -top-1.5 -left-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#E11D48] text-white text-[10px] flex items-center justify-center">
                {favoritesCount}
              </span>
            )}
          </div>
          <span>المفضلة</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('cart')}
          className={`relative flex flex-col items-center justify-center gap-1 h-full text-[11px] font-bold transition-colors cursor-pointer ${
            activeTab === 'cart' ? 'text-[#2F8A16]' : 'text-slate-400'
          }`}
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="tabular-nums absolute -top-1.5 -left-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#2F8A16] text-white text-[10px] flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </div>
          <span>السلة</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('info')}
          className={`flex flex-col items-center justify-center gap-1 h-full text-[11px] font-bold transition-colors cursor-pointer ${
            activeTab === 'info' ? 'text-[#14171A]' : 'text-slate-400'
          }`}
        >
          <Store className="w-5 h-5" />
          <span>ديوان</span>
        </button>
      </nav>
    </>
  );
};
