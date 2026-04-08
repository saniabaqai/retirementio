# Dependency Notification Skill

## Trigger Phrases
- "notify teams about dependencies"
- "send dependency notifications"
- "notify receiving teams"
- "/dependency-notification"

## Overview

This skill notifies receiving teams when new dependencies have been logged against them in the Dependency Tracker. It's designed to be run after the **dependency-surfacing** skill (step 2) or on its own to send a roundup of recent dependencies.

**This is Level 1 of the notification system** — it posts to Slack channels and links to Notion. Teams respond directly in the thread, and the **dependency-response** skill captures those replies and updates the tracker.

**Note: This skill is optional.** Teams can always check the Dependency Tracker directly. This just makes sure nothing gets missed.

## Status Lifecycle

This skill is responsible for the **Not Started → Notified** transition:

| Status | Meaning |
|--------|---------|
| **Not Started** | Default when logged (set by dependency-surfacing) |
| **Notified** | Notification sent to receiving team's Slack channel (set by this skill) |
| **Under Consideration** | Receiving team acknowledged, discussing with requesting team (set by dependency-response) |
| **Approved** | Receiving team confirmed they'll deliver (set by dependency-response) |
| **Declined** | Receiving team can't commit (set by dependency-response) |

## Inputs

### From Prior Step (dependency-surfacing) or Manual
- **Logged dependencies**: Notion page URLs from the Dependency Tracker, OR
- **Time range**: "Send notifications for all dependencies logged today/this week"

### Reference Data
- `projects/roadmap-refresh/data/domain-ownership.json` — team DRIs
- `projects/roadmap-refresh/data/channel-preferences.json` — saved team→channel mappings (created automatically)

### Source Database
- **Dependency Tracker**: `collection://336ad673-c6c2-8059-bae6-000bd1b03fa6`

## Process

### Step 1: Gather Dependencies to Notify

**If called from the orchestrator or dependency-surfacing skill:**
- Use the list of dependency Notion page URLs that were just logged.

**If called standalone:**
- Ask: "Want to notify for dependencies logged today, this week, or specific ones?"
- Query the Dependency Tracker for dependencies matching the criteria:
  - Filter by `Dependency Status` = "Not Started" (not yet notified)
  - Filter by date range if specified
  - Optionally filter by requesting team

### Step 2: Group by Receiving Team

Group all dependencies by receiving team. For each receiving team, collect:
- All dependency asks directed at them
- The requesting team for each ask
- The ask summary, type, impact, and date needed
- Links to the Notion tracker entries

### Step 3: Discover Notification Channels

For each receiving team, find where to post using this 3-tier approach:

#### Tier 1: Check Saved Preferences
Check `projects/roadmap-refresh/data/channel-preferences.json` for a saved team→channel mapping. This file is updated automatically when teams request a channel redirect (see message footer below). Format:

```json
{
  "team_channels": {
    "People OS": { "channel": "#people-os-eng", "updated_by": "People OS team", "updated_at": "2026-04-08" },
    "Benefits": { "channel": "#benefits-team", "updated_by": "Benefits team", "updated_at": "2026-04-01" }
  }
}
```

If a saved preference exists for the team, use it.

#### Tier 2: Auto-Discover via Slack Search
If no saved preference exists, use `mcp__slackgustoofficialmcp__slack_search_channels` to find a matching channel:

1. Search for the team name (e.g., "People OS", "Mobile Core", "CoreX AI")
2. Look for channels that match common patterns: `#[team-name]`, `#[team-name]-eng`, `#[team-name]-team`, `#[team-name]-internal`
3. Prefer channels with these signals:
   - Name closely matches the team name
   - Has recent activity (not archived)
   - Has a reasonable member count (not a 2-person DM-style channel)
4. If multiple plausible channels are found, pick the most likely one and note it in the preview (Step 5) so the user can correct it.

#### Tier 3: Ask the User
If auto-discovery doesn't find a confident match:
- Ask: "I couldn't find a Slack channel for [team]. Which channel should I post to?"
- Save the answer to `channel-preferences.json` for future use.

