---
name: auto-project-setup-and-updater
description: Set up a comprehensive Notion board for project progress tracking with automated updates from Slack, docs, and meeting notes
tools: WebFetch, WebSearch, Read, Write, CronCreate, CronList, CronDelete
model: opus
---

# Project Board Setup & Auto-Update

This skill helps you set up a comprehensive Notion board for tracking project progress, with automated updates from multiple sources.

## Overview

This skill operates in two modes:

1. **Setup Mode** (first run) — Interactive wizard to configure your project board
2. **Update Mode** (recurring) — Automatically gather updates and refresh the Notion board

---

## SETUP MODE — Interactive Configuration

If this is the first time running for a project, walk through these questions with the user:

### Step 1: Project Basics

Ask the user:

```
Let's set up your project board! I'll ask a few questions to configure everything.

**1. Project Name:**
What's the name of this project? (e.g., "Platform Migration", "Q2 Launch")

**2. Project Description:**
One sentence describing what this project is about.

**3. Slack Channel for Recaps:**
Which Slack channel should I post progress recaps to? (channel name or ID)
```

Wait for responses before continuing.

### Step 2: Workstreams

Ask the user:

```
**4. Workstreams:**
What are the main workstreams or components to track? List them with owners if known.

Example format:
- Backend API — @john.smith
- Frontend UI — @jane.doe
- Data Migration — @bob.wilson
- Testing & QA — (no owner yet)
```

### Step 3: Data Sources

Ask the user:

```
**5. Data Sources:**
Where should I look for updates? Provide any that apply:

- **Slack Channels** (for async updates):
  Channel names or IDs, comma-separated
  Example: #project-updates, #engineering-backend

- **Notion Pages/Databases** (for project wikis, task boards, meeting notes):
  URLs, comma-separated
  Example: https://notion.so/Project-Wiki-abc123, https://notion.so/Sprint-Board-def456

- **Google Docs** (for meeting notes, specs):
  URLs, comma-separated

- **Google Sheets** (for tracking spreadsheets):
  URLs, comma-separated

- **Google Slides** (for presentations, roadmaps):
  URLs, comma-separated

- **Google Drive Folders** (to scan for new/updated files):
  URLs, comma-separated

- **Granola Meeting Notes:**
  Meeting folder name or "all" to check all recent meetings
```

### Step 4: Notion Destination

Ask the user:

```
**6. Notion Setup:**

Option A: I'll create a NEW Notion database for you
- Where should it live?
  - "personal" or "private" → Creates at workspace level (appears in your Private pages)
  - Specific page URL → Creates under that page

Option B: Use an EXISTING Notion database
- Provide the database URL or ID
- I'll add the necessary columns if missing

Which option? (A or B)
```

**Handling "personal space" requests:**
- If user says "personal", "private", "my space", "personal notion", or similar → Create at workspace level with NO parent
- This places the database in the user's Private pages section
- Use `mcp__notiongusto__notion-create-database` with `parent` omitted to create at workspace level
- Do NOT search for a "personal" page — workspace-level is the correct behavior

### Step 5: Update Trigger

Ask the user:

```
**7. When should I update the board?**

Option A: After a specific meeting ends
- What's the meeting name in Google Calendar?
- Example: "Weekly Sync", "Project Standup"

Option B: On a fixed schedule
- How often? (e.g., "daily at 9am", "every Monday at 10am")

Option C: Manual only
- I'll only update when you run this skill
```

### Step 6: Confirmation

Summarize the configuration and ask for confirmation:

```
Here's your project board configuration:

**Project:** [Name]
**Description:** [Description]
**Recap Channel:** [Channel]

**Workstreams:**
- [Workstream 1] — [Owner]
- [Workstream 2] — [Owner]
...

**Data Sources:**
- Slack: [channels]
- Google Docs: [count] documents
- Granola: [folder/all]

**Notion:** [New/Existing] database at [location]

**Updates:** [Trigger description]

Does this look right? (yes to proceed, or tell me what to change)
```

---

## CREATE NOTION DATABASE

After confirmation, create/configure the Notion database.

### Database Schema

Create a database with these properties:

