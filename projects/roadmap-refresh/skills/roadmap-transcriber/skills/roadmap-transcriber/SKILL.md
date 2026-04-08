---
name: roadmap-transcriber
description: Extract initiatives from planning docs (Google Docs, Slides, Notion), classify by EPDD tier (T1-T4), validate with human review, and write to the Central Roadmap. Use when someone asks to transcribe a roadmap, import a planning doc, extract or classify initiatives, or provides a planning document URL.
allowed-tools: [Read, mcp__gdocsgusto__fetch, mcp__gdocsgusto__list_tabs, mcp__gdocsgusto__fetch_tab, mcp__gslidesgusto__fetch, mcp__notiongusto__notion-fetch, mcp__notiongusto__notion-create-pages, mcp__notiongusto__notion-update-page, mcp__notiongusto__notion-search, AskUserQuestion]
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
- Any request involving a planning document URL (Google Doc, Notion, Slides)

---

## Overview

This skill has four phases:

1. **Ingest** — Read the user's planning source and identify distinct initiatives
2. **Classify** — Apply Gusto's EPDD launch tier framework (T1–T4) to each initiative
3. **Extract Supporting Sections** — Pull assumptions, below-the-line items, and risks
4. **Validate & Confirm** — Present structured output for human review before writing to Notion

The user walks away with validated initiatives in the Central Roadmap, plus supporting context in their team's planning page.

---

## CRITICAL: Source & Scope Constraints

### Only Work From User-Provided Sources

**NEVER:**
- Proactively search for planning documents from other teams
- Use Notion search or Google Drive search to find documents the user hasn't linked
- Reference initiative data from sources the user hasn't explicitly shared

**ALWAYS:**
- Wait for the user to share a link or describe their initiatives
- If a document contains multiple teams, ask which team(s) to focus on
- If you need more context, ask the user rather than searching

### Target Database

All confirmed initiatives write to the **Living Gusto Central Roadmap**:

- **Database URL**: `https://www.notion.so/36580fc0780b4a369a838a7e884e175d`
- **Data source**: `collection://2a6a5c2f-c24e-4e99-b37d-df1fb255d4ca`

---

## Phase 1: Ingest

### Starting the Conversation

If triggered without a source, ask:

> To get started, I need a planning source. You can:
> 1. **Paste a link** to your planning document (Google Doc, Slides, or Notion page)
> 2. **Describe your initiatives** and I'll help classify them conversationally
>
> Which would you prefer?

### URL-Based Input

**Google Docs**: Use `mcp__gdocsgusto__list_tabs` first, then `mcp__gdocsgusto__fetch_tab` for relevant tabs. Look for tabs named "Plan", "Q3", "Roadmap", "Cycle", etc.

**Google Slides**: Use `mcp__gslidesgusto__fetch`. Planning decks often have initiative tables on specific slides.

**Notion pages**: Use `mcp__notiongusto__notion-fetch`. If the page contains inline databases (`<database>` tags), these often have structured initiative data.

### What to Extract

Look for:
- Initiative names and descriptions
- Priority indicators (P0, P1, P2 or numbered rows)
- Size/complexity indicators (S, M, L, XL)
- Owner/DRI fields
- Timing information (dates, quarters, cycles)
- Status indicators
- "Line of Confidence" dividers (committed vs. stretch)
- Existing tier assignments (T1, T2, etc.)

---

## Phase 2: Classify (EPDD Tier Framework)

Apply Gusto's official EPDD product launch tier framework to each initiative.

### Tier 1 — Major Product Launch 🏆

| Attribute | Criteria |
|-----------|----------|
| **What it is** | MVP of a new product offering, or fundamental workflow change to a key product |
| **Customer experience** | Net-new product or fundamental change to the offering |
| **Business impact** | Significant positioning impact, category creation, new segment capture |
| **Dev complexity** | Often involves integrations or new technology |
| **Roadmap requirement** | Must be on the roadmap |
| **AI Autonomy** | AI Accelerates — human review at every gate |
| **Launch mode** | GA Launch required (full compliance, pricing, support training) |

### Tier 2 — Feature Launch 🚀

| Attribute | Criteria |
|-----------|----------|
| **What it is** | New feature to existing product, or sizable enhancement |
| **Customer experience** | Clearly new or materially enhanced experience |
| **Business impact** | Solves problems in new/better ways; acquisition/attach potential |
| **Dev complexity** | Built on existing systems, moderate testing |
| **Roadmap requirement** | Must be on the roadmap |
| **AI Autonomy** | AI-First with standard review |
| **Launch mode** | GA Launch required (optional graduation from Limited) |

### Tier 3 — Feature Enhancement ⚡

