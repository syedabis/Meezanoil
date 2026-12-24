import Constants from "expo-constants";

function resolveApiBaseUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (envUrl) return envUrl.replace(/\/$/, "");

  // When testing on a physical phone via Expo Go, reuse the Mac's LAN IP from Metro's hostUri.
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(":")[0];
    if (host) {
      return `http://${host}:3000`;
    }
  }

  return "http://localhost:3000";
}

export const API_BASE_URL = resolveApiBaseUrl();

export const VISIT_STATUS_VALUES = ["DOOR_NOT_OPENED", "NON_PRODUCTIVE", "OTHER_USER", "PRODUCTIVE"] as const;

export type VisitStatusType = (typeof VISIT_STATUS_VALUES)[number];

export const VISIT_STATUS_OPTIONS: Array<{
  value: VisitStatusType;
  label: string;
  description: string;
  color: string;
  bgColor: string;
}> = [
  {
    value: "PRODUCTIVE",
    label: "Productive",
    description: "Successful interaction resulting in 500ml pack sale",
    color: "#047857",
    bgColor: "#d1fae5",
  },
  {
    value: "NON_PRODUCTIVE",
    label: "Non-Productive",
    description: "Door opened, interaction did not result in a sale",
    color: "#b91c1c",
    bgColor: "#fee2e2",
  },
  {
    value: "DOOR_NOT_OPENED",
    label: "Door Not Opened",
    description: "No one answered the door",
    color: "#475569",
    bgColor: "#e2e8f0",
  },
  {
    value: "OTHER_USER",
    label: "Other User",
    description: "Person answering was not the target customer",
    color: "#b45309",
    bgColor: "#fef3c7",
  },
];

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
