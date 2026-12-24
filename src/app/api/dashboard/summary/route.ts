import { NextResponse } from "next/server";

import { getAuthenticatedUser } from "@/lib/auth/request-auth";
import { getDashboardSummary } from "@/lib/visits/queries";

export async function GET(request: Request) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const mineOnly = searchParams.get("mine") === "true";
  const agentEmail = mineOnly ? user.email : searchParams.get("agentEmail") || undefined;
  const area = searchParams.get("area") || undefined;
  const period = searchParams.get("period") || undefined;

  const summary = await getDashboardSummary({ agentEmail, area, period });
  return NextResponse.json(summary);
}
