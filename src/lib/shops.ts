import { loadAccounts } from "./storage";
import type { LatLng, User } from "./types";

/** A durian shop that can be shown on the map. */
export interface Shop {
  id: string;
  name: string;
  owner?: string;
  phone?: string;
  address?: string;
  photo?: string;
  lat: number;
  lng: number;
  /** Demo shop shipped with the app, not a real registered merchant. */
  sample?: boolean;
}

export interface ShopWithDistance extends Shop {
  /** Kilometres from the viewer, or null when their location is unknown. */
  km: number | null;
}

/** Centre of Thailand-ish, used before we know where anyone is. */
export const THAILAND_CENTER: LatLng = { lat: 13.2, lng: 101.0 };

/**
 * Demo shops so the map isn't empty before real merchants pin their shops.
 * Placed at well-known durian trading areas; names say they're samples and
 * there are deliberately no phone numbers.
 */
export const SAMPLE_SHOPS: Shop[] = [
  { id: "sample-talad-thai", name: "ร้านตัวอย่าง · ตลาดไท", address: "ตลาดไท ปทุมธานี", lat: 14.0796, lng: 100.6205, sample: true },
  { id: "sample-or-tor-kor", name: "ร้านตัวอย่าง · อ.ต.ก.", address: "ตลาด อ.ต.ก. จตุจักร กรุงเทพฯ", lat: 13.7986, lng: 100.5486, sample: true },
  { id: "sample-chanthaburi", name: "ร้านตัวอย่าง · จันทบุรี", address: "อ.เมือง จ.จันทบุรี", lat: 12.6112, lng: 102.1035, sample: true },
  { id: "sample-rayong", name: "ร้านตัวอย่าง · ระยอง", address: "อ.แกลง จ.ระยอง", lat: 12.7797, lng: 101.6526, sample: true },
  { id: "sample-nonthaburi", name: "ร้านตัวอย่าง · นนทบุรี", address: "อ.เมือง จ.นนทบุรี", lat: 13.8621, lng: 100.5144, sample: true },
  { id: "sample-chumphon", name: "ร้านตัวอย่าง · ชุมพร", address: "อ.หลังสวน จ.ชุมพร", lat: 9.9447, lng: 99.0716, sample: true },
];

/** Great-circle distance in kilometres (haversine). */
export function distanceKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Registered merchants who have pinned their shop. */
export function shopsFromUsers(users: User[]): Shop[] {
  const seen = new Set<string>();
  const shops: Shop[] = [];
  for (const u of users) {
    if (u.role !== "middleman" || !u.shopCoords) continue;
    const id = `shop-${u.phone.replace(/\D/g, "")}`;
    if (seen.has(id)) continue;
    seen.add(id);
    shops.push({
      id,
      name: u.shopName || u.firstName,
      owner: [u.firstName, u.lastName].filter(Boolean).join(" "),
      phone: u.phone,
      address: u.shopLocation,
      photo: u.shopPhoto,
      lat: u.shopCoords.lat,
      lng: u.shopCoords.lng,
    });
  }
  return shops;
}

/** Real shops first (nearest first when we know where the viewer is), then samples. */
export function rankShops(shops: Shop[], origin: LatLng | null): ShopWithDistance[] {
  const withKm = shops.map((s) => ({ ...s, km: origin ? distanceKm(origin, s) : null }));
  return withKm.sort((a, b) => {
    if (!!a.sample !== !!b.sample) return a.sample ? 1 : -1;
    if (a.km !== null && b.km !== null) return a.km - b.km;
    return a.name.localeCompare(b.name, "th");
  });
}

/**
 * Every shop to show. Until a shared backend is connected this is the merchants
 * registered on this device (plus the signed-in one) and the sample shops.
 */
export function listShops(current: User | null): Shop[] {
  const users = current ? [current, ...loadAccounts()] : loadAccounts();
  return [...shopsFromUsers(users), ...SAMPLE_SHOPS];
}

/** Turn-by-turn directions in the phone's maps app (Google Maps universal link). */
export function directionsUrl(to: LatLng): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${to.lat.toFixed(6)},${to.lng.toFixed(6)}`;
}