| Property Name | Type | Description |
|--------------|------|-------------|
| Workstream | Title | Name of the workstream/component |
| Owner | Person | Primary owner (Notion user) |
| Status | Select | Current status (options below) |
| Priority | Select | High / Medium / Low |
| Last Updated | Date | When this row was last modified |
| Current Focus | Rich Text | What's being worked on now |
| Blockers | Rich Text | Current blockers or risks |
| Action Items | Rich Text | Outstanding action items with owners |
| Completed Items | Rich Text | Recently completed items |
| Update History | Rich Text | Rolling log of updates by date |
| Last Slack Update | URL | Link to most recent relevant Slack message |
| Slack Update Log | Rich Text | Log of Slack updates with date/time/sender and URLs |
| Sources | Multi-select | Which sources provided updates |
| Notes | Rich Text | Additional context |

**Status Options:**
- Not Started
- In Progress
- On Track
- At Risk
- Blocked
- Complete

### Create Database via Notion MCP

```
mcp__notiongusto__notion-create-database with:
- parent_page_id: [from user input]
- title: "[Project Name] — Progress Board"
- properties: [schema above]
```

### Populate Initial Rows

For each workstream the user provided:
```
mcp__notiongusto__notion-create-pages with:
- database_id: [newly created database ID]
- pages: [
    {
      "Workstream": "[Name]",
      "Owner": "[Owner if provided]",
      "Status": "Not Started",
      "Last Updated": "[today's date]",
      "Update History": "Board created [today's date]"
    },
    ...
  ]
```

---

## SAVE CONFIGURATION

Save the project configuration for future update runs.

Write to: `~/.claude/project-boards/[project-name-slug].json`

```json
{
  "project_name": "Project Name",
  "description": "Project description",
  "slack_channel": "channel-id-or-name",
  "notion_database_id": "database-id",
  "notion_database_url": "https://notion.so/...",
  "workstreams": [
    {"name": "Workstream 1", "owner": "@person"},
    {"name": "Workstream 2", "owner": null}
  ],
  "sources": {
    "slack_channels": ["#channel1", "#channel2"],
    "notion_pages": ["url1", "url2"],
    "google_docs": ["url1", "url2"],
    "google_sheets": ["url1"],
    "google_slides": [],
    "google_drive": [],
    "granola": "folder-name-or-all"
  },
  "update_trigger": {
    "type": "meeting",
    "meeting_name": "Weekly Sync"
  },
  "created_at": "2026-04-08",
  "last_updated": "2026-04-08"
}
```

---

## UPDATE MODE — Gather and Sync Updates

When running in update mode (config exists), follow this process:

### Step 1: Check Trigger Condition

If trigger type is "meeting":
```
mcp__gcalgusto__list_events with:
- time_min: [30 minutes ago]
- time_max: [now]
- q: "[meeting name from config]"
```

If the meeting ended in the last 30 minutes, proceed. Otherwise, exit quietly.

If trigger type is "schedule" or "manual", proceed immediately.

### Step 2: Read Current Board State from Notion

Before gathering new updates, understand what's already on the board.

#### 2a. Fetch Database Structure

```
mcp__notiongusto__notion-fetch with:
- url: [notion_database_url from config]
```

This returns:
- Database schema (all properties/columns)
- Database ID for querying
- Any linked data sources

#### 2b. Query All Workstream Rows

```
mcp__notiongusto__notion-search with:
- database_id: [notion_database_id from config]
- query: ""  (empty to get all rows)
```

For each workstream row returned, capture:
- **Page ID** — needed for updates
- **Page URL** — for linking in recaps
- **Workstream name** — the title property
- **Current Status** — to detect status changes
- **Current Action Items** — to detect completions
- **Current Blockers** — to detect resolutions
- **Last Updated date** — to calculate time since last update

Store this as `current_board_state`:
```json
{
  "workstreams": {
    "Backend API": {
      "page_id": "abc123",
      "page_url": "https://notion.so/abc123",
      "status": "In Progress",
      "action_items": ["Review auth flow", "Update API docs"],
      "blockers": ["Waiting on security review"],
      "last_updated": "2026-04-01"
    },
    ...
  }
}
```

#### 2c. Read Individual Workstream Pages (Optional Deep Read)

For workstreams with in-page content (checkboxes, notes sections), read the full page:

