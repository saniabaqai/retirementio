# APA Metrics Configuration

Copy this file to `config.md` and fill in your settings.

---

## Google Sheet

The live dashboard shared during the weekly XFN meeting.

```
Sheet ID: <your-google-sheet-id>
```

**How to find the Sheet ID:**
The ID is the long string in the URL between `/d/` and `/edit`:
`https://docs.google.com/spreadsheets/d/<SHEET_ID>/edit`

---

## Notion

Parent page for weekly metric snapshots.

```
APA Parent Page ID: 33cad673c6c280b6aa76fe976905290e
```

---

## Slack (future)

Channel for weekly metric summaries.

```
#apa-weekly (CXXXXXXXXXX)
```

---

## Plan Year Settings

```
Current Plan Year: 2025
Prior Plan Year: 2024
Launch Year: 2026
```

These control which plan years the queries filter on. Update annually.

---

## Task Types

The 5 APA task types tracked (do not change unless Guideline adds new task types):

```
DcPlanAnnualCompanyInfoTasker
DcParticipantCompensationUpdateTasker
Compliance::CompensationCollection::Public::DcParticipantSeiCompensationCollectionTasker
DcParticipantComplianceRefundTasker
ProfitSharingProposalTasker
```

## Display Names

Friendly names for the task types used in reports:

```
DcPlanAnnualCompanyInfoTasker: Company Info
DcParticipantCompensationUpdateTasker: Compensation Collection
Compliance::CompensationCollection::Public::DcParticipantSeiCompensationCollectionTasker: SEI Compensation
DcParticipantComplianceRefundTasker: Compliance Refund
ProfitSharingProposalTasker: Profit Sharing
```
