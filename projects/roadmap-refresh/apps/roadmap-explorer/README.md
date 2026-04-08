# Roadmap Explorer

A web interface for querying and exploring the Central R&D Roadmap.

## Status: Scaffolding Only

This folder will contain the Switchboard-hosted application. Implementation is TBD.

## Planned Features

- **Search & Filter** — Find initiatives by team, quarter, status, keyword
- **Aggregations** — View by PM, by quarter, by company priority
- **Timeline Views** — Visual timeline of upcoming releases
- **Release Reports** — "What shipped in Q1?", "What's coming in Q2?"
- **Dependency Graph** — Visualize cross-team dependencies

## Technical Approach

- **Hosting:** Switchboard (see `/switchboard-hosting` skill)
- **Backend:** FastAPI (Python)
- **Frontend:** Simple HTML/JS or React
- **Data Source:** Notion API via MCP tools

## Getting Started

Once ready to build, use:
```
/switchboard-build
```

This will scaffold the FastAPI project structure.

## Example Queries to Support

| Query | What It Returns |
|-------|----------------|
| "Show me everything releasing in Q2" | Initiatives with Expected Delivery Mo in Aug-Oct 2026 |
| "What is Payroll working on?" | Initiatives where Driver Teams includes Payroll |
| "What shipped last month?" | Initiatives with status changes to "complete" |
| "Show dependencies on Money team" | Dependency records where Receiving Team = Money |
| "Initiatives at risk" | Initiatives with Status = At Risk |