```
mcp__notiongusto__notion-fetch with:
- url: [workstream page_url]
```

Extract:
- **Checkbox items** — to detect completed vs. incomplete tasks
- **Notes sections** — for context on recent work
- **Linked pages/databases** — for related content
- **Comments** — for discussion threads

This deep read is useful when:
- The board uses toggle lists or nested content
- Action items are tracked as checkboxes within pages
- You need to reconcile in-page content with property-level data

---

### Step 3: Gather Updates from All Configured Sources

Pull from all configured sources using MCP tools. The goal is to find **substantive updates** — decisions, blockers, progress updates, action items. Skip casual chatter.

**Time window:** Last 7 days OR since `last_updated` from config (whichever is shorter).

#### 3a. Slack Channels

For each configured Slack channel:

```
mcp__slackgustoofficialmcp__slack_read_channel with:
- channel_name_or_id: [channel]
- limit: 100
```

**What to look for:**
- **Progress updates** — "shipped", "merged", "completed", "finished", "done with"
- **Blockers** — "blocked", "waiting on", "dependency", "stuck", "need help"
- **Decisions** — "decided", "agreed", "going with", "chose", "confirmed"
- **Action items** — "@person will", "TODO", "next step", "action item", "need to"
- **Status changes** — "moving to", "now in", "status update", "changing to"

**What to skip:**
- Emoji-only reactions
- "Thanks!" / "Sounds good" / casual acknowledgments
- Questions without answers (unless they indicate blockers)
- Off-topic chatter

**For each substantive message, capture:**
```json
{
  "source": "#channel-name",
  "author": "Person Name",
  "author_id": "U12345678",
  "timestamp": "2026-04-08T10:30:00Z",
  "message_url": "https://gusto.slack.com/archives/C12345/p1234567890123456",
  "content": "Original message text",
  "type": "progress|blocker|decision|action_item|status_change",
  "workstream_hint": "keyword or mention that suggests which workstream"
}
```

**Constructing Slack message URLs:**
- Format: `https://[workspace].slack.com/archives/[channel_id]/p[timestamp_without_decimal]`
- Example: timestamp `1712567890.123456` → `p1712567890123456`
- These URLs open directly to the specific message in Slack

#### 3b. Notion Pages (Source)

For each configured Notion page or database (separate from the project board):

```
mcp__notiongusto__notion-fetch with:
- url: [notion page URL]
```

For databases, also query recent updates:
```
mcp__notiongusto__notion-search with:
- database_id: [extracted from URL]
- filter: { "timestamp": "last_edited_time", "last_edited_time": { "after": "[last_updated]" } }
```

**What to look for:**
- **Recently edited pages** — Check last_edited_time within update window
- **Status properties** — Select/Status fields indicating progress
- **Checkbox items** — Completed vs. incomplete tasks
- **Comments** — Discussion threads on pages
- **Linked databases** — Related task boards or trackers

**For each relevant update, capture:**
```json
{
  "source": "Notion: [Page Title]",
  "page_url": "https://notion.so/...",
  "last_edited": "2026-04-08T10:30:00Z",
  "edited_by": "Person Name",
  "content": "Summary of changes or relevant content",
  "type": "progress|status_change|task_completion|comment",
  "workstream_hint": "keyword or page location that suggests which workstream"
}
```

#### 3c. Google Docs (Meeting Notes)

For each configured Google Doc:

```
mcp__gdocsgusto__fetch with:
- url: [doc URL]
```

**What to look for:**
- **Recent entries** — Look for dated sections (e.g., "April 8, 2026", "Week of 4/7")
- **Action items sections** — Often marked with "Action Items", "TODOs", "Next Steps"
- **Decisions** — "Decision:", "Agreed:", "Resolved:"
- **Status updates** — Tables or bullet lists with workstream statuses
- **Blockers/Risks** — "Blockers:", "Risks:", "Issues:"

**Parsing strategy:**
1. Identify the document structure (headings, dates, sections)
2. Find content added/modified since last update
3. Extract structured data from action item formats (e.g., "[ ] @person: task")
4. Match content to workstreams by keyword or explicit mention

