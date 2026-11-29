import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { clusterPins } from "../lib/clusterPins";
import "leaflet/dist/leaflet.css";
import type { MapProps } from "./ShopMap";

const pinIcon = (kind: "shop" | "sample" | "selected" | "mine") =>
  L.divIcon({
    className: "",
    html: `<span class="ds-pin ds-pin--${kind}" aria-hidden="true"></span>`,
    iconSize: [36, 36],
    // Rotated 45°, the pin's tip sits 18·√2 ≈ 25px below its centre.
    iconAnchor: [18, 43],
  });

const meIcon = L.divIcon({
  className: "",
  html: '<span class="ds-me" aria-hidden="true"></span>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

/** Key-less fallback map: Leaflet + OpenStreetMap tiles. */
export default function LeafletMap({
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
}: MapProps) {
  const insetRef = useRef(bottomInset);
  insetRef.current = bottomInset;
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const onPickRef = useRef(onPick);
  onPickRef.current = onPick;
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  // Create the map once.
  useEffect(() => {
    if (!el.current) return;
    const m = L.map(el.current, { zoomControl: false, attributionControl: true }).setView(
      [center.lat, center.lng],
      zoom,
    );
    L.control.zoom({ position: "topright" }).addTo(m);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(m);
    m.on("click", (e: L.LeafletMouseEvent) => onPickRef.current?.({ lat: e.latlng.lat, lng: e.latlng.lng }));
    layer.current = L.layerGroup().addTo(m);
    map.current = m;
    // The container may still be settling its flex size on first paint.
    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(el.current);
    return () => {
      ro.disconnect();
      m.remove();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Follow the requested centre (e.g. after "use my location" or selecting a shop).
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    // Aim below the point by half the covered strip so it lands in the visible part.
    const target = m.unproject(m.project([center.lat, center.lng], zoom).add([0, insetRef.current / 2]), zoom);
    m.setView(target, zoom, { animate: true });
  }, [center.lat, center.lng, zoom]);

  // Redraw markers. Shop pins that would overlap at this zoom merge into one
  // count bubble; tapping it zooms in to split them.
  const [zoomTick, setZoomTick] = useState(0);
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const bump = () => setZoomTick((n) => n + 1);
    m.on("zoomend", bump);
    return () => {
      m.off("zoomend", bump);
    };
  }, []);

  useEffect(() => {
    const g = layer.current;
    const m = map.current;
    if (!g || !m) return;
    g.clearLayers();
    const projected = pins.map((p) => {
      const pt = m.latLngToLayerPoint([p.lat, p.lng]);
      return { x: pt.x, y: pt.y, item: p };
    });
    for (const c of clusterPins(projected, 44)) {
      const selectedInside = c.items.some((p) => p.id === selectedId);
      if (c.items.length === 1 || selectedInside) {
        for (const p of c.items) {
          const kind = p.id === selectedId ? "selected" : p.sample ? "sample" : "shop";
          L.marker([p.lat, p.lng], { icon: pinIcon(kind), title: p.label, alt: p.label, keyboard: true })
            .on("click", () => onSelectRef.current?.(p.id))
            .addTo(g);
        }
        continue;
      }
      const bounds = L.latLngBounds(c.items.map((p) => [p.lat, p.lng] as [number, number]));
      L.marker(m.layerPointToLatLng([c.x, c.y]), {
        icon: L.divIcon({
          className: "",
          html: `<span class="ds-cluster" aria-hidden="true">${c.items.length}</span>`,
          iconSize: [48, 48],
          iconAnchor: [24, 24],
        }),
        title: c.items.map((p) => p.label).join(", "),
        keyboard: true,
      })
        .on("click", () => m.fitBounds(bounds.pad(0.5), { maxZoom: 15 }))
        .addTo(g);
    }
    if (me) L.marker([me.lat, me.lng], { icon: meIcon, interactive: false }).addTo(g);
    if (pick) {
      L.marker([pick.lat, pick.lng], { icon: pinIcon("mine"), draggable: true, title: label })
        .on("dragend", (e) => {
          const ll = (e.target as L.Marker).getLatLng();
          onPickRef.current?.({ lat: ll.lat, lng: ll.lng });
        })
        .addTo(g);
    }
  }, [pins, selectedId, me, pick, label, zoomTick]);

  return (
    <div
      ref={el}
      role="region"
      aria-label={label}
      className={`isolate z-0 overflow-hidden ${className}`}
    />
  );
}
