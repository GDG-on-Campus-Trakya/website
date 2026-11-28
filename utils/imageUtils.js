export const IMAGE_PRESETS = {
  avatar: { maxWidth: 512, maxHeight: 512, maxSizeKB: 80, quality: 0.82 },
  poster: { maxWidth: 1600, maxHeight: 1600, maxSizeKB: 250, quality: 0.84 },
  social: { maxWidth: 1400, maxHeight: 1400, maxSizeKB: 250, quality: 0.82 },
  quiz: { maxWidth: 1000, maxHeight: 1000, maxSizeKB: 100, quality: 0.8 },
  poll: { maxWidth: 1200, maxHeight: 1200, maxSizeKB: 180, quality: 0.82 },
  ticket: { maxWidth: 1400, maxHeight: 1400, maxSizeKB: 250, quality: 0.82 },
  seoThumbnail: { width: 1200, height: 630, maxSizeKB: 150, quality: 0.82, format: 'image/jpeg' },
};

export const IMMUTABLE_CACHE_CONTROL = 'public, max-age=31536000, immutable';

const MIME_TO_EXT = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
};

let cachedWebpSupport = null;

function supportsWebpEncoding() {
  if (cachedWebpSupport !== null) return cachedWebpSupport;
  if (typeof document === 'undefined') return false;
  try {
    const testCanvas = document.createElement('canvas');
    testCanvas.width = 1;
    testCanvas.height = 1;
    cachedWebpSupport = testCanvas.toDataURL('image/webp').startsWith('data:image/webp');
  } catch {
    cachedWebpSupport = false;
  }
  return cachedWebpSupport;
}

export function resolveCompressionOptions(sizeOrOptions = 300, quality = 0.78) {
  if (typeof sizeOrOptions === 'string' && IMAGE_PRESETS[sizeOrOptions]) {
    return { ...IMAGE_PRESETS[sizeOrOptions] };
  }
  if (sizeOrOptions && typeof sizeOrOptions === 'object') {
    const preset =
      sizeOrOptions.preset && IMAGE_PRESETS[sizeOrOptions.preset]
        ? IMAGE_PRESETS[sizeOrOptions.preset]
        : {};
    return {
      maxWidth: 1400,
      maxHeight: 1400,
      maxSizeKB: 250,
      quality: 0.82,
      ...preset,
      ...sizeOrOptions,
    };
  }
  return {
    maxWidth: 1200,
    maxHeight: 1200,
    maxSizeKB: typeof sizeOrOptions === 'number' ? sizeOrOptions : 300,
    quality: typeof quality === 'number' ? quality : 0.78,
  };
}

export function extensionForMime(mimeType, fallbackName = 'image.jpg') {
  if (mimeType && MIME_TO_EXT[mimeType]) {
    return MIME_TO_EXT[mimeType];
  }
  const parts = String(fallbackName || '').split('.');
  return parts.length > 1 ? parts.pop().toLowerCase() : 'jpg';
}

function replaceExtension(fileName, ext) {
  const base = String(fileName || 'image').replace(/\.[^/.]+$/, '');
  return `${base}.${ext}`;
}

export const compressImage = (file, sizeOrOptions = 300, quality = 0.78) => {
  const options = resolveCompressionOptions(sizeOrOptions, quality);

  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    const cleanup = () => {
      try {
        URL.revokeObjectURL(objectUrl);
      } catch {
        // ignore
      }
    };

    img.onload = () => {
      cleanup();
      let { width, height } = img;
      const maxWidth = options.maxWidth || 1400;
      const maxHeight = options.maxHeight || 1400;
      const maxSizeKB = options.maxSizeKB || 250;

      const ratio = Math.min(maxWidth / width, maxHeight / height);
      if (ratio < 1) {
        width = Math.max(1, Math.round(width * ratio));
        height = Math.max(1, Math.round(height * ratio));
      }

      canvas.width = width;
      canvas.height = height;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      let hasTransparency = false;
      if (file.type === 'image/png' || file.type === 'image/webp') {
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        try {
          const data = ctx.getImageData(0, 0, width, height).data;
          for (let i = 3; i < data.length; i += 4) {
            if (data[i] < 255) {
              hasTransparency = true;
              break;
            }
          }
        } catch {
          hasTransparency = false;
        }
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
      }

      // Prefer WebP when supported (25-35% smaller and preserves alpha cleanly).
      // Otherwise use PNG for transparent assets and JPEG (white-backed) for opaque photos.
      let outputType = options.format;
      if (!outputType) {
        if (supportsWebpEncoding()) {
          outputType = 'image/webp';
        } else if (hasTransparency) {
          outputType = 'image/png';
        } else {
          outputType = 'image/jpeg';
        }
      }

      if (outputType === 'image/jpeg' && !hasTransparency) {
        ctx.save();
        ctx.globalCompositeOperation = 'destination-over';
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }

      const ext = extensionForMime(outputType, file.name);
      const outputName = replaceExtension(file.name, ext);

      const encode = (currentQuality) => {
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Resim sıkıştırma başarısız oldu'));
              return;
            }

            const sizeKB = blob.size / 1024;
            if (
              sizeKB <= maxSizeKB ||
              currentQuality <= 0.25 ||
              outputType === 'image/png'
            ) {
              resolve(
                new File([blob], outputName, {
                  type: outputType,
                  lastModified: Date.now(),
                })
              );
            } else {
              encode(Number(Math.max(0.25, currentQuality - 0.12).toFixed(2)));
            }
          },
          outputType,
          currentQuality
        );
      };

      encode(options.quality || 0.82);
    };

    img.onerror = () => {
      cleanup();
      reject(new Error('Resim yüklenemedi'));
    };

    img.src = objectUrl;
  });
};

