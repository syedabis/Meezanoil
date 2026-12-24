import { Suspense } from "react";

import Link from "next/link";

import { format } from "date-fns";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";

import { Button } from "@/components/ui/button";
import { getDashboardSummary, getVisitsList } from "@/lib/visits/queries";

import { CampaignFilters } from "../ecommerce/_components/campaign-filters";
import { LiveFieldLogsView } from "./_components/live-field-logs-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "GPS Visit History & Logs • Meezan Oil D2D",
  description: "Live GPS-verified doorstep visit logs, pitch records, 500ml pack sales, and WhatsApp statuses.",
  alternates: {
    canonical: "/dashboard/field-logs",
  },
};

export default async function FieldLogsPage({
  searchParams,
}: {
  searchParams: Promise<{ area?: string; period?: string }>;
}) {
  const params = await searchParams;
  const formattedDate = format(new Date(), "EEEE, do MMMM yyyy");

  const [{ visits }, summary] = await Promise.all([
    getVisitsList({ area: params.area, period: params.period, limit: 300 }),
    getDashboardSummary({ area: params.area, period: params.period }),
  ]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <Button asChild size="icon-xs" variant="ghost">
              <Link href="/dashboard/ecommerce" title="Back to Campaign Overview">
                <ArrowLeft className="size-4" />
              </Link>
            </Button>
            <h1 className="font-semibold text-3xl tracking-tight">GPS Visit History &amp; Logs</h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 font-medium text-emerald-700 text-xs dark:text-emerald-400">
              {summary.dbConfigured ? "Live Feed" : "Setup Pending"}
            </span>
          </div>
          <p className="text-muted-foreground text-sm">
            {formattedDate} • Complete doorstep interaction, pitch, 500ml pack, and GPS records
          </p>
        </div>

        <Suspense fallback={null}>
          <CampaignFilters basePath="/dashboard/field-logs" />
        </Suspense>
      </div>

      <LiveFieldLogsView visits={visits} summary={summary} />
    </div>
  );
}
