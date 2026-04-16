import { NextRequest, NextResponse } from "next/server";
import { insertResponse } from "@/lib/db";
import { TEAM_REGIONS } from "@/lib/constants";
import type { SurveySubmission } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body: SurveySubmission = await request.json();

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
      !body.team_region ||
      !TEAM_REGIONS.includes(body.team_region as (typeof TEAM_REGIONS)[number])
    ) {
      return NextResponse.json(
        { error: `team_region must be one of: ${TEAM_REGIONS.join(", ")}` },
        { status: 400 }
      );
    }

    if (body.manager_feedback && body.manager_feedback.length > 2000) {
      return NextResponse.json(
        { error: "manager_feedback must be under 2000 characters" },
        { status: 400 }
      );
    }

    if (body.org_improvement && body.org_improvement.length > 2000) {
      return NextResponse.json(
        { error: "org_improvement must be under 2000 characters" },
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
