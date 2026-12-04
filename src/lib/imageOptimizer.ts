export interface OptimizedImageResult {
  blob: Blob;
  mimeType: string;
  width: number;
  height: number;
}

export async function compressImageToWebP(
  file: File,
  maxDimension = 800,
  quality = 0.84
): Promise<OptimizedImageResult> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('تعذر قراءة ملف الصورة'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const width = Math.max(1, Math.round((img.naturalWidth || maxDimension) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || maxDimension) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { blob: file, mimeType: file.type || 'image/webp', width, height };
    }

    ctx.drawImage(img, 0, 0, width, height);

    const webpBlob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), 'image/webp', quality);
    });

    if (webpBlob && webpBlob.size > 0 && webpBlob.type === 'image/webp') {
      return { blob: webpBlob, mimeType: 'image/webp', width, height };
    }

    const fallbackBlob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.85);
    });
    if (fallbackBlob && fallbackBlob.size > 0) {
      return { blob: fallbackBlob, mimeType: fallbackBlob.type, width, height };
    }

    return { blob: file, mimeType: file.type || 'image/jpeg', width, height };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
