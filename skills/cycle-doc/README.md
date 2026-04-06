# cycle-doc

Automates the creation of GTM cycle planning documents. Pulls data from multiple sources and generates a first draft so you can focus on strategy, not data gathering.

## What it produces

A Notion document with:
1. **Executive Summary** — cycle performance vs. plan
2. **Metric Snapshot** — key metrics with PvP% and YoY%
3. **Top Learnings** — what worked and what didn't
4. **Next Cycle Themes** — forward-looking priorities
5. **Initiative Updates** — status by key driver
6. **Risks & Blockers** — what needs unblocking

All AI-generated content is highlighted in red for easy review.

## Trigger phrases

- "create cycle doc"
- "cycle lookback"
- "cycle plan"
- "Cycle X lookback"
- "create planning doc"

## Configuration required

Before using, edit `references/config.md` to set:
- Notion template URL
- Metrics Google Doc ID
- Slack channels mapped to key drivers
- Team/area name

## Usage

```
/cycle-doc
```

Claude will ask for:
1. Lookback cycle number (e.g., 7)
2. Plan cycle number (e.g., 8)
3. Cycle date range (e.g., "2/2 – 3/13")
