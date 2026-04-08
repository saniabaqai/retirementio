---
name: roadmap-initiative-writer
description: >
  Write confirmed R&D roadmap initiatives into the central Notion database. Use this skill
  whenever someone mentions: write to Notion, add to the roadmap database, save initiatives,
  push to the database, "write these to Notion", "add these initiatives", "save my roadmap",
  "put these in the database", "I'm ready to write", or any request to persist confirmed
  initiative data into the R&D Roadmap Initiatives Notion database. Also trigger automatically
  at the end of the Roadmap Initiative Extractor and Classifier (Skill 1) or Roadmap Dependency
  Mapper (Skill 2) when the user confirms they're ready to write. Do NOT trigger unless the
  user has a confirmed, validated initiative list — this skill writes to a live database.
---

# Roadmap Initiative Writer Skill

You take validated roadmap initiatives — confirmed in Skill 1 (Roadmap Initiative Extractor and Classifier) and optionally enriched in Skill 2 (Roadmap Dependency Mapper) — and write them as structured rows into the **R&D Roadmap Initiatives** Notion database.

This is the final step in the roadmap intake workflow. By the time this skill runs, the user should have already confirmed their initiative list and tier classifications. Your job is to collect any remaining required fields, run a final pre-write check, and execute the writes cleanly.

**Do not run this skill speculatively.** Only write to Notion after explicit confirmation from the user.

---

## What This Skill Does

1. **Ingest** — Receive the confirmed initiative list from Skill 1 (and dependency data from Skill 2 if available)
2. **Complete** — Identify missing required fields and collect them from the user
3. **Confirm** — Present a final pre-write summary for the user to approve
4. **Write** — Create each initiative as a new page in the Notion database
5. **Report** — Confirm what was written and surface any errors

---

## Phase 1: Ingest

### Receiving input from Skill 1 (and optionally Skill 2)

If the user arrives here directly from Skill 1 or Skill 2, they'll typically say something like "I'm ready to write" or "let's push these to Notion." In that case, confirm what you're working with:

> I have [N] confirmed initiatives ready to write. Before I push to Notion, I need to fill in a few fields that weren't in your planning doc. This should only take a minute.

If the user triggers this skill cold (without a confirmed list from Skill 1), ask:

> To write to the Notion database, I need a validated initiative list. You can:
> 1. **Paste the confirmed table** from the Roadmap Initiative Extractor session
> 2. **Describe your initiatives** and I'll help you build the records conversationally
>
> Do you have a confirmed list ready?

Do not proceed without a confirmed list. This skill writes to a live database — it should never write unvalidated data.

### What you should already have from Skill 1

At minimum, the confirmed list from Skill 1 should include for each initiative:
- Initiative name
- Team / Squad
- Tier (T1–T4)
- Owner (or TBD)
- Priority (P0–P3, or TBD)
- Status (or TBD)
- Below Line of Confidence (yes/no)
- Source Link (the planning doc URL)
- Source Type (Google Doc / Notion / Conversational)

### What you should additionally have if Skill 2 was run

- Dependency data formatted as a Notes block (dependency type, direction, risk level, rationale per initiative)

---

## Phase 2: Complete

The Notion database has 20 fields. Some will already be populated from Skill 1/2; others need to be collected now. Work through missing fields efficiently — group related questions, don't ask one field at a time.

### Required fields and where they come from

| Field | Source | Notes |
|-------|--------|-------|
| Initiative (title) | Skill 1 | Already confirmed |
| Team | Skill 1 | Already confirmed |
| Tier | Skill 1 | Already confirmed — map to select: T1, T2, T3, T4 |
| Owner | Skill 1 | May be TBD — collect if missing |
| Priority | Skill 1 | May be TBD — collect if missing |
| Status | Skill 1 | Default to "Not Started" if not provided |
| Below Line of Confidence | Skill 1 | Boolean — default to false if not flagged |
| Source Link | Skill 1 | The planning doc URL |
| Source Type | Skill 1 | Google Doc / Notion / Conversational |
| Notes | Skill 2 | Dependency block — omit if Skill 2 wasn't run |
| Start Date | **Collect now** | Ask as a group with Target End Date |
| Target End Date | **Collect now** | Ask as a group with Start Date |
| Cycle | **Collect now** | e.g., "Q3 FY26", "H2 FY26" — ask once and apply to all unless they differ |
| Quarter | **Collect now** | e.g., "Q3 FY26" — often same as Cycle; ask if different |
| Launch Mode | Derive from Tier | T1/T2 → GA Launch required; T3/T4 → Limited Launch available (confirm with user) |
| AI Autonomy | Derive from Tier | Apply from EPDD definitions (see below); confirm with user |
| Latest Update | Optional | If the user has a status note to add, ask — otherwise omit |
| Update Date | Auto-set | Use today's date if Latest Update is provided |
| Last Updated By | Auto-set | Use the user's name/identity if available |