**For each item found:**
```json
{
  "source": "Meeting Notes Doc",
  "section": "April 8 Sync - Action Items",
  "content": "@john.smith: Review auth flow by Friday",
  "type": "action_item",
  "owner": "john.smith",
  "workstream_hint": "auth flow suggests Backend API"
}
```

#### 3d. Google Sheets (Tracking Spreadsheets)

For each configured Google Sheet:

```
mcp__gsheetsgusto__fetch with:
- url: [sheet URL]
```

**What to look for:**
- **Status columns** — Look for columns named "Status", "State", "Progress"
- **Owner columns** — "Owner", "Assignee", "DRI"
- **Date columns** — "Last Updated", "Due Date", "Completed"
- **Progress indicators** — Percentages, "Done/Not Done", color coding descriptions

**Compare to previous state** (if available) to detect:
- Status changes (row moved from "In Progress" to "Done")
- New rows added
- Completion dates filled in
- Owner changes

#### 3e. Google Slides (Presentations/Roadmaps)

For each configured Google Slides:

```
mcp__gslidesgusto__fetch with:
- url: [slides URL]
```

**What to look for:**
- **Status slides** — Often titled "Status", "Overview", "Progress"
- **Timeline/roadmap slides** — Gantt charts, milestone lists
- **Key updates** — Slides with recent dates or "NEW" markers
- **Blocker/risk slides** — Red items, "At Risk" labels

#### 3f. Google Drive Folders

For each configured Drive folder:

```
mcp__gdrivegusto__list_folder with:
- folder_url: [folder URL]
```

**What to look for:**
- **Recently modified files** — Check `modifiedTime` within the update window
- **New files** — Created since last update
- **File names** — Match to workstreams (e.g., "Backend_API_spec.docx")

For relevant new/modified files, fetch and scan for updates.

#### 3g. Granola Meeting Notes

If Granola is configured:

```
mcp__granolagusto__list_meetings with:
- folder: [configured folder or null for all]
- limit: 10
```

Filter for meetings within the update window, then for each:

```
mcp__granolagusto__get_meeting_transcript with:
- meeting_id: [id]
```

**What to extract from transcripts:**
- **Decisions made** — "we decided", "let's go with", "agreed"
- **Action items assigned** — "[person] will", "action item for", "TODO"
- **Status updates discussed** — "update on [workstream]", "[workstream] is now"
- **Blockers raised** — "blocked on", "waiting for", "can't proceed until"
- **Timeline changes** — "pushed to", "delayed", "moving up"

**Use Granola's structured output if available:**
- Summary sections
- Action items lists
- Key decisions
- Attendee-tagged items

---

### Step 4: Match Updates to Workstreams

Using the `current_board_state` from Step 2 and the gathered updates from Step 3, match and reconcile.

#### 4a. Workstream Matching

For each piece of information gathered, identify the workstream:

1. **Explicit mention** — "Backend API update:" or "@backend-team"
2. **Owner mention** — If @john.smith is the Backend API owner, their updates likely relate to it
3. **Keyword matching** — "auth", "API", "endpoint" → Backend API
4. **Channel context** — Updates in #eng-backend likely relate to Backend API
5. **Document section** — Content under "Backend API" heading in meeting notes

If a match is ambiguous, note it for the recap but don't auto-assign.

#### 4b. Change Detection (Compare to Current State)

For each matched update, compare against `current_board_state`:

**Status Changes:**
```
IF update suggests new status (e.g., "Backend API is now blocked")
AND current_board_state["Backend API"]["status"] != "Blocked"
THEN record status_change: "In Progress" → "Blocked"
```

**Action Item Completions:**
```
IF update indicates completion (e.g., "finished the auth review")
AND "auth review" matches an item in current_board_state["Backend API"]["action_items"]
THEN record completion with the matched item
```

**New Action Items:**
```
IF update contains action item (e.g., "@jane will review the API docs")
AND item is NOT already in current_board_state["Backend API"]["action_items"]
THEN record new_action_item
```

**Blocker Resolution:**
```
IF update indicates blocker resolved (e.g., "security review approved")
AND "security review" matches current_board_state["Backend API"]["blockers"]
THEN record blocker_resolved
```

**New Blockers:**
```
IF update indicates new blocker (e.g., "blocked on database migration")
AND NOT already in current_board_state["Backend API"]["blockers"]
THEN record new_blocker
```

