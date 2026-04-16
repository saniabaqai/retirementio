import { NextRequest, NextResponse } from "next/server";
import { insertResponse } from "@/lib/db";
import { FEATURE_AREAS, TEAM_REGIONS } from "@/lib/constants";
import type { SurveySubmission } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body: SurveySubmission = await request.json();

    // Validate required fields
    if (
      body.nps_score === undefined ||
      body.nps_score < 0 ||
      body.nps_score > 10 ||
      !Number.isInteger(body.nps_score)
    ) {
      return NextResponse.json(
        { error: "nps_score must be an integer between 0 and 10" },
        { status: 400 }
      );
    }

    if (
      !body.feature_area ||
      !FEATURE_AREAS.includes(body.feature_area as (typeof FEATURE_AREAS)[number])
    ) {
      return NextResponse.json(
        { error: `feature_area must be one of: ${FEATURE_AREAS.join(", ")}` },
        { status: 400 }
      );
    }

    if (
      !body.team_region ||
      !TEAM_REGIONS.includes(body.team_region as (typeof TEAM_REGIONS)[number])
    ) {
      return NextResponse.json(
        { error: `team_region must be one of: ${TEAM_REGIONS.join(", ")}` },
        { status: 400 }
      );
    }

    if (body.whats_working && body.whats_working.length > 2000) {
      return NextResponse.json(
        { error: "whats_working must be under 2000 characters" },
        { status: 400 }
      );
    }

    if (body.needs_improvement && body.needs_improvement.length > 2000) {
      return NextResponse.json(
        { error: "needs_improvement must be under 2000 characters" },
        { status: 400 }
      );
    }

    const id = await insertResponse(body);
    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error("Survey submission error:", error);
    return NextResponse.json(
      { error: "Failed to submit survey" },
      { status: 500 }
    );
  }
}
