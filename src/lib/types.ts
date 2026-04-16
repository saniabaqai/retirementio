export interface SurveyResponse {
  id: string;
  submitted_at: string;
  survey_month: string;
  nps_score: number;
  nps_category: "promoter" | "passive" | "detractor";
  whats_working: string | null;
  needs_improvement: string | null;
  feature_area: string;
  team_region: string;
  respondent_name: string | null;
  is_anonymous: boolean;
}

export interface SurveySubmission {
  nps_score: number;
  whats_working?: string;
  needs_improvement?: string;
  feature_area: string;
  team_region: string;
  respondent_name?: string;
}

export interface MonthlyTrend {
  survey_month: string;
  nps_score: number;
  response_count: number;
  promoters: number;
  passives: number;
  detractors: number;
}

export interface FeatureBreakdown {
  feature_area: string;
  response_count: number;
  avg_nps: number;
}

export interface TeamComparison {
  team_region: string;
  nps_score: number;
  response_count: number;
}

export interface DashboardStats {
  monthly_trend: MonthlyTrend[];
  feature_breakdown: FeatureBreakdown[];
  team_comparison: TeamComparison[];
}

export interface ResponsesQuery {
  month?: string;
  feature_area?: string;
  team_region?: string;
  score_min?: number;
  score_max?: number;
  page?: number;
  limit?: number;
}

export interface PaginatedResponses {
  data: SurveyResponse[];
  total: number;
  page: number;
  limit: number;
}