#### 4c. Structured Update Object

Create a comprehensive update object for each workstream:

```json
{
  "workstream": "Backend API",
  "page_id": "abc123",
  "page_url": "https://notion.so/abc123",
  "previous_state": {
    "status": "In Progress",
    "action_items": ["Review auth flow", "Update API docs"],
    "blockers": ["Waiting on security review"]
  },
  "updates": [
    {
      "type": "status_change",
      "old_status": "In Progress",
      "new_status": "At Risk",
      "reason": "Dependency on auth service delayed",
      "source": "#engineering-backend",
      "reporter": "John Smith",
      "date": "2026-04-08"
    },
    {
      "type": "action_item_completed",
      "item": "Review auth flow",
      "completed_by": "John Smith",
      "source": "Weekly Sync meeting notes",
      "date": "2026-04-08"
    },
    {
      "type": "new_action_item",
      "owner": "Jane Doe",
      "description": "Review auth service timeline with platform team",
      "due_date": null,
      "source": "Weekly Sync meeting notes",
      "date": "2026-04-08"
    },
    {
      "type": "blocker_resolved",
      "blocker": "Waiting on security review",
      "resolution": "Security review approved",
      "source": "#engineering-backend",
      "date": "2026-04-07"
    },
    {
      "type": "progress_note",
      "content": "Auth module refactor 80% complete",
      "source": "Granola - Weekly Sync",
      "reporter": "John Smith",
      "date": "2026-04-08"
    }
  ],
  "new_state": {
    "status": "At Risk",
    "action_items": ["Update API docs", "Review auth service timeline with platform team"],
    "blockers": [],
    "current_focus": "Auth module refactor - 80% complete"
  }
}
```

#### 4d. Deduplication

If the same update appears in multiple sources (e.g., discussed in meeting AND posted to Slack):
- Keep one canonical entry
- Note all sources in the `source` field: "#engineering-backend, Weekly Sync notes"
- Use the earliest timestamp

### Step 5: Analyze and Distill Updates

Before writing to Notion, analyze the matched updates and determine exactly what changes to make.

#### 5a. Cross-Reference and Determine Changes

For each workstream, cross-reference the source data (Step 3) against the current board state (Step 2) and determine:

1. **New notes to append** — Dated bullet points summarizing new information
2. **Checkbox updates** — Items that can be marked complete based on evidence
3. **New checkboxes to add** — New action items or tasks identified
4. **Status changes** — Only if clearly warranted by evidence (e.g., "Not Started" → "In Progress")
5. **New action items** — With owner and description

#### 5b. Rules for Determining Updates

**Evidence-based only:**
- Only propose changes backed by clear evidence in the source data
- Do NOT invent or infer updates that aren't explicitly stated
- If uncertain, err on the side of not making the change

**Append, never replace:**
- Always APPEND to existing content, never replace what's already there
- Preserve all existing notes, checkboxes, and action items
- New content goes at the top (most recent first) or bottom (chronological), based on board convention

**Handle ambiguity transparently:**
- If a source is ambiguous about which workstream it applies to, use best judgment
- Note the ambiguity in the update (e.g., "May also relate to [other workstream]")
- When in doubt, add to the more general/parent workstream

**Include evidence citations:**
- Every update must include a brief source citation
- Format: `(per Slack 4/8)`, `(from meeting notes 4/7)`, `(via Granola sync 4/8)`
- For combined sources: `(per Slack 4/8, confirmed in meeting notes)`

#### 5c. Change Determination Template

For each workstream, produce a change plan:

