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

This skill has five phases:

1. **Ingest** — Read the user's planning source and identify distinct initiatives
2. **Classify** — Apply Gusto's EPDD launch tier framework (T1–T4) to each initiative
3. **Detect Changes** — Compare against Central Roadmap to flag timeline/priority changes
4. **Extract Supporting Sections** — Pull risks, headcount needs, and below-the-line items
5. **Validate & Confirm** — Present structured output for human review before writing to Notion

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
> 1. **Paste a link** to your planning document (Google Doc, Slides, Sheets, or Notion page)
> 2. **Describe your initiatives** and I'll help classify them conversationally
>
> Which would you prefer?

### URL-Based Input

**Google Docs**: Use `mcp__gdocsgusto__list_tabs` first, then `mcp__gdocsgusto__fetch_tab` for relevant tabs. Look for tabs named "Plan", "Q3", "Roadmap", "Cycle", etc.

**Google Slides**: Use `mcp__gslidesgusto__fetch`. Planning decks often have initiative tables on specific slides.

**Google Sheets**: Use `mcp__gsheetsgusto__get_metadata` first to list available sheets, then `mcp__gsheetsgusto__fetch` with the relevant sheet name. Spreadsheets are often structured as:
- **Rows** = individual initiatives
- **Columns** = attributes (name, priority, owner, timing, status, description)

Look for sheets named "Roadmap", "Initiatives", "Plan", "H1", "H2", "Q1", etc. Common column headers to identify:

| Column Type | Common Headers |
|-------------|----------------|
| Initiative name | "Initiative", "Project", "Name", "Item", "Work Item" |
| Priority | "Priority", "P0/P1/P2", "Tier", "Rank" |
| Owner/DRI | "Owner", "DRI", "PM", "Lead" |
| Timing | "Target", "ETA", "Due", "Quarter", "Cycle", "Date" |
| Status | "Status", "State", "Progress" |
| Size | "Size", "Effort", "T-shirt", "S/M/L" |
| Description | "Description", "Details", "Scope", "Summary" |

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

## Phase 3: Detect Timeline & Priority Changes

Before extracting supporting sections, compare extracted initiatives against the team's existing entries in the Central Roadmap. This populates **Section 1's change table** in the planning template.

### Step 1: Query Existing Initiatives

Query `collection://2a6a5c2f-c24e-4e99-b37d-df1fb255d4ca` filtered by the team name to get their current initiatives.

### Step 2: Compare & Detect Changes

**Flag as a significant change if:**

| Change Type | Detection Logic |
|-------------|----------------|
| **Timeline slip** | Expected Delivery moved back by 1+ cycle (6+ weeks) |
| **Timeline pull-in** | Expected Delivery moved up by 1+ cycle |
| **Deprioritized** | Initiative in Central Roadmap but absent from planning doc, OR explicitly marked as cut/deprioritized |
| **Scope change** | Significant description changes (reduced scope, expanded scope) |
| **Status regression** | Status changed from "On Track" → "At Risk" or "Off Track" |

### Step 3: Scan Planning Doc for Explicit Change Mentions

Look for language like:
- "slipping", "delayed", "pushed to", "moved to"
- "reprioritized", "deprioritized", "cut", "descoped"
- "now targeting", "revised timeline"
- "no longer pursuing", "on hold"

### Step 4: Surface for User Confirmation

```
[Timeline & Priority Changes Detected]

I found the following changes compared to your current roadmap:

| Initiative Impacted | What Changed | Source |
|---------------------|--------------|--------|
| Same-Day Payroll | Delivery slipped Q1 → Q2 | Compared to Central Roadmap |
| Multi-state Payroll | Deprioritized (not in planning doc) | Inferred from absence |
| Tax Filing v2 | "Pushed to H2 due to resource constraints" | Explicit mention (slide 7) |

Should I include these in Section 1 of your planning template?
[ ] Yes, include all
[ ] Let me edit first
[ ] Skip this section
```

### Writing to Notion

Write confirmed changes to the **Section 1 table** in the team's planning page:

| Column | Content |
|--------|--------|
| `Initiative Impacted` | Initiative name |
| `What Changed & Why?` | Change description + reason if stated |

---

## Phase 4: Extract Supporting Sections

Beyond initiatives, extract content for template Sections 3–4.

### Section 3 — Risks

**Extract risks from two sources only:**

1. **Capacity risks from dependencies** — If the planning doc mentions depending on another team, flag as a potential capacity risk
2. **Explicit risk mentions** — Direct statements about risks, concerns, blockers

**Do NOT heavily infer risks.** If risks aren't obvious, it's okay to leave this section sparse.

**Extraction patterns:**
- "risk", "concern", "worried about", "might not", "could break"
- "depends on [team]", "blocked by", "waiting on"
- "capacity", "bandwidth", "resource constrained"

**For each risk, propose:**
- **Risk:** Description of the risk
- **Likelihood:** H / M / L (based on language certainty)
- **Impact:** H / M / L (based on scope of blast radius)
- **Mitigation:** Extract if stated, otherwise leave blank

**Leave blank:** `Who needs to decide` — user fills this manually

**Surface for confirmation:**

