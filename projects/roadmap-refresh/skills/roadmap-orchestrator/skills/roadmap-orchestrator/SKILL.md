# Roadmap Orchestrator

## Overview

This is the **single entry point** for the roadmap refresh workflow. It runs sequentially through steps, passing context between them, and is designed for a single person (usually a PM) running it for their team.

**Trigger phrases:** "roadmap refresh", "start planning", "refresh my roadmap", `/roadmap-refresh`

---

## Workflow Steps

### Step 0: Welcome & Setup

- Greet the user and explain the process:
  > "This will walk you through three things: (1) transcribing your planning docs into the Central Roadmap, (2) identifying cross-team dependencies, and (3) logging those dependencies to the tracker. You can also optionally notify receiving teams when we're done."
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
  - Look up Slack channels
  - Compose roundup messages
  - Preview and get confirmation
  - Post to Slack
- If the user says no or wants to wait:
  > "No problem — you can always run `/dependency-notification` later to send a roundup."

### Step 4: Summary & Next Steps

- Present a summary of everything that was done:
  - Number of initiatives added to Central Roadmap
  - Number of dependencies logged to tracker
  - Number of teams notified (if applicable)
  - Links to both databases
- Suggest next steps:
  - "Review your entries in the Central Roadmap: [link]"
  - "Review your dependencies in the tracker: [link]"
  - "Reach out to receiving teams early — especially any flagged as capacity-constrained"
  - "You can always come back and run `/dependency-surfacing` again if new dependencies come up"
  - "Run `/dependency-notification` anytime to send a roundup of new dependencies"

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

If the user needs to pause and resume, the orchestrator should be able to pick up from where they left off based on what data has been collected.

---

## Tone

- Friendly and structured — the user should always know where they are in the process.
- Show progress: "Step 1 of 3: Transcribing initiatives" / "Step 2 of 3: Dependencies" / "Step 3 of 3: Notifications"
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
- **User's team is not in `team-registry.json`**: Warn but don't block. Let them proceed and note the team name manually.
- **Session interrupted**: The orchestrator should recognize partial state. If initiatives exist but no dependencies, offer to resume at Step 2. If dependencies exist but no notifications sent, offer Step 3.
