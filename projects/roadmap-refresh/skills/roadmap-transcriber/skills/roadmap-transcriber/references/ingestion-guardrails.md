# Initiative Ingestion Guardrails

Detailed field-level guidance for extracting planning information from source documents and mapping to the 6-Month Roadmap Refresh template. See `SKILL.md` for the overall workflow and checkpoint structure.

---

## GUARDRAIL 1: Preserve the Product Team's Voice

### For Initiative Details (name, description, scope)
- Use the **exact words and phrasing** from the source document
- Do NOT paraphrase, summarize, or "clean up" the language
- Do NOT add corporate jargon or standardize terminology
- Preserve the team's tone, even if informal

### When to Infer (always mark as `[Inferred]`)
If the source does NOT explicitly state the following, infer and clearly mark:

| Field | Inference Guidance |
|---|---|
| **Customer Impact** | Who benefits? What problem does this solve for them? |
| **Business Impact** | Revenue, retention, efficiency, or strategic value |
| **Why Prioritized** | Why this over other work? What's the opportunity cost of not doing it? |

**Format:**
```
Details: "Launch same-day payroll for all customers" [exact from source]

Customer Impact: [Inferred] Enables employees to access earned wages immediately,
reducing financial stress for hourly workers.

Business Impact: [Inferred] Differentiator vs. competitors; supports retention
in price-sensitive segments.
```

### Never Infer
- Initiative names (use exact text)
- DRI names (leave blank if not stated)
- Specific dates or commitments
- Dependencies on other teams

---

## GUARDRAIL 2: Date Normalization

When a source document uses fuzzy timing, convert to a specific date using the **last day of the referenced period**.

### Conversion Rules

| Source Says | Maps To | Notes |
|---|---|---|
| "May" or "in May" | 2026-05-31 | Last day of month |
| "early May" | 2026-05-15 | Mid-month as conservative estimate |
| "late May" | 2026-05-31 | Last day of month |
| "Q1" or "Q1 FY27" | 2026-07-31 | Last day of Q1 (May–Jul) |
| "Q2" or "Q2 FY27" | 2026-10-31 | Last day of Q2 (Aug–Oct) |
| "Q3" or "Q3 FY27" | 2027-01-31 | Last day of Q3 (Nov–Jan) |
| "Q4" or "Q4 FY27" | 2027-04-30 | Last day of Q4 (Feb–Apr) |
| "H1" or "H1 FY27" | 2026-10-31 | Last day of H1 (Q1+Q2) |
| "H2" or "H2 FY27" | 2027-04-30 | Last day of H2 (Q3+Q4) |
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
| No timing given | `null` | Flag as gap in Checkpoint 1 |

### Output Format
Always include both the normalized date AND the original phrasing:
```
Expected Delivery: 2026-07-31
Timing Notes: "Q1" [as stated in source]
```

---

## GUARDRAIL 3: Section Content Extraction

Extract content for these template sections. See `template-schema.md` for the full field list of each section.

### Section 1b — Notable Changes to Previous Plan

Extracted during Phase 3 (after Checkpoint 1). Compare extracted initiatives against current Central Roadmap entries for the team.

**Flag as a change if:**
- Delivery date moved by 1+ cycle (6+ weeks) in either direction
- Initiative is in the Central Roadmap but absent from the planning doc (potential deprioritization)
- Explicit language: "slipping", "pushed to", "deprioritized", "cut", "descoped", "no longer pursuing", "on hold"
- Status regressed (e.g., On Track → At Risk)

**Column mapping:**
- `Initiative Impacted` — initiative name
- `What Changed & Why?` — change description + reason if stated in source

### Section 3 — Making It Real: Headcount

**Extract if present:**
- References to headcount, hiring, roles, backfills
- "need a [role]", "additional engineer", "contractor"
- Statements about capacity constraints tied to specific roles

**If not found, ask:**
```
[Section 3 — Headcount]

Two quick questions:
1. Is incremental headcount required to deliver your plan? (Yes / No — if yes, which roles and how many?)
2. Are there any open or critical roles that need to be filled, and by when?
```

**Column mapping:**
- `Is incremental HC required to deliver your plan?` — Yes/No + details
- `Which open or critical roles need to be filled, and by when?` — Role — target date

### Section 4 — Below the Line

**Extract if present:**
- "not doing", "won't pursue", "cutting", "cut", "deprioritized"
- "backlog", "parking lot", "ice box"
- "not this half", "not this quarter", "pushing out"
- "below the line"

**Do NOT include:**
- Items that are lower priority but still planned
- Stretch goals (items below a Line of Confidence) — these go in Checkpoint 1 as `[Stretch]` initiatives

**If not found, prompt:**
```
[Section 4 — Below the Line]

Is there anything your team is NOT doing this half that you'd like to document?
Being explicit helps leadership understand prioritization and prevents partner teams
from expecting work that isn't planned.
```

**Column mapping:**
- `Item` — name/description
- `Why deprioritized` — reason if stated, otherwise blank
- `Revisit target` — date/quarter if mentioned, otherwise blank

### Section 3 — Making It Real: Risks

**Extract explicit mentions only:**
- "risk", "concern", "worried about", "might not", "could break"
- "depends on [team]", "blocked by", "waiting on"
- "capacity", "bandwidth", "resource constrained"
- Cross-team dependencies that haven't been committed

**Do NOT heavily infer.** If risks aren't obvious in the source, the section will be sparse — that's fine.

