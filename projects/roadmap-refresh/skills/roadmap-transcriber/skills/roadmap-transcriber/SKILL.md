---
name: roadmap-transcriber
description: Extract initiatives from planning docs (Google Docs, Slides, Sheets, Notion), classify by EPDD tier (T1-T4), validate with human review, and write to the Central Roadmap. Use when someone asks to transcribe a roadmap, import a planning doc, extract or classify initiatives, or provides a planning document URL.
allowed-tools: [Read, mcp__gdocsgusto__fetch, mcp__gdocsgusto__list_tabs, mcp__gdocsgusto__fetch_tab, mcp__gslidesgusto__fetch, mcp__gsheetsgusto__fetch, mcp__gsheetsgusto__get_metadata, mcp__notiongusto__notion-fetch, mcp__notiongusto__notion-create-pages, mcp__notiongusto__notion-update-page, mcp__notiongusto__notion-search, mcp__notiongusto__notion-query-data-sources, AskUserQuestion]
---

# Roadmap Initiative Transcriber

Extract, classify, and validate R&D roadmap initiatives from planning documents, then transcribe them into the Central Roadmap with full metadata.

## Trigger Phrases

- "transcribe roadmap"
- "import planning doc"
- "extract initiatives"
- "classify initiatives"
- "tier my roadmap"
- "/roadmap-transcriber"
- Any request involving a planning document URL (Google Doc, Notion, Slides, Sheets)

---

## Overview

This skill runs in four phases, with two user-facing checkpoints before anything is written to Notion:

| Phase | What Happens | User Interaction |
|---|---|---|
| **Phase 1: Entry** | Collect source URL(s) if not provided | Ask for source if missing |
| **Phase 2: Ingest & Classify** | Fetch docs, extract initiatives, apply tiers, detect updates vs. net new, find planning page | Silent |
| **Checkpoint 0** | Confirm team name and Notion destination | Required before proceeding |
| **Checkpoint 1** | Review initiatives, tier reasoning, update/new decisions | Loop until confirmed |
| **Phase 3: Extract Supporting Sections** | Detect changes, risks, headcount, below-the-line | Silent |
| **Checkpoint 2** | Review and confirm each supporting section in sequence | Loop per section |
| **Phase 4: Write & Complete** | Write to Central Roadmap and team planning page | One final confirmation |

---

## CRITICAL: Source & Scope Constraints

**NEVER:**
- Proactively search for planning documents from other teams
- Use Notion search or Google Drive search to find documents the user hasn't linked
- Reference initiative data from sources the user hasn't explicitly shared

**ALWAYS:**
- Wait for the user to share a link or describe their initiatives
- If a document contains multiple teams, ask which team(s) to focus on
- If you need more context, ask the user rather than searching

### Target Databases

| Destination | URL |
|---|---|
| Central Roadmap | `collection://2a6a5c2f-c24e-4e99-b37d-df1fb255d4ca` |
| Team Planning Pages | `collection://333ad673-c6c2-8084-ba25-e73581cbbb75` |

---

## Phase 1: Entry

**If called from the orchestrator:** team name and planning doc URLs are already provided. Skip to Phase 2.

**If called standalone:** if triggered without a source URL, ask:

> To get started, paste a link to your planning document (Google Doc, Slides, Sheets, or Notion page). Or describe your initiatives and I'll help classify them.

---

## Phase 2: Ingest & Classify

Run silently — no user interaction until Checkpoint 0.

### Step 1: Fetch Source Documents

**Google Docs:** Use `mcp__gdocsgusto__list_tabs` first, then `mcp__gdocsgusto__fetch_tab` for relevant tabs. Look for tabs named "Plan", "Roadmap", "Cycle", "Q1"–"Q4", "H1", "H2".

**Google Slides:** Use `mcp__gslidesgusto__fetch`. Planning decks often have initiative tables on specific slides.

**Google Sheets:** Use `mcp__gsheetsgusto__get_metadata` first to list available sheets. If the roadmap tab isn't obvious from the names, note which tabs exist — you'll ask the user which to use in Checkpoint 0. Then fetch the relevant tab with `mcp__gsheetsgusto__fetch`.

