import type { RepSummary, VisitRecord } from "../types/visit";

const INITIAL_DEMO_VISITS: VisitRecord[] = [
  {
    id: "demo-1",
    visitCode: "#MZ-1042",
    agentId: "AGT-01",
    agentName: "Bilal Khan",
    agentEmail: "bilal@meezanoil.com",
    area: "Gulshan-e-Iqbal",
    address: "House 42, Block 4, Gulshan-e-Iqbal",
    customerName: "Mrs. Shaista Khan",
    customerPhone: "0300-1234567",
    status: "PRODUCTIVE",
    packsSold: 4,
    pitchDelivered: "500ml trial pack — zero frying odor & trans-fat free",
    customerResponse: "Liked the 500ml pack size and promo price; bought 4 packs.",
    latitude: 24.920742,
    longitude: 67.088215,
    gpsAccuracy: 8,
    whatsappStatus: "SENT",
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-2",
    visitCode: "#MZ-1041",
    agentId: "AGT-01",
    agentName: "Bilal Khan",
    agentEmail: "bilal@meezanoil.com",
    area: "Gulshan-e-Iqbal",
    address: "Flat 3B, Block 7, Gulshan-e-Iqbal",
    customerName: "Tariq Mehmood",
    customerPhone: null,
    status: "NON_PRODUCTIVE",
    packsSold: 0,
    pitchDelivered: "500ml pack — introductory doorstep promo offer",
    customerResponse: "Pantry already stocked for this month; asked to revisit next week.",
    latitude: 24.92191,
    longitude: 67.089412,
    gpsAccuracy: 10,
    whatsappStatus: "SENT",
    createdAt: new Date(Date.now() - 95 * 60 * 1000).toISOString(),
  },
  {
    id: "demo-3",
    visitCode: "#MZ-1040",
    agentId: "AGT-01",
    agentName: "Bilal Khan",
    agentEmail: "bilal@meezanoil.com",
    area: "Gulshan-e-Iqbal",
    address: "House 11, Block 4, Gulshan-e-Iqbal",
    customerName: "Mrs. Farzana",
    customerPhone: "0321-9876543",
    status: "PRODUCTIVE",
    packsSold: 3,
    pitchDelivered: "500ml pack — Vitamin A & D fortified cooking oil",
    customerResponse: "Bought 3 packs to try with family.",
    latitude: 24.91985,
    longitude: 67.087105,
    gpsAccuracy: 7,
    whatsappStatus: "SENT",
    createdAt: new Date(Date.now() - 150 * 60 * 1000).toISOString(),
  },
];

let demoVisits: Array<VisitRecord & { audioUri?: string | null; audioDurationSec?: number | null }> = [
  ...INITIAL_DEMO_VISITS,
];

export function getDemoVisits(): Array<VisitRecord & { audioUri?: string | null; audioDurationSec?: number | null }> {
  return [...demoVisits];
}

export function addDemoVisit(visit: VisitRecord & { audioUri?: string | null; audioDurationSec?: number | null }) {
  demoVisits = [visit, ...demoVisits];
}

export function getDemoSummary(): RepSummary {
  const totalVisits = demoVisits.length;
  let productiveCount = 0;
  let nonProductiveCount = 0;
  let doorNotOpenedCount = 0;
  let otherUserCount = 0;
  let totalPacksSold = 0;

  for (const v of demoVisits) {
    totalPacksSold += v.packsSold;
    if (v.status === "PRODUCTIVE") productiveCount++;
    else if (v.status === "NON_PRODUCTIVE") nonProductiveCount++;
    else if (v.status === "DOOR_NOT_OPENED") doorNotOpenedCount++;
    else if (v.status === "OTHER_USER") otherUserCount++;
  }

  return {
    dbConfigured: true,
    totalVisits,
    productiveCount,
    nonProductiveCount,
    doorNotOpenedCount,
    otherUserCount,
    totalPacksSold,
    totalLiters: Number((totalPacksSold * 0.5).toFixed(1)),
    totalRevenuePkr: totalPacksSold * 260,
    conversionRate: totalVisits > 0 ? Number(((productiveCount / totalVisits) * 100).toFixed(1)) : 0,
  };
}
