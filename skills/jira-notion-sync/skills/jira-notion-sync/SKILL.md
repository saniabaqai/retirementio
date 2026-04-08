---
name: jira-notion-sync
description: >
  Syncs in-progress JIRA epics to a Notion database for leadership visibility.
  Pulls epic metadata, shipped stories, and blocker signals directly from JIRA.
  Never fabricates content — flags missing info as [MISSING - needs PM input].

  Trigger on: "sync jira to notion", "update notion from jira", "sync epics",
  "jira notion sync", "pull epics into notion", or any request to sync JIRA
  epics into Notion.
allowed-tools: [Read, Write, mcp__jiraconfluencegusto__searchJiraIssuesUsingJql, mcp__jiraconfluencegusto__getJiraIssue, mcp__notiongusto__notion-search, mcp__notiongusto__notion-create-pages, mcp__notiongusto__notion-update-page, mcp__notiongusto__notion-update-data-source, mcp__notiongusto__notion-query-data-sources]
---

# JIRA-to-Notion Epic Sync

Sync in-progress JIRA epics to a Notion database so leadership has visibility into active projects. Follow each step exactly. **Do not fabricate, infer, summarize, or rephrase any project content.** All content must come verbatim from JIRA.

## EXPERIMENT SCOPE

This sync is currently scoped to **TAXEXP** (Tax Experiences) only.

When ready to expand to all five tax teams, replace the JQL in Step 1 with:
```
project in (TAXCALC, TAXPLAT, TAXACCT, TAXEXP, TPF) AND issuetype = Epic AND status = "In Progress"
```
And update the team mapping in Step 2 accordingly:
- TAXCALC = Tax Calculations
- TAXPLAT = Tax Platform
- TAXACCT = Tax Accounts
- TAXEXP = Tax Experiences
- TPF = Tax Payments and Filings

---

## Step 1: Query JIRA for In-Progress Epics

Use the `searchJiraIssuesUsingJql` MCP tool with:
- **cloudId**: `gustohq.atlassian.net`
- **JQL**: `project = TAXEXP AND issuetype = Epic AND status = "In Progress"`
- **fields**: `["summary", "description", "status", "customfield_12967", "customfield_13226"]`
- **maxResults**: `100`
- **responseContentFormat**: `markdown`

Paginate using `nextPageToken` if results are not complete (`isLast: false`).

## Step 2: Extract Fields for Each Epic

For each epic returned, extract the following:

| Notion Field | Source | How to Extract |
|---|---|---|
| **Title** | `fields.summary` | Copy verbatim |
| **JIRA Key** | `key` | e.g., TAXEXP-1173 |
| **Team** | `fields.customfield_13226` | Use the `value` from the array (e.g., "Tax Experiences"). If null, derive from project key: TAXEXP = Tax Experiences |
| **Forecasted Release Cycle** | `fields.customfield_12967` | Use the `value` field (e.g., "FY26-C7"). If null, mark as `[MISSING - needs PM input]` |
| **Goal** | `fields.description` | Search the description body for a section labeled "Goal", "Objective", or similar header. Copy the text under that header verbatim. If no such section exists, set to `[MISSING - needs PM input]` |
| **Who is this for** | `fields.description` | Search for a section labeled "Who is this for", "Target Audience", "Users", or similar. Copy verbatim. If not found, set to `[MISSING - needs PM input]` |
| **Problem we are trying to solve** | `fields.description` | Search for a section labeled "Problem", "Problem Statement", "Context", or similar. Copy verbatim. If not found, set to `[MISSING - needs PM input]` |
| **JIRA Link** | `key` | Construct as `https://gustohq.atlassian.net/browse/{KEY}` |
| **Last Synced** | Current timestamp | Set to the current date/time of this sync run |

**CRITICAL RULES for description parsing:**
- Descriptions are free-form. There is NO guaranteed template or header structure.
- If the description is null or empty, mark ALL description-derived fields as `[MISSING - needs PM input]`.
- Do NOT generate content to fill gaps. Do NOT summarize the description as a substitute.
- Do NOT treat the entire description as the "Goal" or "Problem" — only extract clearly labeled sections.
- If in doubt whether a section matches, mark it as `[MISSING - needs PM input]`. It is better to flag than to guess.

## Step 3: Pull Shipped Stories

For each epic, query its child stories using `searchJiraIssuesUsingJql`:
- **JQL**: `"Epic Link" = {EPIC_KEY} AND status = Done`
- **fields**: `["summary", "status", "statuscategory", "updated"]`
- **responseContentFormat**: `markdown`

If that JQL doesn't return results, also try:
- **JQL**: `parent = {EPIC_KEY} AND status = Done`

Compile a **"What's Been Shipped"** list for each epic:
- Format: `{STORY_KEY}: {summary}` (one per line)
- Copy summaries verbatim — do not rephrase
- If no stories are Done, note: "No stories shipped yet"

## Step 4: Check for Inactivity (Potential Blockers)

For each epic, query ALL child stories (any status):
- **JQL**: `"Epic Link" = {EPIC_KEY} ORDER BY updated DESC`
- **fields**: `["summary", "status", "updated"]`

(Also try `parent = {EPIC_KEY}` if Epic Link returns nothing.)

Check the `updated` field of the most recently updated child story:
- If the most recent update across ALL child stories is **older than 14 days from today**, flag the epic as **"Potentially Blocked"**
- Record the date of the last activity for context
- If the epic has NO child stories at all, flag as **"Potentially Blocked - No stories found"**

## Step 5: Sync to Notion

**Notion Database**: `https://www.notion.so/138b1b54d28040329cbfdd95efc83e8c`

For each epic:

1. **Check if it already exists** — search the Notion database for an entry with a matching JIRA Key
2. **If it exists** — update all fields with the latest data from JIRA. Refresh the shipped stories list (replace, don't append). Update the Last Synced timestamp.
3. **If it's new** — create a new entry with all fields populated
4. **Stale entries** — after processing all current in-progress epics, check for any existing Notion entries whose JIRA Key was NOT in the current sync batch. For these, add a note: `"No longer In Progress as of {date} - review for removal"`. Do NOT delete them automatically.

**For the "What's Been Shipped" section**: Add this as content in the notes/description area of the Notion entry, not as a property. Format it as a clean list.

**For the "Potentially Blocked" flag**: Set this as a visible property/tag on the Notion entry so leadership can quickly filter for it.

## Step 6: Generate Summary Report

After syncing, output a markdown report with two sections:

**A. Missing Information Report**

| JIRA Key | Title | Team | Missing Fields |
|---|---|---|---|
| TAXEXP-1171 | PEO M1 + M2 | Tax Experiences | Goal, Who is this for, Problem, Forecasted Release Cycle |

**B. Potential Blockers Report**

| JIRA Key | Title | Team | Last Activity | Days Inactive |
|---|---|---|---|---|
| ... | ... | ... | 2026-03-15 | 23 days |

End the report with:
- Total epics synced
- Total with missing information
- Total flagged as potentially blocked
- Timestamp of this sync run

---

## Troubleshooting

- If `customfield_12967` (Forecasted Release Cycle) returns null for an epic, it may not have been set by the PM — flag it, don't skip it.
- If the JQL `"Epic Link" = {KEY}` returns no results, try `parent = {KEY}` — JIRA project configurations vary.
- If pagination is needed (`isLast: false`), use the `nextPageToken` from the response.
- The Notion database must already exist. If you cannot access it, stop and report the error — do not create a new database.
