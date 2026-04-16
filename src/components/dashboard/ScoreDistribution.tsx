"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { MonthlyTrend } from "@/lib/types";

interface ScoreDistributionProps {
  data: MonthlyTrend[];
}

export default function ScoreDistribution({ data }: ScoreDistributionProps) {
  const totals = data.reduce(
    (acc, d) => ({
      promoters: acc.promoters + d.promoters,
      passives: acc.passives + d.passives,
      detractors: acc.detractors + d.detractors,
    }),
    { promoters: 0, passives: 0, detractors: 0 }
  );

  const total = totals.promoters + totals.passives + totals.detractors;

  const chartData = [
    {
      name: "Promoters (9-10)",
      count: totals.promoters,
      pct: total ? Math.round((totals.promoters / total) * 100) : 0,
      color: "#22c55e",
    },
    {
      name: "Passives (7-8)",
      count: totals.passives,
      pct: total ? Math.round((totals.passives / total) * 100) : 0,
      color: "#eab308",
    },
    {
      name: "Detractors (0-6)",
      count: totals.detractors,
      pct: total ? Math.round((totals.detractors / total) * 100) : 0,
      color: "#ef4444",
    },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-sm font-medium text-gray-500 mb-4">
        Score Distribution
      </h3>
      {total === 0 ? (
        <p className="text-gray-400 text-sm py-8 text-center">No data yet</p>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} layout="vertical">
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="name"
                width={120}
                tick={{ fontSize: 12 }}
              />
              <Tooltip
                formatter={(value, _name, props) => [
                  `${value} (${(props?.payload as { pct: number })?.pct ?? 0}%)`,
                  "Responses",
                ]}
              />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="text-xs text-gray-400 mt-2 text-center">
            {total} total responses
          </p>
        </>
      )}
    </div>
  );
}
