"use client";

import { TEAM_REGIONS } from "@/lib/constants";

interface FilterBarProps {
  month: string;
  teamRegion: string;
  onMonthChange: (value: string) => void;
  onTeamRegionChange: (value: string) => void;
  availableMonths: string[];
}

export default function FilterBar({
  month,
  teamRegion,
  onMonthChange,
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
