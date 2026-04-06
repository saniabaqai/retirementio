---
name: cycle-doc
description: >
  Creates a GTM Cycle Lookback / Plan Notion document by pulling real data from
  metrics docs, Notion pages, and Slack channels — then duplicating the team's
  standard Notion template and pre-filling it with a synthesized first draft.

  Trigger on: "cycle doc", "lookback", "cycle plan", "Cycle #X Lookback", "create
  planning doc", or any request to set up a Notion page for a GTM planning cycle.
allowed-tools: [Read, Write, AskUserQuestion, mcp__gdocsgusto__fetch, mcp__gdocsgusto__fetch_all_tabs, mcp__notiongusto__notion-search, mcp__notiongusto__notion-fetch, mcp__notiongusto__notion-duplicate-page, mcp__notiongusto__notion-update-page, mcp__notiongusto__notion-move-pages, mcp__notiongusto__notion-create-pages, mcp__slackgustoofficialmcp__slack_search_public_and_private, mcp__slackgustoofficialmcp__slack_read_channel]
---

# GTM Cycle Lookback / Plan Doc

Create a new cycle planning document by:
1. Pulling real data from metrics docs, Notion, and Slack
2. Duplicating the team's standard Notion template
3. Pre-filling each section with a synthesized first draft
4. Highlighting all AI-generated content in **red** for review

**Red highlight rule:** Any content you write or synthesize must use `{color="red_bg"}` so the user immediately knows what needs review.

---

## Step 0: Load configuration and gather inputs

### Load config
Read `references/config.md` to get:
- Notion template URL
- Metrics Google Doc ID
- Slack channels mapped to key drivers
- Team/area name
- Notion database IDs

If config doesn't exist, ask user to set it up first.

### Gather inputs
Ask the user for exactly three things (use `AskUserQuestion` if not provided):

1. **Lookback cycle number** — the cycle just completed (e.g., 7)
2. **Plan cycle number** — the cycle being planned (e.g., 8)
3. **Cycle date range** — start and end dates (e.g., "2/2 – 3/13")

Derive from the date range:
- `CYCLE_START` — start date in YYYY-MM-DD format (for Slack filters)
- `CYCLE_END` — end date in YYYY-MM-DD format
- `SHORT_RANGE` — compact display format (e.g., "2/2 – 3/13")

---

## Step 1: Pull all data sources in parallel

Launch these fetches simultaneously.

### 1a. Metrics Google Doc
Fetch the configured metrics document. Look for:
- Monthly metric actuals (Opps, Adds, ACV, GNARR, etc.)
- PvP% and YoY% for the most recent closed month
- Q forecast numbers and FY risk indicators
- Any forecast vs. plan narrative

### 1b. Recent Notion pages
Query the configured Notion database for recent pages:
- Filter by team/area tag if applicable
- Order by last modified, limit 10-20
- Fetch the 3-5 most relevant pages
- Look for: initiative status, risk flags, learnings

### 1c. Slack channels by key driver
For each configured Slack channel, search for messages since `CYCLE_START`:
- Query: `* after:CYCLE_START`
- Look for: initiative status, milestones, blockers, owner updates, decisions
- Group findings by key driver

---

## Step 2: Synthesize content for each section

Using everything gathered, draft content for each section below.
**All synthesized text must include `{color="red_bg"}`.**

When a source has thin or no signal, write a placeholder in red:
`[No updates found in sources — please fill in] {color="red_bg"}`

### 2a. Executive Summary (3-5 bullets)
Synthesize from the metrics doc:
- Most recent month's performance vs. plan (PvP%) for key metrics
- Q forecast vs. plan
- FY full-year health / risk trajectory

Format:
```
- [Team] wrapped **[Month]** with a **[hit/miss]** at [X]% to plan for [Metric 1], [Y]% to plan for [Metric 2] {color="red_bg"}
```

### 2b. Metric Snapshot table
Extract metric rows from the Google Doc:
- Most recent month actual
- PvP%
- YoY%
- Q forecast (% to plan + YoY growth)
- FY risk (🔴 🟡 🟢)

Draft a 1-2 sentence **Key takeaway** summarizing the metric story.

### 2c. Top Learnings (one bullet per key driver)
Pull the most significant outcome per key driver from Slack and Notion:
```
- **[Key Driver]** → [what happened / key outcome] {color="red_bg"}
```

### 2d. Cycle Themes for next cycle (3 bullets)
Based on signals about what's coming:
```
- **[Key Driver 1]**: [one-line theme] {color="red_bg"}
- **[Key Driver 2]**: [one-line theme] {color="red_bg"}
- **[Key Driver 3]**: [one-line theme] {color="red_bg"}
```

### 2e. Key Driver initiative updates
For each key driver, draft 2-4 initiative bullets based on relevant Slack channels:
```
**[Key Driver Name]** (from [channels]):
- **[Initiative name]** → [status and what's next] {color="red_bg"}
```

### 2f. Risks or blockers
Scan all sources for anything flagged as risk, blocker, dependency, or "help needed":
```
- **[Risk name]** {color="red_bg"}
  - Impact: [description]
  - Status: [current status / owner]
```

---

## Step 3: Duplicate the template and update references

### 3a. Duplicate the template
Use `notion-duplicate-page` on the configured template URL.
Note the new page URL.

### 3b. Update the page title
Use `notion-update-page` with `command: "update_properties"`:
```
title: "[Team] | Cycle #[N] Lookback / Cycle #[N+1] Plan ([SHORT_RANGE])"
```

### 3c. Fetch the duplicated page
Use `notion-fetch` to get the exact serialized content for subsequent updates.

### 3d. Replace cycle number references
Use `notion-update-page` with `command: "update_content"` to do global replacements:
- Old cycle number → current lookback cycle
- Next cycle number → current plan cycle
- Old date range → new SHORT_RANGE

---

## Step 4: Update content sections

Use `notion-update-page` with `command: "update_content"` to replace each section.
Keep `old_str` short and unique. Fetch the page again if a match fails.

Update sections in order:
1. Executive Summary
2. Metric Snapshot (key takeaway + table)
3. Top Learnings
4. Cycle Themes
5. Key Driver initiatives (each separately)
6. Risks / blockers

---

## Step 5: Handle databases (if applicable)

If the template includes embedded databases:
- Check if they were duplicated with the page
- Rename them appropriately for the new cycle
- If not duplicated, note this for the user to handle manually

---

## Step 6: Summary and handoff

End with a clear summary:

```
# Cycle Doc Created ✅

**Document:** [Notion link]

## What was auto-filled
- Executive summary (from metrics doc)
- Metric snapshot table
- Top learnings by key driver
- Cycle themes
- Initiative updates by key driver
- Risks and blockers

## What needs your review
All red-highlighted content needs your review and editing:
- Verify metrics are accurate
- Add context and nuance
- Fill in any placeholder sections
- Update initiative statuses

## Manual steps needed
- [ ] Review and edit all red-highlighted content
- [ ] Update any embedded databases
- [ ] Add any missing initiatives
- [ ] Share with stakeholders

## Sources used
| Source | Status |
|--------|--------|
| Metrics Doc | ✅ |
| Notion pages | ✅ (X pages) |
| Slack #channel-1 | ✅ (Y messages) |
| Slack #channel-2 | ⚠️ (sparse) |
```