### Step 4: Compose Messages

For each receiving team, compose a single roundup message. Format:

**If 1 dependency:**

> :incoming_envelope: **New dependency ask from [Requesting Team]**
>
> **[Dependency / Overview of Ask]**
> - Type: [Build / Consult / Partner]
> - Impact if not delivered: [Low / Delayed / Fully Blocked]
> - Needed by: [date]
> - Related initiative: [initiative name]
>
> :point_right: View in tracker: [Notion link]
>
> _Questions about this ask? Reach out directly to [requesting team DRI]. Then come back here to log your decision._
>
> **To respond, reply in this thread:**
> - :hourglass_flowing_sand: _"Looking into it"_ — if you need to discuss with the requesting team first
> - :white_check_mark: _"Approved"_ — with optional details (e.g., "approved, targeting mid-May")
> - :x: _"Declining"_ — with a brief reason
>
> _Want these notifications in a different channel? Reply with "send future dependency notifications to #channel-name"_

**If multiple dependencies from different teams:**

> :incoming_envelope: **[N] new dependency asks for [Receiving Team]**
>
> Here's a roundup of recent asks logged to the Dependency Tracker:
>
> **1. [Ask summary]** — from [Requesting Team A]
> - Type: [Build] | Impact: [Fully Blocked] | Needed by: [date]
>
> **2. [Ask summary]** — from [Requesting Team B]
> - Type: [Consult] | Impact: [Delayed] | Needed by: [date]
>
> **3. [Ask summary]** — from [Requesting Team C]
> - Type: [Partner] | Impact: [Low] | Needed by: [date]
>
> :point_right: View all in tracker: [Notion link to filtered view]
>
> _Questions? Reach out directly to the requesting team. Then come back here to log your decision._
>
> **To respond, reply in this thread** (reference the ask by number):
> - :hourglass_flowing_sand: _"Looking into #2"_ — if you need to discuss with the requesting team first
> - :white_check_mark: _"Approved #1, #3"_ — with optional details (e.g., "targeting mid-May")
> - :x: _"Declining #2"_ — with a brief reason
>
> _Want these notifications in a different channel? Reply with "send future dependency notifications to #channel-name"_

**If multiple dependencies from the same requesting team:**

> :incoming_envelope: **[N] new dependency asks from [Requesting Team]**
>
> [Requesting Team] is working on their Q[X] plan and logged the following asks for [Receiving Team]:
>
> **1. [Ask summary]**
> - Type: [Build] | Impact: [Fully Blocked] | Needed by: [date]
>
> **2. [Ask summary]**
> - Type: [Consult] | Impact: [Delayed] | Needed by: [date]
>
> :point_right: View all in tracker: [Notion link]
>
> _Questions? Reach out directly to [requesting team DRI]. Then come back here to log your decision._
>
> **To respond, reply in this thread** (reference the ask by number):
> - :hourglass_flowing_sand: _"Looking into #1"_ — if you need to discuss with the requesting team first
> - :white_check_mark: _"Approved #1, #2"_ — with optional details (e.g., "targeting mid-May")
> - :x: _"Declining #2"_ — with a brief reason
>
> _Want these notifications in a different channel? Reply with "send future dependency notifications to #channel-name"_

### Step 5: Preview & Confirm

Before sending anything, show the user a preview:

> "Here's what I'm about to send:
>
> **#[channel-1]** (for [Receiving Team A]): 3 dependency asks from Mobile Core, CoreX AI
> **#[channel-2]** (for [Receiving Team B]): 1 dependency ask from Mobile Core _(auto-discovered channel)_
> **#[channel-3]** (for [Receiving Team C]): 2 dependency asks from Mobile Core _(saved preference)_
>
> Total: [N] messages to [M] channels. Send now?"

Note which channels were auto-discovered vs. saved preferences vs. manually specified, so the user can catch any mismatches before sending.

Wait for user confirmation before posting.

