export interface SurveyResponse {
  id: string;
  submitted_at: string;
  survey_month: string;
  nps_score: number;
  nps_category: "promoter" | "passive" | "detractor";
  manager_feedback: string | null;
  org_improvement: string | null;
  team_region: string;
  respondent_name: string | null;
  is_anonymous: boolean;
}

export interface SurveySubmission {
  nps_score: number;
  manager_feedback?: string;
  org_improvement?: string;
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

export interface TeamComparison {
  team_region: string;
  nps_score: number;
  response_count: number;
}

export interface DashboardStats {
  monthly_trend: MonthlyTrend[];
  team_comparison: TeamComparison[];
}

export interface ResponsesQuery {
  month?: string;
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
