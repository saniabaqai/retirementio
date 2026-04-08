# Roadmap Transcriber Skill

## Purpose

Transcribe planning artifacts from any source format into Gusto's standardized 6-month roadmap template in Notion.

## Trigger Phrases

- "transcribe roadmap"
- "import planning doc"
- "fill in roadmap template"
- "/roadmap-transcriber"

## Inputs Required

1. **Source artifact URL** — The planning document to transcribe from (Google Doc, Slides, Notion, etc.)
2. **Team name** — Which team this plan belongs to
3. **Planning period** — e.g., "H1 FY27" or "Q1 FY27"

## Process

### Step 1: Load Reference Data

Read the following files from `projects/roadmap-refresh/data/`:
- `team-registry.json` — Validate team name
- `fiscal-calendar.json` — Validate planning period, get date ranges

### Step 2: Fetch Source Artifact

Use appropriate MCP tool based on URL:
- Google Docs → `mcp__gdocsgusto__fetch`
- Google Slides → `mcp__gslidesgusto__fetch`
- Notion → `mcp__notiongusto__notion-fetch`

### Step 3: Extract Information

Parse the source artifact for:

| Field | What to Look For |
|-------|------------------|
| Initiatives | Named projects, features, launches |
| Timeline | Dates, quarters, cycles, "by end of Q2" |
| DRI | Owner names, "led by", accountable person |
| Details | Description, scope, what's included |
| Dependencies | "requires", "blocked by", "needs X team" |
| Assumptions | "assuming", "if", conditions for success |
| Risks | "risk", "concern", "might not" |

### Step 4: Map to Template Schema

See `references/template-schema.md` for the complete field mapping.

### Step 5: Populate Notion

Use `mcp__notiongusto__notion-create-pages` or `mcp__notiongusto__notion-update-page` to:
1. Find or create the team's planning page
2. Add initiative entries to the embedded database
3. Fill in other template sections

### Step 6: Summarize

Return a summary to the user:
- Number of initiatives transcribed
- Any fields that couldn't be mapped
- Suggested follow-ups (missing DRIs, unclear timelines, etc.)

## Output Location

Team planning pages are created under:
https://www.notion.so/32fad673c6c28132acfdfc9db5b622a9

## Error Handling

- If team name doesn't match registry → Ask user to clarify
- If planning period invalid → Show valid options from fiscal-calendar.json
- If source artifact inaccessible → Explain which permissions are needed