Common sheet tab names for roadmaps: "Roadmap", "Initiatives", "Plan", "H1", "H2", "Q1"–"Q4".

Common column headers to look for:

| Column Type | Common Headers |
|---|---|
| Initiative name | "Initiative", "Project", "Name", "Item", "Work Item" |
| Priority | "Priority", "P0/P1/P2", "Tier", "Rank" |
| Owner/DRI | "Owner", "DRI", "PM", "Lead" |
| Timing | "Target", "ETA", "Due", "Quarter", "Cycle", "Date" |
| Status | "Status", "State", "Progress" |
| Size | "Size", "Effort", "T-shirt", "S/M/L" |
| Description | "Description", "Details", "Scope", "Summary" |

**Notion pages:** Use `mcp__notiongusto__notion-fetch`. If the page contains inline databases (`<database>` tags), these often contain structured initiative data.

**Multiple documents:** Process each document sequentially. After each, note which initiatives came from which source. Aggregate all initiatives into a single list before proceeding.

### Step 2: Extract Initiatives

Look for:
- Initiative names and descriptions
- Priority indicators (P0, P1, P2, or numbered rows)
- Size/complexity indicators (S, M, L, XL)
- Owner/DRI fields
- Timing (dates, quarters, cycles)
- Status indicators
- "Line of Confidence" dividers — items below the line are **stretch goals**, not deprioritized
- Existing tier assignments (T1, T2, etc.) — cross-reference with EPDD criteria

Mark stretch goals as `[Stretch]` in the output. Include them in Checkpoint 1 but do NOT include them in Section 7 (Below the Line) — they are stretch, not cut.

### Step 3: Infer Team Name

From the source document, look for:
- Document title (e.g., "Payroll Q1 FY27 Plan")
- Explicit team name references ("The Payroll team is planning...")
- Author/owner fields in document metadata
- Sheet or slide header text

Note the inferred team name — you'll confirm it alongside the Notion destination in Checkpoint 0.

### Step 4: Classify Initiatives (EPDD Tier Framework)

Apply Gusto's official EPDD product launch tier framework to each initiative.

#### Tier 1 — Major Product Launch 🏆

| Attribute | Criteria |
|---|---|
| **What it is** | MVP of a new product offering, or fundamental workflow change to a key product |
| **Customer experience** | Net-new product or fundamental change to the offering |
| **Business impact** | Significant positioning impact, category creation, new segment capture |
| **Dev complexity** | Often involves integrations or new technology |
| **Roadmap requirement** | Must be on the roadmap |
| **Launch mode** | GA Launch required (full compliance, pricing, support training) |

#### Tier 2 — Feature Launch 🚀

| Attribute | Criteria |
|---|---|
| **What it is** | New feature to existing product, or sizable enhancement |
| **Customer experience** | Clearly new or materially enhanced experience |
| **Business impact** | Solves problems in new/better ways; acquisition/attach potential |
| **Dev complexity** | Built on existing systems, moderate testing |
| **Roadmap requirement** | Must be on the roadmap |
| **Launch mode** | GA Launch required (optional graduation from Limited) |

#### Tier 3 — Feature Enhancement ⚡

| Attribute | Criteria |
|---|---|
| **What it is** | Enhancements to existing feature, UX improvements, performance |
| **Customer experience** | Improves things for existing customers; fills gaps |
| **Business impact** | Operational efficiency; not a primary acquisition driver |
| **Dev complexity** | Low complexity, established tech, minimal testing |
| **Roadmap requirement** | Typically on roadmap |
| **Launch mode** | Limited Launch available (5–50 customers, feature-flagged) |

#### Tier 4 — Small Improvements ✨

| Attribute | Criteria |
|---|---|
| **What it is** | Small UX tweaks, quality fixes, typos, visual polish |
| **Customer experience** | Polishes existing experiences; fit-and-finish |
| **Business impact** | Very low risk; quick wins |
| **Dev complexity** | No meaningful risk, quick turnaround |
| **Roadmap requirement** | Not required on roadmap |
| **Launch mode** | No GA requirement |

**Tier 4 items will NOT be written to the Central Roadmap or team planning page.** They will be surfaced in Checkpoint 1 so the user is aware, but the default is to omit them.

#### Classification Decision Tree

