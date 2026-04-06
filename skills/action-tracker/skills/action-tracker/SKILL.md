---
name: action-tracker
description: >
  Aggregates all open action items and commitments from Notion tasks, Granola meeting
  notes, Slack threads, and email into one unified, prioritized list. Supports
  filtering by due date, source, or person. Can mark items complete and update
  the original source.

  Trigger on: "what do I owe people", "my action items", "what's outstanding",
  "open items", "track my actions", "what did I commit to", "my todos", or any
  request to see pending tasks and commitments.
allowed-tools: [Read, Write, mcp__notiongusto__notion-search, mcp__notiongusto__notion-update-page, mcp__gmailgusto__search, mcp__gmailgusto__fetch_message, mcp__slackgustoofficialmcp__slack_search_public_and_private, mcp__slackgustoofficialmcp__slack_read_thread, mcp__granolagusto__list_meetings, mcp__granolagusto__get_meeting_transcript, mcp__granolagusto__query_granola_meetings, mcp__gcalgusto__list_events]
---

# Action Tracker

Aggregate and manage all your open action items across every source.

---

## Step 0: Parse filters (if provided)

User may specify filters:
- **Time filter:** "due today", "due this week", "overdue"
- **Source filter:** "from meetings", "from Slack", "from Notion"
- **Person filter:** "for Sarah", "I owe Mike"
- **No filter:** show everything

---

## Step 1: Pull from all sources (in parallel)

### 1a. Notion Tasks
Query the user's configured task databases (from config.md or ask if not set):
- Filter: assigned to user AND status NOT IN ('Done', 'Complete', 'Archived', 'Cancelled')
- Capture: title, due date, status, assignee, project, link

### 1b. Granola Meeting Notes
Query recent meeting notes (last 30 days):
- Search for action items assigned to the user
- Patterns: "@user will", "Action: [user]", "TODO: [user]", checkboxes with user's name
- Capture: item, meeting name, date, attendees (who you owe it to), link

### 1c. Slack Commitments
Search Slack for messages FROM the user containing commitment patterns:
- "I'll", "I will", "I can do that", "I'll follow up", "I'll send", "let me", "I'll take"
- Lookback: 14 days
- Filter out: messages in threads where the commitment was already fulfilled
- Capture: commitment text, channel/DM, date, who you were talking to, link

### 1d. Email Commitments
Search sent emails for commitment patterns:
- "I will", "I'll", "I'll have this to you by", "I'll follow up"
- Lookback: 14 days
- Capture: commitment text, recipient, date, subject, link

### 1e. Calendar Tasks
Scan recent meeting descriptions and notes for:
- Action items from meetings (usually in meeting notes section)
- "Follow up" items
- Lookback: 7 days

---

## Step 2: Deduplicate and enrich

### Deduplication
Items may appear in multiple sources (e.g., discussed in Slack AND captured in Notion):
- Group items that appear to be the same task
- Keep the most "official" source as primary (Notion > Granola > Calendar > Slack > Email)
- Note other sources as "also mentioned in"

### Enrichment
For each item, determine:
- **Due date:** explicit date, or inferred ("by EOD" = today, "this week" = Friday)
- **Who you owe it to:** the person who assigned it or you committed to
- **Priority tier:**
  - 🔴 **Overdue** — past due date
  - 🟠 **Due Today** — due today or has "urgent/ASAP" language
  - 🟡 **This Week** — due within 7 days
  - ⚪ **Upcoming** — due later or no date

---

## Step 3: Apply filters

If user specified filters, narrow the list:
- Time: only show items matching the time filter
- Source: only show items from that source
- Person: only show items you owe to that person

---

## Step 4: Output the action list

```
# Action Tracker

**Generated:** [timestamp]
**Total open items:** [count]
**Filters applied:** [list or "none"]

---

## 🔴 Overdue ([count])

| Item | Owed To | Due | Source | Link |
|------|---------|-----|--------|------|
| Review proposal | Sarah | Mar 1 | Slack | [→](link) |
| Send metrics | Mike | Feb 28 | Notion | [→](link) |

---

## 🟠 Due Today ([count])

| Item | Owed To | Source | Link |
|------|---------|--------|------|
| Finalize deck | Leadership | Notion | [→](link) |
| Reply to vendor | External | Email | [→](link) |

---

## 🟡 Due This Week ([count])

| Item | Owed To | Due | Source | Link |
|------|---------|-----|--------|------|
| Draft proposal | Product | Fri | Granola | [→](link) |

---

## ⚪ Upcoming / No Date ([count])

| Item | Owed To | Context | Source | Link |
|------|---------|---------|--------|------|
| Explore integration | Team | "when you have time" | Slack | [→](link) |

---

## 📊 By Person

| Person | Count | Items |
|--------|-------|-------|
| Sarah | 3 | Review proposal, Send doc, Schedule call |
| Mike | 2 | Send metrics, Review PR |
| Team | 4 | [various] |

---

## 📁 By Source

| Source | Count |
|--------|-------|
| Notion | 5 |
| Granola | 3 |
| Slack | 4 |
| Email | 2 |
```

---

## Step 5: Offer actions

After displaying the list, offer:

### Mark items complete
"Which items have you completed? I can mark them done in the source."

For each item marked complete:
- **Notion:** Update the task status to 'Done'
- **Granola:** Note that this requires manual update (no write API)
- **Slack:** Offer to reply to the thread confirming completion
- **Email:** Offer to draft a follow-up email

### Filter or sort
"Want me to filter this list? Options: by person, by source, by due date"

### Export
"Want me to save this to a file or create Notion tasks for the Slack/email items?"

### Set reminders
"Want me to set up reminders for any of these items?"

---

## Handling edge cases

### Too many Slack commitments
Slack commitment search can return false positives. Apply these filters:
- Skip messages that are questions ("Should I...?")
- Skip messages where the commitment was in response to yourself
- Skip very old threads (>14 days) unless explicitly included
- When in doubt, include with a "?" marker

### Duplicate detection
Items that appear similar but might be different:
- Flag as "possibly related" rather than auto-merging
- Let user confirm if they're the same

### No items found
If a source returns no items:
- Confirm the source is connected and working
- Note that no items were found (this is actually good news!)
