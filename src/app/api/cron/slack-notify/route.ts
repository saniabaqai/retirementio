import { NextRequest, NextResponse } from "next/server";
import { postSurveyReminder } from "@/lib/slack";

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const success = await postSurveyReminder();

  if (success) {
    return NextResponse.json({ success: true });
  }

  return NextResponse.json(
    { error: "Failed to post Slack message" },
    { status: 500 }
  );
}