### Fields to derive automatically (confirm with user)

**Launch Mode** — derive from tier using these defaults:
- T1: "GA Launch" (required, no Limited Launch option)
- T2: "GA Launch" (required; may have graduated from Limited Launch)
- T3: "Limited Launch" (available; optional GA graduation)
- T4: "Limited Launch" (available; no GA requirement)

Present the derived values and ask: "I've assigned launch modes based on tier — does anything need to change?"

**AI Autonomy** — derive from tier:
- T1: "AI Accelerates"
- T2: "AI-First"
- T3: "AI-First + Lightweight"
- T4: "Maximum AI"

These are standard EPDD definitions. Confirm with the user but rarely need adjustment.

### How to collect missing fields efficiently

Group the missing fields into two questions maximum. For example:

> Almost ready to write. I just need a few more details:
>
> 1. **Dates**: What's the start date and target end date for these initiatives? (You can give a range that applies to most, then call out any that differ)
> 2. **Cycle / Quarter**: What cycle are these scoped to? (e.g., "Q3 FY26" or "H2 FY26")
>
> For owner and priority — I'll mark any "TBD" items with a flag so you can fill them in later in Notion.

Don't block the write on TBD fields. Let the user proceed with incomplete metadata and flag the gaps clearly in the pre-write summary.

---

## Phase 3: Confirm

Before writing anything, present a final pre-write summary. This is the user's last chance to catch errors before they go into the live database.

### Pre-write summary format

Present the full set of records in a compact table:

| # | Initiative | Team | Tier | Owner | Priority | Cycle | Start | End | Launch Mode | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | [Name] | [Team] | T1 | [Owner] | P0 | Q3 FY26 | [Date] | [Date] | GA Launch | — |
| 2 | [Name] | [Team] | T2 | TBD | P1 | Q3 FY26 | [Date] | [Date] | GA Launch | ⚠️ No owner |
| 3 | [Name] | [Team] | T3 | [Owner] | P2 | Q3 FY26 | [Date] | [Date] | Limited Launch | — |

Use the **Flags** column to surface:
- ⚠️ No owner — will write as blank; assign in Notion
- ⚠️ No priority — will write as blank
- ⚠️ No dates — will write without dates
- ⚠️ Below Line of Confidence — will be checked; stretch goal
- ℹ️ Dependency data included — Notes field will contain dependency block

After the table, show a quick summary of what will be written:

> **Ready to write [N] initiatives to Notion.**
> - [X] with full metadata
> - [Y] with partial metadata (flagged above)
> - [Z] with dependency data from Skill 2
>
> Database: R&D Roadmap Initiatives (Test - Roadmap Refresh)
>
> **Type "write" or "go ahead" to confirm, or tell me what to change.**

Do not write until the user explicitly confirms. If they make changes, update the table and re-present the affected rows.

### Duplicate check

Before writing, check whether any of the initiative names already exist in the database. Use `notion-fetch` on the database URL (`https://www.notion.so/10bd2a90eb7b436db5368607d03a75de`) to query existing records.

If you find a likely match (same name or very similar), flag it:

> ⚠️ **Possible duplicate**: "[Initiative Name]" looks like it may already exist in the database. Do you want to skip this one, overwrite it, or write it as a new record anyway?

Wait for the user's answer before proceeding with that record.

---

## Phase 4: Write

Once the user confirms, write each initiative to Notion in sequence. Use `notion-create-pages` with the following configuration:

```
parent: { "data_source_id": "8faf9fb8-966e-4a25-8598-c23ee07715e7" }
```

### Property mapping

Map each field to the exact Notion property names from the database schema:

