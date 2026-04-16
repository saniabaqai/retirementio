"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { FeatureBreakdown } from "@/lib/types";

interface FeatureAreaBreakdownProps {
  data: FeatureBreakdown[];
}

export default function FeatureAreaBreakdown({
  data,
}: FeatureAreaBreakdownProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-sm font-medium text-gray-500 mb-4">
        Feedback by Feature Area
      </h3>
      {data.length === 0 ? (
        <p className="text-gray-400 text-sm py-8 text-center">No data yet</p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis type="number" tick={{ fontSize: 12 }} />
            <YAxis
              type="category"
              dataKey="feature_area"
              width={140}
              tick={{ fontSize: 12 }}
            />
            <Tooltip
              formatter={(value, name) => [
                value,
                name === "response_count" ? "Responses" : "NPS",
              ]}
            />
            <Bar
              dataKey="response_count"
              fill="#3b82f6"
              radius={[0, 4, 4, 0]}
              name="Responses"
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
