import { useCallback, useState } from "react";
import type { LatLng } from "../lib/types";

export type GeoStatus = "idle" | "locating" | "ok" | "denied" | "unavailable";

/** i18n key explaining why there's no position, or null when nothing went wrong. */
export function geoProblemKey(status: GeoStatus): string | null {
  return status === "denied" ? "shops.denied" : status === "unavailable" ? "shops.unavailable" : null;
}

/**
 * Asks for the device position only when `locate()` is called (a user tap),
 * never on mount. The position is kept in memory only, never stored.
 */
export function useGeolocation() {
  const [pos, setPos] = useState<LatLng | null>(null);
  const [status, setStatus] = useState<GeoStatus>("idle");

  const locate = useCallback(() => {
    // Geolocation only works on HTTPS or localhost; a LAN http:// link can't use it.
    if (!window.isSecureContext || !("geolocation" in navigator)) {
      setStatus("unavailable");
      return;
    }
    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setPos({ lat: p.coords.latitude, lng: p.coords.longitude });
        setStatus("ok");
      },
      (err) => setStatus(err.code === err.PERMISSION_DENIED ? "denied" : "unavailable"),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  }, []);

  return { pos, status, locate };
}
