"use client";

import { FEATURE_AREAS, TEAM_REGIONS } from "@/lib/constants";

interface FilterBarProps {
  month: string;
  featureArea: string;
  teamRegion: string;
  onMonthChange: (value: string) => void;
  onFeatureAreaChange: (value: string) => void;
  onTeamRegionChange: (value: string) => void;
  availableMonths: string[];
}

export default function FilterBar({
  month,
  featureArea,
  teamRegion,
  onMonthChange,
  onFeatureAreaChange,
  onTeamRegionChange,
  availableMonths,
}: FilterBarProps) {
  return (
    <div className="flex flex-wrap gap-3">
      <select
        value={month}
        onChange={(e) => onMonthChange(e.target.value)}
        className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 bg-white"
      >
        <option value="">All months</option>
        {availableMonths.map((m) => (
          <option key={m} value={m}>
            {formatMonth(m)}
          </option>
        ))}
      </select>

      <select
        value={featureArea}
        onChange={(e) => onFeatureAreaChange(e.target.value)}
        className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 bg-white"
      >
        <option value="">All feature areas</option>
        {FEATURE_AREAS.map((area) => (
          <option key={area} value={area}>
            {area}
          </option>
        ))}
      </select>

      <select
        value={teamRegion}
        onChange={(e) => onTeamRegionChange(e.target.value)}
        className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 bg-white"
      >
        <option value="">All teams / regions</option>
        {TEAM_REGIONS.map((region) => (
          <option key={region} value={region}>
            {region}
          </option>
        ))}
      </select>
    </div>
  );
}

function formatMonth(ym: string): string {
  const [year, month] = ym.split("-");
  const date = new Date(Number(year), Number(month) - 1);
  return date.toLocaleString("en-US", { month: "short", year: "numeric" });
}
