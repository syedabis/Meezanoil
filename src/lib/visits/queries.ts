import type { Prisma, Visit } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { sendVisitWhatsAppTemplate, type WhatsAppSendResult } from "@/lib/whatsapp";

import {
  CAMPAIGN_AREAS,
  MAX_PACKS_PER_VISIT,
  PACK_LITERS,
  PACK_PRICE_PKR,
  VISIT_STATUS_META,
  type VisitStatusType,
} from "./constants";

export type SerializedVisit = Omit<Visit, "createdAt" | "updatedAt"> & {
  createdAt: string;
  updatedAt: string;
};

export interface VisitFilterInput {
  agentEmail?: string;
  status?: VisitStatusType;
  area?: string;
  search?: string;
  period?: string;
  limit?: number;
}

export interface CreateVisitInput {
  agentId: string;
  agentName: string;
  agentEmail: string;
  area: string;
  address?: string;
  customerName?: string | null;
  customerPhone?: string | null;
  status: VisitStatusType;
  packsSold: number;
  pitchDelivered: string;
  customerResponse?: string;
  latitude: number;
  longitude: number;
  gpsAccuracy?: number | null;
  audioUrl?: string | null;
  audioDurationSec?: number | null;
}

export interface DashboardSummaryData {
  dbConfigured: boolean;
  totalVisits: number;
  productiveCount: number;
  nonProductiveCount: number;
  doorNotOpenedCount: number;
  otherUserCount: number;
  totalPacksSold: number;
  totalLiters: number;
  totalRevenuePkr: number;
  conversionRate: number;
  byArea: Array<{
    area: string;
    totalVisits: number;
    productive: number;
    nonProductive: number;
    doorNotOpened: number;
    otherUser: number;
    packsSold: number;
    conversionRate: number;
  }>;
  byAgent: Array<{
    agentId: string;
    agentName: string;
    agentEmail: string;
    areas: string[];
    totalVisits: number;
    productive: number;
    nonProductive: number;
    doorNotOpened: number;
    otherUser: number;
    packsSold: number;
    litersSold: number;
    revenuePkr: number;
    conversionRate: number;
  }>;
  hourlyPace: Array<{
    hour: string;
    visits: number;
    productive: number;
  }>;
  recentVisits: SerializedVisit[];
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

function serializeVisit(visit: Visit): SerializedVisit {
  return {
    ...visit,
    createdAt: visit.createdAt.toISOString(),
    updatedAt: visit.updatedAt.toISOString(),
  };
}

function getPeriodStart(period?: string): Date | undefined {
  if (!period || period === "all") return undefined;
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);

  if (period === "today") return start;
  if (period === "yesterday") {
    start.setDate(start.getDate() - 1);
    return start;
  }
  if (period === "last-7-days" || period === "this-week") {
    start.setDate(start.getDate() - 7);
    return start;
  }
  if (period === "this-month") {
    start.setDate(1);
    return start;
  }
  return undefined;
}

function buildWhereClause(filters: VisitFilterInput): Prisma.VisitWhereInput {
  const where: Prisma.VisitWhereInput = {};

  if (filters.agentEmail) {
    where.agentEmail = filters.agentEmail.trim().toLowerCase();
  }
  if (filters.status) {
    where.status = filters.status;
  }
  if (filters.area && filters.area !== "all") {
    where.area = filters.area;
  }

  const periodStart = getPeriodStart(filters.period);
  if (periodStart) {
    where.createdAt = { gte: periodStart };
  }

  if (filters.search?.trim()) {
    const q = filters.search.trim();
    where.OR = [
      { visitCode: { contains: q, mode: "insensitive" } },
      { agentName: { contains: q, mode: "insensitive" } },
      { area: { contains: q, mode: "insensitive" } },
      { address: { contains: q, mode: "insensitive" } },
      { customerName: { contains: q, mode: "insensitive" } },
      { pitchDelivered: { contains: q, mode: "insensitive" } },
      { customerResponse: { contains: q, mode: "insensitive" } },
    ];
  }

  return where;
}

export async function getVisitsList(filters: VisitFilterInput = {}): Promise<{
  dbConfigured: boolean;
  visits: SerializedVisit[];
}> {
  if (!isDatabaseConfigured()) {
    return { dbConfigured: false, visits: [] };
  }

  try {
    const visits = await prisma.visit.findMany({
      where: buildWhereClause(filters),
      orderBy: { createdAt: "desc" },
      take: filters.limit ?? 200,
    });

    return {
      dbConfigured: true,
      visits: visits.map(serializeVisit),
    };
  } catch (error) {
    console.error("getVisitsList error:", error);
    return { dbConfigured: false, visits: [] };
  }
}

