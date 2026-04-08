# Dependency Response Skill

## Trigger Phrases
- "check dependency responses"
- "scan for dependency replies"
- "update dependency statuses"
- "/dependency-response"

## Overview

This skill scans Slack notification threads posted by the **dependency-notification** skill and captures receiving teams' responses. It parses thread replies to determine the status of each dependency ask, updates the Dependency Tracker in Notion, and reports back to the requesting team.

**This keeps everything in Slack** — receiving teams respond where they got the notification. No new tools to learn, no extra steps.

**Note: This skill is optional.** Teams can always update the Dependency Tracker directly. This just makes sure thread responses get captured.

## Status Lifecycle

Dependencies move through these statuses in the Notion tracker:

| Status | Meaning | Set by |
|--------|---------|--------|
| **Not Started** | Default when logged | dependency-surfacing |
| **Notified** | Notification sent to receiving team's Slack channel | dependency-notification |
| **Under Consideration** | Receiving team acknowledged, discussing with requesting team | dependency-response (from thread reply) |
| **Approved** | Receiving team confirmed they'll deliver | dependency-response (from thread reply) |
| **Declined** | Receiving team can't commit | dependency-response (from thread reply) |

## Inputs

### From Prior Step (dependency-notification) or Manual
- **Notification message links**: Slack message URLs from the notifications that were sent, OR
- **Time range**: "Check responses for notifications sent today/this week"
- **Specific team**: "Check responses from [team]"

### Reference Data
- `projects/roadmap-refresh/data/channel-preferences.json` — team→channel mappings
- `projects/roadmap-refresh/data/domain-ownership.json` — team DRIs for routing updates

### Source Database
- **Dependency Tracker**: `collection://336ad673-c6c2-8059-bae6-000bd1b03fa6`

## Process

### Step 1: Find Notification Threads to Scan

**If called from the orchestrator or with message links:**
- Use the Slack message URLs from the notification step.

**If called standalone:**
- Ask: "Want to check responses for notifications sent today, this week, or specific ones?"
- Look up channels from `channel-preferences.json`
- Use `mcp__slackgustoofficialmcp__slack_search_public_and_private` to find recent dependency notification messages (search for ":incoming_envelope: new dependency ask" or ":incoming_envelope: New dependency ask" in the relevant channels)

### Step 2: Read Thread Replies

For each notification message found, use `mcp__slackgustoofficialmcp__slack_read_thread` to read all thread replies.

For each reply, extract:
- **Who replied** (person name / role if available)
- **What they said** (full reply text)
- **Which dependency it's about** (match to the dependencies listed in the parent notification)

### Step 3: Parse Response Intent

Classify each thread reply into one of the response types:

#### Approved
Match phrases like:
- "accepted", "approved", "confirmed", "we can do this", "we'll pick this up"
- "we can commit to this", "adding to our plan", "yes", "looks good"
- "targeting [date]", "we'll have this by [date]"

Extract if present:
- **Committed date**: Any date or timeframe mentioned ("mid-May", "sprint 3", "end of Q2")
- **Assigned DRI**: Any person mentioned ("Sarah will own this", "assigning to the platform team")
- **Conditions**: Any caveats ("approved, but scope needs to stay small", "yes if we can push to June")

#### Declined
Match phrases like:
- "declining", "can't commit", "no capacity", "won't be able to", "not feasible"
- "can't take this on", "need to push back", "not this quarter"

Extract:
- **Reason**: The explanation given
- **Alternative suggested**: If they offer a different path ("try routing through [team]", "we could do a Consult instead of Build")

#### Under Consideration (discussing with requesting team)
Match phrases like:
- "looking into this", "reaching out to", "need to discuss", "setting up time"
- "checking with", "will follow up", "need more context", "have some questions"

Extract:
- **What they need**: The question or concern raised
- **Who they're reaching out to**: If mentioned

#### Channel Redirect
Match phrases like:
- "send future dependency notifications to #channel-name"

Handle:
- Update `channel-preferences.json` with the new channel
- Reply confirming the redirect
- This is NOT a dependency status update — process it separately

#### Not a Response
Some thread replies might be tangential (emoji reactions only, off-topic chatter, bot messages). Skip these.

### Step 4: Match Replies to Dependencies

Each notification thread may contain multiple dependencies. Match each reply to the correct dependency:

- If the notification was for a **single dependency**, all replies relate to that one.
- If the notification was a **roundup** (multiple dependencies), check if the reply references a specific one:
  - Mentions the ask name or number ("for #2, we can do that")
  - Mentions the requesting team ("the Mobile Core ask is approved")
  - If the reply is general ("all approved"), apply to all dependencies in the thread.
  - If ambiguous, flag it for the user rather than guessing.

### Step 5: Preview Updates

Before updating the tracker, show the user what was found:

