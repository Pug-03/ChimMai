import { Calendar, Gift, Star, Store, type LucideIcon } from "lucide-react";
import type { Plan } from "./types";

/** A purchasable package shown on the package-select and upgrade screens. */
export interface PackageDef {
  plan: Plan;
  titleKey: string;
  priceKey: string;
  detailKey: string;
  Icon: LucideIcon;
  highlight?: boolean;
}

export const TRIAL_PACKAGE: PackageDef = {
  plan: "trial",
  titleKey: "packages.trialTitle",
  priceKey: "packages.trialPrice",
  detailKey: "packages.trialDetail",
  Icon: Gift,
};

export const REGULAR_PACKAGES: PackageDef[] = [
  {
    plan: "month1_small",
    titleKey: "packages.month1_smallTitle",
    priceKey: "packages.month1_smallPrice",
    detailKey: "packages.month1_smallDetail",
    Icon: Calendar,
  },
  {
    plan: "month1_large",
    titleKey: "packages.month1_largeTitle",
    priceKey: "packages.month1_largePrice",
    detailKey: "packages.month1_largeDetail",
    Icon: Store,
  },
];

export const PROMO_PACKAGES: PackageDef[] = [
  {
    plan: "month2_small",
    titleKey: "packages.month2_smallTitle",
    priceKey: "packages.month2_smallPrice",
    detailKey: "packages.month2_smallDetail",
    Icon: Star,
    highlight: true,
  },
  {
    plan: "month2_large",
    titleKey: "packages.month2_largeTitle",
    priceKey: "packages.month2_largePrice",
    detailKey: "packages.month2_largeDetail",
    Icon: Star,
    highlight: true,
  },
];

/** All paid packages (regular + promo) — used by the in-app upgrade screen. */
export const PAID_PACKAGES: PackageDef[] = [...REGULAR_PACKAGES, ...PROMO_PACKAGES];