| Attribute | Criteria |
|-----------|----------|
| **What it is** | Enhancements to existing feature, UX improvements, performance |
| **Customer experience** | Improves things for existing customers; fills gaps |
| **Business impact** | Operational efficiency; not a primary acquisition driver |
| **Dev complexity** | Low complexity, established tech, minimal testing |
| **Roadmap requirement** | Typically on roadmap with right-sized expectations |
| **AI Autonomy** | AI-First + Lightweight — adjacent crafts self-serve |
| **Launch mode** | Limited Launch available (5–50 customers, feature-flagged) |

### Tier 4 — Small Improvements ✨

| Attribute | Criteria |
|-----------|----------|
| **What it is** | Small UX tweaks, quality fixes, typos, visual polish |
| **Customer experience** | Polishes existing experiences; fit-and-finish |
| **Business impact** | Very low risk; quick wins |
| **Dev complexity** | No meaningful risk, quick turnaround |
| **Roadmap requirement** | Not required to be on roadmap |
| **AI Autonomy** | Maximum AI — single engineer/PM end-to-end |
| **Launch mode** | Limited Launch available, no GA requirement |

### Classification Decision Tree

1. **Is this a new product or fundamental workflow change?** → Tier 1
2. **Is this a clearly new feature that could drive acquisition?** → Tier 2
3. **Is this improving something that exists for current customers?** → Tier 3
4. **Is this a small polish, fix, or tweak?** → Tier 4

When between two tiers, consider:
- Customer blast radius
- Cross-functional involvement needed
- Limited Launch vs. GA requirement
- Technical complexity

---

## Data Quality Guardrails

Apply these guardrails to ensure accurate, high-quality data transcription.

### Guardrail 1: Preserve the Product Team's Voice

**For initiative details (name, description, scope):**
- Use the **exact words and phrasing** from the source document
- Do NOT paraphrase, summarize, or "clean up" the language
- Preserve the team's tone, even if informal

**When to infer (marked clearly):**

If the source does NOT explicitly state the following, infer and mark as `[Inferred]`:

| Field | Inference Guidance |
|-------|-------------------|
| **Customer Impact** | Who benefits? What problem does this solve? |
| **Business Impact** | Revenue, retention, efficiency, or strategic value |
| **Why Prioritized** | Why this over other work? |

**Format:**
```
Details: "Launch same-day payroll for all customers" [exact from source]

Customer Impact: [Inferred] Enables employees to access earned wages immediately.
```

**Never infer:**
- Initiative names (use exact text)
- DRI names (leave blank if not stated)
- Specific dates or commitments
- Dependencies on other teams

### Guardrail 2: Date Normalization

Convert fuzzy timing to specific dates using the **last day of the referenced period**.

| Source Says | Maps To | Rationale |
|-------------|---------|----------|
| "May" | 2026-05-31 | Last day of month |
| "early May" | 2026-05-15 | Mid-month estimate |
| "Q1" or "Q1 FY27" | 2026-07-31 | Last day of Q1 (May-Jul) |
| "Q2" or "Q2 FY27" | 2026-10-31 | Last day of Q2 (Aug-Oct) |
| "Q3" or "Q3 FY27" | 2027-01-31 | Last day of Q3 (Nov-Jan) |
| "Q4" or "Q4 FY27" | 2027-04-30 | Last day of Q4 (Feb-Apr) |
| "H1" or "H1 FY27" | 2026-10-31 | Last day of H1 |
| "H2" or "H2 FY27" | 2027-04-30 | Last day of H2 |
| "Cycle 1" | 2026-06-12 | Last day of Cycle 1 |
| "Cycle 2" | 2026-07-31 | Last day of Cycle 2 |
| "Cycle 3" | 2026-09-11 | Last day of Cycle 3 |
| "Cycle 4" | 2026-10-30 | Last day of Cycle 4 |
| "Cycle 5" | 2026-12-11 | Last day of Cycle 5 |
| "Cycle 6" | 2027-01-29 | Last day of Cycle 6 |
| "Cycle 7" | 2027-03-12 | Last day of Cycle 7 |
| "Cycle 8" | 2027-04-30 | Last day of Cycle 8 |
| No timing given | null | Flag for user input |

**Always output both:**
```
Expected Delivery: 2026-07-31
Timing Notes: "Q1" [as stated in source]
```

### Guardrail 3: Team & DRI Validation

Cross-reference against `data/domain-ownership.json` and `data/team-registry.json`.

**Team name validation:**
```
[Team Validation]
Extracted: "Payroll Delivery"

This matches a pod name. Did you mean:
- Team: Payroll (which contains the Payroll Delivery pod)
- Or attribute to the pod specifically?
```

**DRI validation:**
```
[DRI Validation]
Extracted: "Chris C."

Did you mean:
- Chris Cosgrove (PM, Payroll) ← likely match
- Chris Lysiuk (PM, Business Money)
```

