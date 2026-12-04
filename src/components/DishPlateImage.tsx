import React, { useState } from 'react';
import { Utensils } from 'lucide-react';

interface DishPlateImageProps {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
}

export const DishPlateImage: React.FC<DishPlateImageProps> = ({
  src,
  alt,
  className = '',
  eager = false
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-500 p-3 text-center select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <Utensils className="w-6 h-6 mb-1 opacity-70" />
        <span className="text-[11px] font-semibold line-clamp-2 leading-tight">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover select-none ${className}`}
    />
  );
};
