import { Suspense } from "react";

import { format } from "date-fns";
import type { Metadata } from "next";

import { getDashboardSummary } from "@/lib/visits/queries";

import { CampaignFilters } from "./_components/campaign-filters";
import { LiveCampaignDashboard } from "./_components/live-campaign-dashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Meezan Oil - D2D 500ml Campaign Monitoring Dashboard",
  description:
    "Real-time door-to-door campaign monitoring, GPS-verified visits, 500ml pack distribution, and WhatsApp reporting.",
  alternates: {
    canonical: "/dashboard/ecommerce",
  },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ area?: string; period?: string }> }) {
  const params = await searchParams;
  const formattedDate = format(new Date(), "EEEE, do MMMM yyyy");
  const summary = await getDashboardSummary({
    area: params.area,
    period: params.period,
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <h1 className="text-3xl leading-none tracking-tight">Meezan Oil • D2D 500ml Campaign</h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 font-medium text-emerald-700 text-xs dark:text-emerald-400">
              {summary.dbConfigured ? "Live Supabase Sync" : "Setup Pending"}
            </span>
          </div>
          <p className="text-muted-foreground text-sm">
            {formattedDate} • GPS-verified doorstep visits, pitch tracking &amp; 500ml pack sales
          </p>
        </div>

        <Suspense fallback={null}>
          <CampaignFilters basePath="/dashboard/ecommerce" />
        </Suspense>
      </div>

      <LiveCampaignDashboard summary={summary} />
    </div>
  );
}