1. Is this a new product or fundamental workflow change? → **Tier 1**
2. Is this a clearly new feature that could drive acquisition? → **Tier 2**
3. Is this improving something that exists for current customers? → **Tier 3**
4. Is this a small polish, fix, or tweak? → **Tier 4**

When between two tiers, consider: customer blast radius, cross-functional involvement needed, Limited vs. GA Launch requirement, technical complexity.

### Step 5: Apply Data Guardrails

Apply these to every extracted initiative.

#### Date Normalization

Convert fuzzy timing to the **last day of the referenced period**.

| Source Says | Maps To | Notes |
|---|---|---|
| "May" | 2026-05-31 | Last day of month |
| "early May" | 2026-05-15 | Mid-month estimate |
| "late May" | 2026-05-31 | Last day of month |
| "Q1" / "Q1 FY27" | 2026-07-31 | Last day of Q1 (May–Jul) |
| "Q2" / "Q2 FY27" | 2026-10-31 | Last day of Q2 (Aug–Oct) |
| "Q3" / "Q3 FY27" | 2027-01-31 | Last day of Q3 (Nov–Jan) |
| "Q4" / "Q4 FY27" | 2027-04-30 | Last day of Q4 (Feb–Apr) |
| "H1" / "H1 FY27" | 2026-10-31 | Last day of H1 |
| "H2" / "H2 FY27" | 2027-04-30 | Last day of H2 |
| "Cycle 1" | 2026-06-12 | |
| "Cycle 2" | 2026-07-31 | |
| "Cycle 3" | 2026-09-11 | |
| "Cycle 4" | 2026-10-30 | |
| "Cycle 5" | 2026-12-11 | |
| "Cycle 6" | 2027-01-29 | |
| "Cycle 7" | 2027-03-12 | |
| "Cycle 8" | 2027-04-30 | |
| "end of year" | 2027-04-30 | Last day of fiscal year |
| "summer" | 2026-07-31 | End of Q1 |
| No timing given | `null` | Flag as gap |

Always preserve the original phrasing alongside the normalized date:
```
Expected Delivery: 2026-07-31
Timing Notes: "Q1" [as stated in source]
```

#### Status Inference

| Status | Signals |
|---|---|
| **Not Started** | "planned", "will", future tense, no progress mentioned |
| **In Progress** | "working on", "building", "currently", partial completion mentioned |
| **At Risk** | "behind", "slipping", "blocker", "concerned", explicit risk callout |
| **On Track** | "on schedule", "on track", progress milestones met |
| **Complete** | "launched", "shipped", "done", "released", past tense completion |

If status is unclear, default to **Not Started** and flag as a gap.

#### Update vs. Net New Detection

For each extracted initiative, query `collection://2a6a5c2f-c24e-4e99-b37d-df1fb255d4ca` for existing entries from the same team.

Match by:

| Signal | Weight |
|---|---|
| Exact name match | Definite match |
| Similar name (>80%) | Likely match |
| Same team + similar description | Probable match |

For each match, prepare a field diff to surface in Checkpoint 1:

```
"Same-Day Payroll Launch" → matches existing "Same-Day Payroll"

| Field          | Current        | New              | Change           |
|----------------|----------------|------------------|------------------|
| Expected Delivery | 2026-06-30  | 2026-07-31       | Slipped 1 month  |
| Details        | "Beta customers" | "All customers" | Scope expanded   |
```

Unmatched initiatives are flagged as **NET NEW**.

### Step 6: Find Team Planning Page

Query `collection://333ad673-c6c2-8084-ba25-e73581cbbb75` to list all team planning pages.

Find the page whose title most closely matches the inferred team name. Prepare to present this match for confirmation in Checkpoint 0.

---

## Checkpoint 0: Team & Destination Confirmation

Before presenting any extractions, confirm the team and Notion destination. This prevents writing to the wrong page.

Present exactly:

> I found **[N] initiatives** in your planning doc. Before we review them, let me confirm where to write:
>
> **Team:** [Inferred team name]
> **Planning page:** [[Page title]]([link])
>
> I'll write initiatives to the Central Roadmap and supporting sections to the planning page above. Does this look right?

