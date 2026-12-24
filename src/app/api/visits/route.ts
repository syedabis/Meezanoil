import { NextResponse } from "next/server";

import { z } from "zod";

import { getAuthenticatedUser } from "@/lib/auth/request-auth";
import { MAX_PACKS_PER_VISIT, VISIT_STATUS_VALUES, type VisitStatusType } from "@/lib/visits/constants";
import { createVisitRecord, getVisitsList, isDatabaseConfigured } from "@/lib/visits/queries";

const createVisitSchema = z
  .object({
    area: z.string().min(1, "Area is required"),
    address: z.string().optional().default(""),
    customerName: z.string().optional().nullable(),
    customerPhone: z.string().optional().nullable(),
    status: z.enum(VISIT_STATUS_VALUES),
    packsSold: z.number().int().min(0).max(MAX_PACKS_PER_VISIT).default(0),
    pitchDelivered: z.string().min(1, "Pitch details are required"),
    customerResponse: z.string().optional().default(""),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    gpsAccuracy: z.number().optional().nullable(),
    audioUrl: z.string().optional().nullable(),
    audioDurationSec: z.number().int().min(0).optional().nullable(),
  })
  .refine(
    (data) => {
      if (data.status === "PRODUCTIVE") {
        return data.packsSold >= 1 && data.packsSold <= MAX_PACKS_PER_VISIT;
      }
      return true;
    },
    {
      message: `Productive visits require 1 to ${MAX_PACKS_PER_VISIT} (500ml) packs sold`,
      path: ["packsSold"],
    },
  );

export async function GET(request: Request) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get("status");
  const status = VISIT_STATUS_VALUES.includes(statusParam as VisitStatusType)
    ? (statusParam as VisitStatusType)
    : undefined;

  const mineOnly = searchParams.get("mine") === "true";
  const agentEmail = mineOnly ? user.email : searchParams.get("agentEmail") || undefined;
  const area = searchParams.get("area") || undefined;
  const search = searchParams.get("search") || undefined;
  const period = searchParams.get("period") || undefined;
  const limitParam = searchParams.get("limit");
  const limit = limitParam ? Math.min(Number(limitParam) || 100, 500) : undefined;

  const result = await getVisitsList({ agentEmail, status, area, search, period, limit });
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured. Add DATABASE_URL and DIRECT_URL in .env.local." },
      { status: 503 },
    );
  }

  try {
    const body = await request.json();
    const parsed = createVisitSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid visit payload" }, { status: 400 });
    }

    const result = await createVisitRecord({
      agentId: user.id,
      agentName: user.name,
      agentEmail: user.email,
      ...parsed.data,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("POST /api/visits error:", error);
    return NextResponse.json({ error: "Failed to save visit record" }, { status: 500 });
  }
}
