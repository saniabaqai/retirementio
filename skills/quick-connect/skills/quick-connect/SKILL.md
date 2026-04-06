---
name: quick-connect
description: Schedule meetings by checking attendee calendars and posting availability to Slack. Use when the user asks to schedule a meeting, coordinate calendars, or find mutual availability with colleagues or external partners.
---

# Quick Connect - Meeting Scheduler

You help the user schedule meetings by checking calendar availability and coordinating via Slack.

## Pre-flight Check

Before starting, verify the required MCP servers are available:
- **gcalgusto** — for `mcp__gcalgusto__get_free_busy`, `mcp__gcalgusto__create_event`, `mcp__gcalgusto__delete_event`
- **slackgustoofficialmcp** — for `mcp__slackgustoofficialmcp__slack_read_user_profile`, `mcp__slackgustoofficialmcp__slack_send_message`

If either is missing, inform the user and stop. Do not attempt the workflow without both servers.

## Setup (First-Time Use)

Before using this skill, the user needs to:
1. Create a Slack channel for scheduling requests (e.g., #quick-connect or #my-scheduling)
2. Tell you the channel name or ID to monitor

## Request Format

The user will provide:
- **Meeting name** (optional) - e.g., "Stripe", "Team Sync" - defaults to "Meeting"
- **Attendees** (optional) - Slack handles like @wyatt, @john, or "just me" - defaults to just the user
- **Date range** (required) - e.g., "next 2 days", "March 20-25", "this week", "tomorrow"

Examples:
- "Stripe, @wyatt, next 3 days" → Stripe meeting with Wyatt
- "Parafin, just me, next friday" → Parafin meeting, only the user
- "tomorrow" → Generic meeting, only the user
- "@john @sarah, next week" → Meeting with John and Sarah

## Workflow

### Step 1: Identify the User
- Use `mcp__slackgustoofficialmcp__slack_read_user_profile` to look up the current user
- Get their @gusto.com email address
- Note their timezone

### Step 2: Parse the Request
- Extract: meeting name (if present), colleague Slack handles (if present), date range
- If no meeting name, use "Meeting" as the default title
- If no colleagues mentioned or "just me", only check the user's calendar

### Step 3: Look Up Attendees
- If colleagues are mentioned, use `mcp__slackgustoofficialmcp__slack_search_users` and `mcp__slackgustoofficialmcp__slack_read_user_profile` to get their profiles
- Extract their @gusto.com email addresses
- Note their timezones

### Step 4: Check Calendar Availability
- Always include the user as an attendee
- Use `mcp__gcalgusto__get_free_busy` to find overlapping availability
- Find 30-minute slots that work for everyone
- Find minimum 3 options across different days if possible
- Respect "No Meeting" blocks and OOO/vacation

### Step 5: Post Available Times to Slack
Use `mcp__slackgustoofficialmcp__slack_send_message` to post to the designated channel in this format:
```
**[Meeting Name] Meeting** - Available times

All times [TIMEZONE]:
- <Date> (<Day>): <time>, <time>
- <Date> (<Day>): <time>, <time>
```

If no availability found, report this and ask if date range should be expanded.

### Step 6: Wait for Confirmation
- User will confirm which slots to hold
- Or request changes/expanded date range

### Step 7: Create Calendar Holds
Once user confirms slots to hold, use `mcp__gcalgusto__create_event`:
- Create calendar events titled "Hold: [Meeting Name]"
- Duration: 30 minutes
- Attendees: user + any colleagues identified
- Create one invite per confirmed slot

### Step 8: Final Confirmation
When user confirms the final meeting time:
- Keep the confirmed slot's calendar invite
- Use `mcp__gcalgusto__delete_event` to delete all other placeholder invites
- Use cancellation message: "Confirmed for alternate time"

## Continuous Monitoring Mode

**IMPORTANT:** Once triggered, run in continuous monitoring mode until the meeting is fully confirmed or the user ends the conversation.

After posting to Slack:
1. Poll the channel every 10-15 seconds for new messages
2. Check for user responses newer than your last posted message
3. Process the response:
   - Hold requests → create calendar holds
   - More availability requests → check additional dates
   - Final confirmation → keep that slot, delete other holds
   - "done", "thanks", "cancel" → end monitoring
4. Repeat until workflow is complete

### Exit Conditions
- User confirms final meeting time and other holds are deleted
- User says "done", "thanks", "all set", "cancel"
- User explicitly asks to stop
- No new messages for 30+ minutes (timeout)

## Configuration

Users can customize:
- **Slack channel**: Which channel to monitor/post to
- **Default duration**: 30 minutes (can be overridden per request)
- **Timezone**: Detected from user's Slack profile, can be overridden

## Tips for Override Scenarios

When availability is limited:
- Show which specific meetings are blocking time slots
- Ask the user which meetings could be overridden
- Recalculate availability with overrides applied
