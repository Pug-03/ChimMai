import { useEffect, useState } from "react";
import type { LatLng } from "../lib/types";
import { GOOGLE_MAPS_KEY, googleAuthFailed, onGoogleAuthFailure } from "../lib/googleMaps";
import GoogleMap from "./GoogleMap";
import LeafletMap from "./LeafletMap";

export interface MapPinData extends LatLng {
  id: string;
  label: string;
  sample?: boolean;
}

export interface MapProps {
  center: LatLng;
  zoom?: number;
  /** Browse mode: shop pins; tapping one calls onSelect. */
  pins?: MapPinData[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  /** Blue "you are here" dot. */
  me?: LatLng | null;
  /** Pick mode: one draggable pin; tapping the map moves it there. */
  pick?: LatLng | null;
  onPick?: (p: LatLng) => void;
  /** Accessible name for the map region. */
  label: string;
  className?: string;
  /** Pixels covered at the bottom (e.g. by a sheet); centring keeps the point above it. */
  bottomInset?: number;
}

/**
 * Google Maps when VITE_GOOGLE_MAPS_API_KEY is set and works; otherwise (no key,
 * bad key, offline) a free Leaflet map so the feature never breaks.
 */
export default function ShopMap(props: MapProps) {
  const [google, setGoogle] = useState(() => !!GOOGLE_MAPS_KEY && !googleAuthFailed());
  useEffect(() => onGoogleAuthFailure(() => setGoogle(false)), []);
  return google ? <GoogleMap {...props} onFail={() => setGoogle(false)} /> : <LeafletMap {...props} />;
}
