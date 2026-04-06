---
name: channel-digest
description: >
  Summarizes Slack channel activity over a configurable time period. Extracts key
  decisions, announcements, action items, hot threads, mentions of the user, and
  shared resources. Supports single channel or multi-channel digests.

  Trigger on: "catch me up on #channel", "what happened in #channel", "channel digest",
  "summarize #channel", "what did I miss in #channel", "digest [channels]", or any
  request to summarize Slack channel activity.
allowed-tools: [Read, Write, mcp__slackgustoofficialmcp__slack_read_channel, mcp__slackgustoofficialmcp__slack_read_thread, mcp__slackgustoofficialmcp__slack_search_public_and_private, mcp__slackgustoofficialmcp__slack_search_channels, mcp__slackgustoofficialmcp__slack_read_user_profile]
---

# Channel Digest

Generate a comprehensive summary of Slack channel activity.

---

## Step 0: Parse the request

### Identify channels
- Extract channel names from the request (e.g., "#team-channel", "#project-x")
- If channel name provided without #, add it
- If no channel specified, ask the user
- Support multiple channels: "#channel-1 #channel-2"

### Identify time range
- Default: last 24 hours
- Parse natural language: "last 3 days", "this week", "since Monday", "since March 1"
- Convert to a concrete date range

### Identify user context
- Get the user's Slack ID to identify mentions
- Note: this is for highlighting "your mentions", not filtering

---

## Step 1: Fetch channel messages

For each channel:

### 1a. Get channel info
- Verify the channel exists and user has access
- Note channel purpose/description if relevant

### 1b. Fetch messages in time range
- Pull all messages (not just top-level) in the time range
- Include thread replies
- Note message count for context

### 1c. Identify threads
- Group messages by thread
- Calculate thread activity (reply count, participant count)
- Flag "hot threads" (>5 replies or >3 participants)

---

## Step 2: Analyze and categorize

For each channel, categorize messages:

### Decisions
Look for patterns indicating a decision was made:
- "we decided", "decision:", "going with", "final answer"
- "let's do", "we're going to", "approved"
- Messages with ✅ reactions from multiple people
- Threads that end with agreement

### Announcements
Look for broadcast-style messages:
- Messages from channel admins or leadership
- Messages with :mega:, :loudspeaker:, :warning: emoji
- "Announcement:", "FYI:", "Heads up:", "Update:"
- Messages pinned during the time range

### Action Items
Look for tasks or assignments:
- "@person please", "@person can you"
- "TODO:", "Action item:", "Next step:"
- "needs to", "should", "must"
- Messages with checkbox emoji or task language

### Hot Threads
- Threads with high reply count (>5)
- Threads with many participants (>3)
- Threads with lots of emoji reactions
- Long-running discussions

### User Mentions
- Messages where the current user is @mentioned
- Threads the user participated in that had new activity
- DM-style messages directed at user

### Links & Resources
- Shared links (docs, articles, tools)
- Uploaded files
- Code snippets
- Notion/Google Doc/Figma/etc. links

---

## Step 3: Generate the digest

### Single channel format:

```
# Channel Digest: #[channel-name]

**Period:** [start date] – [end date]
**Messages:** [count] messages in [thread count] threads
**Your mentions:** [count]

---

## 🎯 Key Decisions

1. **[Decision topic]** — [summary]
   - Context: [brief context]
   - Decided by: [who]
   - [→ Thread](link)

2. **[Decision topic]** — [summary]
   - [→ Thread](link)

---

## 📢 Announcements

1. **[Announcement title]** — [summary]
   - From: [person]
   - [→ Message](link)

---

## ✅ Action Items Mentioned

| Item | Assigned To | Context | Link |
|------|-------------|---------|------|
| [Task] | @person | [context] | [→](link) |
| [Task] | @person | [context] | [→](link) |

---

## 🔥 Hot Threads

1. **[Thread topic]** — [reply count] replies, [participant count] people
   - Summary: [what the thread is about]
   - Status: [resolved/ongoing/needs input]
   - [→ Thread](link)

2. **[Thread topic]** — [reply count] replies
   - Summary: [summary]
   - [→ Thread](link)

---

## 👋 Your Mentions

| From | Message Preview | Context | Link |
|------|-----------------|---------|------|
| @person | "@you can you..." | [context] | [→](link) |

---

## 🔗 Links & Resources Shared

| Resource | Shared By | Type | Link |
|----------|-----------|------|------|
| [Doc title] | @person | Google Doc | [→](link) |
| [Article title] | @person | External | [→](link) |

---

## 📊 Activity Summary

- Most active day: [day]
- Most active participants: @person1, @person2, @person3
- Message volume: [comparison to typical, if known]
```

### Multi-channel format:

When digesting multiple channels, add a combined summary at the top:

```
# Multi-Channel Digest

**Channels:** #channel-1, #channel-2, #channel-3
**Period:** [date range]

## 🌟 Cross-Channel Highlights

- **Most important:** [single most important thing across all channels]
- **Your mentions:** [count] across all channels
- **Action items for you:** [count]

---

## #channel-1
[Full digest for channel 1]

---

## #channel-2
[Full digest for channel 2]

---

## #channel-3
[Full digest for channel 3]
```

---

## Step 4: Offer follow-up actions

After presenting the digest:

1. **Respond to mentions:** "Want me to draft responses to any of your mentions?"
2. **Dive deeper:** "Want me to summarize any specific thread in more detail?"
3. **Track action items:** "Want me to add any of these action items to your tracker?"
4. **Set up regular digest:** "Want me to run this digest regularly?"

---

## Handling edge cases

### High-volume channel (>500 messages)
- Warn the user this will be a summary, not comprehensive
- Focus on: decisions, announcements, hot threads, user mentions
- Offer to dive deeper into specific time slices

### Very quiet channel (<10 messages)
- Note the low activity
- List all messages rather than categorizing
- Suggest a longer time range

### Private channel access
- If user doesn't have access, note this clearly
- Don't attempt to fetch messages

### No activity in time range
- Confirm the channel exists
- Report "No messages in this time range"
- Suggest a longer time range
