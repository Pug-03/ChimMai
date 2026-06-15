/** Country dial codes for the phone-number field. Names are resolved via
 *  i18n (`countries.<code>`) so the picker reads naturally in TH / EN / 中文.
 *  Focused on the durian belt (SE Asia) plus China. */
export interface Country {
  /** ISO 3166-1 alpha-2 code — also the i18n key suffix. */
  code: string;
  /** International dialing prefix, e.g. "+66". */
  dial: string;
}

export const COUNTRIES: Country[] = [
  { code: "TH", dial: "+66" },
  { code: "CN", dial: "+86" },
  { code: "MY", dial: "+60" },
  { code: "VN", dial: "+84" },
  { code: "SG", dial: "+65" },
  { code: "ID", dial: "+62" },
  { code: "PH", dial: "+63" },
  { code: "MM", dial: "+95" },
  { code: "LA", dial: "+856" },
  { code: "KH", dial: "+855" },
];

/** Thailand — the app's home market. */
export const DEFAULT_COUNTRY = "TH";

/** Look up a country by ISO code, falling back to the first entry. */
export function countryByCode(code: string): Country {
  return COUNTRIES.find((c) => c.code === code) ?? COUNTRIES[0];
}

/** Dialing prefix (e.g. "+66") for the given ISO country code. */
export function dialOf(code: string): string {
  return countryByCode(code).dial;
}
