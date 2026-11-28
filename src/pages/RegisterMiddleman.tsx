import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Camera,
  RefreshCw,
  Store,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  BigButton,
  Card,
  Field,
  PageHeader,
  PhoneShell,
} from "../components/ui";
import PhoneField from "../components/PhoneField";
import Stepper from "../components/Stepper";
import PhoneVerify from "../components/EmailVerify";
import { fileToThumbnail } from "../lib/storage";
import { saveDraft } from "../lib/draft";
import { DEFAULT_COUNTRY, dialOf } from "../lib/countries";

export default function RegisterMiddleman() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [step, setStep] = useState<"form" | "verify">("form");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [shopName, setShopName] = useState("");
  const [country, setCountry] = useState(DEFAULT_COUNTRY);
  const [phone, setPhone] = useState("");
  const [shopPhoto, setShopPhoto] = useState<string | undefined>();
  const [shopLocation, setShopLocation] = useState("");
  const [commercialRegNo, setCommercialRegNo] = useState("");
  const [error, setError] = useState("");
  // Which field the error is about, so it gets the red border and focus.
  const [errField, setErrField] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const fullPhone = `${dialOf(country)} ${phone.trim()}`;

  async function onPhotoPicked(file: File | undefined) {
    if (!file) return;
    try {
      setShopPhoto(await fileToThumbnail(file, 720));
    } catch {
      setError(t("registerMiddleman.readError"));
    }
  }

  function submitForm() {
    if (!firstName.trim() || !lastName.trim()) {
      setErrField("name");
      setError(t("registerMiddleman.errName"));
      return;
    }
    if (!shopName.trim()) {
      setErrField("shop");
      setError(t("registerMiddleman.errShop"));
      return;
    }
    if (!/^\d{9,10}$/.test(phone.replace(/\D/g, ""))) {
      setErrField("phone");
      setError(t("registerMiddleman.errPhone"));
      return;
    }
    setError("");
    setErrField(null);
    setStep("verify");
  }

  function onVerified() {
    saveDraft({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      shopName: shopName.trim(),
      phone: fullPhone,
      shopPhoto,
      shopLocation: shopLocation.trim() || undefined,
      commercialRegNo: commercialRegNo.trim() || undefined,
    });
    navigate("/register/middleman/package");
  }

  return (
    <PhoneShell>
      <PageHeader
        title={t("registerMiddleman.title")}
        icon={<Store size={24} />}
        backTo={step === "form" ? "/" : undefined}
        onBack={step === "form" ? undefined : () => setStep("form")}
      />
      <Stepper variant="middleman" current={step === "form" ? 0 : 1} />
      <main className="flex-1 min-h-0 space-y-3 overflow-y-auto px-4 py-3">
        {step === "verify" ? (
          <>
            <PhoneVerify phone={fullPhone} onVerified={onVerified} />
            <button
              type="button"
              onClick={() => setStep("form")}
              className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 text-lg font-bold text-bark-500 underline"
            >
              <ArrowLeft size={20} /> {t("registerMiddleman.editInfo")}
            </button>
          </>
        ) : (
          <Card className="space-y-2">
            <p className="text-base text-bark-500 short:hidden">
              {t("registerMiddleman.intro")}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Field
                label={t("registerMiddleman.firstName")}
                invalid={errField === "name"}
                errorId="form-error"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder={t("registerMiddleman.firstNamePlaceholder")}
              />
              <Field
                label={t("registerMiddleman.lastName")}
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder={t("registerMiddleman.lastNamePlaceholder")}
              />
            </div>
            <Field
              label={t("registerMiddleman.shopName")}
              invalid={errField === "shop"}
              errorId="form-error"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder={t("registerMiddleman.shopNamePlaceholder")}
            />
            <PhoneField
              label={t("registerMiddleman.phone")}
              invalid={errField === "phone"}
              errorId="form-error"
              country={country}
              onCountryChange={setCountry}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t("registerMiddleman.phonePlaceholder")}
            />

            {/* Optional details stay folded so the required form fits on one screen. */}
            <details className="ds-more rounded-2xl border-2 border-leaf-200 bg-leaf-50/60 px-3 py-1">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 text-lg font-bold text-leaf-800">
                {t("registerMiddleman.moreInfo")}
                <span className="rounded-full bg-husk-100 px-2 py-0.5 text-sm font-semibold text-bark-500">
                  {t("ui.optional")}
                </span>
              </summary>
              <div className="space-y-2 pb-2 pt-1">
                {/* Shop photo upload with preview */}
                <div>
                  <span className="mb-1 block text-lg font-bold text-bark-700">
                    {t("registerMiddleman.shopPhoto")}
                    <span className="ml-2 rounded-full bg-husk-100 px-2 py-0.5 text-sm font-semibold text-bark-500">
                      {t("ui.optional")}
                    </span>
                  </span>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => onPhotoPicked(e.target.files?.[0])}
                  />
                  {shopPhoto ? (
                    <div className="space-y-2">
                      <img
                        src={shopPhoto}
                        alt={t("registerMiddleman.shopPhotoAlt")}
                        className="h-32 w-full rounded-2xl border-2 border-leaf-200 object-cover"
                      />
                      <BigButton
                        variant="outline"
                        size="md"
                        onClick={() => fileRef.current?.click()}
                      >
                        <span className="inline-flex items-center justify-center gap-2">
                          <RefreshCw size={20} />{" "}
                          {t("registerMiddleman.changePhoto")}
                        </span>
                      </BigButton>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="flex h-20 w-full items-center justify-center gap-3 rounded-2xl border-3 border-dashed border-leaf-400 bg-leaf-50 px-4 text-left text-base font-bold text-leaf-700 active:bg-leaf-100"
                    >
                      <Camera
                        size={34}
                        strokeWidth={1.8}
                        className="shrink-0"
                      />
                      {t("registerMiddleman.pickPhoto")}
                    </button>
                  )}
                </div>

                <Field
                  label={t("registerMiddleman.shopLocation")}
                  optional
                  value={shopLocation}
                  onChange={(e) => setShopLocation(e.target.value)}
                  placeholder={t("registerMiddleman.shopLocationPlaceholder")}
                />
                <Field
                  label={t("registerMiddleman.commercialReg")}
                  optional
                  inputMode="numeric"
                  value={commercialRegNo}
                  onChange={(e) => setCommercialRegNo(e.target.value)}
                  placeholder={t("registerMiddleman.commercialRegPlaceholder")}
                />
              </div>
            </details>

            {error && (
              <p
                id="form-error"
                role="alert"
                className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-lg font-bold text-red-700"
              >
                <AlertTriangle size={20} className="shrink-0" /> {error}
              </p>
            )}

            <BigButton onClick={submitForm}>
              <span className="inline-flex items-center justify-center gap-2">
                {t("registerMiddleman.next")} <ArrowRight size={22} />
              </span>
            </BigButton>
          </Card>
        )}
      </main>
    </PhoneShell>
  );
}