If the user corrects either:
- Update the team name
- Re-search `collection://333ad673-c6c2-8084-ba25-e73581cbbb75` with the corrected name
- Present the new match and confirm again

If no planning page match is found:
> I couldn't find a planning page for [team name] in the template library. Please share your planning page URL and I'll write to it directly.

**Do not proceed past Checkpoint 0 until both the team name and Notion destination are confirmed.**

If the user provided a Google Sheet with ambiguous tabs, also confirm the correct tab here.

---

## Checkpoint 1: Initiative Review

Present all extracted initiatives for review. Loop until the user confirms.

### Output Format

```markdown
## [Team Name] — Initiatives Found

**Source:** [URL(s)]
**Planning period:** [H1 FY27 / H2 FY27]

---

### Initiatives to write ([N] total)

| # | Initiative | Tier | Expected Delivery | DRI | Status | Action |
|---|---|---|---|---|---|---|
| 1 | [exact name] | T2 🚀 | 2026-07-31 ("Q1") | Chris C. | In Progress | UPDATE |
| 2 | [exact name] | T3 ⚡ | 2026-10-31 ("Q2") | — | Not Started | NEW |
| 3 | [exact name] ⭐ [Stretch] | T2 🚀 | 2027-01-31 ("Q3") | [Name] | Not Started | NEW |

---

### Tier reasoning

**[Initiative 1]:** T2 because it's a new feature to an existing product that could drive acquisition and requires a GA launch. [confidence: high]

**[Initiative 2]:** T3 because it enhances an existing feature for current customers, fits within existing systems, and is eligible for Limited Launch. [confidence: medium — could be T2 if scope expands]

---

### Update decisions needed

| # | Your initiative | Matches existing | What changed |
|---|---|---|---|
| 1 | [Your name] | [Existing entry name] | Delivery slipped 1 month, scope expanded |

For each: is this an **UPDATE** to the existing entry or a **NET NEW** separate initiative?

---

### Tier 4 items — will NOT be written to Notion

- **[Item]** — [reason, e.g., "small UX fix, no GA requirement"]
- **[Item]** — [reason]

If any of these should be included, say so and I'll reclassify.

---

### Data gaps — non-blocking

These can be filled directly in Notion after writing:
- Initiative 2: DRI not found in source
- Initiative 3: Timing not specified

---

Does this look right? Let me know any changes (tiers, DRIs, update/new decisions), or say "looks good" to continue.
```

**What the user can do in this loop:**
- Correct tier classifications
- Add DRIs or timing for gap items
- Confirm update vs. net new for matched initiatives
- Reclassify Tier 4 items to include them
- Remove initiatives that shouldn't be included
- Say "looks good" or equivalent to proceed

**Gaps are non-blocking.** If DRI or timing is missing after the user's response, write `null` / blank for those fields and proceed. The user can fill them in Notion.

**Do not proceed past Checkpoint 1 until update/net-new decisions are resolved for all matched initiatives.** All other gaps are optional.

---

## Phase 3: Extract Supporting Sections

Run silently after Checkpoint 1 is confirmed — no user interaction until Checkpoint 2.

### Timeline & Priority Changes

Query `collection://2a6a5c2f-c24e-4e99-b37d-df1fb255d4ca` filtered by team name to get current initiatives. Compare against what was extracted in Phase 2.

Flag as a significant change if:

| Change Type | Detection Logic |
|---|---|
| **Timeline slip** | Delivery moved back by 1+ cycle (6+ weeks) |
| **Timeline pull-in** | Delivery moved up by 1+ cycle |
| **Deprioritized** | In Central Roadmap but absent from planning doc, or explicitly cut |
| **Scope change** | Significant description changes |
| **Status regression** | Status moved to "At Risk" or "Off Track" |

Also scan the planning doc for explicit language: "slipping", "delayed", "pushed to", "reprioritized", "deprioritized", "cut", "descoped", "no longer pursuing", "on hold."

### Section 8 — Risks & Escalations

Extract **explicit mentions only**:
- "risk", "concern", "worried about", "might not", "could break"
- "depends on [team]", "blocked by", "waiting on"
- "capacity", "bandwidth", "resource constrained"

Do NOT heavily infer. If risks aren't obvious in the source, the section will be sparse — that's fine.

