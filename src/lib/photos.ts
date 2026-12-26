import { PHOTO_BUCKET, supabase } from '@/lib/supabase';

const BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const BASE64_LOOKUP = new Uint8Array(256);
for (let i = 0; i < BASE64_CHARS.length; i += 1) {
  BASE64_LOOKUP[BASE64_CHARS.charCodeAt(i)] = i;
}

// Base64 metnini Supabase Storage'in Android/iOS'ta eksiksiz kabul ettigi ArrayBuffer'a cevirir.
function base64ToArrayBuffer(input: string): ArrayBuffer {
  const clean = input.replace(/^data:[^;]+;base64,/, '').replace(/[^A-Za-z0-9+/=]/g, '');
  const len = clean.length;
  if (len === 0) {
    return new ArrayBuffer(0);
  }

  let padding = 0;
  if (len >= 2 && clean[len - 2] === '=') padding = 2;
  else if (len >= 1 && clean[len - 1] === '=') padding = 1;

  const byteLength = Math.floor((len * 3) / 4) - padding;
  const bytes = new Uint8Array(byteLength);

  let p = 0;
  for (let i = 0; i < len; i += 4) {
    const a = BASE64_LOOKUP[clean.charCodeAt(i)];
    const b = BASE64_LOOKUP[clean.charCodeAt(i + 1)];
    const c = BASE64_LOOKUP[clean.charCodeAt(i + 2)];
    const d = BASE64_LOOKUP[clean.charCodeAt(i + 3)];

    if (p < byteLength) bytes[p++] = (a << 2) | (b >> 4);
    if (p < byteLength) bytes[p++] = ((b & 15) << 4) | (c >> 2);
    if (p < byteLength) bytes[p++] = ((c & 3) << 6) | d;
  }

  return bytes.buffer;
}

// Yedek okuma: base64 gelmezse XHR ile yerel dosyayi ArrayBuffer olarak okur.
function readLocalUriAsArrayBuffer(uri: string): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.onload = () => {
      if (xhr.response instanceof ArrayBuffer) {
        resolve(xhr.response);
      } else {
        reject(new Error('Görsel verisi okunamadı.'));
      }
    };
    xhr.onerror = () => reject(new Error('Yerel görsel okunamadı.'));
    xhr.responseType = 'arraybuffer';
    xhr.open('GET', uri, true);
    xhr.send(null);
  });
}

async function uploadToBucket(
  path: string,
  localUri: string,
  base64?: string | null
): Promise<string> {
  const rawExt = localUri.split('?')[0].split('.').pop()?.toLowerCase() ?? 'jpg';
  const ext = ['jpg', 'jpeg', 'png', 'webp', 'heic'].includes(rawExt) ? rawExt : 'jpg';
  const contentType =
    ext === 'png'
      ? 'image/png'
      : ext === 'webp'
        ? 'image/webp'
        : ext === 'heic'
          ? 'image/heic'
          : 'image/jpeg';

  const arrayBuffer =
    base64 && base64.length > 0
      ? base64ToArrayBuffer(base64)
      : await readLocalUriAsArrayBuffer(localUri);

  if (arrayBuffer.byteLength === 0) {
    throw new Error('Görsel dosyası boş (0 bayt).');
  }

  const fullPath = `${path}.${ext}`;
  const { error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .upload(fullPath, arrayBuffer, { contentType, upsert: false });

  if (error) throw error;
  return fullPath;
}

// Cihazdaki gecici URI + base64 verisini Supabase Storage'a yukler, dosya yolunu dondurur.
// URI'yi kaydetmek dosyayi kaydetmek degildir (Hafta 10); bu yuzden yuklenir.
export async function uploadReportPhoto(
  userId: string,
  localUri: string,
  base64?: string | null
): Promise<string> {
  // Klasor adi = kullanici id'si. Storage policy'si buna gore izin verir.
  return uploadToBucket(`${userId}/${Date.now()}`, localUri, base64);
}

// Profil fotografini kullanicinin kendi Storage klasorune yukler.
export async function uploadAvatarPhoto(
  userId: string,
  localUri: string,
  base64?: string | null
): Promise<string> {
  return uploadToBucket(`${userId}/avatar-${Date.now()}`, localUri, base64);
}

// Ozel bucket: gostermek icin 1 saatlik imzali adres alinir.
export async function getPhotoUrl(path: string): Promise<string | null> {
  const { data, error } = await supabase.storage.from(PHOTO_BUCKET).createSignedUrl(path, 60 * 60);
  if (error) return null;
  return data.signedUrl;
}

export async function deleteReportPhoto(path: string): Promise<void> {
  await supabase.storage.from(PHOTO_BUCKET).remove([path]);
}

// Yerel dosya mi (henuz yuklenmemis), yoksa Storage yolu mu?
export function isLocalUri(uri: string): boolean {
  return uri.startsWith('file:') || uri.startsWith('content:') || uri.startsWith('ph:') || uri.startsWith('blob:');
}
