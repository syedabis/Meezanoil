"use client";

import * as React from "react";

import { format } from "date-fns";
import { CheckCircle2, ExternalLink, Home, MapPin, MessageSquare, Package, Search, XCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { VISIT_STATUS_META, VISIT_STATUS_VALUES, type VisitStatusType } from "@/lib/visits/constants";
import type { DashboardSummaryData, SerializedVisit } from "@/lib/visits/queries";

function getStatusBadgeVariant(status: VisitStatusType): "default" | "secondary" | "outline" | "destructive" {
  if (status === "PRODUCTIVE") return "default";
  if (status === "NON_PRODUCTIVE") return "destructive";
  if (status === "OTHER_USER") return "secondary";
  return "outline";
}

export function LiveFieldLogsView({ visits, summary }: { visits: SerializedVisit[]; summary: DashboardSummaryData }) {
  const [statusFilter, setStatusFilter] = React.useState<"ALL" | VisitStatusType>("ALL");
  const [search, setSearch] = React.useState("");
  const [selectedVisit, setSelectedVisit] = React.useState<SerializedVisit | null>(null);

  const filteredVisits = React.useMemo(() => {
    return visits.filter((v) => {
      if (statusFilter !== "ALL" && v.status !== statusFilter) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        v.visitCode.toLowerCase().includes(q) ||
        v.agentName.toLowerCase().includes(q) ||
        v.area.toLowerCase().includes(q) ||
        v.address.toLowerCase().includes(q) ||
        (v.customerName ?? "").toLowerCase().includes(q) ||
        v.pitchDelivered.toLowerCase().includes(q) ||
        v.customerResponse.toLowerCase().includes(q)
      );
    });
  }, [visits, statusFilter, search]);

  const whatsappSentCount = visits.filter((v) => v.whatsappStatus === "SENT").length;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-normal text-muted-foreground text-sm">Total Visits Logged</CardTitle>
            <Home className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl tabular-nums">{summary.totalVisits}</div>
            <p className="text-muted-foreground text-xs">{summary.conversionRate}% conversion rate</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-normal text-muted-foreground text-sm">Productive vs Non-Productive</CardTitle>
            <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl tabular-nums">
              {summary.productiveCount} / {summary.nonProductiveCount}
            </div>
            <p className="flex items-center gap-1 text-muted-foreground text-xs">
              <XCircle className="size-3" />
              {summary.doorNotOpenedCount} not opened • {summary.otherUserCount} other
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-normal text-muted-foreground text-sm">Total 500ml Packs Sold</CardTitle>
            <Package className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl tabular-nums">{summary.totalPacksSold}</div>
            <p className="text-muted-foreground text-xs">
              {summary.totalLiters} L • Rs. {summary.totalRevenuePkr.toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-normal text-muted-foreground text-sm">WhatsApp Updates Sent</CardTitle>
            <MessageSquare className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-bold text-2xl tabular-nums">{whatsappSentCount}</div>
            <p className="text-muted-foreground text-xs">Meta template notifications</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="font-semibold text-lg">GPS-Based Visit History</CardTitle>
              <CardDescription className="text-xs">
                Showing {filteredVisits.length} of {visits.length} recorded visits
              </CardDescription>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search rep, area, pitch, customer..."
                className="pl-8 text-xs"
              />
            </div>
          </div>

          <ToggleGroup
            type="single"
            value={statusFilter}
            onValueChange={(val) => setStatusFilter((val as "ALL" | VisitStatusType) || "ALL")}
            className="flex flex-wrap justify-start gap-1.5"
          >
            <ToggleGroupItem value="ALL" size="sm" variant="outline" className="text-xs">
              All ({visits.length})
            </ToggleGroupItem>
            {VISIT_STATUS_VALUES.map((st) => (
              <ToggleGroupItem key={st} value={st} size="sm" variant="outline" className="text-xs">
                {VISIT_STATUS_META[st].label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </CardHeader>

        <CardContent>
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Visit ID</TableHead>
                  <TableHead>Date &amp; Time</TableHead>
                  <TableHead>Representative</TableHead>
                  <TableHead>Area / Address</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">500ml Packs</TableHead>
                  <TableHead>Pitch &amp; Response</TableHead>
                  <TableHead>Voice</TableHead>
                  <TableHead>WhatsApp</TableHead>
                  <TableHead>GPS</TableHead>
                  <TableHead className="text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredVisits.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={11} className="py-10 text-center text-muted-foreground text-sm">
                      No matching visit records found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredVisits.map((visit) => {
                    const mapsUrl = `https://maps.google.com/?q=${visit.latitude},${visit.longitude}`;
                    const statusLabel = VISIT_STATUS_META[visit.status as VisitStatusType]?.label ?? visit.status;
                    return (
                      <TableRow key={visit.id}>
                        <TableCell className="font-mono text-xs">{visit.visitCode}</TableCell>
                        <TableCell className="whitespace-nowrap text-xs">
                          {format(new Date(visit.createdAt), "dd MMM, hh:mm a")}
                        </TableCell>
                        <TableCell className="font-medium text-xs">{visit.agentName}</TableCell>
                        <TableCell className="max-w-44 truncate text-xs">
                          <span className="font-medium">{visit.area}</span>
                          {visit.address ? ` • ${visit.address}` : ""}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={getStatusBadgeVariant(visit.status as VisitStatusType)}
                            className="text-[11px]"
                          >
                            {statusLabel}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-semibold text-xs tabular-nums">
                          {visit.packsSold}
                        </TableCell>
                        <TableCell className="max-w-52 truncate text-muted-foreground text-xs">
                          {visit.pitchDelivered}
                        </TableCell>
                        <TableCell className="text-xs">
                          {visit.audioUrl ? (
                            <Badge variant="secondary" className="text-[10px]">
                              {visit.audioDurationSec ? `${visit.audioDurationSec}s` : "Audio"}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-[10px]">
                            {visit.whatsappStatus}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-primary text-xs hover:underline"
                          >
                            <MapPin className="size-3" />
                            Map
                            <ExternalLink className="size-3" />
                          </a>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button size="xs" variant="ghost" onClick={() => setSelectedVisit(visit)}>
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={Boolean(selectedVisit)} onOpenChange={(open) => !open && setSelectedVisit(null)}>
        <DialogContent className="sm:max-w-lg">
          {selectedVisit && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <span>Visit {selectedVisit.visitCode}</span>
                  <Badge variant={getStatusBadgeVariant(selectedVisit.status as VisitStatusType)}>
                    {VISIT_STATUS_META[selectedVisit.status as VisitStatusType]?.label ?? selectedVisit.status}
                  </Badge>
                </DialogTitle>
                <DialogDescription>
                  Logged by {selectedVisit.agentName} ({selectedVisit.agentEmail}) on{" "}
                  {format(new Date(selectedVisit.createdAt), "PPpp")}
                </DialogDescription>
              </DialogHeader>

              <div className="flex flex-col gap-3 text-sm">
                <div className="grid grid-cols-2 gap-3 rounded-lg border p-3">
                  <div>
                    <div className="text-muted-foreground text-xs">500ml Packs Sold</div>
                    <div className="font-semibold">{selectedVisit.packsSold} pack(s)</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-xs">WhatsApp Status</div>
                    <div className="font-semibold">{selectedVisit.whatsappStatus}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-xs">Area</div>
                    <div className="font-medium">{selectedVisit.area}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-xs">Customer</div>
                    <div className="font-medium">
                      {selectedVisit.customerName || "Not recorded"}
                      {selectedVisit.customerPhone ? ` (${selectedVisit.customerPhone})` : ""}
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border p-3">
                  <div className="text-muted-foreground text-xs">Address</div>
                  <div className="mt-0.5">{selectedVisit.address || "—"}</div>
                </div>

                <div className="rounded-lg border p-3">
                  <div className="text-muted-foreground text-xs">Pitch Delivered</div>
                  <div className="mt-0.5">{selectedVisit.pitchDelivered}</div>
                </div>

                <div className="rounded-lg border p-3">
                  <div className="text-muted-foreground text-xs">Customer Response</div>
                  <div className="mt-0.5">{selectedVisit.customerResponse || "No response notes recorded."}</div>
                </div>

                {selectedVisit.audioUrl && (
                  <div className="rounded-lg border p-3">
                    <div className="mb-1.5 text-muted-foreground text-xs">
                      Voice Recording {selectedVisit.audioDurationSec ? `(${selectedVisit.audioDurationSec}s)` : ""}
                    </div>
                    <audio controls className="w-full" src={selectedVisit.audioUrl}>
                      <track kind="captions" />
                    </audio>
                  </div>
                )}

                <div className="flex items-center justify-between rounded-lg bg-muted p-3 text-xs">
                  <div>
                    <div className="font-medium">GPS Coordinates</div>
                    <div className="font-mono text-muted-foreground">
                      {selectedVisit.latitude.toFixed(6)}, {selectedVisit.longitude.toFixed(6)}
                      {selectedVisit.gpsAccuracy ? ` (±${Math.round(selectedVisit.gpsAccuracy)}m)` : ""}
                    </div>
                  </div>
                  <Button asChild size="sm" variant="outline">
                    <a
                      href={`https://maps.google.com/?q=${selectedVisit.latitude},${selectedVisit.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open in Maps
                    </a>
                  </Button>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedVisit(null)}>
                  Close
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
