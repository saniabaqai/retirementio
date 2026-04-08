# 6-Month Planning Template Schema

This documents the fields in the standardized planning template and how to map source data to them.

## Template Sections

### Section 1: Team Overview

| Field | Type | Description | Source Hints |
|-------|------|-------------|---------------|
| Planning Period | Text | e.g., "Q1 FY27: May–Oct 2026" | Usually stated at top of doc |
| PM DRI | Text | Product Manager name | Look for "PM:", "Product Lead" |
| GTM DRI | Text | Go-to-Market lead | Look for "GTM:", "Marketing Lead" |
| FBOS DRI | Text | Finance/Biz Ops lead | Look for "Finance:", "Biz Ops" |

### Section 2: ARR Goals

| Field | Type | Options |
|-------|------|--------|
| On pace for FY27 forecast? | Select | Yes / No |
| Connected with FBOS? | Select | Yes / No |
| Everyone aligned? | Select | Yes / No |

### Section 3: Top Initiatives (Database)

This maps to the **Living Gusto Central Roadmap** database.

| Field | Type | Description | Required |
|-------|------|-------------|----------|
| Initiative | Title | Name of the initiative | Yes |
| Company Priority | Select | #1 Gus, #2 GTM Plumbing, #3 New Capabilities | Yes |
| Workstream | Select | See options below | No |
| Driver Teams | Multi-select | Teams driving this work | Yes |
| Status | Select | On Track, At Risk, Off Track | Yes |
| DRI | Text | Directly responsible individual | Yes |
| Details | Text | Short description | Yes |
| Expected Start Mo | Date | Month-level precision | Yes |
| Expected Delivery Mo | Date | Month-level precision | Yes |
| Partners | Text | Partner teams or external partners | No |
| Timing Type | Select | Single date, Multiple milestones, Phased, Estimate, TBD | No |
| Date / Timing Notes | Text | Specific timing details | No |

**Workstream Options:**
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

### Section 4: Platform Dependencies (Database)

| Field | Type | Description |
|-------|------|-------------|
| Related Initiative | Relation | Links to initiative |
| Receiving Team | Select | Team being asked for support |
| Dependency Type | Select | Type of support needed |
| Dependency Details | Text | Specific ask |
| Delivery Date Needed | Date | When you need it |
| Impact if Not Delivered | Text | What changes if they can't commit |

### Section 5: Key Assumptions

Free-text list of assumptions that must be true for the plan to work.

### Section 6: Headcount

| Field | Type |
|-------|------|
| Incremental HC required? | Yes/No + details |
| Critical roles to fill | Role name + target date |

### Section 7: Below the Line

| Field | Type |
|-------|------|
| Item | Text |
| Why deprioritized | Text |
| Revisit target | Text (e.g., "Q2 FY27") |

### Section 8: Risks & Escalations

| Field | Type | Options |
|-------|------|--------|
| Risk | Text | Description |
| Likelihood | Select | H / M / L |
| Impact | Select | H / M / L |
| Who needs to decide | Text | Name or team |
