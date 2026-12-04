import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallPrompt: React.FC = () => {
  const {
    isStandalone,
    isIosSafari,
    canPromptNatively,
    canShowInstallPrompt,
    promptInstall,
    dismissPrompt
  } = usePWAInstall();
  const [showIosGuide, setShowIosGuide] = useState(false);

  // Never show prompt when already launched in installed standalone mode
  if (isStandalone || !canShowInstallPrompt) {
    return null;
  }

  const handleInstallClick = async () => {
    const result = await promptInstall();
    if (result === 'ios-guide') {
      setShowIosGuide(true);
    }
  };

  return (
    <div
      className="fixed bottom-20 md:bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:w-[360px] z-40"
      role="region"
      aria-label="تثبيت تطبيق منيو ديوان"
    >
      <div className="bg-white rounded-[24px] p-3.5 shadow-[0_18px_46px_rgba(15,23,42,0.14)] border border-slate-900/[0.08] flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <img
            src="/pwa-192x192.png"
            alt="DIWAN"
            className="w-11 h-11 rounded-2xl shrink-0 shadow-sm"
          />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-extrabold text-[#14171A] truncate">
              تثبيت منيو DIWAN | ديوان
            </div>
            <div className="text-[11px] text-slate-500 truncate">
              وصول فوري وتصفح سريع دون إنترنت
            </div>
          </div>
          <button
            type="button"
            onClick={dismissPrompt}
            aria-label="إغلاق"
            className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {showIosGuide && isIosSafari && !canPromptNatively ? (
          <div className="rounded-2xl bg-[#F8F9FB] px-3 py-2.5 text-[11px] text-slate-600 flex items-center gap-2 border border-slate-200/70">
            <Share className="w-4 h-4 text-[#2F8A16] shrink-0" />
            <span>
              اضغط زر المشاركة <strong className="text-[#14171A]">Share</strong> ثم اختر{' '}
              <strong className="text-[#14171A]">إضافة إلى الشاشة الرئيسية</strong>.
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={dismissPrompt}
              className="px-3.5 py-2 rounded-full text-xs font-bold text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              لاحقاً
            </button>
            <button
              type="button"
              onClick={handleInstallClick}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2F8A16] hover:bg-[#257110] text-white text-xs font-bold shadow-sm cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{canPromptNatively ? 'تثبيت التطبيق' : 'طريقة التثبيت'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
