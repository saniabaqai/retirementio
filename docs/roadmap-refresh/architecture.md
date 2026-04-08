# Roadmap Refresh Architecture

How the pieces of the roadmap refresh system connect.

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        Team Planning                             │
│  (Google Docs, Slides, Notion — whatever format teams prefer)   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Roadmap Transcriber                           │
│         Reads source artifact → populates Notion template        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  6-Month Planning Template                       │
│                    (Notion — per team)                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Initiatives │  │ Dependencies │  │ Assumptions  │  ...      │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
                              │
            ┌─────────────────┼─────────────────┐
            │                 │                 │
            ▼                 ▼                 ▼
┌───────────────────┐ ┌───────────────┐ ┌───────────────────────┐
│  Central Roadmap  │ │  Dependency   │ │   Dependency Mapper   │
│     (Notion)      │ │   Tracker     │ │  Analyzes initiatives │
│                   │ │   (Notion)    │ │  → suggests deps      │
└───────────────────┘ └───────────────┘ └───────────────────────┘
            │                 │
            └─────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Roadmap Explorer                             │
│              (Switchboard-hosted web interface)                  │
│   - Query by team, quarter, status                              │
│   - Aggregate views (by PM, by priority)                        │
│   - Release reports                                             │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

1. **Teams plan** in whatever format works for them
2. **Transcriber agent** reads their artifact and populates the standardized template
3. **Template feeds** the Central Roadmap (initiatives) and Dependency Tracker (asks)
4. **Dependency Mapper** analyzes initiatives and suggests additional dependencies
5. **Roadmap Explorer** provides a queryable interface over all of this

## Data Sources

| Data | Location | Purpose |
|------|----------|--------|
| Domain ownership | `data/domain-ownership.json` | Maps domains → teams for dependency inference |
| Team registry | `data/team-registry.json` | Valid team names and types |
| Fiscal calendar | `data/fiscal-calendar.json` | Quarters, cycles, planning periods |
| Central Roadmap | Notion database | All initiatives across R&D |
| Dependency Tracker | Notion database | Cross-team dependency asks |
| Team Planning Pages | Notion pages | Per-team 6-month plans |

## Key Notion URLs

| Resource | URL |
|----------|-----|
| Overview & Process | https://www.notion.so/32fad673c6c28132acfdfc9db5b622a9 |
| Planning Template | https://www.notion.so/32fad673c6c28104884afc3ceeaf3e14 |
| Central Roadmap | https://www.notion.so/36580fc0780b4a369a838a7e884e175d |
| Team Planning Pages | https://www.notion.so/333ad673c6c28084ba25e73581cbbb75 |
