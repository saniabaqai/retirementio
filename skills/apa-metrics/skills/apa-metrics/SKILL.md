---
name: apa-metrics
description: >
  Pulls APA (Annual Plan Administration) metrics from BigQuery, computes
  week-over-week deltas and YoY completion pacing across 5 task types and
  2 tenants (ACC, GDL), and presents a formatted summary. Optionally publishes
  to Google Sheets (live XFN meeting artifact) and Notion (historical archive).

  Trigger on: "apa metrics", "apa update", "wow metrics", "weekly apa",
  "pull apa numbers", "task launch numbers", "apa dashboard", or any request
  for APA plan task launch/completion metrics.

  Flags: --publish (write to Sheet + Notion), --slack (post summary to Slack).
allowed-tools: [Read, Write, Bash, Glob, AskUserQuestion, mcp__gdl_mcp__execute_query, mcp__gsheetsgusto__create, mcp__gsheetsgusto__fetch, mcp__gsheetsgusto__update, mcp__gsheetsgusto__append, mcp__gsheetsgusto__add_sheet, mcp__gsheetsgusto__get_metadata, mcp__notiongusto__notion-search, mcp__notiongusto__notion-fetch, mcp__notiongusto__notion-create-pages, mcp__notiongusto__notion-update-page, mcp__slackgustoofficialmcp__slack_send_message, mcp__slackgustoofficialmcp__slack_search_channels]
---

# APA Week-over-Week Metrics

Pull 401(k) plan task metrics from BigQuery, compute WoW deltas and YoY pacing, and present results.

## Pre-flight

1. Load `references/config.md` for Sheet ID, Notion parent page, Slack channel, and plan year settings
2. If config doesn't exist, copy from `references/config-template.md` and ask the user to fill it in
3. Read display name mapping from config (task_type key → friendly name)
4. Note current date and derive the current ISO week start (Monday)

---

## Step 1: Run BigQuery queries

Run both queries in parallel via `mcp__gdl_mcp__execute_query`.

### Query A: Weekly Launches (by tenant)

```sql
WITH launch_daily AS (
    SELECT
        s.tenant_identifier AS tenant,
        pt.key AS task_type,
        DATE(pt.pending_state_at, 'America/New_York') AS launch_date,
        COUNT(DISTINCT pt.id) AS daily_launched
    FROM `data-gl.glproductionview.plan_tasks` pt
    JOIN `data-gl.glproductionview.dc_plans` dp ON pt.plan_id = dp.id
    JOIN `data-gl.glproductionview.sponsors` s ON dp.sponsor_id = s.id
    WHERE pt.key IN (
            'Compliance::CompensationCollection::Public::DcParticipantSeiCompensationCollectionTasker',
            'DcParticipantCompensationUpdateTasker',
            'DcParticipantComplianceRefundTasker',
            'DcPlanAnnualCompanyInfoTasker',
            'ProfitSharingProposalTasker')
        AND pt.plan_year = 2025
        AND (pt.state <> 'canceled' OR pt.state IS NULL)
        AND pt.pending_state_at >= TIMESTAMP('2026-01-01 00:00:00', 'America/New_York')
        AND dp.contribution_arrangement IN ('aca', 'eaca', 'qaca')
        AND s.tenant_identifier IN ('acc', 'gdl')
        AND (
            (pt.key = 'DcPlanAnnualCompanyInfoTasker'
                AND TIMESTAMP_TRUNC(dp.active_state_at, DAY, 'America/New_York')
                    <= TIMESTAMP_TRUNC(pt.pending_state_at, DAY, 'America/New_York')
                AND EXTRACT(YEAR FROM dp.active_state_at AT TIME ZONE 'America/New_York') <= 2025
                AND dp.active_state_at IS NOT NULL
                AND (EXTRACT(YEAR FROM dp.terminated_state_at AT TIME ZONE 'America/New_York') >= 2026
                     OR dp.terminated_state_at IS NULL))
            OR pt.key != 'DcPlanAnnualCompanyInfoTasker')
    GROUP BY 1, 2, 3
),
launch_weekly AS (
    SELECT
        tenant,
        task_type,
        DATE_TRUNC(launch_date, ISOWEEK) AS week_start,
        SUM(daily_launched) AS weekly_launched
    FROM launch_daily
    GROUP BY 1, 2, 3
)
SELECT
    tenant,
    task_type,
    week_start,
    weekly_launched,
    SUM(weekly_launched) OVER (
        PARTITION BY tenant, task_type ORDER BY week_start
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS cumulative_launched,
    LAG(weekly_launched) OVER (
        PARTITION BY tenant, task_type ORDER BY week_start
    ) AS prior_week_launched
FROM launch_weekly
ORDER BY tenant, task_type, week_start
```

