import { NextRequest, NextResponse } from "next/server";
import { getResponses } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;

    const result = await getResponses({
      month: searchParams.get("month") || undefined,
      feature_area: searchParams.get("feature_area") || undefined,
      team_region: searchParams.get("team_region") || undefined,
      score_min: searchParams.has("score_min")
        ? Number(searchParams.get("score_min"))
        : undefined,
      score_max: searchParams.has("score_max")
        ? Number(searchParams.get("score_max"))
        : undefined,
      page: Number(searchParams.get("page")) || 1,
      limit: Number(searchParams.get("limit")) || 20,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Responses error:", error);
    return NextResponse.json(
      { error: "Failed to fetch responses" },
      { status: 500 }
    );
  }
}
