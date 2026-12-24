"use client";

import Link from "next/link";

import {
  AlertCircle,
  CheckCircle2,
  DoorClosed,
  Droplets,
  ExternalLink,
  Home,
  MapPin,
  MessageSquare,
  Package,
  Percent,
  UserX,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { VISIT_STATUS_META, type VisitStatusType } from "@/lib/visits/constants";
import type { DashboardSummaryData } from "@/lib/visits/queries";

function getStatusBadgeVariant(status: VisitStatusType): "default" | "secondary" | "outline" | "destructive" {
  if (status === "PRODUCTIVE") return "default";
  if (status === "NON_PRODUCTIVE") return "destructive";
  if (status === "OTHER_USER") return "secondary";
  return "outline";
}

export function LiveCampaignDashboard({ summary }: { summary: DashboardSummaryData }) {
  const outcomes: Array<{
    key: VisitStatusType;
    label: string;
    count: number;
    pct: number;
  }> = [
    {
      key: "PRODUCTIVE",
      label: VISIT_STATUS_META.PRODUCTIVE.label,
      count: summary.productiveCount,
      pct: summary.totalVisits > 0 ? Math.round((summary.productiveCount / summary.totalVisits) * 100) : 0,
    },
    {
      key: "NON_PRODUCTIVE",
      label: VISIT_STATUS_META.NON_PRODUCTIVE.label,
      count: summary.nonProductiveCount,
      pct: summary.totalVisits > 0 ? Math.round((summary.nonProductiveCount / summary.totalVisits) * 100) : 0,
    },
    {
      key: "DOOR_NOT_OPENED",
      label: VISIT_STATUS_META.DOOR_NOT_OPENED.label,
      count: summary.doorNotOpenedCount,
      pct: summary.totalVisits > 0 ? Math.round((summary.doorNotOpenedCount / summary.totalVisits) * 100) : 0,
    },
    {
      key: "OTHER_USER",
      label: VISIT_STATUS_META.OTHER_USER.label,
      count: summary.otherUserCount,
      pct: summary.totalVisits > 0 ? Math.round((summary.otherUserCount / summary.totalVisits) * 100) : 0,
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      {!summary.dbConfigured && (
        <Card className="border-amber-500/40 bg-amber-500/10">
          <CardContent className="flex items-center gap-3 py-3 text-sm">
            <AlertCircle className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>
              Supabase database is not connected yet. Add <code>DATABASE_URL</code> and <code>DIRECT_URL</code> in{" "}
              <code>.env.local</code>, then run <code>npx prisma db push &amp;&amp; npx ts-node prisma/seed.ts</code> to
              load live campaign data.
            </span>
          </CardContent>
        </Card>
      )}

      {/* Top KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-normal text-muted-foreground text-xs">Households Visited</CardTitle>
            <Home className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl tabular-nums">{summary.totalVisits.toLocaleString()}</div>
            <p className="text-muted-foreground text-xs">GPS-verified visits</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-normal text-muted-foreground text-xs">Productive Visits</CardTitle>
            <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl text-emerald-600 tabular-nums dark:text-emerald-400">
              {summary.productiveCount.toLocaleString()}
            </div>
            <p className="text-muted-foreground text-xs">Resulted in 500ml sales</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-normal text-muted-foreground text-xs">500ml Packs Sold</CardTitle>
            <Package className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl tabular-nums">{summary.totalPacksSold.toLocaleString()}</div>
            <p className="flex items-center gap-1 text-muted-foreground text-xs">
              <Droplets className="size-3" />
              {summary.totalLiters.toLocaleString()} L (max 6/visit)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-normal text-muted-foreground text-xs">Conversion Rate</CardTitle>
            <Percent className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl tabular-nums">{summary.conversionRate}%</div>
            <p className="text-muted-foreground text-xs">Rs. {summary.totalRevenuePkr.toLocaleString()}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-normal text-muted-foreground text-xs">Non-Productive</CardTitle>
            <XCircle className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl tabular-nums">{summary.nonProductiveCount.toLocaleString()}</div>
            <p className="text-muted-foreground text-xs">Door opened, no sale</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-normal text-muted-foreground text-xs">Not Opened / Other</CardTitle>
            <DoorClosed className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl tabular-nums">
              {(summary.doorNotOpenedCount + summary.otherUserCount).toLocaleString()}
            </div>
            <p className="flex items-center gap-1 text-muted-foreground text-xs">
              <UserX className="size-3" />
              {summary.doorNotOpenedCount} closed • {summary.otherUserCount} other
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Middle Row: 4 Outcomes + Location Coverage */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <Card className="xl:col-span-5">
          <CardHeader>
            <CardTitle className="font-semibold text-base">Visit Status Breakdown</CardTitle>
            <CardDescription className="text-xs">
              4 mandatory doorstep outcomes across all logged visits
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {outcomes.map((item) => (
              <div key={item.key} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Badge variant={getStatusBadgeVariant(item.key)} className="text-[11px]">
                      {item.label}
                    </Badge>
                  </div>
                  <span className="font-medium tabular-nums">
                    {item.count} ({item.pct}%)
                  </span>
                </div>
                <Progress value={item.pct} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="xl:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-semibold text-base">Location-wise Campaign Coverage</CardTitle>
              <CardDescription className="text-xs">
                Households visited, 500ml packs sold, and conversion rate by area
              </CardDescription>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link href="/dashboard/performance">View Rep Leaderboard</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {summary.byArea.map((area) => (
                <div key={area.area} className="flex flex-col gap-1.5 rounded-lg border p-3">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 font-medium text-sm">
                      <MapPin className="size-3.5 text-muted-foreground" />
                      {area.area}
                    </span>
                    <Badge variant="secondary" className="text-[11px] tabular-nums">
                      {area.conversionRate}% conv
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-muted-foreground text-xs tabular-nums">
                    <span>
                      {area.totalVisits} visits ({area.productive} productive)
                    </span>
                    <span className="font-semibold text-foreground">{area.packsSold} packs</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent GPS Visits Feed */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="font-semibold text-base">Recent GPS-Verified Visits</CardTitle>
            <CardDescription className="text-xs">
              Latest submissions from the mobile app with pitch, 500ml pack count, and WhatsApp status
            </CardDescription>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link href="/dashboard/field-logs">Open Full Visit Logs</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {summary.recentVisits.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground text-sm">
              No visits recorded yet. Submit a visit from the mobile app or run the database seed script.
            </div>
          ) : (
            <div className="flex flex-col divide-y">
              {summary.recentVisits.slice(0, 6).map((visit) => {
                const mapsUrl = `https://maps.google.com/?q=${visit.latitude},${visit.longitude}`;
                const statusMeta = VISIT_STATUS_META[visit.status as VisitStatusType];
                return (
                  <div key={visit.id} className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center">
                    <div className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-semibold text-xs">{visit.visitCode}</span>
                        <Badge variant={getStatusBadgeVariant(visit.status as VisitStatusType)} className="text-[11px]">
                          {statusMeta?.label ?? visit.status}
                        </Badge>
                        <span className="font-medium text-sm">{visit.agentName}</span>
                        <span className="text-muted-foreground text-xs">• {visit.area}</span>
                      </div>
                      <p className="text-muted-foreground text-xs">
                        <span className="font-medium text-foreground">Pitch:</span> {visit.pitchDelivered}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="font-semibold tabular-nums">{visit.packsSold} × 500ml</span>
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <MessageSquare className="size-3" />
                        {visit.whatsappStatus}
                      </span>
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-primary hover:underline"
                      >
                        <MapPin className="size-3" />
                        GPS
                        <ExternalLink className="size-3" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
