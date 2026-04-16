"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { TeamComparison as TeamComparisonType } from "@/lib/types";

interface TeamComparisonProps {
  data: TeamComparisonType[];
}

function getNpsColor(score: number): string {
  if (score >= 50) return "#22c55e";
  if (score >= 0) return "#eab308";
  return "#ef4444";
}

export default function TeamComparison({ data }: TeamComparisonProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-sm font-medium text-gray-500 mb-4">
        NPS by Team / Region
      </h3>
      {data.length === 0 ? (
        <p className="text-gray-400 text-sm py-8 text-center">No data yet</p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="team_region" tick={{ fontSize: 12 }} />
            <YAxis domain={[-100, 100]} tick={{ fontSize: 12 }} />
            <Tooltip
              formatter={(value) => [`${value}`, "NPS Score"]}
            />
            <Bar dataKey="nps_score" radius={[4, 4, 0, 0]} name="NPS">
              {data.map((entry, index) => (
                <Cell key={index} fill={getNpsColor(entry.nps_score)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
