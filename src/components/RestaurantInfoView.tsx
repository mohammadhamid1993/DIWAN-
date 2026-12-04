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
    <section className="px-4 py-4 space-y-4">
      <div className="bg-white rounded-[28px] overflow-hidden shadow-[0_14px_38px_rgba(15,23,42,0.06)] border border-slate-900/[0.05]">
        <div className="h-44 relative">
          <DishPlateImage
            src={restaurant.heroImage}
            alt={`${restaurant.nameAr} | ${restaurant.nameEn}`}
            eager
            className="w-full h-full object-cover"
          />
        </div>
        <div className="p-5 space-y-4">
          <div className="space-y-1.5">
            <h2 className="text-xl font-extrabold text-[#14171A]">
              {restaurant.nameAr}{' '}
              <span className="font-editorial font-semibold text-slate-400">
                | {restaurant.nameEn}
              </span>
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              {restaurant.aboutText}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={`tel:${cleanTel}`}
              className="flex items-center gap-2.5 p-3 rounded-2xl bg-[#2F8A16] text-white"
            >
              <Phone className="w-4 h-4 shrink-0" />
              <div className="min-w-0">
                <div className="text-[10px] font-bold opacity-90">اتصال وحجز</div>
                <div className="tabular-nums text-xs font-extrabold truncate" dir="ltr">
                  {restaurant.phone}
                </div>
              </div>
            </a>

            <a
              href={igUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 p-3 rounded-2xl bg-[#F4F5F7] text-[#14171A]"
            >
              <Instagram className="w-4 h-4 shrink-0 text-[#E11D48]" />
              <div className="min-w-0">
                <div className="text-[10px] font-bold text-slate-500">إنستغرام</div>
                <div className="text-xs font-extrabold truncate" dir="ltr">
                  @{restaurant.instagram.replace(/^@/, '')}
                </div>
              </div>
            </a>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <a
          href={restaurant.mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 bg-white rounded-[22px] p-4 border border-slate-900/[0.06] shadow-[0_6px_20px_rgba(15,23,42,0.04)]"
        >
          <MapPin className="w-5 h-5 text-[#2F8A16] shrink-0" />
          <div>
            <div className="text-[11px] font-bold text-slate-400">الموقع</div>
            <div className="text-xs font-bold text-[#14171A]">{restaurant.address}</div>
          </div>
        </a>

        <div className="flex items-center gap-3 bg-white rounded-[22px] p-4 border border-slate-900/[0.06] shadow-[0_6px_20px_rgba(15,23,42,0.04)]">
          <Clock className="w-5 h-5 text-[#2F8A16] shrink-0" />
          <div>
            <div className="text-[11px] font-bold text-slate-400">ساعات العمل</div>
            <div className="text-xs font-bold text-[#14171A]">{restaurant.workingHours}</div>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-white rounded-[22px] p-4 border border-slate-900/[0.06] shadow-[0_6px_20px_rgba(15,23,42,0.04)]">
          <ShieldCheck className="w-5 h-5 text-[#2F8A16] shrink-0" />
          <div>
            <div className="text-[11px] font-bold text-slate-400">الضيافة والخدمة</div>
            <div className="text-xs font-bold text-[#14171A]">{restaurant.hospitalityNote}</div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenAdmin}
        className="w-full h-11 rounded-2xl bg-white border border-slate-900/[0.06] text-xs font-bold text-slate-600 hover:text-[#14171A] inline-flex items-center justify-center gap-2 cursor-pointer"
      >
        <Settings className="w-4 h-4" />
        <span>إدارة المنيو والأسعار</span>
      </button>
    </section>
  );
};
