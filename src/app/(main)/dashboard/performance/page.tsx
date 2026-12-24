import { Suspense } from "react";

import { format } from "date-fns";
import type { Metadata } from "next";

import { getDashboardSummary } from "@/lib/visits/queries";

import { CampaignFilters } from "../ecommerce/_components/campaign-filters";
import { LivePerformanceView } from "./_components/live-performance-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Representative & Area Performance • Meezan Oil D2D",
  description:
    "Representative-wise performance, 500ml pack distribution, conversion rates, and location-wise campaign coverage.",
  alternates: {
    canonical: "/dashboard/performance",
  },
};

export default async function PerformancePage({
  searchParams,
}: {
  searchParams: Promise<{ area?: string; period?: string }>;
}) {
  const params = await searchParams;
  const formattedDate = format(new Date(), "EEEE, do MMMM yyyy");
  const summary = await getDashboardSummary({
    area: params.area,
    period: params.period,
  });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <h1 className="font-semibold text-3xl tracking-tight">Representative &amp; Area Performance</h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 font-medium text-emerald-700 text-xs dark:text-emerald-400">
              {summary.byAgent.length} Active Reps
            </span>
          </div>
          <p className="text-muted-foreground text-sm">
            {formattedDate} • Conversion rates, 500ml pack sales, and location-wise campaign coverage
          </p>
        </div>

        <Suspense fallback={null}>
          <CampaignFilters basePath="/dashboard/performance" />
        </Suspense>
      </div>

      <LivePerformanceView summary={summary} />
    </div>
  );
}