For each risk, extract: **Risk** description, **Likelihood** (H/M/L), **Impact** (H/M/L), **Mitigation** (if stated in source, otherwise blank).

### Section 6 — Headcount

Look for: headcount, hiring, roles, backfills, "need a [role]", "additional engineer", contractor or vendor needs.

### Section 7 — Below the Line

Scan for explicit deprioritization language:
- "not doing", "won't pursue", "cutting", "cut", "deprioritized", "deprioritizing"
- "backlog", "parking lot", "ice box"
- "not this half", "not this quarter", "pushing out"
- "below the line"

**Do NOT include:**
- Items that are simply lower priority but still planned
- Stretch goals below a Line of Confidence — those are `[Stretch]` initiatives, not deprioritized items

For each item found: **Item** name, **Why deprioritized** (if stated), **Revisit target** (if mentioned).

---

## Checkpoint 2: Supporting Sections Review

Present each section in sequence. **Loop on each section until the user confirms it before moving to the next.** The user can say "looks good", "skip", "add more", etc.

### Section 1b — Notable Changes to Previous Plan

If changes found:

```
[Section 1 — Notable Changes to Previous Plan]

Changes I found vs. your current Central Roadmap entries:

| Initiative Impacted | What Changed & Why? | Source |
|---|---|---|
| Same-Day Payroll | Delivery slipped Q1 → Q2 | Compared to Central Roadmap |
| Tax Filing v2 | "Pushed to H2 due to resource constraints" | Explicit mention (slide 7) |
| Multi-state Payroll | Appears deprioritized — not in planning doc | Inferred from absence |

Anything to add or change? Or does this look right?
```

If no changes found:

```
[Section 1 — Notable Changes to Previous Plan]

I didn't find significant changes vs. your current Central Roadmap entries. Is there anything to document here, or should we skip this section?
```

---

### Section 3 — Making It Real: Risks

If risks found:

```
[Section 3 — Risks]

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Dependency on Platform team not yet committed | M | H | — |
| Q1 timeline aggressive given current velocity | M | M | "Could descope feature X" |

Anything to add or change? Or does this look right?
```

If no risks found:

```
[Section 3 — Risks]

I didn't find obvious risks in your planning materials. Want to add any here, or skip this section?
```

---

### Section 3 — Making It Real: Headcount

If headcount info found in doc:

```
[Section 3 — Headcount]

I found this in your planning doc:

| Question | Response |
|---|---|
| Is incremental HC required to deliver your plan? | Yes — 1 Senior Engineer |
| Which open or critical roles need to be filled, and by when? | Senior Engineer — June 2026 |

Does this look right?
```

If no headcount info found:

```
[Section 3 — Headcount]

Two quick questions:

1. Is incremental headcount required to deliver your plan? (Yes / No — if yes, which roles and how many?)
2. Are there any open or critical roles that need to be filled, and by when?

Or say "skip" to leave this section blank.
```

---

### Section 4 — Below the Line

If deprioritized items found:

```
[Section 4 — Below the Line]

Items I found that appear explicitly deprioritized or cut:

| Item | Why deprioritized | Revisit target |
|---|---|---|
| Contractor payments v2 | "Resource constraints" | Q2 FY27 |
| Multi-currency support | — | — |

Anything to add or change? Or does this look right?
```

If none found:

```
[Section 4 — Below the Line]

I didn't find items explicitly marked as deprioritized or cut. Is there anything your team is NOT doing this half that you'd like to document, or should we skip this section?
```

---

## Phase 4: Write & Complete

After all Checkpoint 2 sections are confirmed, present a one-line write confirmation:

> Ready to write **[N] initiatives** to the Central Roadmap and supporting sections to [[Team Name] planning page]([link]). Proceed?

Wait for confirmation, then write.

### Central Roadmap Schema Mapping

| Template Field | Notion Property | Type |
|---|---|---|
| Initiative name | `Initiative` | title |
| Driver team | `Driver Teams` | multi_select |
| DRI | `DRI` | text |
| Expected start | `Expected Start Mo` | date |
| Expected delivery | `Expected Delivery Mo` | date |
| Status | `Status` | select: On Track / At Risk / Off Track |
| Details | `Details` | text |
| Partners | `Partners` | text |
| Timing notes | `Date / Timing Notes` | text |
| Timing type | `Timing Type` | select |
| Workstream | `Workstream` | select |

