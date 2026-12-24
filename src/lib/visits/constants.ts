export const VISIT_STATUS_VALUES = ["DOOR_NOT_OPENED", "NON_PRODUCTIVE", "OTHER_USER", "PRODUCTIVE"] as const;

export type VisitStatusType = (typeof VISIT_STATUS_VALUES)[number];

export const VISIT_STATUS_META: Record<VisitStatusType, { label: string; shortLabel: string; description: string }> = {
  DOOR_NOT_OPENED: {
    label: "Door Not Opened",
    shortLabel: "Not Opened",
    description: "No one answered the door.",
  },
  NON_PRODUCTIVE: {
    label: "Non-Productive",
    shortLabel: "Non-Productive",
    description: "Door opened, but interaction did not result in a sale.",
  },
  OTHER_USER: {
    label: "Other User",
    shortLabel: "Other User",
    description: "Person answering was not the intended target customer.",
  },
  PRODUCTIVE: {
    label: "Productive",
    shortLabel: "Productive",
    description: "Successful interaction resulting in product sales.",
  },
};

export const PRODUCT_NAME = "Meezan Oil 500ml Pack";
export const MAX_PACKS_PER_VISIT = 6;
export const PACK_LITERS = 0.5;
export const PACK_PRICE_PKR = 260;

export const CAMPAIGN_AREAS = [
  "Gulshan-e-Iqbal",
  "DHA & Clifton",
  "North Nazimabad",
  "Gulistan-e-Johar",
  "F.B. Area",
  "PECHS & Saddar",
] as const;

export const PITCH_PRESETS = [
  "500ml trial pack — zero frying odor & trans-fat free",
  "500ml pack — Vitamin A & D fortified cooking oil",
  "500ml pack — introductory doorstep promo offer",
  "Door knock attempted — no response",
  "Briefed non-decision maker — requested revisit",
] as const;