### Step 6: Send Notifications & Update Status

Post each message using `mcp__slackgustoofficialmcp__slack_send_message`.

**After sending, update each dependency's status in Notion** from "Not Started" to **"Notified"** using `mcp__notiongusto__notion-update-page`. This marks that the receiving team has been informed and is expected to respond.

Save any newly discovered channels to `channel-preferences.json` so future notifications go to the same place without re-discovering.

Report results:

> "Done! Sent [N] notifications:
> - #[channel-1]: 3 asks for [Team A] — [link to message]
> - #[channel-2]: 1 ask for [Team B] — [link to message]
> - #[channel-3]: 2 asks for [Team C] — [link to message]
>
> Tracker statuses updated to "Notified."
>
> Receiving teams can respond directly in the Slack threads. Run `/dependency-response` in a day or two to capture their replies and update the tracker.
>
> Channel preferences saved for future notifications."

## Handling Channel Redirects

When a team replies in-thread with "send future dependency notifications to #new-channel":

1. Update `channel-preferences.json` with the new channel mapping
2. Reply in-thread confirming: "Got it! Future dependency notifications for [team] will go to #new-channel."

This can be handled manually for now (Level 1). In Level 2+, this could be automated via a Slack workflow or bot listener.

## Batching & Deduplication

- **Same-day batching**: If the skill is run multiple times in the same day for the same receiving team, it should batch all asks into a single message rather than sending multiple separate notifications.
- **Deduplication**: Before sending, check if a notification was already sent for a given dependency (check tracker status = "Notified", "Under Consideration", "Approved", or "Declined"). If so, skip it and note: "Already notified [team] about [ask] — skipping."
- **Roundup mode**: When called standalone with a time range, group all pending notifications into roundups per receiving team regardless of when the dependencies were logged.

## Tone & Approach

- **Informative, not demanding**: These are notifications, not assignments. The receiving team decides how to respond.
- **Concise**: Keep messages scannable. Teams get a lot of Slack notifications — don't bury the key info.
- **Actionable**: Always include a link to the tracker entry and clear response instructions. Make it easy to take the next step.
- **Respectful of receiving team's time**: Don't ping individuals unless the user explicitly asks. Post to channels and let the team triage internally.
- **Batch over blast**: One well-organized roundup is better than 10 separate messages.
- **Redirect questions, capture decisions**: The notification thread is for logging decisions, not for cross-team debate. Direct questions to the requesting team DRI.

## Integration with Orchestrator

The orchestrator can optionally call this skill after dependency surfacing:

> "Dependencies are logged. Want to notify the receiving teams now, or would you rather send a roundup later?"

If the user says yes, pass the logged dependency URLs to this skill. If no, they can always run `/dependency-notification` later.

## Reference Data
- Domain Ownership: `projects/roadmap-refresh/data/domain-ownership.json`
- Channel Preferences: `projects/roadmap-refresh/data/channel-preferences.json`
- Dependency Tracker (Notion): `collection://336ad673-c6c2-8059-bae6-000bd1b03fa6`

## Edge Cases

- **No Slack channel found for a team**: Auto-discover via Slack search. If that fails, ask the user which channel to post to. Don't skip silently.
- **Receiving team is the same as requesting team**: Skip notification — internal dependencies don't need Slack alerts.
- **Very large roundup (10+ dependencies for one team)**: Summarize in the Slack message and link to the tracker for the full list. Don't post a wall of text.
- **User wants to edit a message before sending**: Allow it. Show the draft, let them tweak, then send.
- **Dependency was already acknowledged**: If the tracker status is anything other than "Not Started", skip it — the team already knows.
- **Weekend/off-hours**: Don't worry about timing for Level 1. Future levels can add schedule-aware delivery.
- **Team requests channel redirect**: Update `channel-preferences.json` and confirm in-thread. Takes effect on the next notification run.
- **Auto-discovered channel looks wrong**: The preview step (Step 5) labels auto-discovered channels so the user can override before sending.
