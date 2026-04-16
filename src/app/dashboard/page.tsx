"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import FilterBar from "@/components/dashboard/FilterBar";
import NpsTrendChart from "@/components/dashboard/NpsTrendChart";
import ScoreDistribution from "@/components/dashboard/ScoreDistribution";
import FeatureAreaBreakdown from "@/components/dashboard/FeatureAreaBreakdown";
import TeamComparison from "@/components/dashboard/TeamComparison";
import VerbatimFeed from "@/components/dashboard/VerbatimFeed";
import type { DashboardStats } from "@/lib/types";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState("");
  const [featureArea, setFeatureArea] = useState("");
  const [teamRegion, setTeamRegion] = useState("");

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/stats?months=12");
      const data = await res.json();
      setStats(data);
    } catch {
      console.error("Failed to fetch stats");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const currentMonthData = stats?.monthly_trend.at(-1);
  const availableMonths = stats?.monthly_trend.map((t) => t.survey_month) || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Retirement App NPS Dashboard
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Monthly feedback from the Sales team
            </p>
          </div>
          <Link
            href="/survey"
            className="rounded-lg bg-blue-600 px-4 py-2 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Take Survey
          </Link>
        </div>

        {/* Filters */}
        <div className="mb-6">
          <FilterBar
            month={month}
            featureArea={featureArea}
            teamRegion={teamRegion}
            onMonthChange={setMonth}
            onFeatureAreaChange={setFeatureArea}
            onTeamRegionChange={setTeamRegion}
            availableMonths={availableMonths}
          />
        </div>

        {loading ? (
          <p className="text-gray-400 text-center py-20">
            Loading dashboard...
          </p>
        ) : !stats ? (
          <p className="text-gray-400 text-center py-20">
            Failed to load data
          </p>
        ) : (
          <>
            {/* Big NPS number */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="bg-white rounded-xl border border-gray-200 p-6 text-center">
                <p className="text-sm text-gray-500 mb-1">Current NPS</p>
                <p
                  className={`text-5xl font-bold ${
                    (currentMonthData?.nps_score ?? 0) >= 50
                      ? "text-green-600"
                      : (currentMonthData?.nps_score ?? 0) >= 0
                        ? "text-yellow-600"
                        : "text-red-600"
                  }`}
                >
                  {currentMonthData?.nps_score ?? "—"}
                </p>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-6 text-center">
                <p className="text-sm text-gray-500 mb-1">
                  Responses This Month
                </p>
                <p className="text-5xl font-bold text-gray-900">
                  {currentMonthData?.response_count ?? 0}
                </p>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-6 text-center">
                <p className="text-sm text-gray-500 mb-1">Total Responses</p>
                <p className="text-5xl font-bold text-gray-900">
                  {stats.monthly_trend.reduce(
                    (sum, t) => sum + t.response_count,
                    0
                  )}
                </p>
              </div>
            </div>

            {/* Trend + Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <NpsTrendChart data={stats.monthly_trend} />
              <ScoreDistribution data={stats.monthly_trend} />
            </div>

            {/* Feature + Team */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <FeatureAreaBreakdown data={stats.feature_breakdown} />
              <TeamComparison data={stats.team_comparison} />
            </div>

            {/* Verbatim Feed */}
            <VerbatimFeed
              month={month}
              featureArea={featureArea}
              teamRegion={teamRegion}
            />
          </>
        )}
      </div>
    </div>
  );
}
