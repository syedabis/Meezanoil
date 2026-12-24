"use client";

import * as React from "react";

import { MapPin, Package, Search, Trophy, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { DashboardSummaryData } from "@/lib/visits/queries";

export function LivePerformanceView({ summary }: { summary: DashboardSummaryData }) {
  const [search, setSearch] = React.useState("");

  const filteredAgents = React.useMemo(() => {
    if (!search.trim()) return summary.byAgent;
    const q = search.toLowerCase();
    return summary.byAgent.filter(
      (ag) =>
        ag.agentName.toLowerCase().includes(q) ||
        ag.agentEmail.toLowerCase().includes(q) ||
        ag.areas.some((a) => a.toLowerCase().includes(q)),
    );
  }, [summary.byAgent, search]);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-normal text-muted-foreground text-sm">Active Representatives</CardTitle>
            <Users className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl tabular-nums">{summary.byAgent.length}</div>
            <p className="text-muted-foreground text-xs">Reps with logged visits</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-normal text-muted-foreground text-sm">Total Households Visited</CardTitle>
            <MapPin className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl tabular-nums">{summary.totalVisits}</div>
            <p className="text-muted-foreground text-xs">{summary.productiveCount} productive</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-normal text-muted-foreground text-sm">Total 500ml Packs Sold</CardTitle>
            <Package className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl tabular-nums">{summary.totalPacksSold}</div>
            <p className="text-muted-foreground text-xs">{summary.totalLiters} L distributed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-normal text-muted-foreground text-sm">Top Representative</CardTitle>
            <Trophy className="size-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="truncate font-bold text-xl">{summary.byAgent[0]?.agentName ?? "—"}</div>
            <p className="text-muted-foreground text-xs">
              {summary.byAgent[0] ? `${summary.byAgent[0].packsSold} packs sold` : "No visits yet"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Location-wise Coverage */}
      <Card>
        <CardHeader>
          <CardTitle className="font-semibold text-base">Location-wise Campaign Coverage</CardTitle>
          <CardDescription className="text-xs">
            Area performance across visits, productive outcomes, and 500ml packs sold
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {summary.byArea.map((area) => (
              <div key={area.area} className="flex flex-col gap-2 rounded-lg border p-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm">{area.area}</span>
                  <Badge variant="secondary" className="text-xs tabular-nums">
                    {area.conversionRate}% conv
                  </Badge>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <div className="text-muted-foreground">Visits</div>
                    <div className="font-semibold tabular-nums">{area.totalVisits}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Productive</div>
                    <div className="font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                      {area.productive}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">500ml Packs</div>
                    <div className="font-semibold tabular-nums">{area.packsSold}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Representative Leaderboard */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="font-semibold text-base">Representative-wise Performance</CardTitle>
            <CardDescription className="text-xs">
              Ranked by total 500ml packs sold and productive household conversions
            </CardDescription>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search representative or area..."
              className="pl-8 text-xs"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rank</TableHead>
                  <TableHead>Representative</TableHead>
                  <TableHead>Areas Covered</TableHead>
                  <TableHead className="text-right">Visits</TableHead>
                  <TableHead className="text-right">Productive</TableHead>
                  <TableHead className="text-right">Non-Productive</TableHead>
                  <TableHead className="text-right">Conversion %</TableHead>
                  <TableHead className="text-right">500ml Packs</TableHead>
                  <TableHead className="text-right">Sales (PKR)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAgents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="py-10 text-center text-muted-foreground text-sm">
                      No representative activity recorded yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAgents.map((agent, index) => (
                    <TableRow key={agent.agentEmail}>
                      <TableCell className="font-semibold text-xs tabular-nums">#{index + 1}</TableCell>
                      <TableCell>
                        <div className="font-medium text-xs">{agent.agentName}</div>
                        <div className="text-[11px] text-muted-foreground">{agent.agentEmail}</div>
                      </TableCell>
                      <TableCell className="text-xs">{agent.areas.join(", ")}</TableCell>
                      <TableCell className="text-right text-xs tabular-nums">{agent.totalVisits}</TableCell>
                      <TableCell className="text-right font-medium text-emerald-600 text-xs tabular-nums dark:text-emerald-400">
                        {agent.productive}
                      </TableCell>
                      <TableCell className="text-right text-xs tabular-nums">{agent.nonProductive}</TableCell>
                      <TableCell className="text-right font-semibold text-xs tabular-nums">
                        {agent.conversionRate}%
                      </TableCell>
                      <TableCell className="text-right font-bold text-xs tabular-nums">{agent.packsSold}</TableCell>
                      <TableCell className="text-right text-xs tabular-nums">
                        Rs. {agent.revenuePkr.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
