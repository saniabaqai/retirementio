# Reference Data

This folder contains the source-of-truth data files that the roadmap refresh agents use.

## Files

| File | Purpose | Who Updates It |
|------|---------|----------------|
| `domain-ownership.json` | Maps product domains to owning teams | Working group |
| `team-registry.json` | All R&D teams with metadata | Auto-synced from Notion |
| `fiscal-calendar.json` | FY27 quarters and cycles | I&O (once per year) |

## domain-ownership.json

**You need to add this file.** It should map product domains/areas to the teams that own them.

Expected format:

```json
{
  "domains": [
    {
      "domain": "Payroll Processing",
      "description": "Core payroll run, calculations, tax filing",
      "owning_team": "Payroll",
      "supporting_teams": ["Compliance", "Money"]
    },
    {
      "domain": "Employee Onboarding",
      "description": "New hire flows, I-9, direct deposit setup",
      "owning_team": "Hiring & Onboarding",
      "supporting_teams": ["Employer Experience"]
    }
  ]
}
```

The dependency-mapper agent uses this to infer which teams an initiative might need to coordinate with.

## Updating These Files

These files are version-controlled, so changes go through normal GitHub flow:
1. Edit the file
2. Commit with a descriptive message
3. Push to main (or open a PR if you want review)