### Guardrail 4: Update vs. Net New Detection

Before creating entries, check if similar initiatives exist in the Central Roadmap.

**Query existing initiatives** from `collection://2a6a5c2f-c24e-4e99-b37d-df1fb255d4ca`.

**Matching signals:**
| Signal | Weight |
|--------|--------|
| Exact name match | Definite match |
| Similar name (>80%) | Likely match |
| Same team + similar description | Probable match |

**Output:**
```
[Existing Initiative Detected]
Your source mentions: "Same-Day Payroll Launch"

This matches an existing initiative:
- Name: "Same-Day Payroll"
- Status: In Progress
- Last Updated: 2026-03-15

Is this:
[ ] An UPDATE to the existing initiative
[ ] A NET NEW initiative
[ ] A DUPLICATE to skip
```

**For updates, show diff:**
```
| Field | Current | New | Change |
|-------|---------|-----|--------|
| Expected Delivery | 2026-06-30 | 2026-07-31 | Slipped 1 month |
| Details | "Beta customers" | "All customers" | Scope expanded |
```

### Guardrail 5: Confidence & Source Attribution

**Confidence levels:**
| Level | Criteria | User Action |
|-------|----------|-------------|
| **High** | Exact text, unambiguous | Review only |
| **Medium** | Inferred or partially stated | Confirm or edit |
| **Low** | Guessed or conflicting | Must provide input |

**Source attribution format:**
```
Initiative: Same-Day Payroll [confidence: high, source: slide 3]
Tier: T2 [confidence: high, source: matches EPDD criteria]
Expected Delivery: 2026-07-31 [confidence: medium, source: "Q1" on slide 4]
DRI: [confidence: low, not found]
```

### Guardrail 6: Ambiguity Handling

When the source contains conflicting information:

1. **Flag explicitly** — Don't silently pick one
2. **Show both options** — Let user decide
3. **Ask a clarifying question**

```
[Ambiguity Detected]
Slide 2 says "launch in Q1" but slide 7 says "target June."

Please confirm:
- June 30, 2026? or end of Q1 (July 31, 2026)?
```

### Guardrail 7: Status Inference

| Status | Signals |
|--------|--------|
| **Not Started** | "planned", "will", "upcoming", future tense |
| **In Progress** | "working on", "building", "currently" |
| **At Risk** | "behind", "slipping", "blocker" |
| **On Track** | "on schedule", "on track" |
| **Complete** | "launched", "shipped", "done" |

```
Status: In Progress [inferred]
Reason: Source says "we're currently building" (slide 5)
```

---

## Phase 3: Extract Supporting Sections

Beyond initiatives, extract content for template Sections 3–5.

### Section 3 — Key Assumptions & Headcount

**Extract if present:**
- "assuming...", "if...", "depends on..."
- Headcount, hiring, backfill references
- Partner or vendor dependencies

**If not found, prompt:**
```
[Section 3 - Key Assumptions]
I couldn't find explicit assumptions. Please add:
- What has to be true for this plan to work?
- Headcount assumptions?
- Partner decisions or external dependencies?

[Headcount]
- Incremental HC required? Yes / No
- Critical roles: [Role — target date]
```

### Section 4 — Below the Line

**Extract if present:**
- "not this half", "deprioritized", "parking lot"
- Items explicitly cut or deferred

**Also capture from source:**
- Items below "Line of Confidence" dividers (stretch goals)
- Note these separately from explicitly deprioritized items

**If not found, prompt:**
```
[Section 4 - Below the Line]
What is your team NOT doing in the next 6 months?

| Item | Why deprioritized | Revisit when? |
|------|-------------------|---------------|
| [Please add] | | |
```

### Section 5 — Risks & Escalations

**Extract if present:**
- "risk", "concern", "might not", "could break"
- Leadership decision needs
- Resource conflicts

**If not found, infer and prompt:**
```
[Section 5 - Risks & Escalations]
I identified potential risks. Please confirm or add:

| Risk | Likelihood | Impact | Who decides? |
|------|------------|--------|--------------|
| [Inferred: X team dependency not committed] | M | H | [?] |
| [Add others] | | | |

Note: Cross-team dependencies go in Section 2. This section is for 
broader risks that could break your plan.
```

---

## Phase 4: Validate & Confirm

### Output Format

Present a structured summary:

