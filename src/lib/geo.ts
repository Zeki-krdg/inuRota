import { Linking } from 'react-native';

import { Coords } from '@/types/Report';

export type OfficeStatus = 'open' | 'lunch' | 'closed';

// Iki koordinat arasi kus ucusu mesafe (metre) - Haversine formulu
export function distanceMeters(a: Coords, b: Coords): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map((x) => parseInt(x, 10));
  return (h || 0) * 60 + (m || 0);
}

// Banka subesi (09:00-17:30) icin 12:30-13:30, universite birimleri icin 12:00-13:00 ogle arasi.
export function getLunchRange(opensAt: string, closesAt: string): string {
  if (opensAt === '09:00' && closesAt === '17:30') {
    return '12:30 - 13:30';
  }
  return '12:00 - 13:00';
}

// Hafta sonu kapali; hafta ici mesai saatleri icinde ogle arasi (12:00-13:00 / 12:30-13:30) kontrol edilir.
export function getOfficeStatus(
  opensAt: string,
  closesAt: string,
  now: Date = new Date()
): OfficeStatus {
  const day = now.getDay();
  if (day === 0 || day === 6) return 'closed';

  const minutes = now.getHours() * 60 + now.getMinutes();
  const openMin = toMinutes(opensAt);
  const closeMin = toMinutes(closesAt);

  if (minutes < openMin || minutes >= closeMin) {
    return 'closed';
  }

  const isBank = opensAt === '09:00' && closesAt === '17:30';
  const lunchStart = isBank ? 12 * 60 + 30 : 12 * 60;
  const lunchEnd = isBank ? 13 * 60 + 30 : 13 * 60;

  if (minutes >= lunchStart && minutes < lunchEnd) {
    return 'lunch';
  }
  return 'open';
}

export function isOpenNow(opensAt: string, closesAt: string, now: Date = new Date()): boolean {
  return getOfficeStatus(opensAt, closesAt, now) === 'open';
}

// Telefonun harita uygulamasinda yuruyus yol tarifi acar.
// origin verilmezse Google Maps cihazin konumunu kendisi kullanir.
export async function openDirections(destination: Coords, origin?: Coords | null): Promise<void> {
  const dest = `${destination.latitude},${destination.longitude}`;
  let url = `https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=walking`;
  if (origin) {
    url += `&origin=${origin.latitude},${origin.longitude}`;
  }
  await Linking.openURL(url);
}

export async function openOnMap(target: Coords): Promise<void> {
  await Linking.openURL(
    `https://www.google.com/maps/search/?api=1&query=${target.latitude},${target.longitude}`
  );
}

export async function callPhone(phone: string): Promise<void> {
  const digits = phone.replace(/[^\d+]/g, '');
  if (digits.length === 0) return;
  await Linking.openURL(`tel:${digits}`);
}

export async function openExternalUrl(url: string): Promise<void> {
  await Linking.openURL(url);
}