### Query B: Weekly Completions (by tenant, YoY Pacing)

```sql
WITH completion_daily AS (
    SELECT
        s.tenant_identifier AS tenant,
        pt.key AS task_type,
        pt.plan_year,
        DATE(pt.completed_state_at, 'America/New_York') AS completion_date,
        COUNT(DISTINCT pt.id) AS daily_completed
    FROM `data-gl.glproductionview.plan_tasks` pt
    JOIN `data-gl.glproductionview.dc_plans` dp ON pt.plan_id = dp.id
    JOIN `data-gl.glproductionview.sponsors` s ON dp.sponsor_id = s.id
    WHERE pt.key IN (
            'Compliance::CompensationCollection::Public::DcParticipantSeiCompensationCollectionTasker',
            'DcParticipantCompensationUpdateTasker',
            'DcParticipantComplianceRefundTasker',
            'DcPlanAnnualCompanyInfoTasker',
            'ProfitSharingProposalTasker')
        AND pt.plan_year IN (2024, 2025)
        AND (pt.state <> 'canceled' OR pt.state IS NULL)
        AND pt.completed_state_at IS NOT NULL
        AND dp.contribution_arrangement IN ('aca', 'eaca', 'qaca')
        AND s.tenant_identifier IN ('acc', 'gdl')
        AND (
            (pt.plan_year = 2024 AND EXTRACT(YEAR FROM DATE(pt.pending_state_at, 'America/New_York')) >= 2025)
            OR (pt.plan_year = 2025 AND EXTRACT(YEAR FROM DATE(pt.pending_state_at, 'America/New_York')) >= 2026))
        AND DATE_DIFF(
                DATE(pt.completed_state_at, 'America/New_York'),
                DATE(EXTRACT(YEAR FROM DATE(pt.completed_state_at, 'America/New_York')), 1, 1), DAY)
            <= DATE_DIFF(CURRENT_DATE('America/New_York'), DATE(2026, 1, 1), DAY)
    GROUP BY 1, 2, 3, 4
),
completion_weekly AS (
    SELECT
        tenant,
        task_type,
        plan_year,
        DATE_TRUNC(completion_date, ISOWEEK) AS week_start,
        SUM(daily_completed) AS weekly_completed
    FROM completion_daily
    GROUP BY 1, 2, 3, 4
)
SELECT
    tenant,
    task_type,
    plan_year,
    week_start,
    weekly_completed,
    SUM(weekly_completed) OVER (
        PARTITION BY tenant, task_type, plan_year ORDER BY week_start
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS cumulative_completed,
    LAG(weekly_completed) OVER (
        PARTITION BY tenant, task_type, plan_year ORDER BY week_start
    ) AS prior_week_completed
FROM completion_weekly
ORDER BY tenant, task_type, plan_year, week_start
```

---

## Step 2: Compute WoW deltas and Overall row

Process the query results to build the metrics summary.

### 2a. For each (tenant, task_type) from Query A (launches):
- Find the row for the current week (may be partial) and the prior completed week
- Calculate: `wow_delta = current_weekly - prior_weekly`
- Calculate: `wow_pct = wow_delta / prior_weekly * 100` (handle division by zero)

### 2b. For each (tenant, task_type) from Query B (completions):
- Same WoW computation for plan_year = 2025
- Extract the plan_year = 2024 cumulative as the YoY comparison point
- Calculate: `yoy_delta = py2025_cumulative - py2024_cumulative`
- Calculate: `yoy_pct = yoy_delta / py2024_cumulative * 100`

