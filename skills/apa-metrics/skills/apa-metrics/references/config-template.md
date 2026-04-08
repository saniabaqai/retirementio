# APA Metrics Configuration

Copy this file to `config.md` and fill in your settings.
Get the values from the APA team lead (currently Akhila Raman).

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
APA Parent Page ID: <notion-page-id>
```

---

## Slack (future)

Channel for weekly metric summaries.

```
<#channel-name> (<slack-channel-id>)
```

---

## Tenants

Tenant identifiers to include in queries:

```
Tenants: <comma-separated tenant identifiers>
```

---

## Plan Year Settings

```
Current Plan Year: <YYYY>
Prior Plan Year: <YYYY>
Launch Year: <YYYY>
```

These control which plan years the queries filter on. Update annually.

---

## Task Types

Task type keys to track (get from APA team lead):

```
<task-type-key-1>
<task-type-key-2>
...
```

## Display Names

Friendly names for the task types used in reports:

```
<task-type-key-1>: <Display Name>
<task-type-key-2>: <Display Name>
...
```

---

## Queries

Paste the two BigQuery queries here. Get from APA team lead.

### Query A: Weekly Launches (by tenant)

```sql
<paste Query A here>
```

### Query B: Weekly Completions (by tenant, YoY Pacing)

```sql
<paste Query B here>
```
