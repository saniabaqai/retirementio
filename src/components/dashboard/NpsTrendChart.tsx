"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { MonthlyTrend } from "@/lib/types";

interface NpsTrendChartProps {
  data: MonthlyTrend[];
}

function formatMonth(ym: string): string {
  const [year, month] = ym.split("-");
  const date = new Date(Number(year), Number(month) - 1);
  return date.toLocaleString("en-US", { month: "short", year: "2-digit" });
}

export default function NpsTrendChart({ data }: NpsTrendChartProps) {
  const chartData = data.map((d) => ({
    ...d,
    label: formatMonth(d.survey_month),
  }));

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-sm font-medium text-gray-500 mb-4">
        NPS Trend (Monthly)
      </h3>
      {data.length === 0 ? (
        <p className="text-gray-400 text-sm py-8 text-center">
          No data yet
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} />
            <YAxis
              domain={[-100, 100]}
              tick={{ fontSize: 12 }}
              tickFormatter={(v) => `${v}`}
            />
            <Tooltip
              formatter={(value) => [`${value}`, "NPS Score"]}
              labelFormatter={(label) => `${label}`}
            />
            <Line
              type="monotone"
              dataKey="nps_score"
              stroke="#3b82f6"
              strokeWidth={2.5}
              dot={{ r: 4, fill: "#3b82f6" }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
