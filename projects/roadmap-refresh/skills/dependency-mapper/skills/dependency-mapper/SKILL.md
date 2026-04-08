# Dependency Mapper Skill

## Purpose

Analyze initiative details and infer potential cross-team dependencies based on domain ownership data.

## Trigger Phrases

- "map dependencies"
- "find dependencies"
- "check for dependencies"
- "/dependency-mapper"

## Inputs Required

1. **Target** — One of:
   - Team name (analyze all their initiatives)
   - Initiative URL (analyze single initiative)
   - "all" (analyze entire roadmap)
2. **Mode** — "suggest" (just report) or "populate" (create dependency records)

## Process

### Step 1: Load Reference Data

Read from `projects/roadmap-refresh/data/`:
- `domain-ownership.json` — Domain → team mapping
- `team-registry.json` — Valid team names

### Step 2: Fetch Initiatives

Query the Central Roadmap database:
- URL: `https://www.notion.so/36580fc0780b4a369a838a7e884e175d`
- Data source: `collection://2a6a5c2f-c24e-4e99-b37d-df1fb255d4ca`

Filter by team if specified.

### Step 3: Analyze Each Initiative

For each initiative, analyze:
- `Initiative` (title)
- `Details` (description)
- `Driver Teams` (who's doing the work)

Look for domain keywords and patterns (see `references/dependency-patterns.md`).

### Step 4: Match Against Domain Ownership

For each detected domain:
1. Look up owning team in `domain-ownership.json`
2. If owning team ≠ driver team → potential dependency
3. Also check supporting teams

### Step 5: Output Results

**Suggest mode:** Return a table:

| Initiative | Detected Domain | Suggested Dependency | Confidence |
|------------|-----------------|---------------------|------------|
| ... | ... | ... | High/Medium/Low |

**Populate mode:** Also create entries in the Platform Dependencies database.

## Dependency Types

When creating dependency records, categorize as:
- **API/Integration** — Needs an API or data from another team
- **Platform Support** — Needs infrastructure/platform work
- **Shared Component** — Uses a component owned by another team
- **Process/Compliance** — Needs approval or compliance review
- **Data** — Needs data or analytics from another team

## Confidence Scoring

- **High** — Explicit mention of team/domain name
- **Medium** — Strong keyword match (e.g., "payment" → Money team)
- **Low** — Weak keyword match, may be false positive

Only auto-populate High confidence matches in "populate" mode.
