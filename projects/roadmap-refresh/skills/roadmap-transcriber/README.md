# Roadmap Transcriber

A Claude Code skill that takes a team's planning artifact (in any format) and populates their 6-month planning template in Notion.

## What It Does

1. Reads the source planning artifact (Google Doc, Slides, Notion page, etc.)
2. Extracts key information: initiatives, timelines, DRIs, dependencies, assumptions
3. Maps the extracted data to the standardized template fields
4. Creates/updates entries in the team's 6-month planning page in Notion

## Usage

```
/roadmap-transcriber
```

The skill will prompt you for:
- The source artifact URL
- The team name
- The planning period (e.g., H1 FY27)

## Template Fields

See `skills/roadmap-transcriber/references/template-schema.md` for the complete field mapping.
