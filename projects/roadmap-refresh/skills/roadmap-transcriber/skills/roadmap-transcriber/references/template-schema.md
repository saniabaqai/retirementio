# 6-Month Planning Template Schema

Fields in the standardized planning template and how to map source data to them. This is the canonical section structure — all references in SKILL.md and ingestion-guardrails.md use these names.

**Template link:** https://www.notion.so/32fad673c6c28104884afc3ceeaf3e14

---

## Team Overview (unnumbered)

| Field | Type | Description | Source Hints |
|---|---|---|---|
| Planning Period | Text | e.g., "Q1 FY27: May–Oct 2026" | Usually stated at top of doc |
| PM DRI | Text | Product Manager name | Look for "PM:", "Product Lead" |
| GTM DRI | Text | Go-to-Market lead | Look for "GTM:", "Marketing Lead" |
| FBOS DRI | Text | Finance/Biz Ops lead | Look for "Finance:", "Biz Ops" |

*Not populated by the transcriber — filled by the team.*

---

## ARR Goals (unnumbered)

| Question | Options |
|---|---|
| Are you on pace for your FY27 forecast? | Yes / No |
| Have you connected with FBOS on your rolling 12-month forecast? | Yes / No |
| Is everyone aligned? | Yes / No |

*Not populated by the transcriber — filled by the team.*

---

## Section 1 — Top Initiatives & Launches

This section has two parts written by the transcriber:

### 1a. Central Roadmap (inline database view)

A filtered view of the **Living Gusto Central Roadmap** database, scoped to the team. Initiatives written here appear in both the team's planning page and the unified Central Roadmap.

**Database:** `collection://2a6a5c2f-c24e-4e99-b37d-df1fb255d4ca`

| Field | Notion Property | Type | Required | Notes |
|---|---|---|---|---|
| Initiative name | `Initiative` | title | Yes | Use exact text from source |
| Company Priority | `Company Priority` | select | — | **Do not populate** — set by leadership after all teams submit |
| Workstream | `Workstream` | select | No | See options below |
| Driver teams | `Driver Teams` | multi_select | Yes | |
| Status | `Status` | select | Yes | On Track / At Risk / Off Track |
| DRI | `DRI` | text | Yes | Leave blank if not in source; user can fill in Notion |
| Details | `Details` | text | Yes | Exact from source; add [Inferred] fields separately |
| Expected start | `Expected Start Mo` | date | Yes | Month-level precision |
| Expected delivery | `Expected Delivery Mo` | date | Yes | Month-level precision |
| Partners | `Partners` | text | No | Partner teams or external partners |
| Timing type | `Timing Type` | select | No | Single date / Multiple milestones / Phased / Estimate / TBD |
| Timing notes | `Date / Timing Notes` | text | No | Original phrasing from source |

**Workstream options:**
- Expert Guidance on Web + Mobile
- Do It For Me on Web + Mobile
- 3P Interfaces
- Service at Scale
- For Accountants
- New Customers
- Expansion
- New Front Doors
- Major Benefits Initiatives
- Compliance
- Fast Accurate Timely Payments
- Cash Flow

### 1b. Notable Changes to Previous Plan (sub-table)

A simple table immediately below the Central Roadmap database. Header: **"Notable Changes to Previous Plan:"**

| Column | Type | Description |
|---|---|---|
| `Initiative Impacted` | Text | Initiative name |
| `What Changed & Why?` | Text | Change description + reason if stated |

**What belongs here:**
- Timeline slips or pull-ins of 1+ cycle (6+ weeks)
- Initiatives deprioritized since the last planning period
- Explicit scope changes or status regressions (On Track → At Risk)

**What does NOT belong here:**
- Net new initiatives (those go to the Central Roadmap DB above)
- Stretch goals (those go in the Central Roadmap DB with a stretch flag)

---

## Section 2 — Platform Dependency Asks

A filtered view of the **Dependency Tracker** database, scoped to the team.

**Database:** `collection://336ad673-c6c2-8059-bae6-000bd1b03fa6`

*Not populated by the transcriber — handled by the `/dependency-surfacing` skill.*

---

## Section 3 — Making It Real

This section has two tables, both written by the transcriber.

### 3a. Risks

| Column | Type | Options / Notes |
|---|---|---|
| `Risk` | Text | Description of the risk |
| `Likelihood` | Text | H / M / L |
| `Impact` | Text | H / M / L |
| `Mitigation` | Text | If stated in source, otherwise blank |
| `Who needs to decide` | Text | Leave blank — user fills manually |

### 3b. Headcount

| Column | Type |
|---|---|
| `Is incremental HC required to deliver your plan?` | Text — Yes / No + details |
| `Which open or critical roles need to be filled, and by when?` | Text — Role — MMDD |

---

## Section 4 — Below the Line

Items the team is explicitly NOT doing in the current planning period.

| Column | Type | Description |
|---|---|---|
| `Item` | Text | Name or description of deprioritized work |
| `Why deprioritized` | Text | Reason, if stated in source |
| `Revisit target` | Text | Quarter or date if mentioned (e.g., "Q2 FY27") |

Only items with explicit deprioritization signals belong here. Stretch goals (items below a Line of Confidence) go in the Central Roadmap DB with a stretch flag — not here.

---

## What the Transcriber Writes vs. Skips

| Section | Written by transcriber? | Notes |
|---|---|---|
| Team Overview | No | Filled by team |
| ARR Goals | No | Filled by team |
| Section 1a — Central Roadmap DB | **Yes** | Core output |
| Section 1b — Notable Changes | **Yes** | From change detection |
| Section 2 — Dependencies | No | Handled by `/dependency-surfacing` |
| Section 3a — Risks | **Yes** | From explicit mentions in source |
| Section 3b — Headcount | **Yes** | Extracted or asked directly |
| Section 4 — Below the Line | **Yes** | From explicit deprioritization signals |

---

## Changelog

| Date | Change |
|---|---|
| 2026-04-12 | Full rewrite to match actual template (4 sections, not 8); Team Overview and ARR Goals are unnumbered; Notable Changes is a sub-table in Section 1; Risks + Headcount are both in Section 3 |
| 2026-04-08 | Initial version |