```markdown
## Extraction Summary

**Source:** [URL]
**Team:** [Team Name] [validated]
**Planning Period:** [H1 FY27 / H2 FY27]

---

### Initiatives ([X] found)

| # | Initiative | Tier | Expected Delivery | DRI | Status | Type | Confidence |
|---|------------|------|-------------------|-----|--------|------|------------|
| 1 | [exact name] | T2 🚀 | 2026-07-31 ("Q1") | [Name] | In Progress | UPDATE | High |
| 2 | [exact name] | T3 ⚡ | 2026-10-31 ("Q2") | TBD | Not Started | NET NEW | Medium |

#### Tier Reasoning

**Initiative 1: [Name]**
Classified as T2 because: new feature to existing product, could drive acquisition, 
requires GA launch. [confidence: high]

**Initiative 2: [Name]**  
Classified as T3 because: enhancement to existing feature, improves current customer 
experience, eligible for Limited Launch. [confidence: medium — could be T2 if scope expands]

---

### Section 3: Key Assumptions
[Extracted or prompts]

**Headcount:**
[Extracted or prompts]

---

### Section 4: Below the Line
[Extracted items]

**Stretch Goals (below Line of Confidence):**
[Items from source marked as stretch]

---

### Section 5: Risks & Escalations
[Extracted or inferred]

---

## Items Requiring Your Input

1. [ ] DRI not found for Initiative 2
2. [ ] Initiative 3 matches existing — update or new?
3. [ ] Timing ambiguous for Initiative 4 — confirm Q1 vs June
4. [ ] Section 4 not found — please add deprioritized items
5. [ ] Tier uncertain for Initiative 5 — T2 or T3?

---

[Confirm & Write to Central Roadmap] [Edit First] [Re-extract]
```

### Confirmation Flow

After presenting:

> Here's what I extracted and how it maps to Gusto's tier framework.
>
> **Please review:**
> 1. Do the tier classifications look right?
> 2. Any initiatives I missed or shouldn't include?
> 3. For items marked TBD — who should own these?
> 4. Are Sections 3–5 complete?
>
> Once confirmed, I'll write the initiatives to the Central Roadmap and 
> the supporting sections to your team's planning page.

---

## Writing to Notion

Once confirmed, write to the Central Roadmap database.

### Database Schema Mapping

| Template Field | Notion Property | Type |
|----------------|-----------------|------|
| Initiative name | `Initiative` | title |
| Driver team | `Driver Teams` | multi_select |
| DRI | `DRI` | text |
| Expected start | `Expected Start Mo` | date |
| Expected delivery | `Expected Delivery Mo` | date |
| Status | `Status` | select: On Track, At Risk, Off Track |
| Details | `Details` | text |
| Partners | `Partners` | text |
| Timing notes | `Date / Timing Notes` | text |
| Timing type | `Timing Type` | select |
| Workstream | `Workstream` | select |

### Company Priority — Downstream Decision

**Do NOT assign Company Priority during transcription.** This field is set by leadership downstream during roadmap review, not by the transcriber or product teams.

- Leave `Company Priority` blank when creating entries
- Never flag it as a "gap to fill" or "item requiring input"
- EPDD Tier (T1–T4) is for classification only — it does NOT map to Company Priority

*The Company Priority field (#1 Gus, #2 GTM Plumbing, #3 New Capabilities) reflects cross-company prioritization decisions made after all teams have submitted their roadmaps.*

### For Updates

Use `mcp__notiongusto__notion-update-page` with the existing page URL.

Show the user what changed:
```
Updated initiative: Same-Day Payroll
- Expected Delivery: 2026-06-30 → 2026-07-31
- Details: added scope expansion note
- Status: unchanged (In Progress)
```

### For Net New

Use `mcp__notiongusto__notion-create-pages` with:
```json
{
  "parent": {
    "data_source_url": "collection://2a6a5c2f-c24e-4e99-b37d-df1fb255d4ca"
  }
}
```

---

## Reference Data

| Data | Location | Purpose |
|------|----------|--------|
| Team registry | `data/team-registry.json` | Validate team names |
| Fiscal calendar | `data/fiscal-calendar.json` | Date conversions |
| Domain ownership | `data/domain-ownership.json` | DRI validation, quartets |
| Ingestion guardrails | `references/ingestion-guardrails.md` | Detailed guardrail specs |

---

## Edge Cases

**Multi-team documents:** Ask which team(s) to focus on. Don't extract all teams automatically.

**Duplicate initiatives:** Deduplicate toward the most actionable level (usually work items, not themes).

**Source already has tiers:** Cross-reference with EPDD criteria. If they diverge, surface it:
> "The roadmap labels this as Tier 1, but based on EPDD criteria it looks like Tier 2 because [reason]. Worth discussing."

**Sparse sources:** If detail is light, ask for context rather than guessing.

**Items below Line of Confidence:** Include in output, flag as stretch goals, still classify by tier.

**Tier 4 items:** These may not need Central Roadmap entries. Ask:
> "I found [X] Tier 4 items (small fixes). These typically don't go in the Central Roadmap. Should I include them or skip?"
