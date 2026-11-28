/// <reference types="google.maps" />
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { loadGoogleMaps } from "../lib/googleMaps";
import type { MapProps } from "./ShopMap";

/** A pin element; the wrapper is as tall as the rotated pin so its tip sits on the point. */
function pinElement(kind: "shop" | "sample" | "selected" | "mine") {
  const wrap = document.createElement("div");
  wrap.style.cssText = "width:36px;height:44px;position:relative";
  const pin = document.createElement("span");
  pin.className = `ds-pin ds-pin--${kind}`;
  pin.setAttribute("aria-hidden", "true");
  wrap.appendChild(pin);
  return wrap;
}

function meElement() {
  const el = document.createElement("span");
  el.className = "ds-me";
  el.style.transform = "translateY(50%)";
  return el;
}

/** Google Maps version of the shop map (used when an API key is configured). */
export default function GoogleMap({
  center,
  zoom = 12,
  pins = [],
  selectedId,
  onSelect,
  me,
  pick,
  onPick,
  label,
  className = "",
  bottomInset = 0,
  onFail,
}: MapProps & { onFail: () => void }) {
  const insetRef = useRef(bottomInset);
  insetRef.current = bottomInset;
  const { i18n } = useTranslation();
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<google.maps.Map | null>(null);
  const markers = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const onPickRef = useRef(onPick);
  onPickRef.current = onPick;
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const ready = useRef<(() => void) | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadGoogleMaps(i18n.language)
      .then((maps) => {
        if (cancelled || !el.current) return;
        const m = new maps.Map(el.current, {
          center,
          zoom,
          mapId: "DEMO_MAP_ID",
          disableDefaultUI: true,
          zoomControl: true,
          gestureHandling: "greedy",
          clickableIcons: false,
        });
        m.addListener("click", (e: google.maps.MapMouseEvent) => {
          if (e.latLng) onPickRef.current?.({ lat: e.latLng.lat(), lng: e.latLng.lng() });
        });
        map.current = m;
        ready.current?.();
      })
      .catch(onFail);
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const go = () => {
      map.current?.setZoom(zoom);
      map.current?.setCenter(center);
      // Shift so the point sits above the covered strip at the bottom.
      if (insetRef.current) map.current?.panBy(0, insetRef.current / 2);
    };
    if (map.current) go();
  }, [center.lat, center.lng, zoom]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const draw = () => {
      const m = map.current;
      if (!m) return;
      const { AdvancedMarkerElement } = google.maps.marker;
      markers.current.forEach((mk) => (mk.map = null));
      markers.current = [];
      for (const p of pins) {
        const kind = p.id === selectedId ? "selected" : p.sample ? "sample" : "shop";
        const mk = new AdvancedMarkerElement({ map: m, position: p, content: pinElement(kind), title: p.label });
        mk.addListener("click", () => onSelectRef.current?.(p.id));
        markers.current.push(mk);
      }
      if (me) markers.current.push(new AdvancedMarkerElement({ map: m, position: me, content: meElement() }));
      if (pick) {
        const mk = new AdvancedMarkerElement({
          map: m,
          position: pick,
          content: pinElement("mine"),
          title: label,
          gmpDraggable: true,
        });
        mk.addListener("dragend", () => {
          const p = mk.position as google.maps.LatLngLiteral | google.maps.LatLng | null;
          if (!p) return;
          const ll = p instanceof google.maps.LatLng ? { lat: p.lat(), lng: p.lng() } : p;
          onPickRef.current?.(ll);
        });
        markers.current.push(mk);
      }
    };
    if (map.current) draw();
    else ready.current = () => {
      draw();
      map.current?.setCenter(center);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pins, selectedId, me, pick, label]);

  return <div ref={el} role="region" aria-label={label} className={`isolate z-0 ${className}`} />;
}