export async function createVisitRecord(input: CreateVisitInput): Promise<{
  visit: SerializedVisit;
  whatsapp: WhatsAppSendResult;
}> {
  const normalizedPacks =
    input.status === "PRODUCTIVE" ? Math.min(Math.max(input.packsSold, 1), MAX_PACKS_PER_VISIT) : 0;

  const visitCode = `#MZ-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-3)}`;

  const created = await prisma.visit.create({
    data: {
      visitCode,
      agentId: input.agentId,
      agentName: input.agentName,
      agentEmail: input.agentEmail.trim().toLowerCase(),
      area: input.area.trim(),
      address: (input.address ?? "").trim(),
      customerName: input.customerName?.trim() || null,
      customerPhone: input.customerPhone?.trim() || null,
      status: input.status,
      packsSold: normalizedPacks,
      pitchDelivered: input.pitchDelivered.trim(),
      customerResponse: (input.customerResponse ?? "").trim(),
      latitude: input.latitude,
      longitude: input.longitude,
      gpsAccuracy: input.gpsAccuracy ?? null,
      audioUrl: input.audioUrl ?? null,
      audioDurationSec: input.audioDurationSec ?? null,
    },
  });

  const statusLabel = VISIT_STATUS_META[input.status].label;
  const whatsapp = await sendVisitWhatsAppTemplate({
    visitCode: created.visitCode,
    agentName: created.agentName,
    agentEmail: created.agentEmail,
    statusLabel,
    packsSold: created.packsSold,
    area: created.area,
    address: created.address,
    latitude: created.latitude,
    longitude: created.longitude,
    customerName: created.customerName,
    customerPhone: created.customerPhone,
    pitchDelivered: created.pitchDelivered,
  });

  const updated = await prisma.visit.update({
    where: { id: created.id },
    data: {
      whatsappStatus: whatsapp.status,
      whatsappMsgId: whatsapp.messageId ?? null,
      whatsappError: whatsapp.error ?? null,
    },
  });

  return {
    visit: serializeVisit(updated),
    whatsapp,
  };
}

