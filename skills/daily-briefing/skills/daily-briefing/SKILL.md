---
name: daily-briefing
description: >
  Runs a comprehensive daily morning briefing — pulling from Google Calendar, Gmail,
  Slack (configurable channels + DMs + mentions), Notion tasks, and Granola meeting
  notes — then compiling a structured briefing with today's schedule, priorities,
  action items, channel highlights, and draft Slack responses.

  Trigger on: "brief me", "catch me up", "morning briefing", "what's on my plate",
  "today's priorities", "start my day", or any request for a daily status roundup.
  Run the full workflow — don't skip sections even if some sources are slow.
allowed-tools: [Read, Write, Bash, Glob, mcp__gcalgusto__list_events, mcp__gcalgusto__get_event, mcp__gmailgusto__list_messages, mcp__gmailgusto__fetch_message, mcp__gmailgusto__search, mcp__slackgustoofficialmcp__slack_read_channel, mcp__slackgustoofficialmcp__slack_read_thread, mcp__slackgustoofficialmcp__slack_search_public_and_private, mcp__slackgustoofficialmcp__slack_read_user_profile, mcp__slackgustoofficialmcp__slack_send_message_draft, mcp__notiongusto__notion-search, mcp__notiongusto__notion-query-meeting-notes, mcp__granolagusto__list_meetings, mcp__granolagusto__get_meeting_transcript, mcp__granolagusto__query_granola_meetings]
---

# Daily Briefing

Compile a comprehensive morning briefing from all data sources.

## Pre-flight

1. Load `references/config.md` to get the user's configured channels, databases, and preferences
2. If config doesn't exist, ask the user to set it up first (point to `references/config-template.md`)
3. Note the current date and day of week for context

---

## Step 1: Pull all data sources in parallel

Kick off as many of these simultaneously as possible. Track which sources succeed vs. fail.

### 1a. Google Calendar
- Pull all events for TODAY
- For each event, capture: title, start/end time, attendees, location/Zoom link, description
- Flag any **scheduling conflicts** (overlapping events)
- Flag any events starting in the next 2 hours as **SOON**
- Note which meetings have no agenda or prep materials

### 1b. Gmail
- Fetch unread messages from the last 48 hours
- Search for action-required patterns: "action required", "please review", "need your", "by EOD", "urgent"
- For Notion reminder emails: extract the Notion page link, not the Gmail link
- Categorize: 🔴 Urgent, 🟡 Needs response, ⚪ FYI only

### 1c. Slack — DMs and Mentions
- Search for messages mentioning the user in the last 24 hours
- Pull unread DMs
- For each message needing a response, note: sender, channel/DM, timestamp, message preview

### 1d. Slack — Configured Channels
- For each channel in the user's config, pull messages from last 24 hours
- Identify: announcements, decisions made, action items mentioned, threads with high activity
- Summarize key highlights (don't dump raw messages)

### 1e. Notion Tasks
- Query the user's configured task databases
- Filter: assigned to user AND status NOT IN ('Done', 'Complete', 'Archived')
- Categorize by: due today, overdue, due this week, no due date

### 1f. Granola Meeting Notes
- Query meetings from the last 3 days
- Extract any action items assigned to the user
- Note meetings that happened but have no notes yet

---

## Step 2: Compile the briefing

**Global rules:**
- Every item must have a direct clickable link to its source
- Use consistent emoji for status: 🔴 urgent/overdue, 🟡 needs attention, 🟢 on track, ⚪ FYI
- Keep each section scannable — bullets, not paragraphs

### Output format:

```
# Daily Briefing — [Day], [Date]

## ⏰ TL;DR
[2-3 sentence summary: # of meetings today, top 1-2 urgent items, any heads-up]

---

## 📅 Today's Schedule

| Time | Event | Prep Needed | Link |
|------|-------|-------------|------|
| 9:00am | Team Standup | ✅ Ready | [Zoom](link) |
| 10:30am | 1:1 with Sarah | ⚠️ Review doc | [Meet](link) |
| 2:00pm | Project Review | 🔴 No agenda | [Zoom](link) |

**⚠️ Conflicts:** [list any overlapping meetings]
**📝 Needs prep:** [list meetings flagged for prep]

---

## 🎯 Priority Actions

### 🔴 Due Today
- [ ] [Task name](link) — [source: Notion/Email/Slack]
- [ ] [Task name](link) — [source]

### 🟡 Needs Response
- [ ] Reply to [person] re: [topic](link) — [Slack/Email]
- [ ] Review [document](link) — requested by [person]

### 🟠 Overdue
- [ ] [Task name](link) — was due [date]

### 📌 On the Horizon (this week)
- [ ] [Task name](link) — due [date]

---

## 💬 Slack Triage

### DMs & Mentions Needing Response
| From | Channel/DM | Preview | Link |
|------|------------|---------|------|
| @sarah | DM | "Can you review..." | [→](link) |
| @mike | #project-x | "@you thoughts on..." | [→](link) |

### Channel Highlights
**#channel-1:**
- [Key update or decision](link)
- [Action item mentioned](link)

**#channel-2:**
- [Announcement](link)

---

## 📝 Recent Meeting Action Items

| Meeting | Date | Action Item | Status |
|---------|------|-------------|--------|
| [Meeting name](link) | Mon | Follow up with X | ⚪ Open |
| [Meeting name](link) | Tue | Send proposal | ✅ Done |

---

## 📨 Draft Responses

[For each Slack message needing a response, draft a reply and queue it via slack_send_message_draft]

**Drafts queued:** [count]
- Reply to @sarah re: review request
- Reply to @mike re: project question

---

## 📊 Sources Status

| Source | Status |
|--------|--------|
| Google Calendar | ✅ |
| Gmail | ✅ |
| Slack | ✅ |
| Notion | ⚠️ Partial (1 DB failed) |
| Granola | ✅ |
```

---

## Step 3: Draft Slack responses

For each Slack message identified as needing a response:
1. Read the full thread for context
2. Draft a helpful, concise response
3. Queue it using `slack_send_message_draft` so the user can review before sending
4. List all queued drafts at the end of the briefing

---

## Step 4: Save and offer follow-ups

1. Offer to save the briefing to a file (e.g., `briefings/[date].md`)
2. Ask if the user wants to:
   - Dive deeper into any section
   - Mark any items as done
   - Get meeting prep for a specific meeting
   - Send the drafted Slack responses

---

## Error handling

- If a source fails, note it in the Sources Status table but continue with other sources
- If a critical source fails (Calendar), warn the user prominently
- Never skip the entire briefing because one source failed
