import { neon } from "@neondatabase/serverless";
import { v4 as uuidv4 } from "uuid";
import { getNpsCategory, getSurveyMonth } from "./nps";
import type {
  SurveySubmission,
  SurveyResponse,
  MonthlyTrend,
  FeatureBreakdown,
  TeamComparison,
  ResponsesQuery,
  PaginatedResponses,
} from "./types";

function getClient() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return neon(url);
}

export async function initDb(): Promise<void> {
  const sql = getClient();
  await sql`
    CREATE TABLE IF NOT EXISTS nps_responses (
      id TEXT PRIMARY KEY,
      submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      survey_month TEXT NOT NULL,
      nps_score INTEGER NOT NULL CHECK (nps_score >= 0 AND nps_score <= 10),
      nps_category TEXT NOT NULL,
      whats_working TEXT,
      needs_improvement TEXT,
      feature_area TEXT NOT NULL,
      team_region TEXT NOT NULL,
      respondent_name TEXT,
      is_anonymous BOOLEAN NOT NULL DEFAULT TRUE
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_nps_survey_month ON nps_responses (survey_month)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_nps_feature_area ON nps_responses (feature_area)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_nps_team_region ON nps_responses (team_region)`;
}

export async function insertResponse(
  submission: SurveySubmission
): Promise<string> {
  const sql = getClient();
  const id = uuidv4();
  const now = new Date();

  await sql`
    INSERT INTO nps_responses (id, submitted_at, survey_month, nps_score, nps_category, whats_working, needs_improvement, feature_area, team_region, respondent_name, is_anonymous)
    VALUES (
      ${id},
      ${now.toISOString()},
      ${getSurveyMonth(now)},
      ${submission.nps_score},
      ${getNpsCategory(submission.nps_score)},
      ${submission.whats_working || null},
      ${submission.needs_improvement || null},
      ${submission.feature_area},
      ${submission.team_region},
      ${submission.respondent_name || null},
      ${!submission.respondent_name}
    )
  `;
  return id;
}

export async function getResponses(
  query: ResponsesQuery
): Promise<PaginatedResponses> {
  const sql = getClient();
  const page = query.page || 1;
  const limit = query.limit || 20;
  const offset = (page - 1) * limit;

  // Build WHERE conditions
  const conditions: string[] = [];
  const values: unknown[] = [];
  let paramIdx = 1;

  if (query.month) {
    conditions.push(`survey_month = $${paramIdx++}`);
    values.push(query.month);
  }
  if (query.feature_area) {
    conditions.push(`feature_area = $${paramIdx++}`);
    values.push(query.feature_area);
  }
  if (query.team_region) {
    conditions.push(`team_region = $${paramIdx++}`);
    values.push(query.team_region);
  }
  if (query.score_min !== undefined) {
    conditions.push(`nps_score >= $${paramIdx++}`);
    values.push(query.score_min);
  }
  if (query.score_max !== undefined) {
    conditions.push(`nps_score <= $${paramIdx++}`);
    values.push(query.score_max);
  }

  const where =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  // Use tagged template for simple queries, but for dynamic WHERE we need raw
  // Neon's sql tagged template doesn't support dynamic WHERE easily,
  // so we'll use separate queries for filtered vs unfiltered

  if (conditions.length === 0) {
    const countResult = await sql`SELECT COUNT(*)::int as total FROM nps_responses`;
    const rows = await sql`SELECT * FROM nps_responses ORDER BY submitted_at DESC LIMIT ${limit} OFFSET ${offset}`;
    return {
      data: rows as unknown as SurveyResponse[],
      total: countResult[0].total,
      page,
      limit,
    };
  }

  // For filtered queries, construct with tagged templates using conditionals
  const countResult = await sql`
    SELECT COUNT(*)::int as total FROM nps_responses
    WHERE
      (${query.month || null} IS NULL OR survey_month = ${query.month || null})
      AND (${query.feature_area || null} IS NULL OR feature_area = ${query.feature_area || null})
      AND (${query.team_region || null} IS NULL OR team_region = ${query.team_region || null})
      AND (${query.score_min ?? null} IS NULL OR nps_score >= ${query.score_min ?? null})
      AND (${query.score_max ?? null} IS NULL OR nps_score <= ${query.score_max ?? null})
  `;

  const rows = await sql`
    SELECT * FROM nps_responses
    WHERE
      (${query.month || null} IS NULL OR survey_month = ${query.month || null})
      AND (${query.feature_area || null} IS NULL OR feature_area = ${query.feature_area || null})
      AND (${query.team_region || null} IS NULL OR team_region = ${query.team_region || null})
      AND (${query.score_min ?? null} IS NULL OR nps_score >= ${query.score_min ?? null})
      AND (${query.score_max ?? null} IS NULL OR nps_score <= ${query.score_max ?? null})
    ORDER BY submitted_at DESC
    LIMIT ${limit} OFFSET ${offset}
  `;

  return {
    data: rows as unknown as SurveyResponse[],
    total: countResult[0].total,
    page,
    limit,
  };
}

export async function getMonthlyTrend(
  months: number = 12
): Promise<MonthlyTrend[]> {
  const sql = getClient();
  const rows = await sql`
    SELECT
      survey_month,
      COUNT(*)::int as response_count,
      COUNT(*) FILTER (WHERE nps_category = 'promoter')::int as promoters,
      COUNT(*) FILTER (WHERE nps_category = 'passive')::int as passives,
      COUNT(*) FILTER (WHERE nps_category = 'detractor')::int as detractors,
      ROUND(
        (COUNT(*) FILTER (WHERE nps_category = 'promoter') - COUNT(*) FILTER (WHERE nps_category = 'detractor'))::numeric
        / COUNT(*)::numeric * 100
      )::int as nps_score
    FROM nps_responses
    WHERE submitted_at >= NOW() - MAKE_INTERVAL(months => ${months})
    GROUP BY survey_month
    ORDER BY survey_month ASC
  `;
  return rows as unknown as MonthlyTrend[];
}

export async function getFeatureBreakdown(): Promise<FeatureBreakdown[]> {
  const sql = getClient();
  const rows = await sql`
    SELECT
      feature_area,
      COUNT(*)::int as response_count,
      ROUND(
        (COUNT(*) FILTER (WHERE nps_category = 'promoter') - COUNT(*) FILTER (WHERE nps_category = 'detractor'))::numeric
        / COUNT(*)::numeric * 100
      )::int as avg_nps
    FROM nps_responses
    WHERE submitted_at >= NOW() - INTERVAL '12 months'
    GROUP BY feature_area
    ORDER BY response_count DESC
  `;
  return rows as unknown as FeatureBreakdown[];
}

export async function getTeamComparison(): Promise<TeamComparison[]> {
  const sql = getClient();
  const rows = await sql`
    SELECT
      team_region,
      COUNT(*)::int as response_count,
      ROUND(
        (COUNT(*) FILTER (WHERE nps_category = 'promoter') - COUNT(*) FILTER (WHERE nps_category = 'detractor'))::numeric
        / COUNT(*)::numeric * 100
      )::int as nps_score
    FROM nps_responses
    WHERE submitted_at >= NOW() - INTERVAL '12 months'
    GROUP BY team_region
    ORDER BY nps_score DESC
  `;
  return rows as unknown as TeamComparison[];
}