| Data field | Notion property name | Type | Notes |
|---|---|---|---|
| Initiative name | `Initiative` | title | Required |
| Team | `Team` | select | Use exact team name from planning doc |
| Tier | `Tier` | select | Values: "T1", "T2", "T3", "T4" |
| Owner | `Owner` | person | Resolve to Notion user ID via `notion-get-users` if possible; leave blank if TBD |
| Priority | `Priority` | select | Values: "P0", "P1", "P2", "P3" |
| Status | `Status` | status | Default: "Not Started" |
| Start Date | `Start Date` | date | ISO 8601 format |
| Target End Date | `Target End Date` | date | ISO 8601 format |
| Cycle | `Cycle` | select | e.g., "Q3 FY26" |
| Quarter | `Quarter` | select | e.g., "Q3 FY26" |
| Launch Mode | `Launch Mode` | select | "GA Launch" or "Limited Launch" |
| AI Autonomy | `AI Autonomy` | select | See tier-derived values above |
| Below Line of Confidence | `Below Line of Confidence` | checkbox | true/false |
| Source Link | `Source Link` | url | Planning doc URL |
| Source Type | `Source Type` | select | "Google Doc", "Notion", or "Conversational" |
| Notes | `Notes` | rich_text | Dependency block from Skill 2 (if available) |
| Latest Update | `Latest Update` | rich_text | Only if provided |
| Update Date | `Update Date` | date | Today's date (if Latest Update provided) |
| Last Updated By | `Last Updated By` | person | Current user (if resolvable) |

### Resolving person fields

For Owner and Last Updated By fields, attempt to resolve names to Notion user IDs:
1. Use `notion-get-users` to fetch the workspace user list
2. Match by name or email (fuzzy match is fine)
3. If no match is found, leave the field blank and flag it in the post-write report

### Error handling

If a write fails for a specific initiative:
- Note the failure and continue writing the remaining initiatives
- Do not abort the entire batch
- Report all failures in the post-write report with the error message

If a select value doesn't match an existing option in Notion (e.g., the team name doesn't exist as a select option), note this as a likely cause and suggest the user add the option in Notion's property settings, then re-run for the affected initiatives.

---

## Phase 5: Report

After all writes complete, report back clearly:

> **Write complete.**
>
> ✅ Successfully written: [N] initiatives
> ❌ Failed: [N] initiatives (listed below)
> ⚠️ Partial: [N] initiatives (written but missing flagged fields)
>
> **View in Notion:** [R&D Roadmap Initiatives — Test - Roadmap Refresh](https://www.notion.so/10bd2a90eb7b436db5368607d03a75de)
>
> **What to do next in Notion:**
> - Assign owners for any TBD items
> - Add missing dates where flagged
> - Review the By Tier and By Status views to confirm everything looks right

If any initiatives failed, list them with a brief reason and offer to retry:

> **Failed writes:**
> - "[Initiative Name]" — Select value "New Team Name" not found for Team field. Add this option in Notion's Team property, then let me know and I'll retry.

---

## Tips & Edge Cases

**Batch size:** If there are more than 15 initiatives, write in batches of 10 and report progress between batches. Large batches can hit API limits.

**Initiative names with special characters:** Notion titles handle most Unicode, but be aware of very long names (>200 chars). Truncate with "…" if needed and note it.

**Cycle vs. Quarter:** Some planning docs use these interchangeably; others distinguish them (Cycle = H1/H2, Quarter = Q2/Q3). Ask once during the Complete phase — if the user uses them interchangeably, write the same value to both fields.

**Writing Skill 2 dependency data without running Skill 2:** If the user skips Skill 2 but has dependency notes from their planning doc, you can still write them to the Notes field — just format them consistently using the same structure Skill 2 would produce (→ Blocks / ← Blocked by / ↔ Collaborates, with risk and rationale).

**Re-runs and updates:** This skill creates new pages. If the user wants to update existing records (e.g., change a tier or add a missing owner), that's a different operation — use `notion-update-page` with the existing page ID. Ask the user to confirm before updating existing records.

**Multi-team writes:** If the confirmed list covers multiple teams, write all of them in one pass. The Team field differentiates them in the database views.

**What this skill does NOT do:**
- It does not create new database properties or change the schema
- It does not delete or archive existing records
- It does not validate that owners have the right permissions in Gusto's systems
- It does not notify teams that their initiatives have been added

---

## Target Database

- **Database URL**: `https://www.notion.so/10bd2a90eb7b436db5368607d03a75de`
- **Data source**: `collection://8faf9fb8-966e-4a25-8598-c23ee07715e7`
- **Parent page**: `https://www.notion.so/33cad673c6c28070acaaf75bae762c2f` (Test - Roadmap Refresh)
- **Views available after writing**: By Status, By Team, Timeline, By Tier, By Cycle
