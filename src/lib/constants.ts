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

export type TeamRegion = (typeof TEAM_REGIONS)[number];