> "I scanned [N] notification threads and found [M] responses:
>
> **Approved:**
> | Dependency | Receiving Team | Response | Committed Date | DRI |
> |---|---|---|---|---|
> | [Ask summary] | People OS | "We can do this, targeting mid-May" | 2026-05-15 | Sarah K. |
> | [Ask summary] | Benefits | "Approved" | — | — |
>
> **Under Consideration (discussing with requesting team):**
> | Dependency | Receiving Team | Response |
> |---|---|---|
> | [Ask summary] | Comms Platform | "Need to discuss scope — reaching out to Mobile Core" |
>
> **Declined:**
> | Dependency | Receiving Team | Response | Reason |
> |---|---|---|---|
> | [Ask summary] | Reporting Platform | "Can't take this on" | "No capacity until Q2" |
>
> **No response yet:**
> - [Ask summary] → [Receiving Team] (notified 2 days ago)
> - [Ask summary] → [Receiving Team] (notified 2 days ago)
>
> I'll update the Dependency Tracker with these statuses. Any changes?"

Let the user flag corrections before updating.

### Step 6: Update Notion Tracker

For each confirmed response, update the dependency entry in Notion:

**For Approved:**
- Set `Dependency Status` → "Approved"
- Add to `Detailed Notes`: "Approved by [person] on [date]. Committed date: [date if provided]. Assigned DRI: [name if provided]. [Any conditions noted]."

**For Declined:**
- Set `Dependency Status` → "Declined"
- Add to `Detailed Notes`: "Declined by [person] on [date]. Reason: [reason]. Alternative suggested: [if any]."

**For Under Consideration:**
- Set `Dependency Status` → "Under Consideration"
- Add to `Detailed Notes`: "Under consideration as of [date]. [Person] is reaching out to [requesting team] about: [question/concern]."

Use `mcp__notiongusto__notion-update-page` to update each entry.

### Step 7: Notify Requesting Team

After updating the tracker, post a summary to the **requesting team's** channel so they know what's happening with their asks:

> :clipboard: **Dependency response update for [Requesting Team]**
>
> Here's what we've heard back on your Q[X] dependency asks:
>
> :white_check_mark: **Approved:**
> - [Ask] → [Receiving Team]: Targeting [date]. DRI: [name].
>
> :hourglass_flowing_sand: **Under Consideration:**
> - [Ask] → [Receiving Team]: Discussing scope — expect follow-up from [person].
>
> :x: **Declined:**
> - [Ask] → [Receiving Team]: [reason]. Consider: [alternative if suggested].
>
> :grey_question: **No response yet:**
> - [Ask] → [Receiving Team] (notified [N] days ago)
>
> :point_right: Full tracker: [Notion link]

Use the requesting team's channel from `channel-preferences.json` or auto-discover via Slack search (same 3-tier approach as the notification skill).

## Tone & Approach

- **Neutral reporter**: You're relaying what teams said, not judging. "Declined" is a valid outcome, not a failure.
- **Precise**: Quote the actual thread reply so the requesting team gets the real context, not a sanitized version.
- **Actionable on declines**: When a dependency is declined, surface any alternative the receiving team suggested. If none was suggested, prompt the requesting team: "You may want to reach out to [DRI] to discuss alternatives."
- **Patient on "no response yet"**: Don't nag. Just report it. The requesting team can decide whether to follow up.
- **Respect ambiguity**: If a reply is unclear, don't force-classify it. Flag it for the user: "I'm not sure if this is an approval or just acknowledgment — want me to mark it as Under Consideration?"

## Integration with Orchestrator

The orchestrator can optionally call this skill as a follow-up step:

> "Want to check if any receiving teams have responded to the notifications?"

This is most useful 1-3 days after notifications are sent. The orchestrator tracks `response_check_date` so it can remind the user to check back.

## Reference Data
- Channel Preferences: `projects/roadmap-refresh/data/channel-preferences.json`
- Domain Ownership: `projects/roadmap-refresh/data/domain-ownership.json`
- Dependency Tracker (Notion): `collection://336ad673-c6c2-8059-bae6-000bd1b03fa6`

## Edge Cases

- **Thread has only emoji reactions, no text replies**: Skip — don't try to interpret emoji as status. Note it as "no text response yet."
- **Multiple people from the same team reply with different answers**: Flag for the user — "Two people from [team] replied with different responses. Which should I use?"
- **Reply references a dependency not in this notification**: It might be about a different ask. Flag it rather than ignoring.
- **Very long thread with back-and-forth**: Focus on the **most recent substantive reply** from someone on the receiving team. Earlier messages may be superseded.
- **Reply includes both approval and questions**: Classify as Under Consideration with a note that they're leaning toward approval but have open questions.
- **Team approved but with conditions that change the scope**: Note the conditions in Detailed Notes. Don't auto-mark as Approved if the conditions fundamentally change the ask — flag for the user.
- **Requesting team and receiving team are chatting in the thread**: Focus only on replies from receiving team members. Requesting team replies are context, not status updates.
- **Notification was sent but thread was deleted**: Note as "notification thread not found — may need to re-send."
