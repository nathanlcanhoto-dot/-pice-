const PHOTO_DB_NAME = 'apice_photos_vault_v1';
const PHOTO_STORE_NAME = 'photos';
const MAX_PHOTO_BYTES = 300 * 1024; // 300KB

const objectUrlCache = new Map<string, string>();

function openPhotoDB(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(PHOTO_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(PHOTO_STORE_NAME)) {
          db.createObjectStore(PHOTO_STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function savePhotoBlob(photoId: string, blob: Blob): Promise<void> {
  const cached = objectUrlCache.get(photoId);
  if (cached) {
    URL.revokeObjectURL(cached);
    objectUrlCache.delete(photoId);
  }
  const db = await openPhotoDB();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(PHOTO_STORE_NAME, 'readwrite');
      tx.objectStore(PHOTO_STORE_NAME).put(blob, photoId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore IDB write error safely
  } finally {
    db.close();
  }
}

export async function getPhotoBlob(photoId: string): Promise<Blob | null> {
  const db = await openPhotoDB();
  if (!db) return null;
  try {
    return await new Promise<Blob | null>((resolve) => {
      const tx = db.transaction(PHOTO_STORE_NAME, 'readonly');
      const req = tx.objectStore(PHOTO_STORE_NAME).get(photoId);
      req.onsuccess = () => {
        const res = req.result;
        resolve(res instanceof Blob ? res : null);
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  } finally {
    db.close();
  }
}

export async function getPhotoObjectUrl(photoId: string): Promise<string | null> {
  const cached = objectUrlCache.get(photoId);
  if (cached) return cached;

  const blob = await getPhotoBlob(photoId);
  if (!blob) return null;

  const url = URL.createObjectURL(blob);
  objectUrlCache.set(photoId, url);
  return url;
}

export async function deletePhotoBlob(photoId: string): Promise<void> {
  const cached = objectUrlCache.get(photoId);
  if (cached) {
    URL.revokeObjectURL(cached);
    objectUrlCache.delete(photoId);
  }
  const db = await openPhotoDB();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(PHOTO_STORE_NAME, 'readwrite');
      tx.objectStore(PHOTO_STORE_NAME).delete(photoId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Safe fallback
  } finally {
    db.close();
  }
}

function canvasToJpegBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Falha ao comprimir imagem'));
      },
      'image/jpeg',
      quality
    );
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Comprime qualquer imagem (File ou DataURL) automaticamente para no máximo 300KB
 * mantendo qualidade nítida para armazenar centenas de fotos em IndexedDB offline.
 */
export async function compressImageToMax300KB(
  input: File | string
): Promise<Blob> {
  const tempUrl = typeof input === 'string' ? input : URL.createObjectURL(input);
  try {
    const img = await loadImageElement(tempUrl);
    let maxDim = 1080;
    const qualities = [0.82, 0.72, 0.62, 0.5, 0.38];

    for (let pass = 0; pass < 3; pass++) {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height, 1));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) break;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      for (const q of qualities) {
        const blob = await canvasToJpegBlob(canvas, q);
        if (blob.size <= MAX_PHOTO_BYTES) {
          return blob;
        }
      }
      maxDim = Math.round(maxDim * 0.72);
    }

    // Final fallback at compact resolution
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 560 / Math.max(img.width, img.height, 1));
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return await canvasToJpegBlob(canvas, 0.35);
    }
    throw new Error('Canvas indisponível');
  } finally {
    if (typeof input !== 'string') {
      URL.revokeObjectURL(tempUrl);
    }
  }
}
