"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CAMPAIGN_AREAS } from "@/lib/visits/constants";

interface CampaignFiltersProps {
  basePath: string;
}

export function CampaignFilters({ basePath }: CampaignFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentPeriod = searchParams.get("period") || "all";
  const currentArea = searchParams.get("area") || "all";

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  };

  return (
    <div className="flex flex-wrap items-end justify-end gap-2 lg:w-fit">
      <Select value={currentPeriod} onValueChange={(v) => updateParam("period", v)}>
        <SelectTrigger className="w-36" id="campaign-period" size="sm">
          <SelectValue placeholder="All Time" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectItem value="all">All Time</SelectItem>
            <SelectItem value="today">Today&apos;s Shift</SelectItem>
            <SelectItem value="yesterday">Yesterday</SelectItem>
            <SelectItem value="last-7-days">Last 7 Days</SelectItem>
            <SelectItem value="this-month">This Month</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>

      <Select value={currentArea} onValueChange={(v) => updateParam("area", v)}>
        <SelectTrigger className="w-48" id="campaign-area" size="sm">
          <SelectValue placeholder="All Areas" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectItem value="all">All Campaign Areas</SelectItem>
            {CAMPAIGN_AREAS.map((area) => (
              <SelectItem key={area} value={area}>
                {area}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