export async function getDashboardSummary(filters: VisitFilterInput = {}): Promise<DashboardSummaryData> {
  if (!isDatabaseConfigured()) {
    return {
      dbConfigured: false,
      totalVisits: 0,
      productiveCount: 0,
      nonProductiveCount: 0,
      doorNotOpenedCount: 0,
      otherUserCount: 0,
      totalPacksSold: 0,
      totalLiters: 0,
      totalRevenuePkr: 0,
      conversionRate: 0,
      byArea: CAMPAIGN_AREAS.map((area) => ({
        area,
        totalVisits: 0,
        productive: 0,
        nonProductive: 0,
        doorNotOpened: 0,
        otherUser: 0,
        packsSold: 0,
        conversionRate: 0,
      })),
      byAgent: [],
      hourlyPace: [],
      recentVisits: [],
    };
  }

  try {
    const visits = await prisma.visit.findMany({
      where: buildWhereClause(filters),
      orderBy: { createdAt: "desc" },
    });

    let productiveCount = 0;
    let nonProductiveCount = 0;
    let doorNotOpenedCount = 0;
    let otherUserCount = 0;
    let totalPacksSold = 0;

    const areaMap = new Map<
      string,
      {
        area: string;
        totalVisits: number;
        productive: number;
        nonProductive: number;
        doorNotOpened: number;
        otherUser: number;
        packsSold: number;
      }
    >();

    for (const area of CAMPAIGN_AREAS) {
      areaMap.set(area, {
        area,
        totalVisits: 0,
        productive: 0,
        nonProductive: 0,
        doorNotOpened: 0,
        otherUser: 0,
        packsSold: 0,
      });
    }

    const agentMap = new Map<
      string,
      {
        agentId: string;
        agentName: string;
        agentEmail: string;
        areas: Set<string>;
        totalVisits: number;
        productive: number;
        nonProductive: number;
        doorNotOpened: number;
        otherUser: number;
        packsSold: number;
      }
    >();

    const hourMap = new Map<string, { visits: number; productive: number }>();

    for (const v of visits) {
      totalPacksSold += v.packsSold;

      if (v.status === "PRODUCTIVE") productiveCount++;
      else if (v.status === "NON_PRODUCTIVE") nonProductiveCount++;
      else if (v.status === "DOOR_NOT_OPENED") doorNotOpenedCount++;
      else if (v.status === "OTHER_USER") otherUserCount++;

      // Area aggregation
      const areaKey = v.area || "Other";
      const areaEntry = areaMap.get(areaKey) ?? {
        area: areaKey,
        totalVisits: 0,
        productive: 0,
        nonProductive: 0,
        doorNotOpened: 0,
        otherUser: 0,
        packsSold: 0,
      };
      areaEntry.totalVisits++;
      areaEntry.packsSold += v.packsSold;
      if (v.status === "PRODUCTIVE") areaEntry.productive++;
      else if (v.status === "NON_PRODUCTIVE") areaEntry.nonProductive++;
      else if (v.status === "DOOR_NOT_OPENED") areaEntry.doorNotOpened++;
      else if (v.status === "OTHER_USER") areaEntry.otherUser++;
      areaMap.set(areaKey, areaEntry);

      // Agent aggregation
      const agentKey = v.agentEmail;
      const agentEntry = agentMap.get(agentKey) ?? {
        agentId: v.agentId,
        agentName: v.agentName,
        agentEmail: v.agentEmail,
        areas: new Set<string>(),
        totalVisits: 0,
        productive: 0,
        nonProductive: 0,
        doorNotOpened: 0,
        otherUser: 0,
        packsSold: 0,
      };
      agentEntry.areas.add(areaKey);
      agentEntry.totalVisits++;
      agentEntry.packsSold += v.packsSold;
      if (v.status === "PRODUCTIVE") agentEntry.productive++;
      else if (v.status === "NON_PRODUCTIVE") agentEntry.nonProductive++;
      else if (v.status === "DOOR_NOT_OPENED") agentEntry.doorNotOpened++;
      else if (v.status === "OTHER_USER") agentEntry.otherUser++;
      agentMap.set(agentKey, agentEntry);

      // Hourly pace
      const hr = v.createdAt.getHours();
      const label = `${hr % 12 === 0 ? 12 : hr % 12} ${hr >= 12 ? "PM" : "AM"}`;
      const hEntry = hourMap.get(label) ?? { visits: 0, productive: 0 };
      hEntry.visits++;
      if (v.status === "PRODUCTIVE") hEntry.productive++;
      hourMap.set(label, hEntry);
    }

    const totalVisits = visits.length;
    const conversionRate = totalVisits > 0 ? Number(((productiveCount / totalVisits) * 100).toFixed(1)) : 0;

    const byArea = Array.from(areaMap.values()).map((a) => ({
      ...a,
      conversionRate: a.totalVisits > 0 ? Number(((a.productive / a.totalVisits) * 100).toFixed(1)) : 0,
    }));

    const byAgent = Array.from(agentMap.values())
      .map((ag) => ({
        agentId: ag.agentId,
        agentName: ag.agentName,
        agentEmail: ag.agentEmail,
        areas: Array.from(ag.areas),
        totalVisits: ag.totalVisits,
        productive: ag.productive,
        nonProductive: ag.nonProductive,
        doorNotOpened: ag.doorNotOpened,
        otherUser: ag.otherUser,
        packsSold: ag.packsSold,
        litersSold: Number((ag.packsSold * PACK_LITERS).toFixed(1)),
        revenuePkr: ag.packsSold * PACK_PRICE_PKR,
        conversionRate: ag.totalVisits > 0 ? Number(((ag.productive / ag.totalVisits) * 100).toFixed(1)) : 0,
      }))
      .sort((a, b) => b.packsSold - a.packsSold || b.productive - a.productive);

    const hourlyPace = Array.from(hourMap.entries()).map(([hour, counts]) => ({
      hour,
      ...counts,
    }));

    return {
      dbConfigured: true,
      totalVisits,
      productiveCount,
      nonProductiveCount,
      doorNotOpenedCount,
      otherUserCount,
      totalPacksSold,
      totalLiters: Number((totalPacksSold * PACK_LITERS).toFixed(1)),
      totalRevenuePkr: totalPacksSold * PACK_PRICE_PKR,
      conversionRate,
      byArea,
      byAgent,
      hourlyPace,
      recentVisits: visits.slice(0, 20).map(serializeVisit),
    };
  } catch (error) {
    console.error("getDashboardSummary error:", error);
    return {
      dbConfigured: false,
      totalVisits: 0,
      productiveCount: 0,
      nonProductiveCount: 0,
      doorNotOpenedCount: 0,
      otherUserCount: 0,
      totalPacksSold: 0,
      totalLiters: 0,
      totalRevenuePkr: 0,
      conversionRate: 0,
      byArea: [],
      byAgent: [],
      hourlyPace: [],
      recentVisits: [],
    };
  }
}
