# Dependency Mapper Skill

## Purpose

Analyze initiative details and infer potential cross-team dependencies using the comprehensive domain ownership data, including org hierarchy, product surfaces, and codebase package ownership.

## Trigger Phrases

- "map dependencies"
- "find dependencies"
- "check for dependencies"
- "/dependency-mapper"

## Inputs Required

1. **Target** — One of:
   - Team name (analyze all their initiatives)
   - Initiative URL (analyze single initiative)
   - "all" (analyze entire roadmap)
2. **Mode** — "suggest" (just report) or "populate" (create dependency records)
3. **Depth** — "team" (default) or "pod" (more granular)

## Domain Ownership Data Structure

The `domain-ownership.json` file contains a rich hierarchy:

```
Org (e.g., "Applications")
 └── Group (e.g., "Pay Group", lead: Chris Cosgrove)
     └── Team (e.g., "Payroll", with quartet contacts)
         └── Pod (e.g., "Payroll Setup", "Payroll Delivery")
             └── Package (e.g., "packs/product_services/payroll/workweek")
```

### Key Data Available

| Data | Use For |
|------|--------|
| `groups[].teams` | Map group → teams |
| `teams[].quartet` | Route to correct PM/Eng lead |
| `teams[].pods` | Granular ownership |
| `teams[].legal_contact` | Legal dependencies |
| `teams[].compliance_contact` | Compliance dependencies |
| `package_ownership` | Technical/code dependencies |
| `product_surfaces` | UI/feature area matching |

## Process

### Step 1: Load Reference Data

Read `projects/roadmap-refresh/data/domain-ownership.json` and parse:

```python
# Build lookup indexes
team_by_name = {t["name"]: t for t in data["teams"]}
group_by_team = {team: g["name"] for g in data["groups"] for team in g["teams"]}
pod_to_team = {pod: t["name"] for t in data["teams"] for pod in t.get("pods", [])}
package_to_pod = {pkg: pod for pod, pkgs in data["package_ownership"].items() for pkg in pkgs}
surface_keywords = extract_keywords_from_surfaces(data["product_surfaces"])
```

### Step 2: Fetch Initiatives

Query the Central Roadmap database:
- URL: `https://www.notion.so/36580fc0780b4a369a838a7e884e175d`
- Data source: `collection://2a6a5c2f-c24e-4e99-b37d-df1fb255d4ca`

Filter by team if specified.

### Step 3: Analyze Each Initiative

For each initiative, extract and analyze:

| Field | What to Look For |
|-------|------------------|
| `Initiative` (title) | Team names, product areas, feature names |
| `Details` (description) | Surface keywords, technical terms, package references |
| `Driver Teams` | Who's doing the work (to exclude from dependencies) |

### Step 4: Multi-Layer Dependency Detection

Run three detection passes:

#### Pass 1: Product Surface Matching

Match initiative text against `product_surfaces`:

| Surface | Keywords from Description |
|---------|---------------------------|
| Payroll | "paid accurately", "pay schedules", "paystubs", "off-cycles" |
| Tax | "tax withholdings", "W-2", "1099", "tax amendments" |
| Time | "timesheets", "clock-in", "PTO", "scheduling" |
| Benefits | "health insurance", "enrollments", "carrier", "COBRA" |
| Money | "Cash Accounts", "On Demand Pay", "Bill Pay", "Expenses" |
| HR Experiences | "Handbooks", "I-9", "Performance Management" |
| Gusto Pro | "Payroll Hub", "Smart Import", "Partner Program" |

#### Pass 2: Technical/Package Matching

If initiative mentions technical components, match against `package_ownership`:

| Package Pattern | Maps to Pod | Maps to Team |
|-----------------|-------------|---------------|
| `payroll/workweek` | Payroll Setup | Payroll |
| `payroll/payroll_approval_requests` | Payroll Delivery | Payroll |
| `time/time_off`, `time/scheduling` | Time Tools | Time |
| `consumer_banking/*` | CM Core Experience | Consumer Money |
| `benefits/*` | Benefits Applications | Benefits |

#### Pass 3: Explicit Team/Pod Mentions