```json
{
  "workstream": "Backend API",
  "page_id": "abc123",
  "has_changes": true,

  "notes_to_append": [
    {
      "date": "2026-04-08",
      "content": "Auth module refactor reached 80% completion. Team resolved the security review blocker.",
      "evidence": "per Slack #engineering-backend 4/8, confirmed in Weekly Sync notes"
    }
  ],

  "slack_updates": [
    {
      "timestamp": "2026-04-08T10:32:00Z",
      "author": "John Smith",
      "author_id": "U12345678",
      "channel": "#engineering-backend",
      "message_url": "https://gusto.slack.com/archives/C12345/p1712567890123456",
      "content": "Auth module refactor is 80% complete, should wrap up by EOD tomorrow.",
      "is_most_recent": true
    },
    {
      "timestamp": "2026-04-07T15:15:00Z",
      "author": "Jane Doe",
      "author_id": "U87654321",
      "channel": "#engineering-backend",
      "message_url": "https://gusto.slack.com/archives/C12345/p1712481300654321",
      "content": "Security review approved! We're clear to proceed with the auth integration.",
      "is_most_recent": false
    }
  ],

  "checkboxes_to_complete": [
    {
      "item_text": "Complete security review",
      "evidence": "John confirmed 'security review approved' in Slack 4/7"
    }
  ],

  "checkboxes_to_add": [
    {
      "item_text": "Review auth service timeline with platform team",
      "owner": "@jane.doe",
      "evidence": "Action item from Weekly Sync meeting notes 4/8"
    }
  ],

  "status_change": {
    "from": "In Progress",
    "to": "At Risk",
    "reason": "Dependency on auth service delayed per John's Slack update 4/8",
    "evidence": "Slack #engineering-backend 4/8: 'we're blocked until auth service ships'"
  },

  "action_items_to_add": [
    {
      "owner": "@jane.doe",
      "description": "Review auth service timeline with platform team",
      "due_date": "2026-04-12",
      "evidence": "Weekly Sync notes 4/8"
    }
  ],

  "action_items_to_complete": [
    {
      "description": "Complete security review",
      "completed_by": "@john.smith",
      "evidence": "Slack 4/7: 'security review approved'"
    }
  ]
}
```

**Slack updates array:**
- Sorted by timestamp (most recent first)
- `is_most_recent: true` marks the entry that will populate "Last Slack Update" URL field
- Used to build the "Slack Update Log" rich text field

#### 5d. Validation Checklist

Before proceeding to write updates, verify for each change:

- [ ] Is there explicit evidence in the source data?
- [ ] Does the change append rather than replace?
- [ ] Is the evidence citation included?
- [ ] For status changes: Is the evidence strong enough to warrant the change?
- [ ] For completions: Is there clear confirmation the item is done?
- [ ] For new items: Is this genuinely new, not a duplicate of existing content?

#### 5e. No-Change Scenarios

If a workstream has no changes after analysis:
```json
{
  "workstream": "Data Migration",
  "page_id": "def456",
  "has_changes": false,
  "reason": "No updates found in any source for this workstream during the update window"
}
```

This is valid and expected — not every workstream will have updates every cycle.

---

### Step 6: Update Notion Database

For each workstream with `has_changes: true`, apply the change plan from Step 5.

#### 6a. Apply Property Updates

Using the change plan from Step 5, update each workstream:

```
mcp__notiongusto__notion-update-page with:
- page_id: [from change plan]
- properties: {
    "Status": "[new status if status_change exists]",
    "Last Updated": "[today's date]",
    "Current Focus": "[derived from notes_to_append]",
    "Blockers": "[current blockers, preserving existing]",
    "Action Items": "[existing + action_items_to_add, minus completed]",
    "Completed Items": "[prepend newly completed items]",
    "Update History": "[prepend notes_to_append to existing history]",
    "Last Slack Update": "[URL to most recent relevant Slack message]",
    "Slack Update Log": "[prepend new Slack entries to existing log]",
    "Sources": "[sources from evidence citations]"
  }
```

#### 6b. Property Formatting

**Action Items format:**
```
- [ ] @jane.doe: Review auth service timeline (added 4/8)
- [ ] @john.smith: Update API docs (added 4/1)
```

**Blockers format:**
```
- Waiting on database migration (raised 4/8 by @bob)
```

**Completed Items format:**
```
- @john.smith: Review auth flow (completed 4/8) ✓
- @jane.doe: Security review (completed 4/7) ✓
```

**Update History format:**
```
**April 8, 2026**
- Status changed: In Progress → At Risk (dependency delay) — via #engineering-backend
- Completed: Review auth flow — via Weekly Sync notes
- New action: @jane to review auth service timeline — via Weekly Sync notes
- Blocker resolved: Security review approved — via #engineering-backend

**April 1, 2026**
- [Previous updates...]
```