```
[Risks Detected]

I found the following risks in your planning materials:

| Risk | Likelihood | Impact | Mitigation | Source |
|------|------------|--------|------------|--------|
| Dependency on Platform team not yet committed | M | H | — | "need Platform support" (slide 4) |
| Q1 timeline aggressive given current velocity | M | M | "Could descope feature X" | Explicit mention (page 2) |

Confirm these before I add them to Section 3?
[ ] Looks good
[ ] Let me edit
[ ] Skip — I'll fill manually
```

**If no obvious risks found:**
```
I didn't find obvious risks in your planning materials. You can:
[ ] Add risks manually in Notion
[ ] Tell me about any concerns and I'll add them
```

### Section 3 — Headcount

After extracting risks, ask the user directly:

```
[Headcount Check]

Two quick questions for Section 3:

1. **Is incremental headcount required to deliver your plan?**
   Yes / No — if yes, what roles and how many?

2. **Are there any open or critical roles that need to be filled?**
   If yes, which roles and by when?
```

**Write to the Headcount table:**

| Question | Response |
|----------|----------|
| Is incremental HC required to deliver your plan? | [User's answer: Yes/No + details] |
| Which open or critical roles need to be filled, and by when? | [User's answer: Role — date] |

**If planning doc explicitly mentions headcount needs**, pre-fill and confirm:
```
I noticed your planning doc mentions needing a senior engineer by June.

Incremental HC required? Yes — 1 Senior Engineer
Critical roles: Senior Engineer — June 2026

Does this look right?
```

### Section 4 — Below the Line

**Scan for explicit deprioritization language:**
- "not doing", "won't pursue", "cutting", "cut"
- "deprioritized", "deprioritizing", "lower priority"
- "backlog", "parking lot", "ice box"
- "not this half", "not this quarter", "pushing out"
- "below the line", "stretch only"

**Do NOT include:**
- Items that are simply lower priority but still planned
- Stretch goals that might still happen
- Items below a "Line of Confidence" (these are stretch, not cut)

**For each item found, extract:**
- **Item:** Name/description
- **Why deprioritized:** Reason if stated, otherwise leave blank
- **Revisit target:** Date/quarter if mentioned in planning materials, otherwise leave blank

**Surface for confirmation:**

```
[Below the Line Items Detected]

I found items that appear to be explicitly deprioritized:

| Item | Why deprioritized | Revisit target | Source |
|------|-------------------|----------------|--------|
| Contractor payments v2 | "Resource constraints" | Q2 FY27 | "pushing to Q2" (slide 8) |
| Multi-currency support | — | — | "not pursuing this half" (page 3) |
| Mobile app refresh | "Focusing on web first" | — | "deprioritized" (slide 5) |

Should I flag these as "below the line" items for this planning period?
[ ] Yes, include all
[ ] Let me edit first
[ ] Skip — I'll fill manually
```

**If no explicit below-the-line items found:**
```
I didn't find items explicitly marked as deprioritized or cut.

Is there anything your team is NOT doing this half that you'd like to document?
[ ] Add items now
[ ] Skip — I'll fill manually later
```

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

## Phase 5: Validate & Confirm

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

### Section 1: Timeline & Priority Changes

| Initiative Impacted | What Changed & Why? |
|---------------------|---------------------|
| [Name] | [Change description] |

---

### Section 3: Risks

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| [Risk description] | H/M/L | H/M/L | [If stated] |

**Headcount:**
| Question | Response |
|----------|----------|
| Incremental HC required? | [Yes/No + details] |
| Critical roles to fill? | [Role — date] |

---

### Section 4: Below the Line

| Item | Why deprioritized | Revisit target |
|------|-------------------|----------------|
| [Item name] | [Reason] | [Date if stated] |

---

## Items Requiring Your Input

1. [ ] DRI not found for Initiative 2
2. [ ] Initiative 3 matches existing — update or new?
3. [ ] Timing ambiguous for Initiative 4 — confirm Q1 vs June
4. [ ] Tier uncertain for Initiative 5 — T2 or T3?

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
> 4. Are the timeline changes, risks, and below-the-line items accurate?
>
> Once confirmed, I'll write the initiatives to the Central Roadmap and 
> the supporting sections to your team's planning page.

---

## Writing to Notion

Once confirmed, write to the Central Roadmap database and team planning page.

### Central Roadmap Database Schema Mapping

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

### Team Planning Page Sections

Write supporting sections to the team's planning page (copy of the template):

| Section | Table | Columns |
|---------|-------|--------|
| Section 1 | Changes table | `Initiative Impacted`, `What Changed & Why?` |
| Section 3 | Risks table | `Risk`, `Likelihood`, `Impact`, `Mitigation` (leave `Who needs to decide` blank) |
| Section 3 | Headcount table | Question/Response rows |
| Section 4 | Below the Line table | `Item`, `Why deprioritized`, `Revisit target` |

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

**Items below Line of Confidence:** Include in output, flag as stretch goals, still classify by tier. Do NOT include these in Section 4 (Below the Line) — they are stretch, not deprioritized.

**Tier 4 items:** These may not need Central Roadmap entries. Ask:
> "I found [X] Tier 4 items (small fixes). These typically don't go in the Central Roadmap. Should I include them or skip?"

**No risks found:** That's okay. Don't force risks where none exist. Offer to skip or let user add manually.

**No below-the-line items found:** That's okay. Some teams may have clean prioritization. Offer to skip or let user add manually.

**Google Sheets with multiple tabs:** Use `mcp__gsheetsgusto__get_metadata` to list sheets, then ask the user which sheet contains their roadmap if it's not obvious from the names.
