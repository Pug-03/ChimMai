import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LocateFixed, MapPin, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import ShopMap from "../components/ShopMap";
import { BigButton, PageHeader, PhoneShell } from "../components/ui";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { useGeolocation } from "../hooks/useGeolocation";
import { THAILAND_CENTER } from "../lib/shops";
import type { LatLng } from "../lib/types";

/** Merchant drops a pin on their shop so customers can find it. */
export default function ShopLocation() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const toast = useToast();
  const { user, setUser } = useApp();
  const geo = useGeolocation();
  const [pin, setPin] = useState<LatLng | null>(user?.shopCoords ?? null);
  const [view, setView] = useState<{ center: LatLng; zoom: number }>(() =>
    user?.shopCoords ? { center: user.shopCoords, zoom: 17 } : { center: THAILAND_CENTER, zoom: 6 },
  );

  // "Use my current location" drops the pin there and zooms in.
  useEffect(() => {
    if (geo.pos) {
      setPin(geo.pos);
      setView({ center: geo.pos, zoom: 17 });
    }
  }, [geo.pos]);

  if (!user) return null;

  function save() {
    if (!pin || !user) return;
    setUser({ ...user, shopCoords: pin });
    toast.show(t("shopLocation.saved"));
    navigate("/app/shops");
  }

  function remove() {
    if (!user) return;
    const { shopCoords: _drop, ...rest } = user;
    setUser(rest);
    setPin(null);
    toast.show(t("shopLocation.removed"));
  }

  const geoMessage =
    geo.status === "denied" ? t("shops.denied") : geo.status === "unavailable" ? t("shops.unavailable") : null;

  return (
    <PhoneShell>
      <PageHeader title={t("shopLocation.title")} icon={<MapPin size={24} />} backTo={-1} />

      <div className="space-y-1 bg-cream px-4 py-2.5">
        <p className="text-lg font-bold leading-snug">{t("shopLocation.hint")}</p>
        <p className="text-sm text-bark-500">{geoMessage ?? t("shopLocation.why")}</p>
      </div>

      <div className="relative min-h-0 flex-1">
        <ShopMap
          label={t("shopLocation.mapLabel")}
          center={view.center}
          zoom={view.zoom}
          pick={pin}
          onPick={setPin}
          className="h-full w-full"
        />
        <button
          type="button"
          onClick={geo.locate}
          disabled={geo.status === "locating"}
          className="absolute bottom-3 left-1/2 z-[500] inline-flex min-h-12 -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white px-5 text-lg font-bold text-leaf-800 shadow-lg ring-2 ring-leaf-500 active:bg-leaf-50 disabled:opacity-60"
        >
          <LocateFixed size={22} />
          {geo.status === "locating" ? t("shops.locating") : t("shopLocation.useGps")}
        </button>
      </div>

      <div className="space-y-2 border-t-2 border-leaf-100 bg-cream px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
        {!pin && <p className="text-center text-base font-bold text-bark-500">{t("shopLocation.noPin")}</p>}
        <div className="flex gap-2">
          {user.shopCoords && (
            <BigButton
              variant="outline"
              onClick={remove}
              aria-label={t("shopLocation.remove")}
              className="w-auto! shrink-0 px-4"
            >
              <Trash2 size={22} />
            </BigButton>
          )}
          <BigButton onClick={save} disabled={!pin}>
            {t("shopLocation.save")}
          </BigButton>
        </div>
      </div>
    </PhoneShell>
  );
}