**If not found, prompt:**
```
[Section 3 — Risks]

I didn't find obvious risks in your planning materials. Want to add any here, or skip this section?
```

**Column mapping:**
- `Risk` — description
- `Likelihood` — H / M / L
- `Impact` — H / M / L
- `Mitigation` — extract if stated, otherwise blank
- `Who needs to decide` — leave blank (user fills manually)

---

## GUARDRAIL 4: Confidence & Source Attribution

For every extracted or inferred field, note confidence and source location.

### Confidence Levels

| Confidence | Criteria | Behavior |
|---|---|---|
| **High** | Exact text extracted, unambiguous | Include without flagging |
| **Medium** | Inferred from context, or partially stated | Include, note in Checkpoint 1 if relevant |
| **Low** | Ambiguous or conflicting info | Flag explicitly in Checkpoint 1 |

### Source Attribution
For each piece of extracted information, note where it came from:
- Slide number (for presentations)
- Section heading (for documents)
- Row/column reference (for spreadsheets)
- Page title or block (for Notion)

This allows users to quickly verify extractions against the original.

---

## GUARDRAIL 5: Handling Ambiguity

When the source document contains conflicting or unclear information:

1. **Flag the conflict explicitly** — do not silently pick one interpretation
2. **Show both options** — let the user decide
3. **Surface in Checkpoint 1** — do not ask mid-extraction; batch ambiguities into the checkpoint

**Example:**
```
[Conflict: "Same-Day Payroll" — conflicting delivery dates]
Slide 2 says "launch in Q1" but slide 7 says "target June delivery."

These could both be true (June is in Q1), but please confirm:
- June 30, 2026? or end of Q1 (July 31, 2026)?
```

### Common Ambiguity Patterns

| Pattern | How to Handle |
|---|---|
| Different dates in different places | Show both, ask in Checkpoint 1 |
| Vague scope ("improve X") | Extract as-is, flag if success criteria are unclear |
| Multiple possible DRIs mentioned | List all, ask who is the single DRI |
| Initiative could be one big or several small | Present both interpretations in Checkpoint 1 |

---

## GUARDRAIL 6: Team & DRI Validation

Validate extracted team and person names against known data.

### Team Name Validation
Cross-reference against `team-registry.json` and `domain-ownership.json`. Surface in Checkpoint 0 alongside the Notion destination confirmation:

```
[Team Validation]
Extracted team: "Payroll Delivery"

This matches a pod name. Did you mean:
- Team: Payroll (which contains the Payroll Delivery pod)?
- Or should this initiative be attributed to the pod specifically?
```

### DRI Validation
Cross-reference against quartet contacts in `domain-ownership.json`. Surface in Checkpoint 1 (not mid-extraction):

```
[DRI Validation]
Extracted DRI: "Chris C."

Did you mean:
- Chris Cosgrove (PM, Payroll) ← likely match
- Chris Lysiuk (PM, Business Money)

If unsure, leave blank — you can update this directly in Notion.
```

### Fuzzy Matching
Handle common variations:
- "Payroll" vs "Payroll Team" vs "Pay" → Payroll
- "Benefits" vs "Bens" vs "Benefits Team" → Benefits
- First name only → suggest full name matches from quartet data

---

## GUARDRAIL 7: Update vs. Net New Detection

Before creating initiative entries, check if similar initiatives already exist in the Central Roadmap.

### Detection Process
1. Query existing initiatives from `collection://2a6a5c2f-c24e-4e99-b37d-df1fb255d4ca`, filtered by team
2. Compare extracted initiative names and descriptions
3. Prepare diffs for all matches to surface in Checkpoint 1

### Matching Criteria

| Signal | Weight |
|---|---|
| Exact name match | Definite match |
| Similar name (>80% similarity) | Likely match |
| Same team + similar description | Probable match |
| Same team + same timing | Possible match |

### Update Diff Format (shown in Checkpoint 1)

```
"Same-Day Payroll Launch" → matches existing "Same-Day Payroll"

| Field             | Current            | New              | Change          |
|-------------------|--------------------|------------------|-----------------|
| Expected Delivery | 2026-06-30         | 2026-07-31       | Slipped 1 month |
| Details           | "Beta customers"   | "All customers"  | Scope expanded  |
| Status            | In Progress        | In Progress      | No change       |

Is this an UPDATE (overwrite existing) or a NET NEW separate initiative?
```

---

## GUARDRAIL 8: Status Inference

Infer initiative status based on context clues in the source document.

### Status Options

| Status | Inference Signals |
|---|---|
| **Not Started** | "planned", "will", "upcoming", future tense, no progress mentioned |
| **In Progress** | "working on", "building", "currently", present tense, partial completion mentioned |
| **At Risk** | "behind", "slipping", "blocker", "concerned", explicit risk callout |
| **On Track** | "on schedule", "on track", progress milestones met |
| **Complete** | "launched", "shipped", "done", "released", past tense completion |

### Defaults
- If status is unclear → default to **Not Started**, flag as a gap in Checkpoint 1
- If status changed vs. Central Roadmap, include in Timeline & Priority Changes detection

---

## Changelog

| Date | Change |
|---|---|
| 2026-04-12 | Updated section numbers to match template-schema.md; removed redundant output structure (now in SKILL.md); surfaced all validation dialogs at checkpoints rather than mid-extraction |
| 2026-04-08 | Initial version with 8 guardrails |
