import { describe, expect, it } from "vitest";
import { SAMPLE_SHOPS, directionsUrl, distanceKm, rankShops, shopsFromUsers, type Shop } from "./shops";
import type { User } from "./types";

const merchant = (phone: string, coords?: { lat: number; lng: number }): User => ({
  role: "middleman",
  firstName: "สมชาย",
  shopName: `ร้าน ${phone}`,
  phone,
  plan: "trial",
  createdAt: 0,
  ...(coords ? { shopCoords: coords } : {}),
});

describe("distanceKm", () => {
  it("is zero for the same point", () => {
    expect(distanceKm({ lat: 13.75, lng: 100.5 }, { lat: 13.75, lng: 100.5 })).toBe(0);
  });

  it("matches the known Bangkok–Chanthaburi distance (~210 km)", () => {
    const km = distanceKm({ lat: 13.7563, lng: 100.5018 }, { lat: 12.6112, lng: 102.1035 });
    expect(km).toBeGreaterThan(200);
    expect(km).toBeLessThan(220);
  });
});

describe("shopsFromUsers", () => {
  it("keeps only merchants with a pinned shop, once per phone", () => {
    const consumer: User = { role: "consumer", firstName: "ป้า", phone: "0811111111", plan: "consumer", createdAt: 0 };
    const pinned = merchant("081-222-2222", { lat: 13, lng: 100 });
    const shops = shopsFromUsers([consumer, merchant("0833333333"), pinned, { ...pinned }]);
    expect(shops).toHaveLength(1);
    expect(shops[0]).toMatchObject({ id: "shop-0812222222", name: "ร้าน 081-222-2222", lat: 13, lng: 100 });
  });
});

describe("rankShops", () => {
  const near: Shop = { id: "near", name: "ข", lat: 13.76, lng: 100.5 };
  const far: Shop = { id: "far", name: "ก", lat: 12.6, lng: 102.1 };
  const sample = SAMPLE_SHOPS[1];

  it("puts real shops before samples, nearest first", () => {
    const ranked = rankShops([sample, far, near], { lat: 13.75, lng: 100.5 });
    expect(ranked.map((s) => s.id)).toEqual(["near", "far", sample.id]);
    expect(ranked[0].km).toBeLessThan(2);
  });

  it("sorts by name with no distance when the viewer's location is unknown", () => {
    const ranked = rankShops([near, far], null);
    expect(ranked.map((s) => s.id)).toEqual(["far", "near"]);
    expect(ranked[0].km).toBeNull();
  });
});

describe("directionsUrl", () => {
  it("builds a Google Maps directions link", () => {
    expect(directionsUrl({ lat: 13.5, lng: 100.25 })).toBe(
      "https://www.google.com/maps/dir/?api=1&destination=13.500000,100.250000",
    );
  });
});
