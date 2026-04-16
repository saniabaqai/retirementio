export const FEATURE_AREAS = [
  "Enrollment",
  "Contributions",
  "Compliance",
  "Reporting",
  "Plan Management",
  "Participant Experience",
  "Integrations",
  "Other",
] as const;

export const TEAM_REGIONS = [
  "West",
  "East",
  "Central",
  "Southeast",
  "Northeast",
  "Enterprise",
  "Mid-Market",
  "SMB",
] as const;

export type FeatureArea = (typeof FEATURE_AREAS)[number];
export type TeamRegion = (typeof TEAM_REGIONS)[number];
