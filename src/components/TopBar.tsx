import React from 'react';
import { Heart, ShoppingBag, Store, UtensilsCrossed } from 'lucide-react';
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
      {/* Desktop & Mobile Top Navigation — Strictly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-[#F4F5F7]/90 backdrop-blur-md border-b border-slate-900/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('menu')}
            className="text-lg sm:text-xl font-extrabold tracking-tight text-[#14171A] whitespace-nowrap shrink-0 flex items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2F8A16] rounded-lg px-1"
          >
            <span>ديوان</span>
            <span className="text-slate-300 font-normal">|</span>
            <span className="font-editorial tracking-wide text-base sm:text-lg">DIWAN</span>
          </button>

          {/* Zone 2: 4 Single-Line Text Navigation Links (Desktop) */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-600" aria-label="التنقل الرئيسي">
            <button
              type="button"
              onClick={() => onSelectTab('menu')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'menu'
                  ? 'border-[#2F8A16] text-[#14171A]'
                  : 'border-transparent hover:text-[#14171A]'
              }`}
            >
              المنيو
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectTab('menu');
                setTimeout(onScrollToCategories, 40);
              }}
              className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-[#14171A] transition-colors cursor-pointer"
            >
              الأقسام
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('favorites')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'favorites'
                  ? 'border-[#2F8A16] text-[#14171A]'
                  : 'border-transparent hover:text-[#14171A]'
              }`}
            >
              المفضلة {favoritesCount > 0 ? `(${favoritesCount})` : ''}
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('info')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'info'
                  ? 'border-[#2F8A16] text-[#14171A]'
                  : 'border-transparent hover:text-[#14171A]'
              }`}
            >
              عن ديوان
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action Button */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onSelectTab('cart')}
              className="whitespace-nowrap shrink-0 inline-flex items-center gap-2.5 px-4 sm:px-5 py-2.5 rounded-full bg-[#2F8A16] hover:bg-[#267311] text-white text-xs sm:text-sm font-bold shadow-[0_8px_20px_rgba(47,138,22,0.24)] active:scale-[0.97] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F8A16]"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span>سلة الطلب</span>
              {cartCount > 0 && (
                <span className="tabular-nums bg-white/20 px-2 py-0.5 rounded-full text-xs leading-none">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Compact Bottom Tab Bar (< 15% mobile viewport height) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-slate-900/[0.06] shadow-[0_-8px_24px_rgba(15,23,42,0.06)] grid grid-cols-4 items-center"
        aria-label="تنقل الهاتف"
      >
        <button
          type="button"
          onClick={() => onSelectTab('menu')}
          className={`flex flex-col items-center justify-center gap-1 h-full text-[11px] font-bold transition-colors cursor-pointer ${
            activeTab === 'menu' ? 'text-[#2F8A16]' : 'text-slate-500'
          }`}
        >
          <UtensilsCrossed className="w-5 h-5" />
          <span>المنيو</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('favorites')}
          className={`relative flex flex-col items-center justify-center gap-1 h-full text-[11px] font-bold transition-colors cursor-pointer ${
            activeTab === 'favorites' ? 'text-[#2F8A16]' : 'text-slate-500'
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
            activeTab === 'cart' ? 'text-[#2F8A16]' : 'text-slate-500'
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
            activeTab === 'info' ? 'text-[#2F8A16]' : 'text-slate-500'
          }`}
        >
          <Store className="w-5 h-5" />
          <span>عن ديوان</span>
        </button>
      </nav>
    </>
  );
};
