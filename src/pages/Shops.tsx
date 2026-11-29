import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useNavigate } from "react-router-dom";
import { LocateFixed, MapPinned, Navigation, Phone } from "lucide-react";
import { useTranslation } from "react-i18next";
import BottomNav from "../components/BottomNav";
import ShopMap from "../components/ShopMap";
import { PageHeader, PhoneShell } from "../components/ui";
import { useApp } from "../context/AppContext";
import { geoProblemKey, useGeolocation } from "../hooks/useGeolocation";
import {
  THAILAND_CENTER,
  directionsUrl,
  listShops,
  rankShops,
  type ShopWithDistance,
} from "../lib/shops";

/** Sheet resting heights as a share of the map area (like the Google Maps app). */
const SNAPS = { peek: 0.3, half: 0.55, full: 0.94 } as const;
type Snap = keyof typeof SNAPS;

/** Customers find durian shops near them; the list is a sheet you swipe up/down over the map. */
export default function Shops() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useApp();
  const geo = useGeolocation();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [snap, setSnap] = useState<Snap>("half");
  const [dragH, setDragH] = useState<number | null>(null);
  const area = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    startY: number;
    startH: number;
    moved: boolean;
  } | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  // Map-area height drives the sheet's snap heights; follow it on resize/rotate.
  const [areaPx, setAreaPx] = useState(0);
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setAreaPx(el.clientHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const shops = useMemo(
    () => rankShops(listShops(user), geo.pos),
    [user, geo.pos],
  );
  const selected = shops.find((s) => s.id === selectedId) ?? null;
  const needsPin = user?.role === "middleman" && !user?.shopCoords;

  const firstReal = shops.find((s) => !s.sample);
  const hasRealShops = !!firstReal;
  const center = selected ?? geo.pos ?? firstReal ?? THAILAND_CENTER;
  const zoom = selected ? 15 : geo.pos ? 12 : firstReal ? 11 : 6;

  const geoProblem = geoProblemKey(geo.status);
  const geoMessage = geoProblem ? t(geoProblem) : null;

  // --- Sheet dragging -------------------------------------------------------
  const areaH = () => area.current?.clientHeight || areaPx || 600;
  function onDown(e: ReactPointerEvent) {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = {
      startY: e.clientY,
      startH: SNAPS[snap] * areaH(),
      moved: false,
    };
  }
  function onMove(e: ReactPointerEvent) {
    const d = drag.current;
    if (!d) return;
    const dy = e.clientY - d.startY;
    if (Math.abs(dy) > 4) d.moved = true;
    const h = Math.min(SNAPS.full * areaH(), Math.max(96, d.startH - dy));
    setDragH(h);
  }
  function onUp() {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (!d.moved) {
      // A tap on the handle steps through the sizes.
      setSnap(snap === "peek" ? "half" : snap === "half" ? "full" : "peek");
    } else if (dragH !== null) {
      const ratio = dragH / areaH();
      const nearest = (Object.keys(SNAPS) as Snap[]).reduce((a, b) =>
        Math.abs(SNAPS[b] - ratio) < Math.abs(SNAPS[a] - ratio) ? b : a,
      );
      setSnap(nearest);
    }
    setDragH(null);
  }

  function selectFromMap(id: string) {
    setSelectedId(id);
    setSnap("peek");
    listRef.current?.scrollTo({ top: 0 });
  }

  // Selected shop goes first so it's what the peeking sheet shows.
  const ordered = selected
    ? [selected, ...shops.filter((s) => s.id !== selected.id)]
    : shops;
  const sheetHeight = dragH ?? SNAPS[snap] * (areaPx || 600);

  return (
    <PhoneShell>
      <PageHeader title={t("shops.title")} icon={<MapPinned size={24} />} />

      <div ref={area} className="ds-full relative min-h-0 flex-1 overflow-hidden">
        <ShopMap
          label={t("shops.mapLabel")}
          center={center}
          zoom={zoom}
          pins={shops.map((s) => ({
            id: s.id,
            lat: s.lat,
            lng: s.lng,
            label: s.name,
            sample: s.sample,
          }))}
          selectedId={selectedId}
          onSelect={selectFromMap}
          me={geo.pos}
          bottomInset={sheetHeight}
          className="absolute inset-0"
        />

        <section
          aria-label={t("shops.title")}
          className={`absolute inset-x-0 bottom-0 z-[600] mx-auto flex max-w-[40rem] flex-col rounded-t-3xl bg-cream shadow-[0_-6px_24px_rgba(54,31,12,0.22)] ${
            dragH === null ? "transition-[height] duration-300 ease-out" : ""
          }`}
          style={{ height: sheetHeight }}
        >
          {/* Floating "near me" button rides on top of the sheet. */}
          <button
            type="button"
            onClick={geo.locate}
            disabled={geo.status === "locating"}
            hidden={snap === "full" && dragH === null}
            className="absolute -top-16 right-3 inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-full bg-white px-4 text-lg font-bold text-leaf-800 shadow-lg ring-2 ring-leaf-500 active:bg-leaf-50 disabled:opacity-60"
          >
            <LocateFixed size={22} />
            {geo.status === "locating"
              ? t("shops.locating")
              : t("shops.locate")}
          </button>

          {/* Drag handle: swipe up/down, or tap to change size. */}
          <div
            role="button"
            tabIndex={0}
            aria-label={t("shops.sheetHandle")}
            aria-expanded={snap !== "peek"}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setSnap(
                  snap === "peek" ? "half" : snap === "half" ? "full" : "peek",
                );
              }
            }}
            className="flex shrink-0 cursor-grab touch-none flex-col items-center gap-1.5 px-4 pb-2 pt-2.5 select-none"
          >
            <span
              className="h-1.5 w-12 rounded-full bg-bark-300"
              aria-hidden="true"
            />
            <span className="w-full">
              <span className="block text-xl font-extrabold leading-snug">
                {t("shops.count", { count: shops.length })}
              </span>
              <span className="block text-sm leading-snug text-bark-500">
                {geoMessage ??
                  (hasRealShops
                    ? t("shops.locateWhy")
                    : t("shops.noRealShops"))}
              </span>
            </span>
          </div>

          <ul
            ref={listRef}
            className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain px-3 pb-3"
          >
            {needsPin && (
              <li>
                <button
                  type="button"
                  onClick={() => navigate("/app/shop-location")}
                  className="flex w-full items-center gap-3 rounded-2xl border-2 border-dashed border-leaf-400 bg-white p-3 text-left active:bg-leaf-50"
                >
                  <MapPinned size={26} className="shrink-0 text-leaf-700" />
                  <span className="min-w-0 flex-1 text-lg font-bold leading-snug">
                    {t("shops.pinMine")}
                  </span>
                  <span className="shrink-0 rounded-xl bg-leaf-600 px-3 py-2 text-base font-bold text-white">
                    {t("shops.pinMineCta")}
                  </span>
                </button>
              </li>
            )}
            {ordered.map((s) => (
              <ShopRow
                key={s.id}
                shop={s}
                active={s.id === selectedId}
                onSelect={() => setSelectedId(s.id)}
                showSampleChip={hasRealShops}
              />
            ))}
          </ul>
        </section>
      </div>

      <BottomNav />
    </PhoneShell>
  );
}