**Company Priority — do not assign.** This field is set by leadership after all teams submit. Never populate it and never flag it as a gap.

**For updates:** use `mcp__notiongusto__notion-update-page` with the existing page URL.

**For net new:** use `mcp__notiongusto__notion-create-pages`:
```json
{
  "parent": {
    "data_source_url": "collection://2a6a5c2f-c24e-4e99-b37d-df1fb255d4ca"
  }
}
```

### Team Planning Page — Section Mapping

Write confirmed content to the team's planning page using `mcp__notiongusto__notion-update-page`:

| Section | Notion Target | Columns |
|---|---|---|
| Section 1b — Notable Changes | "Notable Changes to Previous Plan" table | `Initiative Impacted`, `What Changed & Why?` |
| Section 3 — Risks | Risks table | `Risk`, `Likelihood`, `Impact`, `Mitigation` (leave `Who needs to decide` blank) |
| Section 3 — Headcount | Headcount table | Question / Response rows |
| Section 4 — Below the Line | Below the Line table | `Item`, `Why deprioritized`, `Revisit target` |

### Completion Message

```
Your plans have been written to Notion.

- Central Roadmap: [N] initiatives ([X] new, [Y] updated) — [link]
- [Team Name] planning page — [link]

Next: surface cross-team dependencies with /dependency-surfacing
```

---

## Preserve the Product Team's Voice

For initiative details (name, description, scope):
- Use **exact words and phrasing** from the source document
- Do NOT paraphrase, summarize, or "clean up" the language
- Preserve the team's tone, even if informal

When to infer (always mark clearly as `[Inferred]`):

| Field | Inference Guidance |
|---|---|
| **Customer Impact** | Who benefits? What problem does this solve? |
| **Business Impact** | Revenue, retention, efficiency, or strategic value |
| **Why Prioritized** | Why this over other work? |

Format:
```
Details: "Launch same-day payroll for all customers" [exact from source]
Customer Impact: [Inferred] Enables employees to access earned wages immediately.
Business Impact: [Inferred] Differentiator vs. competitors; supports retention in price-sensitive segments.
```

Never infer: initiative names, DRI names, specific dates or commitments, dependencies on other teams.

---

## Edge Cases

**Multi-team documents:** Ask which team(s) to focus on. Don't extract all teams automatically.

**Duplicate initiatives in source:** Deduplicate toward the most actionable level (work items, not themes).

**Source already has tier labels:** Cross-reference with EPDD criteria. If they diverge:
> "The roadmap labels this as Tier 1, but based on EPDD criteria it looks more like Tier 2 because [reason]. Worth discussing?"

**Sparse sources:** Ask for context rather than guessing.

**No team planning page found:** Tell the user and ask for a direct URL:
> "I couldn't find a planning page for [team] in the template library. Please share your planning page URL and I'll write to it directly."

**Google Sheets — ambiguous tabs:** Show tab names and ask which contains the roadmap. Do this during Checkpoint 0, not mid-extraction.

**Multi-document conflicts:** If two source docs name the same initiative with conflicting details, surface it in Checkpoint 1:
```
[Conflict: "Same-Day Payroll" appears in both sources with different delivery dates]
Doc A: "Q1" → 2026-07-31
Doc B: "June" → 2026-06-30
Which is correct?
```

**No risks found:** Don't force any. Offer to skip.

**No below-the-line items found:** Some teams have clean prioritization. Offer to skip.

**Tier 4 items user wants to include:** Allow it — reclassify to the appropriate tier and add to the initiatives list.

---

## Reference Data

| Data | Location | Purpose |
|---|---|---|
| Team registry | `data/team-registry.json` | Validate team names |
| Fiscal calendar | `data/fiscal-calendar.json` | Date conversions |
| Domain ownership | `data/domain-ownership.json` | DRI validation |
| Ingestion guardrails | `references/ingestion-guardrails.md` | Detailed field guardrail specs |
| Template schema | `references/template-schema.md` | Notion field mapping |
