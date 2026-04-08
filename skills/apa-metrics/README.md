# APA Metrics Skill

Automates weekly APA (Annual Plan Administration) metrics reporting for the Retirement team.

## What it does

- Pulls plan task launch and completion data from BigQuery
- Computes week-over-week deltas and year-over-year completion pacing
- Formats a summary table in the terminal
- Optionally publishes to Google Sheets and Notion

## Usage

In Claude Code, say any of:
- "apa metrics"
- "pull apa numbers"
- "weekly apa update"

### Flags

| Flag | What it does |
|------|-------------|
| `--publish` | Write results to Google Sheet + Notion |
| `--slack` | Post summary to Slack (future) |

## Setup

This skill requires a local config file that is **not checked into GitHub** (it contains internal query details).

1. Copy `skills/apa-metrics/references/config-template.md` to `config.md` in the same folder
2. Get the real values from the APA team lead (Akhila Raman)
3. Fill in the config: Sheet ID, Notion page, tenant IDs, task types, and SQL queries

The `config.md` file is already in `.gitignore` — it will stay on your machine only.

## Why is config not in GitHub?

This repo is shared across the I&O team. The APA queries reference internal data sources that are restricted to the Retirement team. Keeping them in a local config prevents accidental exposure to folks who shouldn't have that context.

## Owner

Akhila Raman — `#io-claude-help` for questions
