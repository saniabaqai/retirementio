---
name: apa-metrics
description: >
  Pulls APA (Annual Plan Administration) metrics from BigQuery, computes
  week-over-week deltas and YoY completion pacing across task types and
  tenants, and presents a formatted summary. Optionally publishes
  to Google Sheets (live XFN meeting artifact) and Notion (historical archive).

  Trigger on: "apa metrics", "apa update", "wow metrics", "weekly apa",
  "pull apa numbers", "task launch numbers", "apa dashboard", or any request
  for APA plan task launch/completion metrics.

  Flags: --publish (write to Sheet + Notion), --slack (post summary to Slack).
allowed-tools: [Read, Write, Bash, Glob, AskUserQuestion, mcp__gdl_mcp__execute_query, mcp__gsheetsgusto__create, mcp__gsheetsgusto__fetch, mcp__gsheetsgusto__update, mcp__gsheetsgusto__append, mcp__gsheetsgusto__add_sheet, mcp__gsheetsgusto__get_metadata, mcp__notiongusto__notion-search, mcp__notiongusto__notion-fetch, mcp__notiongusto__notion-create-pages, mcp__notiongusto__notion-update-page, mcp__slackgustoofficialmcp__slack_send_message, mcp__slackgustoofficialmcp__slack_search_channels]
---

# APA Week-over-Week Metrics

Pull plan task metrics from BigQuery, compute WoW deltas and YoY pacing, and present results.

## Pre-flight

1. Load `references/config.md` — this contains all queries, IDs, task types, and settings
2. If config doesn't exist, copy from `references/config-template.md` and ask the user to fill it in
3. Read **Query A** (launches) and **Query B** (completions) from config under `## Queries`
4. Read tenant identifiers, task type keys, and display name mapping from config
5. Note current date and derive the current ISO week start (Monday)

---

## Step 1: Run BigQuery queries

Run both queries from config in parallel via `mcp__gdl_mcp__execute_query`.

- **Query A** returns: tenant, task_type, week_start, weekly_launched, cumulative_launched, prior_week_launched
- **Query B** returns: tenant, task_type, plan_year, week_start, weekly_completed, cumulative_completed, prior_week_completed

---

## Step 2: Compute WoW deltas and Overall row

Process the query results to build the metrics summary.

### 2a. For each (tenant, task_type) from Query A (launches):
- Find the row for the current week (may be partial) and the prior completed week
- Calculate: `wow_delta = current_weekly - prior_weekly`
- Calculate: `wow_pct = wow_delta / prior_weekly * 100` (handle division by zero)

### 2b. For each (tenant, task_type) from Query B (completions):
- Same WoW computation for the current plan year
- Extract the prior plan year cumulative as the YoY comparison point
- Calculate: `yoy_delta = current_py_cumulative - prior_py_cumulative`
- Calculate: `yoy_pct = yoy_delta / prior_py_cumulative * 100`

### 2c. Compute derived rows:
- **"Combined" tenant:** Sum all tenants for each task type
- **"Overall" task type:** Sum across all task types for each tenant and combined
- Calculate WoW deltas and YoY pacing for all derived rows

### 2d. Handle zero-activity weeks:
- If a (tenant, task_type) has no row for a given week, treat weekly count as 0
- Some task types may have sparse weeks

---

## Step 3: Format terminal summary

Present a formatted summary using the display names from config.

### Output format:

```
# APA Metrics — Week of [YYYY-MM-DD]
(Partial week: Mon-[today] | Full weeks use Mon-Sun)

## Launches (PY [current])

| Task Type              | Combined   | [Tenant 1] | [Tenant 2] | This Week | Last Week | WoW Delta      |
|------------------------|------------|-------------|-------------|-----------|-----------|----------------|
| Overall                |    XX,XXX |      XX,XXX |      XX,XXX |       XXX |       XXX |  -XX (-X%)     |
| [Task Display Name]    |    XX,XXX |      XX,XXX |      XX,XXX |       XXX |       XXX |  +XX (+X%)     |
| ...                    |       ... |         ... |         ... |       ... |       ... |            ... |

## Completions (PY [current] — YoY Pacing)

| Task Type              | Combined   | [Tenant 1] | [Tenant 2] | This Week | Last Week | WoW Delta | PY [prior] Pace | YoY Delta        |
|------------------------|------------|-------------|-------------|-----------|-----------|-----------|-----------------|------------------|
| Overall                |    XX,XXX |      XX,XXX |      XX,XXX |       XXX |       XXX |      -XXX |          XX,XXX | +XX,XXX (+XX%)   |
| ...                    |       ... |         ... |         ... |       ... |       ... |       ... |             ... |              ... |

---
As of [date time] ET
```

**Formatting rules:**
- Numbers with commas (e.g., 62,778)
- Positive deltas: `+N (+X%)`
- Negative deltas: `-N (-X%)`
- Zero delta: `0 (flat)`
- Current week is always labeled as partial if today is not Sunday

---

## Step 4: Publish to Google Sheet (--publish flag)

Only run this step if the user passed `--publish` or explicitly asked to update the Sheet.

### 4a. Dashboard tab
- Clear existing content and write the current week's summary tables
- Apply Gusto formatting: Kale 500 (#0A8080) headers, semantic green/red for deltas
- Include a "Last updated" timestamp

### 4b. Weekly History tab
- Append one row per task type with this week's data:
  `[week_start, task_type, weekly_launched, cumulative_launched, weekly_completed, cumulative_completed, prior_py_cumulative, wow_launch_delta, wow_completion_delta, yoy_delta]`
- Never overwrite existing rows — append only

### 4c. If the Sheet doesn't exist yet
- Create it using `mcp__gsheetsgusto__create` with the 4 tabs (Dashboard, Weekly History, Launch Details, Completion Details)
- Save the Sheet ID to config
- Share with the user

---

## Step 5: Publish to Notion (--publish flag)

Only run this step if the user passed `--publish` or explicitly asked to update Notion.

### 5a. Check for existing page
- Read the Notion parent page ID from config
- Search under it for a child page titled "Week of [YYYY-MM-DD]"
- If it exists, update it; if not, create a new one

### 5b. Page content
Create a Notion page with:
- **Title:** "APA Metrics — Week of [YYYY-MM-DD]"
- **Summary table:** Same data as the terminal output (launches + completions + deltas)
- **Commentary section:** Empty heading "Notes & Decisions" for manual annotation
- **Links:** Link to the Google Sheet for drill-down

---

## Step 6: Post to Slack (--slack flag, future)

Only run this step if the user passed `--slack`.

Post a compact summary to the configured Slack channel:

```
APA Metrics — Week of [date]

Launches: [total cumulative] (+[wow] WoW)
Completions: [total cumulative] (+[wow] WoW) | YoY: +[yoy]% vs PY [prior]

Top movers:
  [task type]: [direction] [delta] ([pct])
  [task type]: [direction] [delta] ([pct])

Full dashboard: [Sheet link]
```

---

## Error handling

- If BigQuery fails, show the error and suggest checking MCP connectivity
- If one query succeeds but the other fails, show partial results with a warning
- If Sheet/Notion publish fails, still show the terminal summary — never lose the data
- If a task type returns 0 rows, include it in the summary with zeros rather than omitting it