/** One compact shop row: tap the text to show it on the map; call / directions on the right. */
function ShopRow({
  shop: s,
  active,
  onSelect,
  showSampleChip,
}: {
  shop: ShopWithDistance;
  active: boolean;
  onSelect: () => void;
  /** Hidden when the sheet already says every shop is a sample. */
  showSampleChip: boolean;
}) {
  const { t } = useTranslation();
  const dist =
    s.km === null
      ? null
      : s.km < 1
        ? t("shops.m", { m: Math.round(s.km * 1000) })
        : t("shops.km", { km: s.km < 10 ? s.km.toFixed(1) : Math.round(s.km) });
  const action =
    "flex h-14 min-w-14 shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl px-1.5 text-base font-bold leading-tight";
  return (
    <li
      className={`flex items-center gap-2 rounded-2xl border-2 bg-white p-2 shadow-sm ${
        active ? "border-husk-400" : "border-transparent"
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={active}
        className="flex min-w-0 flex-1 items-center gap-3 text-left"
      >
        {s.photo ? (
          <img
            src={s.photo}
            alt=""
            className="h-12 w-12 shrink-0 rounded-xl object-cover"
          />
        ) : (
          <span
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
              s.sample
                ? "bg-husk-50 text-bark-500"
                : "bg-leaf-100 text-leaf-700"
            }`}
          >
            <MapPinned size={24} />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-lg font-extrabold leading-snug">
            {s.name}
          </span>
          <span className="flex flex-wrap items-center gap-x-2 text-base leading-snug text-bark-700">
            {dist && <span className="font-bold text-leaf-700">{dist}</span>}
            {s.address && <span className="truncate">{s.address}</span>}
          </span>
          {s.sample && showSampleChip && (
            <span className="mt-0.5 inline-block rounded-full bg-husk-100 px-2 text-sm font-bold text-bark-700">
              {t("shops.sample")}
            </span>
          )}
        </span>
      </button>
      {s.phone && (
        <a
          href={`tel:${s.phone.replace(/[^\d+]/g, "")}`}
          className={`${action} bg-husk-100 text-bark-800 active:bg-husk-200`}
        >
          <Phone size={22} aria-hidden="true" />
          {t("shops.call")}
        </a>
      )}
      {!s.sample && (
        <a
          href={directionsUrl(s)}
          target="_blank"
          rel="noopener noreferrer"
          className={`${action} bg-leaf-600 text-white active:bg-leaf-700`}
        >
          <Navigation size={22} aria-hidden="true" />
          {t("shops.directions")}
        </a>
      )}
    </li>
  );
}
