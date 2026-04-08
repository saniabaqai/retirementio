# jira-notion-sync

Syncs in-progress JIRA epics to a Notion database so leadership has visibility into active projects. Pulls epic metadata, shipped stories, and blocker signals directly from JIRA — never fabricates content.

## What it produces

1. **Epic Cards in Notion** — one entry per in-progress epic with title, team, release cycle, goal, audience, and problem statement
2. **Shipped Stories** — list of completed child stories per epic with JIRA links
3. **Blocker Detection** — flags epics with no activity in 14+ days
4. **Missing Info Flags** — marks fields as `[MISSING - needs PM input]` when JIRA data is incomplete
5. **Summary Report** — markdown report of missing information and potential blockers

## Trigger phrases

- "sync jira to notion"
- "update notion from jira"
- "sync epics"
- "jira notion sync"
- "pull epics into notion"

## Current scope

Currently configured for the **TAXEXP** (Tax Experiences) project. The SKILL.md includes instructions for expanding to all five tax team projects (TAXCALC, TAXPLAT, TAXACCT, TAXEXP, TPF).

## How it works

1. Queries JIRA for in-progress epics via JQL
2. Extracts structured fields (title, team, release cycle, goal, audience, problem)
3. Pulls shipped (Done) child stories for each epic
4. Checks for inactivity across child stories to flag blockers
5. Upserts into a Notion database (updates existing, creates new, flags stale)
6. Generates a summary report with missing info and blocker tables