### 2c. Compute derived rows:
- **"Combined" tenant:** Sum ACC + GDL for each task type
- **"Overall" task type:** Sum across all 5 task types for each tenant and combined
- Calculate WoW deltas and YoY pacing for all derived rows

### 2d. Handle zero-activity weeks:
- If a (tenant, task_type) has no row for a given week, treat weekly count as 0
- This matters for Compliance Refund which can have sparse weeks

---

## Step 3: Format terminal summary

Present a formatted summary using the display names from config.

### Output format:

```
# APA Metrics — Week of [YYYY-MM-DD]
(Partial week: Mon-[today] | Full weeks use Mon-Sun)

## Launches (PY 2025)

| Task Type              | Combined   | ACC        | GDL        | This Week | Last Week | WoW Delta      |
|------------------------|------------|------------|------------|-----------|-----------|----------------|
| Overall                |    XX,XXX |     XX,XXX |     XX,XXX |       XXX |       XXX |  -XX (-X%)     |
| Company Info           |    XX,XXX |     XX,XXX |     XX,XXX |       XXX |       XXX |  +XX (+X%)     |
| Compensation Collection|    XX,XXX |     XX,XXX |     XX,XXX |       XXX |       XXX |  -XX (-X%)     |
| SEI Compensation       |     X,XXX |      X,XXX |      X,XXX |       XXX |       XXX |  -XX (-X%)     |
| Compliance Refund      |     X,XXX |        XXX |        XXX |       XXX |       XXX |   -X (-X%)     |
| Profit Sharing         |    XX,XXX |     XX,XXX |     XX,XXX |       XXX |       XXX |  -XX (-X%)     |

## Completions (PY 2025 — YoY Pacing)

| Task Type              | Combined   | ACC        | GDL        | This Week | Last Week | WoW Delta | PY 2024 Pace | YoY Delta        |
|------------------------|------------|------------|------------|-----------|-----------|-----------|--------------|------------------|
| Overall                |    XX,XXX |     XX,XXX |     XX,XXX |       XXX |       XXX |      -XXX |       XX,XXX | +XX,XXX (+XX%)   |
| Company Info           |    XX,XXX |     XX,XXX |     XX,XXX |       XXX |       XXX |      -XXX |       XX,XXX | +XX,XXX (+XX%)   |
| ...                    |       ... |        ... |        ... |       ... |       ... |       ... |          ... |              ... |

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
  `[week_start, task_type, weekly_launched, cumulative_launched, weekly_completed, cumulative_completed, py2024_cumulative, wow_launch_delta, wow_completion_delta, yoy_delta]`
- Never overwrite existing rows — append only

### 4c. If the Sheet doesn't exist yet
- Create it using `mcp__gsheetsgusto__create` with the 4 tabs (Dashboard, Weekly History, Launch Details, Completion Details)
- Save the Sheet ID to config
- Share with the user

---

## Step 5: Publish to Notion (--publish flag)

Only run this step if the user passed `--publish` or explicitly asked to update Notion.

### 5a. Check for existing page
- Search under the APA parent page for a child page titled "Week of [YYYY-MM-DD]"
- If it exists, update it; if not, create a new one

### 5b. Page content
Create a Notion page with:
- **Title:** "APA Metrics — Week of [YYYY-MM-DD]"
- **Summary table:** Same data as the terminal output (launches + completions + deltas)
- **Commentary section:** Empty heading "Notes & Decisions" for manual annotation
- **Links:** Link to the Google Sheet for drill-down

### 5c. Parent page
- Nest under: `33cad673c6c280b6aa76fe976905290e` (Retirement APA Program page)

---

## Step 6: Post to Slack (--slack flag, future)

Only run this step if the user passed `--slack`.

Post a compact summary to the configured Slack channel:

```
APA Metrics — Week of [date]

Launches: [total cumulative] (+[wow] WoW)
Completions: [total cumulative] (+[wow] WoW) | YoY: +[yoy]% vs PY 2024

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
