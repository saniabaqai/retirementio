"use client";

import { FEATURE_AREAS } from "@/lib/constants";

interface FeatureAreaDropdownProps {
  value: string;
  onChange: (value: string) => void;
}

export default function FeatureAreaDropdown({
  value,
  onChange,
}: FeatureAreaDropdownProps) {
  return (
    <div>
      <label
        htmlFor="feature-area"
        className="block text-sm font-medium text-gray-700 mb-1"
      >
        Which area is this feedback about?{" "}
        <span className="text-red-500">*</span>
      </label>
      <select
        id="feature-area"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        <option value="">Select a feature area...</option>
        {FEATURE_AREAS.map((area) => (
          <option key={area} value={area}>
            {area}
          </option>
        ))}
      </select>
    </div>
  );
}
