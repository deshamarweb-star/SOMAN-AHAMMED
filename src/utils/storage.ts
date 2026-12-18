import qrcode from 'qrcode-generator';
import {LetterheadData} from '../types/letterhead';

const DB_NAME = 'padmaker_app';
const STORE_NAME = 'state';
const DATA_KEY = 'letterhead_v1';
const FONT_KEY = 'custom_font_v1';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE_NAME)) {
        req.result.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadSavedLetterhead(): Promise<Partial<LetterheadData> | null> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(DATA_KEY);
      req.onsuccess = () => resolve((req.result as Partial<LetterheadData>) || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function saveLetterhead(data: LetterheadData): Promise<boolean> {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(data, DATA_KEY);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
      tx.onabort = () => resolve(false);
    });
  } catch {
    return false;
  }
}

export async function clearSavedLetterhead(): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(DATA_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore storage errors
  }
}

export async function saveCustomFont(dataUrl: string): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(dataUrl, FONT_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

export async function loadCustomFont(): Promise<string | null> {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(FONT_KEY);
      req.onsuccess = () => resolve((req.result as string) || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function trimWhiteMargins(url: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const w = (canvas.width = img.width);
      const h = (canvas.height = img.height);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(url);
        return;
      }
      ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, w, h).data;
      let left = w;
      let top = h;
      let right = -1;
      let bottom = -1;
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const k = (j * w + i) * 4;
          if (d[k + 3] > 20 && (d[k] < 238 || d[k + 1] < 238 || d[k + 2] < 238)) {
            if (i < left) left = i;
            if (i > right) right = i;
            if (j < top) top = j;
            if (j > bottom) bottom = j;
          }
        }
      }
      if (right < 0) {
        resolve(url);
        return;
      }
      const out = document.createElement('canvas');
      out.width = right - left + 1;
      out.height = bottom - top + 1;
      const outCtx = out.getContext('2d');
      if (!outCtx) {
        resolve(url);
        return;
      }
      outCtx.drawImage(canvas, left, top, out.width, out.height, 0, 0, out.width, out.height);
      resolve(out.toDataURL('image/png'));
    };
    img.onerror = () => resolve(url);
    img.src = url;
  });
}

export function renderCircularWatermark(
  url: string,
  opacityPercent: number
): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1000;
      canvas.height = 1000;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(null);
        return;
      }
      const minSide = Math.min(img.width, img.height);
      ctx.beginPath();
      ctx.arc(500, 500, 500, 0, Math.PI * 2);
      ctx.clip();
      ctx.globalAlpha = Math.max(0, Math.min(1, opacityPercent / 100));
      ctx.drawImage(
        img,
        (img.width - minSide) / 2,
        (img.height - minSide) / 2,
        minSide,
        minSide,
        0,
        0,
        1000,
        1000
      );
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export function generateQrDataUrl(text: string): string | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  try {
    qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
    const qr = qrcode(0, 'M');
    qr.addData(trimmed);
    qr.make();
    return qr.createDataURL(10, 0);
  } catch {
    return null;
  }
}

export function formatPhoneLine(rawPhone: string): string {
  const cleaned = rawPhone.replace(/^[^+0-9০-৯(]+/, '').trim();
  return cleaned ? `📞 Phone: ${cleaned}` : '';
}

export function injectCustomFontFace(dataUrl: string): Promise<boolean> {
  return new Promise((resolve) => {
    const styleId = 'custom-sutonny-font';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `@font-face { font-family: 'SutonnyOMJ'; src: url(${dataUrl}); }`;
    document.fonts
      .load("20px 'SutonnyOMJ'", 'ক')
      .then(() => resolve(true))
      .catch(() => resolve(false));
  });
}