Direct string matching against:
- Team names from `teams[].name`
- Pod names from `teams[].pods`
- Group names from `groups[].name`

### Step 5: Determine Dependency Type & Contact

For each detected dependency:

```python
def categorize_dependency(match, driver_team, data):
    target_team = team_by_name[match.team_name]
    
    # Determine type
    if match.source == "package_ownership":
        dep_type = "API/Integration"
    elif match.source == "product_surfaces":
        dep_type = "Shared Component"
    elif "compliance" in match.keywords or "legal" in match.keywords:
        dep_type = "Process/Compliance"
    else:
        dep_type = "Platform Support"
    
    # Get routing contact
    if dep_type == "Process/Compliance":
        contact = target_team.get("compliance_contact") or target_team.get("legal_contact")
    else:
        contact = target_team["quartet"]["product"]  # Route to PM
    
    return {
        "type": dep_type,
        "team": match.team_name,
        "pod": match.pod_name,  # if pod-level
        "contact": contact,
        "group": group_by_team[match.team_name],
        "confidence": match.confidence
    }
```

### Step 6: Output Results

**Suggest mode:** Return enriched table:

| Initiative | Detected Domain | Team | Pod | Contact | Type | Confidence |
|------------|-----------------|------|-----|---------|------|------------|
| Instant Pay Launch | Money | Consumer Money | CM Core Experience | Dave Campbell (PM) | API/Integration | High |
| Tax Form Updates | Tax | Tax | Tax Experiences | Luke Zeller (PM) | Shared Component | High |
| Compliance Review | HR | HR Experiences | — | Folasha Blugh (Compliance) | Process/Compliance | Medium |

**Populate mode:** Create dependency records in Notion with:
- Related Initiative (link)
- Receiving Team
- Receiving Pod (if granular)
- Contact Person
- Dependency Type
- Dependency Details (auto-generated from match context)
- Confidence level

## Dependency Types

| Type | When to Use | Typical Contact |
|------|-------------|----------------|
| **API/Integration** | Needs data or API from another team | Engineering Lead |
| **Platform Support** | Needs infrastructure work | Engineering Lead |
| **Shared Component** | Uses UI/feature owned by another team | Product Manager |
| **Process/Compliance** | Needs legal/compliance review | Compliance Contact |
| **Data** | Needs analytics or data pipeline | Data Lead |

## Confidence Scoring

| Level | Criteria | Auto-populate? |
|-------|----------|---------------|
| **High** | Explicit team/pod name OR package match | Yes |
| **Medium** | Strong surface keyword match (2+ keywords) | With confirmation |
| **Low** | Single weak keyword match | No, suggest only |

## Special Cases

### Cross-Group Dependencies

If driver team and dependency are in different orgs (e.g., Applications → Core Platform), flag as **high priority** — these often need more coordination.

### Same-Group Dependencies

If both teams are in the same group, the Group Lead may be able to resolve without formal dependency tracking. Note this in output.

### Compliance/Legal Dependencies

Always route to the specific compliance or legal contact from `teams[].compliance_contact` or `teams[].legal_contact`.

## Example Output

```markdown
## Dependency Analysis: Payroll Team Initiatives

Analyzed 5 initiatives, found 8 potential dependencies.

### High Confidence (auto-populate ready)

| Initiative | Depends On | Pod | Contact | Type |
|------------|-----------|-----|---------|------|
| Same-Day Payroll | Payments | Payments Infrastructure | John Tullis | API/Integration |
| Tax Filing Automation | Tax | Tax Payments & Filings | Luke Zeller | Shared Component |

### Medium Confidence (review recommended)

| Initiative | Depends On | Reason | Suggested Contact |
|------------|-----------|--------|-------------------|
| Mobile Pay Approval | Mobile Core | Mentions "mobile app" | Jessica Chin |

### Cross-Group Dependencies (needs coordination)

| Initiative | Driver Group | Depends On | Group |
|------------|-------------|-----------|-------|
| API Performance | Pay Group | R&D Platform | Core Platform |

### Actions
- [Create 2 high-confidence dependencies]
- [Flag 1 for review]
- [Escalate 1 cross-group dependency to group leads]
```
