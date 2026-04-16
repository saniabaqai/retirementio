"use client";

import { TEAM_REGIONS } from "@/lib/constants";

interface TeamRegionDropdownProps {
  value: string;
  onChange: (value: string) => void;
}

export default function TeamRegionDropdown({
  value,
  onChange,
}: TeamRegionDropdownProps) {
  return (
    <div>
      <label
        htmlFor="team-region"
        className="block text-sm font-medium text-gray-700 mb-1"
      >
        Your team / region <span className="text-red-500">*</span>
      </label>
      <select
        id="team-region"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        <option value="">Select your team / region...</option>
        {TEAM_REGIONS.map((region) => (
          <option key={region} value={region}>
            {region}
          </option>
        ))}
      </select>
    </div>
  );
}
