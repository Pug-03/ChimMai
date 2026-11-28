/// <reference types="google.maps" />

/** Google Maps API key from `.env` (VITE_GOOGLE_MAPS_API_KEY). Empty = use the free fallback map. */
export const GOOGLE_MAPS_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ?? "";

let loading: Promise<typeof google.maps> | null = null;
let authFailed = false;
const failListeners = new Set<() => void>();

/** Google calls this global when the key is invalid or not allowed for this site. */
(window as unknown as { gm_authFailure: () => void }).gm_authFailure = () => {
  authFailed = true;
  failListeners.forEach((fn) => fn());
};

export function googleAuthFailed() {
  return authFailed;
}

export function onGoogleAuthFailure(fn: () => void) {
  failListeners.add(fn);
  return () => {
    failListeners.delete(fn);
  };
}

/** Load the Maps JavaScript API once (with the marker library). */
export function loadGoogleMaps(lang: string): Promise<typeof google.maps> {
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const cb = "__dsGoogleMapsReady";
      (window as unknown as Record<string, () => void>)[cb] = () => resolve(google.maps);
      const s = document.createElement("script");
      const params = new URLSearchParams({
        key: GOOGLE_MAPS_KEY,
        v: "weekly",
        libraries: "marker",
        language: lang,
        region: "TH",
        loading: "async",
        callback: cb,
      });
      s.src = `https://maps.googleapis.com/maps/api/js?${params}`;
      s.async = true;
      s.onerror = () => {
        loading = null;
        reject(new Error("Google Maps failed to load"));
      };
      document.head.appendChild(s);
    });
  }
  return loading;
}
