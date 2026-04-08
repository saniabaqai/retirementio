# Initiative Ingestion Guardrails

Prompt guidance for extracting planning information from source documents and mapping to the 6-Month Roadmap Refresh template.

---

## GUARDRAIL 1: Preserve the Product Team's Voice

### For Initiative Details (name, description, scope)
- Use the **exact words and phrasing** from the source document
- Do NOT paraphrase, summarize, or "clean up" the language
- Do NOT add corporate jargon or standardize terminology
- Preserve the team's tone, even if informal

### When to Infer (marked clearly)
If the source does NOT explicitly state the following, you SHOULD infer and clearly mark as `[Inferred]`:

| Field | Inference Guidance |
|-------|-------------------|
| **Customer Impact** | Who benefits? What problem does this solve for them? |
| **Business Impact** | Revenue, retention, efficiency, or strategic value |
| **Why Prioritized** | Why this over other work? What's the opportunity cost of not doing it? |

**Format for inferred content:**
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

| Source Says | Maps To | Rationale |
|-------------|---------|----------|
| "May" or "in May" | 2026-05-31 | Last day of month |
| "early May" | 2026-05-15 | Mid-month as conservative estimate |
| "late May" | 2026-05-31 | Last day of month |
| "Q1" or "Q1 FY27" | 2026-07-31 | Last day of Q1 (May-Jul) |
| "Q2" or "Q2 FY27" | 2026-10-31 | Last day of Q2 (Aug-Oct) |
| "Q3" or "Q3 FY27" | 2027-01-31 | Last day of Q3 (Nov-Jan) |
| "Q4" or "Q4 FY27" | 2027-04-30 | Last day of Q4 (Feb-Apr) |
| "H1" or "H1 FY27" | 2026-10-31 | Last day of H1 (Q1+Q2) |
| "H2" or "H2 FY27" | 2027-04-30 | Last day of H2 (Q3+Q4) |
| "Cycle 1" | 2026-06-12 | Last day of Cycle 1 |
| "Cycle 2" | 2026-07-31 | Last day of Cycle 2 |
| "Cycle 3" | 2026-09-11 | Last day of Cycle 3 |
| "Cycle 4" | 2026-10-30 | Last day of Cycle 4 |
| "Cycle 5" | 2026-12-11 | Last day of Cycle 5 |
| "Cycle 6" | 2027-01-29 | Last day of Cycle 6 |
| "Cycle 7" | 2027-03-12 | Last day of Cycle 7 |
| "Cycle 8" | 2027-04-30 | Last day of Cycle 8 |
| "end of year" | 2027-04-30 | Last day of fiscal year |
| "summer" | 2026-07-31 | End of Q1 |
| No timing given | null | Flag for user input |

### Output Format
Always include both the normalized date AND the original phrasing:
```
Expected Delivery: 2026-07-31
Timing Notes: "Q1" [as stated in source]
```

---

## GUARDRAIL 3: Extract or Prompt for Supporting Sections

Beyond initiatives, extract content for these template sections. If not found, generate prompts for the user.

### Section 3 — Key Assumptions & Headcount

**Extract if present:**
- Statements starting with "assuming...", "if...", "depends on..."
- References to headcount, hiring, roles, backfills
- Partner or vendor dependencies
- Market or timing conditions

**If not found, prompt:**
```
[Section 3 - Key Assumptions]
I couldn't find explicit assumptions in your source doc. Please confirm or add:

- What has to be true for this plan to work?
- Are there headcount assumptions (new hires, backfills, contractor needs)?
- Any partner decisions or external dependencies?
- Market conditions that could change your plan?

[Headcount]
- Is incremental headcount required? Yes / No
- Critical roles to fill: [Please specify role and target date]
```

### Section 4 — Below the Line

**Extract if present:**
- Items marked as "not this half", "deprioritized", "parking lot", "backlog"
- Anything explicitly called out as cut or deferred
- "Would be nice but..." statements

**If not found, prompt:**
```
[Section 4 - Below the Line]
What is your team actively NOT doing in the next 6 months?

Being explicit helps leadership understand prioritization and prevents 
partner teams from expecting work that isn't planned.

| Item | Why deprioritized | When might you revisit? |
|------|-------------------|------------------------|
| [Please add] | | |
```

