---
name: meeting-prep
description: >
  Prepares comprehensive context for any upcoming meeting by pulling from past meeting
  notes, related Slack threads, shared documents, email threads, and attendee context.
  Generates a prep brief with talking points, open items, and suggested questions.

  Trigger on: "prep me for [meeting]", "meeting prep", "what do I need to know for
  [meeting]", "get ready for [meeting]", "brief me on [meeting]", or any request
  to prepare for an upcoming meeting.
allowed-tools: [Read, Write, mcp__gcalgusto__list_events, mcp__gcalgusto__get_event, mcp__gmailgusto__search, mcp__gmailgusto__fetch_message, mcp__slackgustoofficialmcp__slack_search_public_and_private, mcp__slackgustoofficialmcp__slack_read_channel, mcp__slackgustoofficialmcp__slack_read_thread, mcp__slackgustoofficialmcp__slack_read_user_profile, mcp__notiongusto__notion-search, mcp__notiongusto__notion-query-meeting-notes, mcp__gdrivegusto__search, mcp__gdocsgusto__fetch, mcp__granolagusto__list_meetings, mcp__granolagusto__get_meeting_transcript, mcp__granolagusto__query_granola_meetings, mcp__glean__chat]
---

# Meeting Prep

Generate a comprehensive prep brief for any upcoming meeting.

---

## Step 0: Identify the meeting

### If user specifies a meeting name:
1. Search today's calendar for matching events
2. If multiple matches, ask user to clarify
3. If no match today, search next 7 days

### If user specifies a time:
1. Pull the event at that time from today's calendar
2. If no event, tell the user and ask for clarification

### If user says "my next meeting":
1. Find the next upcoming event on today's calendar
2. Skip events that already started

Once identified, extract:
- Meeting title
- Start time and duration
- Attendees (names and emails)
- Location / video link
- Description / agenda (if any)
- Whether it's recurring (and if so, how often)

---

## Step 1: Pull context from all sources (in parallel)

### 1a. Previous occurrence (for recurring meetings)
- If recurring, find the last 1-2 occurrences
- Search Granola for meeting notes matching the title
- Search Notion meeting notes database
- Extract: summary, decisions made, action items, open questions

### 1b. Related Slack activity
Search Slack for threads related to:
- The meeting title
- Key attendee names + topic keywords
- Any shared channel where attendees overlap

Lookback: 7 days (or since last meeting occurrence if recurring)

Extract: key discussions, decisions, action items mentioned, unresolved threads

### 1c. Related emails
Search Gmail for threads involving:
- Meeting attendees
- Meeting title or topic keywords

Lookback: 14 days

Extract: key points, requests, attachments mentioned

### 1d. Related documents
Search Google Drive for docs:
- Shared with meeting attendees
- Containing meeting title or topic keywords
- Recently modified (last 14 days)

Note: title, last modified, link

### 1e. Attendee context
For each attendee (up to 6, prioritize non-organizer attendees):
- Look up their Slack profile (role, team)
- Search for recent interactions with them (Slack DMs, emails)
- Note any pending items between you and them

### 1f. Your open items
Search your:
- Notion tasks mentioning attendees or meeting topic
- Granola action items from past meetings with this group
- Email threads with "I'll" or "I will" + attendee names

---

## Step 2: Compile the prep brief

```
# Meeting Prep: [Meeting Title]

**When:** [Day, Date] at [Time] ([duration])
**Where:** [Location / Video link]
**Attendees:** [Names]
**Recurring:** [Yes/No — if yes, frequency]

---

## 📋 Agenda
[If agenda exists in calendar event, display it]
[If no agenda: "⚠️ No agenda provided — consider asking organizer or proposing one"]

---

## 🔙 Last Meeting Recap
**Date:** [date of last occurrence]

### Summary
[2-3 bullet summary of what was discussed]

### Decisions Made
- [Decision 1]
- [Decision 2]

### Open Action Items
| Owner | Item | Status |
|-------|------|--------|
| You | [Item] | ⚪ Open |
| Sarah | [Item] | ✅ Done |
| Mike | [Item] | ⚪ Open |

### Unresolved Questions
- [Question that wasn't answered]

---

## 💬 Related Activity Since Last Meeting

### Slack
- [#channel: Key thread about X](link) — [1-line summary]
- [DM with Sarah](link) — discussed Y

### Email
- [Subject line](link) — [1-line summary]

### Documents
- [Doc title](link) — modified [date]

---

## 👥 Attendee Context

### [Name 1] — [Role]
- Recent interaction: [summary]
- Pending with them: [any open items]

### [Name 2] — [Role]
- Recent interaction: [summary]
- Pending with them: [none]

---

## ✅ Your Open Items for This Group

- [ ] [Item you committed to](source link)
- [ ] [Item assigned to you](source link)

---

## 💡 Suggested Talking Points

Based on open items and recent activity:
1. Follow up on [open action item from last meeting]
2. Share update on [thing you've been working on]
3. Ask about [unresolved question from Slack/email]

---

## ❓ Questions You Might Be Asked

Based on your open items and commitments:
1. "What's the status of [item you owe]?"
2. "Did you have a chance to review [doc/request]?"
3. "Any blockers on [project]?"

**Suggested prep:**
- Review [doc] before meeting
- Have [metric/update] ready to share

---

## 🔗 Quick Links

- [Video link](link)
- [Last meeting notes](link)
- [Shared doc](link)
- [Slack channel](link)
```

---

## Step 3: Offer follow-up actions

After presenting the prep brief, offer to:
1. Add talking points to the calendar event description
2. Send a pre-meeting message to attendees (e.g., propose agenda)
3. Open any of the linked documents
4. Set a reminder for prep tasks

---

## Handling edge cases

### No previous meeting found
- Note this is likely the first occurrence or an ad-hoc meeting
- Focus on attendee context and related activity

### No agenda provided
- Flag this prominently
- Suggest the user propose an agenda or ask the organizer

### Large number of attendees (>6)
- Focus attendee context on key stakeholders
- Note total attendee count

### Meeting is in <15 minutes
- Prioritize: agenda, your open items, quick links
- Skip deep context gathering
- Add "QUICK PREP" header
