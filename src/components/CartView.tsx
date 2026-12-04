import React, { useState } from 'react';
import {
  Bike,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Utensils
} from 'lucide-react';
import { CartEntry, Dish, OrderType, RestaurantProfile } from '../types/menu';
import { DishPlateImage } from './DishPlateImage';

interface CartViewProps {
  cart: CartEntry[];
  dishes: Dish[];
  restaurant: RestaurantProfile;
  onUpdateQty: (index: number, delta: number) => void;
  onRemoveItem: (index: number) => void;
  onClearCart: () => void;
  onGoToMenu: () => void;
  onNotify: (msg: string) => void;
}

function formatWhatsappIntl(phone: string): string {
  let digits = String(phone || '07726151606').replace(/\D/g, '');
  if (!digits) digits = '07726151606';
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('0')) digits = '964' + digits.slice(1);
  else if (/^7\d{9}$/.test(digits)) digits = '964' + digits;
  return digits;
}

export const CartView: React.FC<CartViewProps> = ({
  cart,
  dishes,
  restaurant,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onGoToMenu,
  onNotify
}) => {
  const [orderType, setOrderType] = useState<OrderType>('dinein');
  const [tableNo, setTableNo] = useState('');
  const [pickupInfo, setPickupInfo] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [addressError, setAddressError] = useState('');

  const resolvedItems = cart
    .map((entry, idx) => {
      const dish = dishes.find((d) => d.id === entry.dishId);
      if (!dish || entry.qty <= 0) return null;
      const addons = (dish.addons || []).filter((a) => entry.selectedAddonIds.includes(a.id));
      const addonsUnit = addons.reduce((s, a) => s + a.price, 0);
      const unitPrice = dish.price + addonsUnit;
      return {
        idx,
        entry,
        dish,
        addons,
        unitPrice,
        lineTotal: unitPrice * entry.qty
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const subtotal = resolvedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const deliveryFee = orderType === 'delivery' && resolvedItems.length > 0 ? restaurant.deliveryFee : 0;
  const grandTotal = subtotal + deliveryFee;

  const handleSubmitWhatsApp = () => {
    if (resolvedItems.length === 0) return;

    setPhoneError('');
    setAddressError('');

    if (orderType === 'delivery') {
      let hasErr = false;
      if (phone.replace(/\D/g, '').length < 7) {
        setPhoneError('يرجى إدخال رقم هاتف صحيح للتوصيل');
        hasErr = true;
      }
      if (!address.trim()) {
        setAddressError('يرجى إدخال عنوان التوصيل');
        hasErr = true;
      }
      if (hasErr) {
        onNotify('يرجى إكمال بيانات التوصيل المطلوبة');
        return;
      }
    }

    const orderLabel =
      orderType === 'delivery'
        ? 'توصيل'
        : orderType === 'takeaway'
        ? 'استلام سفري'
        : 'داخل الصالة';

    const lines: string[] = [
      `طلب جديد — ${restaurant.nameAr} | ${restaurant.nameEn}`,
      `نوع الطلب: ${orderLabel}`
    ];

    if (orderType === 'dinein' && tableNo.trim()) lines.push(`رقم الطاولة: ${tableNo.trim()}`);
    if (orderType === 'takeaway' && pickupInfo.trim()) lines.push(`بيانات الاستلام: ${pickupInfo.trim()}`);
    if (orderType === 'delivery') {
      lines.push(`رقم الهاتف: ${phone.trim()}`);
      lines.push(`عنوان التوصيل: ${address.trim()}`);
    }

    lines.push('----------------');
    lines.push('تفاصيل الطلب:');
    resolvedItems.forEach((item) => {
      const addonText =
        item.addons.length > 0
          ? ` (${item.addons.map((a) => a.nameAr).join('، ')})`
          : '';
      lines.push(
        `• ${item.dish.nameAr}${addonText} × ${item.entry.qty} = ${item.lineTotal.toLocaleString('en-US')} د.ع`
      );
    });
    lines.push('----------------');
    lines.push(`مجموع الطلب: ${subtotal.toLocaleString('en-US')} د.ع`);
    if (orderType === 'delivery') {
      lines.push(`أجور التوصيل: ${deliveryFee.toLocaleString('en-US')} د.ع`);
    }
    lines.push(`الإجمالي النهائي: ${grandTotal.toLocaleString('en-US')} د.ع`);
    if (notes.trim()) lines.push(`ملاحظات: ${notes.trim()}`);

    const waUrl = `https://wa.me/${formatWhatsappIntl(restaurant.whatsapp)}?text=${encodeURIComponent(
      lines.join('\n')
    )}`;

    const a = document.createElement('a');
    a.href = waUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 150);

    onClearCart();
    onNotify('تم تجهيز الطلب وإرساله عبر واتساب');
  };

  if (resolvedItems.length === 0) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-[30px] p-10 text-center shadow-[0_14px_36px_rgba(15,23,42,0.05)] border border-slate-900/[0.05]">
          <div className="w-16 h-16 rounded-full bg-[#F4F5F7] text-slate-400 flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-extrabold text-[#14171A] mb-2">سلة الطلب فارغة حالياً</h2>
          <p className="text-sm text-slate-500 mb-6">
            استعرض أطباق ديوان الشرقية والعالمية وأضف وجباتك المفضلة لإتمام الطلب.
          </p>
          <button
            type="button"
            onClick={onGoToMenu}
            className="px-7 py-3 rounded-full bg-[#2F8A16] hover:bg-[#257110] text-white text-sm font-bold shadow-[0_8px_20px_rgba(47,138,22,0.24)] cursor-pointer"
          >
            تصفح المنيو
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-extrabold text-[#14171A]">سلة الطلب</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            <span className="tabular-nums">{resolvedItems.length}</span> أصناف مختارة
          </p>
        </div>
        <button
          type="button"
          onClick={onClearCart}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-50 text-[#E11D48] hover:bg-rose-100 text-xs font-bold cursor-pointer transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>إفراغ السلة</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Items List */}
        <div className="lg:col-span-7 space-y-3">
          {resolvedItems.map((item) => (
            <div
              key={`${item.dish.id}-${item.idx}`}
              className="bg-white rounded-[24px] p-4 border border-slate-900/[0.06] shadow-[0_8px_24px_rgba(15,23,42,0.04)] flex items-center gap-4"
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden shrink-0 bg-[#F4F5F7] ring-1 ring-black/5">
                <DishPlateImage
                  src={item.dish.image}
                  alt={item.dish.nameAr}
                  className="w-full h-full rounded-full"
                />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-sm sm:text-base font-extrabold text-[#14171A] truncate">
                  {item.dish.nameAr}
                </h3>
                {item.addons.length > 0 && (
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    إضافات: {item.addons.map((a) => a.nameAr).join(' · ')}
                  </p>
                )}
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="tabular-nums text-sm font-extrabold text-[#2F8A16]">
                    {item.lineTotal.toLocaleString('en-US')} د.ع
                  </span>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    ({item.unitPrice.toLocaleString('en-US')} / قطعة)
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onRemoveItem(item.idx)}
                  aria-label="حذف الصنف"
                  className="w-7 h-7 rounded-full text-slate-400 hover:text-[#E11D48] hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <div className="inline-flex items-center gap-2 bg-[#F4F5F7] rounded-full p-1">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.idx, 1)}
                    aria-label="زيادة"
                    className="w-7 h-7 rounded-full bg-white shadow-sm flex items-center justify-center text-[#14171A] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                  <span className="tabular-nums text-xs font-extrabold min-w-[16px] text-center">
                    {item.entry.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.idx, -1)}
                    aria-label="إنقاص"
                    className="w-7 h-7 rounded-full bg-white shadow-sm flex items-center justify-center text-[#14171A] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Mode & Summary */}
        <div className="lg:col-span-5 bg-white rounded-[28px] p-5 sm:p-6 border border-slate-900/[0.06] shadow-[0_12px_32px_rgba(15,23,42,0.05)] space-y-5">
          <div>
            <div className="text-sm font-extrabold text-[#14171A] mb-3">طريقة استلام الطلب</div>
            <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-[#F4F5F7]">
              <button
                type="button"
                onClick={() => setOrderType('dinein')}
                className={`h-11 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  orderType === 'dinein'
                    ? 'bg-[#14171A] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#14171A]'
                }`}
              >
                <Utensils className="w-3.5 h-3.5" />
                <span>داخل الصالة</span>
              </button>
              <button
                type="button"
                onClick={() => setOrderType('takeaway')}
                className={`h-11 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  orderType === 'takeaway'
                    ? 'bg-[#14171A] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#14171A]'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>سفري</span>
              </button>
              <button
                type="button"
                onClick={() => setOrderType('delivery')}
                className={`h-11 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  orderType === 'delivery'
                    ? 'bg-[#14171A] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#14171A]'
                }`}
              >
                <Bike className="w-3.5 h-3.5" />
                <span>توصيل</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {orderType === 'dinein' && (
              <div>
                <label htmlFor="diwan-table" className="block text-xs font-bold text-slate-700 mb-1.5">
                  رقم الطاولة (اختياري)
                </label>
                <input
                  id="diwan-table"
                  type="text"
                  value={tableNo}
                  onChange={(e) => setTableNo(e.target.value)}
                  placeholder="مثال: طاولة 6 — التراس"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F8F9FB] border border-slate-200 text-sm focus:outline-none focus:border-[#2F8A16]"
                />
              </div>
            )}

            {orderType === 'takeaway' && (
              <div>
                <label htmlFor="diwan-pickup" className="block text-xs font-bold text-slate-700 mb-1.5">
                  الاسم أو وقت الاستلام (اختياري)
                </label>
                <input
                  id="diwan-pickup"
                  type="text"
                  value={pickupInfo}
                  onChange={(e) => setPickupInfo(e.target.value)}
                  placeholder="مثال: محمد — بعد 20 دقيقة"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F8F9FB] border border-slate-200 text-sm focus:outline-none focus:border-[#2F8A16]"
                />
              </div>
            )}

            {orderType === 'delivery' && (
              <>
                <div>
                  <label htmlFor="diwan-phone" className="block text-xs font-bold text-slate-700 mb-1.5">
                    رقم الهاتف <span className="text-[#E11D48]">*</span>
                  </label>
                  <input
                    id="diwan-phone"
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setPhoneError('');
                    }}
                    placeholder="077XXXXXXXX"
                    className={`w-full h-11 px-3.5 rounded-xl bg-[#F8F9FB] border text-sm focus:outline-none ${
                      phoneError ? 'border-[#E11D48]' : 'border-slate-200 focus:border-[#2F8A16]'
                    }`}
                  />
                  {phoneError && <p className="text-xs text-[#E11D48] mt-1">{phoneError}</p>}
                </div>

                <div>
                  <label htmlFor="diwan-address" className="block text-xs font-bold text-slate-700 mb-1.5">
                    عنوان التوصيل <span className="text-[#E11D48]">*</span>
                  </label>
                  <input
                    id="diwan-address"
                    type="text"
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      setAddressError('');
                    }}
                    placeholder="المنطقة، الشارع، أقرب نقطة دالة"
                    className={`w-full h-11 px-3.5 rounded-xl bg-[#F8F9FB] border text-sm focus:outline-none ${
                      addressError ? 'border-[#E11D48]' : 'border-slate-200 focus:border-[#2F8A16]'
                    }`}
                  />
                  {addressError && <p className="text-xs text-[#E11D48] mt-1">{addressError}</p>}
                </div>
              </>
            )}

            <div>
              <label htmlFor="diwan-notes" className="block text-xs font-bold text-slate-700 mb-1.5">
                ملاحظات الشيف (اختياري)
              </label>
              <textarea
                id="diwan-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="درجة الاستواء، حساسية مكونات، صوص إضافي..."
                className="w-full p-3 rounded-xl bg-[#F8F9FB] border border-slate-200 text-sm focus:outline-none focus:border-[#2F8A16]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-2 text-sm">
            <div className="flex items-center justify-between text-slate-600">
              <span>مجموع الأصناف</span>
              <span className="tabular-nums font-bold text-[#14171A]">
                {subtotal.toLocaleString('en-US')} د.ع
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>أجور التوصيل</span>
              <span className="tabular-nums font-bold text-[#14171A]">
                {deliveryFee > 0 ? `${deliveryFee.toLocaleString('en-US')} د.ع` : 'مجاني'}
              </span>
            </div>
            <div className="flex items-center justify-between pt-2.5 border-t border-dashed border-slate-200 text-base font-extrabold text-[#14171A]">
              <span>الإجمالي النهائي</span>
              <span className="tabular-nums text-lg text-[#2F8A16]">
                {grandTotal.toLocaleString('en-US')} د.ع
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSubmitWhatsApp}
            className="w-full h-12 rounded-full bg-[#2F8A16] hover:bg-[#257110] text-white font-bold text-sm inline-flex items-center justify-center gap-2.5 shadow-[0_10px_24px_rgba(47,138,22,0.28)] active:scale-[0.98] transition-all cursor-pointer"
          >
            <MessageCircle className="w-5 h-5" />
            <span>إتمام الطلب عبر واتساب</span>
          </button>
        </div>
      </div>
    </section>
  );
};