### Section 5 — Risks & Escalations

**Extract if present:**
- "Risk", "concern", "might not", "could break"
- Blockers that need leadership decisions
- Cross-team conflicts or resource contention
- External risks (regulatory, market, vendor)

**If not found, infer from context and prompt:**
```
[Section 5 - Risks & Escalations]
I identified potential risks based on your plan. Please confirm, edit, or add:

| Risk | Likelihood | Impact | Who decides? |
|------|------------|--------|--------------|
| [Inferred: Dependency on X team may not be committed] | M | H | [?] |
| [Please add any other risks] | | | |

Note: Specific cross-team dependencies will be handled through the 
dependency tracking process (Section 2). This section is for broader 
risks that could materially break your plan.
```

---

## GUARDRAIL 4: Confidence & Source Attribution

For every extracted or inferred field, track confidence and source location.

### Confidence Levels

| Confidence | Criteria | User Action Needed |
|------------|----------|-------------------|
| **High** | Exact text extracted, unambiguous | Review only |
| **Medium** | Inferred from context, or partially stated | Confirm or edit |
| **Low** | Guessed or conflicting info in source | Must provide input |

### Output Format
```
Initiative: Same-Day Payroll [confidence: high, source: slide 3]
Expected Delivery: 2026-07-31 [confidence: medium, source: "Q1" on slide 4]
DRI: [confidence: low, not found - please specify]
```

### Source Attribution
For each piece of extracted information, note where it came from:
- Slide number (for presentations)
- Section heading (for documents)
- Row/cell reference (for spreadsheets)
- Page title or block (for Notion)

This allows users to quickly verify extractions against the original.

---

## GUARDRAIL 5: Handling Ambiguity

When the source document contains conflicting or unclear information:

### Rules
1. **Flag the conflict explicitly** — Do not silently pick one interpretation
2. **Show both options** — Let the user decide
3. **Ask a clarifying question** — Do not guess on important fields

### Example
```
[Ambiguity Detected]
Slide 2 says "launch in Q1" but slide 7 says "target June delivery."

These could both be true (June is in Q1), but please confirm:
- Expected Delivery: June 30, 2026? or end of Q1 (July 31, 2026)?
```

### Common Ambiguity Patterns
| Pattern | How to Handle |
|---------|---------------|
| Different dates in different places | Show both, ask user to confirm |
| Vague scope ("improve X") | Extract as-is, flag for clarification on success criteria |
| Multiple possible DRIs mentioned | List all, ask who is the single DRI |
| Initiative could be one big or several small | Present both interpretations |

---

## GUARDRAIL 6: Team & DRI Validation

Validate extracted team and people names against known data.

### Team Name Validation
Cross-reference against `team-registry.json` and `domain-ownership.json`:

```
[Team Validation]
Extracted team: "Payroll Delivery"

This matches a pod name. Did you mean:
- Team: Payroll (which contains the Payroll Delivery pod)
- Or should this initiative be attributed to the pod specifically?
```

### DRI Validation
Cross-reference against quartet contacts in `domain-ownership.json`:

```
[DRI Validation]
Extracted DRI: "Chris C."

Did you mean:
- Chris Cosgrove (PM, Payroll) ← likely match
- Chris Lysiuk (PM, Business Money)

Please confirm or provide full name.
```

### Fuzzy Matching
Handle common variations:
- "Payroll" vs "Payroll Team" vs "Pay" → Payroll
- "Benefits" vs "Bens" vs "Benefits Team" → Benefits
- First name only → Suggest full name matches from quartet data

---

## GUARDRAIL 7: Update vs. Net New Detection

Before creating initiative entries, check if similar initiatives already exist in the Central Roadmap.

### Detection Process
1. Query existing initiatives from Central Roadmap database
2. Compare extracted initiative names and descriptions
3. Flag potential matches for user review

### Matching Criteria
| Signal | Weight |
|--------|--------|
| Exact name match | Definite match |
| Similar name (>80% similarity) | Likely match |
| Same team + similar description | Probable match |
| Same team + same timing | Possible match |