/**
 * Generates a compressed 1200x630 progressive-ready JPEG SEO/OpenGraph thumbnail.
 * Portrait posters are letterboxed on brand paper (#f7f4ec) so headlines aren't cropped.
 */
export const compressSeoThumbnail = (file) => {
  const { width: targetW, height: targetH, maxSizeKB, quality } = IMAGE_PRESETS.seoThumbnail;

  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    const cleanup = () => {
      try {
        URL.revokeObjectURL(objectUrl);
      } catch {
        // ignore
      }
    };

    img.onload = () => {
      cleanup();
      canvas.width = targetW;
      canvas.height = targetH;

      ctx.fillStyle = '#f7f4ec';
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      const isPortrait = img.height > img.width * 1.05;
      if (isPortrait) {
        const scale = Math.min(targetW / img.width, targetH / img.height);
        const drawW = Math.round(img.width * scale);
        const drawH = Math.round(img.height * scale);
        ctx.drawImage(img, Math.round((targetW - drawW) / 2), Math.round((targetH - drawH) / 2), drawW, drawH);
      } else {
        const scale = Math.max(targetW / img.width, targetH / img.height);
        const drawW = Math.round(img.width * scale);
        const drawH = Math.round(img.height * scale);
        ctx.drawImage(img, Math.round((targetW - drawW) / 2), Math.round((targetH - drawH) / 2), drawW, drawH);
      }

      const outputName = replaceExtension(file.name, 'og.jpg');
      const encode = (q) => {
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('SEO küçük resim sıkıştırma başarısız oldu'));
              return;
            }
            if (blob.size / 1024 <= maxSizeKB || q <= 0.35) {
              resolve(
                new File([blob], outputName, {
                  type: 'image/jpeg',
                  lastModified: Date.now(),
                })
              );
            } else {
              encode(Number(Math.max(0.35, q - 0.1).toFixed(2)));
            }
          },
          'image/jpeg',
          q
        );
      };
      encode(quality);
    };

    img.onerror = () => {
      cleanup();
      reject(new Error('Resim yüklenemedi'));
    };

    img.src = objectUrl;
  });
};

export const validateImageFile = (file, returnObject = false) => {
  const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
  const maxSizeMB = 10;

  if (!validTypes.includes(file.type)) {
    const error = 'Sadece JPEG, PNG ve WebP formatları desteklenir.';
    if (returnObject) {
      return { valid: false, error };
    }
    throw new Error(error);
  }

  if (file.size > maxSizeMB * 1024 * 1024) {
    const error = `Dosya boyutu ${maxSizeMB}MB'dan küçük olmalıdır.`;
    if (returnObject) {
      return { valid: false, error };
    }
    throw new Error(error);
  }

  return returnObject ? { valid: true } : true;
};

export const generateFileName = (originalName, prefix = '', mimeType = '') => {
  const timestamp = Date.now();
  const randomId = Math.random().toString(36).substring(2, 8);
  const extension = extensionForMime(mimeType, originalName);
  return `${prefix}${timestamp}_${randomId}.${extension}`;
};

// Alias for imageCompression.js compatibility
export const uploadCompressedImage = async (blob, path) => {
  const { ref, uploadBytes, getDownloadURL } = await import('firebase/storage');
  const { storage } = await import('../lib/firebase/storage');

  const storageRef = ref(storage, path);
  const snapshot = await uploadBytes(storageRef, blob, {
    contentType: blob?.type || 'image/webp',
    cacheControl: IMMUTABLE_CACHE_CONTROL,
  });
  const downloadURL = await getDownloadURL(snapshot.ref);

  return downloadURL;
};
