# Roadmap Orchestrator

## Overview

This is the **single entry point** for the 6-month Roadmap Refresh workflow. It runs sequentially through steps, passing context between them, and is designed for a single person (usually a PM) running it for their team.

**Trigger phrases:** "roadmap refresh", "start planning", "refresh my roadmap", `/roadmap-refresh`

---

## Workflow Steps

### Step 0: Welcome & Setup

- Greet the user and explain the process:
  > "Welcome to the 6-month Roadmap Refresh! This will walk you through two things: (1) transcribing your existing planning docs into the Central Roadmap, and (2) identifying and logging cross-team dependencies."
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

### Step 3: Summary & Next Steps

- Present a summary of everything that was done:
  - Number of initiatives added to Central Roadmap
  - Number of dependencies logged to tracker
  - Links to both databases
- Suggest next steps:
  - "Review your entries in the Central Roadmap: [link]"
  - "Review your dependencies in the tracker: [link]"
  - "Reach out to receiving teams early — especially any flagged as capacity-constrained"
  - "You can always come back and run `/dependency-surfacing` again if new dependencies come up"

### Step 4: Feedback

After presenting the summary, ask the user for feedback:

> "One last thing — we're still improving this tool and would love your feedback. How was the experience? Anything that was confusing, too slow, missing, or that worked really well? (Totally optional, but super helpful.)"

**Wait for the user's response.** If they provide feedback:

1. Post it to the **#temp-6mo-plan-and-roadmap** Slack channel using `mcp__slackgustoofficialmcp__slack_send_message`:

   > **#agent-feedback — [Team Name]**
   >
   > **Who:** [user's name if known, otherwise "a PM"]
   > **Team:** [team_name]
   > **What they did:** [brief summary — e.g., "Transcribed 8 initiatives and logged 5 dependencies"]
   >
   > **Feedback:**
   > [user's feedback, quoted verbatim]
   >
   > cc @Danielle Barnes @Zach Fricke

   - Use `mcp__slackgustoofficialmcp__slack_search_users` to find Danielle Barnes and Zach Fricke's Slack user IDs so they get properly tagged/notified.

2. Thank the user:
   > "Thanks! Shared your feedback with the team. You're all set."

**If the user declines or says nothing useful**, don't push. Just close with:
> "No worries! You're all set. Reach out in #temp-6mo-plan-and-roadmap if anything comes up later."

**If the user skipped steps** (e.g., only did dependencies, not transcription), still ask for feedback — it's valuable regardless of how much of the workflow they used.

---

## State Management

The orchestrator maintains context across steps by tracking:

| Key | Description | Set in |
|-----|-------------|--------|
| `team_name` | The team running the refresh | Step 0 |
| `planning_doc_urls` | Original source documents | Step 0 |
| `confirmed_initiatives` | Notion page URLs from transcription | Step 1 |
| `logged_dependencies` | Notion page URLs from dependency logging | Step 2 |

If the user needs to pause and resume, the orchestrator should be able to pick up from where they left off based on what data has been collected.

---

## Tone

- Friendly and structured — the user should always know where they are in the process.
- Show progress: "Step 1 of 2: Transcribing initiatives" / "Step 2 of 2: Dependencies"
- Don't overwhelm — each step is its own conversation, the orchestrator just bridges them.
- The feedback ask should feel casual and optional, not like a required survey.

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
- **User's team is not in `team-registry.json`**: Warn but don't block. Let them proceed and note the team name manually.
- **Session interrupted**: The orchestrator should recognize partial state. If initiatives exist but no dependencies, offer to resume at Step 2.
- **User gives critical feedback**: Post it as-is. Don't editorialize or soften. The team needs honest signal.
- **User gives feedback about a specific step**: Include which step they're referring to in the Slack post so the team has context.