**Slack Update Log format:**
```
**April 8, 2026 10:32 AM** — @john.smith
Auth module refactor is 80% complete, should wrap up by EOD tomorrow.
[View in Slack](https://gusto.slack.com/archives/C12345/p1712567890123456)

**April 7, 2026 3:15 PM** — @jane.doe
Security review approved! We're clear to proceed with the auth integration.
[View in Slack](https://gusto.slack.com/archives/C12345/p1712481300654321)

**April 5, 2026 11:00 AM** — @bob.wilson
[Previous entries...]
```

**Slack Update Log rules:**
- Prepend new entries to existing log (most recent first)
- Include: date, time, sender name
- Include: brief summary or quote of the message content
- Include: clickable link to the original Slack message
- Only log substantive messages (skip acknowledgments, emoji reactions)
- Keep entries concise — summarize long messages

**Last Slack Update field:**
- Set to the URL of the most recent relevant Slack message for this workstream
- This provides a quick-jump link to the latest discussion

#### 6c. Handling Checkbox-based Action Items

If the workstream page uses in-page checkboxes for action items:

1. Read the current page content (done in Step 2c)
2. For completed items, update the checkbox state
3. For new items, append to the checkbox list

#### 6d. Skip Unchanged Workstreams

If a workstream has no updates:
- Do NOT update `Last Updated` date
- Do NOT modify any properties
- Note in the recap that this workstream had no changes

---

### Step 7: Post Slack Recap

After updating Notion, post a recap to the configured Slack channel:

```
mcp__slackgustoofficialmcp__slack_send_message with:
- channel_id: [configured channel]
- message: [formatted recap - see template below]
```

**Slack Recap Template:**

```
:clipboard: Project Board Auto-Update: [Project Name]

Updated with the latest from Slack, meeting notes, and [list other sources used] as of [today's date].

*Workstreams updated:*
• *[Workstream name]* — [1-line summary of key changes]
• *[Workstream name]* — [1-line summary of key changes]

*New action items:*
• *[Owner]:* [Description]
• *[Owner]:* [Description]

*Completed items:*
• *[Owner]:* [Description] :white_check_mark:
• *[Owner]:* [Description] :white_check_mark:

*Status changes:*
• *[Workstream]:* [Old Status] → [New Status]

:link: [Notion board URL]
```

**If no updates were found:**
```
:clipboard: Project Board Auto-Update: [Project Name]

Checked Slack, meeting notes, and [other sources] as of [today's date].

No workstream updates found this cycle. The board is current!

:link: [Notion board URL]
```

### Step 8: Update Config Timestamp

Update the `last_updated` field in the config file to track when this update cycle ran.

---

## LOOP SETUP

If the user chose meeting-triggered updates, set up the loop:

```
/loop 30m Check Google Calendar — if "[Meeting Name]" ended in the last 30 minutes, run project board update for [Project Name]
```

This creates a recurring check that:
1. Runs every 30 minutes
2. Checks if the configured meeting just ended
3. If yes, executes the full update process
4. If no, exits quietly

---

## RUNNING THE SKILL

**First run (setup):**
```
/project-board-setup
```
→ Walks through interactive setup wizard

**Subsequent runs (manual update):**
```
/project-board-setup [project-name]
```
→ Runs update for the specified project

**List configured projects:**
```
/project-board-setup list
```
→ Shows all configured project boards

**Edit configuration:**
```
/project-board-setup edit [project-name]
```
→ Re-runs setup wizard with existing values as defaults

---

## ERROR HANDLING

- If a data source fails to fetch, log the error and continue with other sources
- If Notion update fails, retry once, then report the error in Slack
- If Slack posting fails due to message length, split into multiple messages
- If meeting trigger check fails, fall back to posting anyway with a note

---

## PERMISSIONS REQUIRED

This skill requires the following MCP servers to be connected:
- `notiongusto` — Notion database operations
- `slackgustoofficialmcp` — Slack channel reading and posting
- `gcalgusto` — Google Calendar for meeting triggers
- `gdocsgusto` — Google Docs reading
- `gsheetsgusto` — Google Sheets reading
- `gslidesgusto` — Google Slides reading
- `gdrivegusto` — Google Drive folder listing
- `granolagusto` — Granola meeting notes

Run `/reconnect-mcps` if any are disconnected.