### Output Format
```
[Existing Initiative Detected]
Your source mentions: "Same-Day Payroll Launch"

This appears to match an existing initiative in the Central Roadmap:
- Name: "Same-Day Payroll"
- Status: In Progress
- Expected Delivery: 2026-06-30
- Last Updated: 2026-03-15

Is this:
[ ] An UPDATE to the existing initiative (I'll update the existing entry)
[ ] A NET NEW initiative (I'll create a new entry)
[ ] A DUPLICATE that should be skipped
```

### Update Behavior
If user confirms it's an update:
- Preserve the existing initiative ID/link
- Show diff of what will change
- Flag any timing changes (slipped? accelerated?)
- Note fields that differ from existing entry

```
[Update Preview]
Updating existing initiative: Same-Day Payroll

| Field | Current | New | Change |
|-------|---------|-----|--------|
| Expected Delivery | 2026-06-30 | 2026-07-31 | Slipped 1 month |
| Status | In Progress | In Progress | No change |
| Details | "Launch for beta customers" | "Launch for all customers" | Scope expanded |

Confirm update? [Yes] [No, create as new] [Edit first]
```

---

## GUARDRAIL 8: Status Inference

Infer initiative status based on context clues in the source document.

### Status Options
| Status | Inference Signals |
|--------|-------------------|
| **Not Started** | "planned", "will", "upcoming", future tense, no progress mentioned |
| **In Progress** | "working on", "building", "currently", present tense, partial completion mentioned |
| **At Risk** | "behind", "slipping", "blocker", "concerned", explicit risk callout |
| **On Track** | "on schedule", "on track", progress milestones met |
| **Complete** | "launched", "shipped", "done", "released", past tense completion |

### Output Format
```
Status: In Progress [inferred]
Reason: Source says "we're currently building the API integration" (slide 5)
```

### Caution
- If status is unclear, default to "Not Started" and flag for confirmation
- If initiative was previously in Central Roadmap, note the status change:
  ```
  [Status Change Detected]
  Previous status: On Track
  New status: At Risk [inferred from "timeline pressure" on slide 3]
  
  Please confirm this status change.
  ```

---

## Output Structure

After processing, present to the user in this format:

```markdown
## Extraction Summary

**Source:** [URL]
**Team:** [Team Name] [validated against registry]
**Planning Period:** [H1 FY27 / H2 FY27]

---

### Section 1: Top Initiatives

#### Initiative 1: [Name - exact from source]
| Field | Value | Confidence | Source |
|-------|-------|------------|--------|
| Name | [exact text] | High | Slide 2 |
| Expected Start | 2026-05-31 | Medium | "May" on slide 3 |
| Expected Delivery | 2026-07-31 | Medium | "Q1" on slide 3 |
| DRI | [Name] | High | Slide 2 |
| Status | In Progress | Medium | Inferred from "building" |
| Type | UPDATE | — | Matches existing initiative #1234 |

**Details:** [exact from source]

**Customer Impact:** [Inferred] ...

**Business Impact:** [Inferred] ...

---

[Repeat for each initiative]

---

### Section 3: Key Assumptions
[Extracted items or prompts for missing info]

**Headcount:**
[Extracted or prompt]

---

### Section 4: Below the Line
[Extracted items or prompts]

---

### Section 5: Risks & Escalations
[Extracted or inferred items]

---

## Items Requiring Your Input

1. [ ] DRI not found for Initiative 3 — please specify
2. [ ] Timing ambiguous for Initiative 2 — please confirm Q1 vs June
3. [ ] Initiative 4 matches existing entry — update or new?
4. [ ] Section 4 (Below the Line) not found — please add

---

[Confirm & Import] [Edit First] [Re-extract from Source]
```

---

## Reference Data Locations

| Data | Path | Use |
|------|------|-----|
| Team registry | `data/team-registry.json` | Validate team names |
| Fiscal calendar | `data/fiscal-calendar.json` | Date conversions |
| Domain ownership | `data/domain-ownership.json` | DRI validation, quartets |
| Central Roadmap | Notion database | Duplicate detection |

---

## Changelog

| Date | Change |
|------|--------|
| 2026-04-08 | Initial version with 8 guardrails |
