import React from 'react';
import { Clock, Instagram, MapPin, Phone, Settings, ShieldCheck } from 'lucide-react';
import { RestaurantProfile } from '../types/menu';
import { DishPlateImage } from './DishPlateImage';

interface RestaurantInfoViewProps {
  restaurant: RestaurantProfile;
  onOpenAdmin: () => void;
}

export const RestaurantInfoView: React.FC<RestaurantInfoViewProps> = ({
  restaurant,
  onOpenAdmin
}) => {
  const cleanTel = restaurant.phone.replace(/[^\d+]/g, '');
  const igUrl = restaurant.instagram.startsWith('http')
    ? restaurant.instagram
    : `https://www.instagram.com/${restaurant.instagram.replace(/^@/, '')}/`;

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Hero Hospitality Card */}
      <div className="bg-white rounded-[32px] overflow-hidden shadow-[0_16px_44px_rgba(15,23,42,0.06)] border border-slate-900/[0.05] grid grid-cols-1 md:grid-cols-12 items-stretch">
        <div className="md:col-span-5 relative min-h-[240px]">
          <DishPlateImage
            src={restaurant.heroImage}
            alt={`${restaurant.nameAr} | ${restaurant.nameEn}`}
            eager
            className="w-full h-full object-cover"
          />
        </div>
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="text-xs font-bold text-[#2F8A16] tracking-wide">
              ALL DAY DINING · ضيافة عالمية
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#14171A]">
              {restaurant.nameAr}{' '}
              <span className="font-editorial font-semibold text-slate-400">
                | {restaurant.nameEn}
              </span>
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {restaurant.aboutText}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <a
              href={`tel:${cleanTel}`}
              className="flex items-center gap-3 p-4 rounded-2xl bg-[#2F8A16] text-white hover:bg-[#257110] transition-colors"
            >
              <Phone className="w-5 h-5 shrink-0" />
              <div>
                <div className="text-xs font-bold opacity-90">الحجز والاتصال المباشر</div>
                <div className="tabular-nums text-sm font-extrabold" dir="ltr">
                  {restaurant.phone}
                </div>
              </div>
            </a>

            <a
              href={igUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-4 rounded-2xl bg-[#F4F5F7] text-[#14171A] hover:bg-slate-200/70 transition-colors"
            >
              <Instagram className="w-5 h-5 shrink-0 text-[#E11D48]" />
              <div>
                <div className="text-xs font-bold text-slate-500">إنستغرام</div>
                <div className="text-sm font-extrabold" dir="ltr">
                  @{restaurant.instagram.replace(/^@/, '')}
                </div>
              </div>
            </a>
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <a
          href={restaurant.mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-white rounded-[24px] p-5 border border-slate-900/[0.06] shadow-[0_8px_24px_rgba(15,23,42,0.04)] hover:border-[#2F8A16] transition-colors space-y-2"
        >
          <MapPin className="w-5 h-5 text-[#2F8A16]" />
          <div className="text-xs font-bold text-slate-400">الموقع على الخريطة</div>
          <div className="text-sm font-bold text-[#14171A]">{restaurant.address}</div>
        </a>

        <div className="bg-white rounded-[24px] p-5 border border-slate-900/[0.06] shadow-[0_8px_24px_rgba(15,23,42,0.04)] space-y-2">
          <Clock className="w-5 h-5 text-[#2F8A16]" />
          <div className="text-xs font-bold text-slate-400">ساعات العمل</div>
          <div className="text-sm font-bold text-[#14171A]">{restaurant.workingHours}</div>
        </div>

        <div className="bg-white rounded-[24px] p-5 border border-slate-900/[0.06] shadow-[0_8px_24px_rgba(15,23,42,0.04)] space-y-2">
          <ShieldCheck className="w-5 h-5 text-[#2F8A16]" />
          <div className="text-xs font-bold text-slate-400">الضيافة والخدمة</div>
          <div className="text-sm font-bold text-[#14171A]">{restaurant.hospitalityNote}</div>
        </div>
      </div>

      {/* Subtle Management Trigger */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onOpenAdmin}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold text-slate-500 hover:text-[#14171A] hover:bg-white transition-colors cursor-pointer"
        >
          <Settings className="w-4 h-4" />
          <span>إدارة المنيو والأسعار</span>
        </button>
      </div>
    </section>
  );
};
