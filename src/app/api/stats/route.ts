import { NextRequest, NextResponse } from "next/server";
import {
  getMonthlyTrend,
  getFeatureBreakdown,
  getTeamComparison,
} from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const months = Number(searchParams.get("months")) || 12;

    const [monthly_trend, feature_breakdown, team_comparison] =
      await Promise.all([
        getMonthlyTrend(months),
        getFeatureBreakdown(),
        getTeamComparison(),
      ]);

    return NextResponse.json({
      monthly_trend,
      feature_breakdown,
      team_comparison,
    });
  } catch (error) {
    console.error("Stats error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
