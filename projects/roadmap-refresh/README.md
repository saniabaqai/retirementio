# Roadmap Refresh Project

Automation and tooling for Gusto's quarterly 6-month roadmap refresh process.

## What This Project Does

This project provides three main capabilities:

| Component | What It Does |
|-----------|-------------|
| **Roadmap Transcriber** | Takes a team's planning artifact (any format) and fills in their 6-month planning template in Notion |
| **Dependency Mapper** | Reads initiative details and flags which other teams might need to be involved |
| **Roadmap Explorer** | A web interface to query the roadmap (e.g., "show me Q2 releases", "what's Payroll working on") |

## Folder Structure

```
roadmap-refresh/
├── data/                    # Reference data (team lists, calendars, domain mapping)
├── skills/                  # Claude Code skills (agents)
│   ├── roadmap-transcriber/ # Transcribes planning artifacts → Notion template
│   └── dependency-mapper/   # Infers cross-team dependencies
└── apps/
    └── roadmap-explorer/    # Hosted UI for roadmap queries
```

## Quick Links

- [Overview, Goals & Approach](https://www.notion.so/32fad673c6c28132acfdfc9db5b622a9) — Process documentation
- [6-Month Planning Template](https://www.notion.so/32fad673c6c28104884afc3ceeaf3e14) — The template teams fill out
- [Central R&D Roadmap](https://www.notion.so/36580fc0780b4a369a838a7e884e175d) — The unified roadmap database
- [FY27 Cycle Calendar](https://www.notion.so/32bad673c6c281a88ef7e5debb20047b) — Cycle dates

## Getting Help

Slack: `#io-claude-help`
