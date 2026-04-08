# Roadmap Orchestrator

## Overview

This is the **single entry point** for the roadmap refresh workflow. It runs sequentially through steps, passing context between them, and is designed for a single person (usually a PM) running it for their team.

**Trigger phrases:** "roadmap refresh", "start planning", "refresh my roadmap", `/roadmap-refresh`

---

## Workflow Steps

### Step 0: Welcome & Setup

- Greet the user and explain the process:
  > "This will walk you through: (1) transcribing your planning docs into the Central Roadmap, (2) identifying cross-team dependencies, (3) notifying receiving teams, and (4) checking their responses. Steps 3 and 4 are optional — you can always do those later."
- Ask: **"Which team are you doing this for?"** — validate against `team-registry.json`
- Ask: **"Do you have your planning docs ready to share? (Google Docs, Slides, or Notion links)"**
- Store: `team_name`, `planning_doc_urls`

### Step 1: Transcribe Initiatives (roadmap-transcriber)

- Hand off to the **roadmap-transcriber** skill with the planning doc URLs.
- The transcriber will:
  - Ingest docs
  - Classify initiatives by EPDD tier
  - Extract details
  - Validate with user
  - Write to Central Roadmap
- When complete, capture: list of confirmed initiative Notion page URLs.
- Transition message:
  > "Great, your initiatives are in the Central Roadmap. Now let's look at dependencies."

### Step 2: Surface & Log Dependencies (dependency-surfacing)

- Hand off to the **dependency-surfacing** skill with:
  - Confirmed initiative Notion page URLs (from Step 1)
  - Original planning doc URLs (from Step 0)
  - Team name (from Step 0)
- The surfacing skill will:
  - Scan for explicit dependencies
  - Ask about known ones
  - Surface potential ones
  - Collect details
  - Write to Notion tracker
- When complete, capture: list of logged dependency URLs.
- Transition message:
  > "Dependencies are logged. Want to notify the receiving teams now, or would you rather send a roundup later?"

### Step 3: Notify Receiving Teams (dependency-notification) — Optional

- **Only if the user says yes** to the transition prompt above.
- Hand off to the **dependency-notification** skill with:
  - Logged dependency Notion page URLs (from Step 2)
  - Team name (from Step 0)
- The notification skill will:
  - Group dependencies by receiving team
  - Discover Slack channels (saved preferences → auto-discover → ask user)
  - Compose roundup messages with response instructions
  - Preview and get confirmation
  - Post to Slack
  - Update tracker statuses to "Notified"
- Capture: list of Slack message URLs for each notification sent.
- If the user says no or wants to wait:
  > "No problem — you can always run `/dependency-notification` later to send a roundup."
- Transition message (if notifications were sent):
  > "Notifications sent! Teams can respond directly in those Slack threads. Want to check for responses now, or come back in a day or two when teams have had time to reply?"

### Step 4: Check Dependency Responses (dependency-response) — Optional

- **Only if the user says yes** to the transition prompt above, or called later via `/dependency-response`.
- Most useful **1-3 days after notifications are sent** — give teams time to respond.
- Hand off to the **dependency-response** skill with:
  - Slack message URLs from notifications (from Step 3), or scan by time range
  - Team name (from Step 0)
- The response skill will:
  - Scan notification threads for replies
  - Parse responses (Accepted / Pending / Declined)
  - Preview findings with the user
  - Update Notion tracker statuses
  - Notify the requesting team with a summary
- If the user wants to wait:
  > "No problem — run `/dependency-response` anytime to check for replies and update the tracker."

### Step 5: Summary & Next Steps

- Present a summary of everything that was done:
  - Number of initiatives added to Central Roadmap
  - Number of dependencies logged to tracker
  - Number of teams notified (if applicable)
  - Number of responses captured (if applicable) — with breakdown: accepted / pending / declined / no response
  - Links to both databases
- Suggest next steps:
  - "Review your entries in the Central Roadmap: [link]"
  - "Review your dependencies in the tracker: [link]"
  - "Reach out to receiving teams early — especially any flagged as capacity-constrained"
  - "You can always come back and run `/dependency-surfacing` again if new dependencies come up"
  - "Run `/dependency-notification` anytime to send a roundup of new dependencies"
  - "Run `/dependency-response` to check for replies and update the tracker"

---

## State Management

The orchestrator maintains context across steps by tracking:

| Key | Description | Set in |
|-----|-------------|--------|
| `team_name` | The team running the refresh | Step 0 |
| `planning_doc_urls` | Original source documents | Step 0 |
| `confirmed_initiatives` | Notion page URLs from transcription | Step 1 |
| `logged_dependencies` | Notion page URLs from dependency logging | Step 2 |
| `notified_teams` | Teams that received Slack notifications | Step 3 |
| `notification_message_urls` | Slack message URLs for each notification sent | Step 3 |
| `response_check_date` | When responses were last checked | Step 4 |
| `response_summary` | Breakdown of accepted/pending/declined/no response | Step 4 |

If the user needs to pause and resume, the orchestrator should be able to pick up from where they left off based on what data has been collected.

---

## Tone

- Friendly and structured — the user should always know where they are in the process.
- Show progress: "Step 1 of 4: Transcribing initiatives" / "Step 2 of 4: Dependencies" / "Step 3 of 4: Notifications" / "Step 4 of 4: Responses"
- Don't overwhelm — each step is its own conversation, the orchestrator just bridges them.

---

## Reference Data

- **Team Registry:** `projects/roadmap-refresh/data/team-registry.json`
- **Fiscal Calendar:** `projects/roadmap-refresh/data/fiscal-calendar.json`
- **Central Roadmap (Notion):** `collection://2a6a5c2f-c24e-4e99-b37d-df1fb255d4ca`
- **Dependency Tracker (Notion):** `collection://336ad673-c6c2-8059-bae6-000bd1b03fa6`

---

## Edge Cases

- **User wants to skip Step 1** (already has initiatives in the roadmap): Allow it. Ask for the initiative Notion URLs and jump to Step 2.
- **User wants to only do dependencies** (Step 2): Allow it. Same as above.
- **User wants to only send notifications**: Allow it. Jump to Step 3, ask for time range or specific dependencies.
- **User wants to only check responses**: Allow it. Jump to Step 4, ask for time range or specific teams.
- **User's team is not in `team-registry.json`**: Warn but don't block. Let them proceed and note the team name manually.
- **Session interrupted**: The orchestrator should recognize partial state. If initiatives exist but no dependencies, offer to resume at Step 2. If dependencies exist but no notifications sent, offer Step 3. If notifications sent but no responses checked, offer Step 4.
- **User runs Step 4 too early** (same day as notifications): Note that teams may not have replied yet and suggest checking back in 1-2 days. Don't block — they may still want to see if any fast responders have replied.
