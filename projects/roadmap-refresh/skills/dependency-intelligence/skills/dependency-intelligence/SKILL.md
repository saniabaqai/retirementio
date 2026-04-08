# Dependency Intelligence Skill

## Trigger Phrases
- "refresh dependency intelligence"
- "update dependency patterns"
- "regenerate dependency data"
- "/dependency-intelligence"

## Overview

This skill analyzes historical dependency data from multiple sources and generates the `dependency-intelligence.json` reference file in `projects/roadmap-refresh/data/`. This reference file is consumed by the **dependency-surfacing** skill to improve accuracy when detecting and suggesting cross-team dependencies.

The skill is designed to be re-run periodically or on-demand as new data becomes available (e.g., new entries in the dependency tracker, additional historical spreadsheets, or feedback from teams about false positives/negatives).

## Inputs

### Required
- **Dependency Tracker** (Notion database): `collection://336ad673-c6c2-8059-bae6-000bd1b03fa6` — the current dependency tracker with historical entries
- **Domain Ownership** (reference file): `projects/roadmap-refresh/data/domain-ownership.json` — org hierarchy, team structure, product surfaces

### Optional (additional historical sources)
The user may provide links to additional data sources. Supported formats:
- **Google Sheets**: Use `mcp__gsheetsgusto__fetch` to read spreadsheet data
- **Google Docs**: Use `mcp__gdocsgusto__fetch` to read document content
- **Notion pages/databases**: Use `mcp__notiongusto__notion-fetch` or `mcp__notiongusto__notion-query-data-sources` to read Notion data

When the user provides additional sources, incorporate them into the analysis and note them in the `metadata.sources` array of the output file.

## Process

### Step 1: Load Current State
1. Read the existing `dependency-intelligence.json` if it exists (to understand current patterns)
2. Read `domain-ownership.json` for current team/org structure
3. Query the Dependency Tracker for all existing entries:
   ```sql
   SELECT * FROM "collection://336ad673-c6c2-8059-bae6-000bd1b03fa6"
   ```

### Step 2: Analyze Historical Data
For each data source, extract:

1. **Team pairings**: Which teams requested support from which other teams
   - Track the requesting team, receiving team, and what was asked
   - Note the dependency type (Build / Consult / Partner)
   - Count frequency of each pairing

2. **Domain triggers**: Keywords and phrases that appear in dependency descriptions
   - Group by receiving team
   - Note which keywords led to real dependencies vs. false positives

3. **Dependency shapes**: Recurring categories of asks
   - Platform capability requests
   - Compliance/regulatory routing
   - Gus/AI integration
   - Mobile parity
   - Payment infrastructure
   - Risk/auth gating
   - Data/reporting
   - Onboarding/commerce

4. **Anti-patterns**: Identify mentions that looked like dependencies but weren't
   - Same-group teams that resolved internally
   - Passing mentions without specific asks
   - Below-the-line or deprioritized items

### Step 3: Cross-Reference with Domain Ownership
- Validate that team names in historical data map to current teams in `domain-ownership.json`
- Flag any team name mismatches (teams may have been renamed or reorganized)
- Update team pairings to use current team names where possible
- Note any deprecated team names in the output for reference

### Step 4: Generate Confidence Signals
Based on the analysis, determine:
- **High confidence signals**: Patterns that reliably indicate a real dependency
- **Low confidence signals**: Patterns that often result in false positives

### Step 5: Output
Generate the updated `dependency-intelligence.json` file with the following structure:

```json
{
  "metadata": {
    "version": "<semver>",
    "last_generated": "<ISO date>",
    "sources": ["<list of data sources analyzed>"],
    "description": "Patterns extracted from historical dependency data..."
  },
  "team_pairings": {
    "description": "...",
    "pairings": [
      {
        "requesting_team": "<team name>",
        "receiving_team": "<team name>",
        "typical_type": "Build | Consult | Partner",
        "typical_ask": "<description of what's typically requested>",
        "frequency": "high | medium | low"
      }
    ]
  },
  "domain_triggers": {
    "description": "...",
    "triggers": {
      "<Receiving Team>": {
        "keywords": ["<keyword1>", "<keyword2>"],
        "typical_types": ["Build", "Consult"],
        "note": "<when this team is typically needed>"
      }
    }
  },
  "dependency_shapes": {
    "description": "...",
    "shapes": [
      {
        "name": "<shape name>",
        "description": "<what this category looks like>",
        "examples": ["<example1>", "<example2>"],
        "typical_type": "Build | Consult | Partner",
        "typical_effort": "Small | Medium | Large | X-Large"
      }
    ]
  },
  "confidence_signals": {
    "high_confidence": ["<signal1>", "<signal2>"],
    "low_confidence": ["<signal1>", "<signal2>"]
  },
  "anti_patterns": {
    "description": "...",
    "patterns": [
      {
        "pattern": "<description>",
        "example": "<example>"
      }
    ]
  }
}
```

### Step 6: Present Summary
After generating the file, present the user with:
- Number of team pairings identified (new vs. updated)
- Number of domain triggers per receiving team
- Any team name mismatches or stale data flagged
- Key changes from the previous version (if updating)

Ask the user to review before committing the updated file.

## Data Quality Guidelines

1. **Bias toward precision over recall**: It's better to miss a potential dependency than to surface too many false positives. The old tracker was retired specifically because it tracked too many requests.

2. **Weight recent data higher**: More recent dependency data is more likely to reflect current team structures and priorities.

3. **Preserve team voice**: When extracting "typical_ask" descriptions, use language that reflects how teams actually describe their needs.

4. **Flag uncertainty**: If a historical entry is ambiguous about which team is requesting vs. receiving, note it rather than guessing.

5. **Cross-validate team names**: Always check team names against `domain-ownership.json` and `team-registry.json`. Teams change names — don't propagate stale names.

## Reference Data
- Team Registry: `projects/roadmap-refresh/data/team-registry.json`
- Fiscal Calendar: `projects/roadmap-refresh/data/fiscal-calendar.json`
- Domain Ownership: `projects/roadmap-refresh/data/domain-ownership.json`
- Dependency Tracker (Notion): `collection://336ad673-c6c2-8059-bae6-000bd1b03fa6`

## Edge Cases
- **Team renames**: Map old team names to current names using domain-ownership.json. Note the mapping in output.
- **Merged/split teams**: If a historical team has been split, attribute dependencies to the most relevant current team based on the ask description.
- **Incomplete data**: If a source has missing fields (e.g., no receiving team specified), skip rather than guess.
- **Conflicting data**: If two sources disagree (e.g., one says Build, another says Consult for the same pairing), use the more recent source and note the conflict.
