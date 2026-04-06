# Weekly Leadership Briefing

**Trigger:** Clock-based (Monday morning)  
**Connectors:** Calendar, Slack, Notion, Gmail  
**Time saved:** ~45 minutes of manual assembly  
**Prompt:** 1 (Recurring Rhythm Automator) | **Lane:** B/D (Status + Recurring Comms)

## What It Does

Generates a scannable leadership briefing by pulling from where work actually lives:

1. **Calendar** — Key meetings this week, prep flags, conflicts
2. **Slack** — Unresolved threads, decisions needed, hot topics from key channels
3. **Notion** — Active initiatives status, blockers, upcoming milestones
4. **Gmail** — Flagged items needing response, external stakeholder threads

Outputs a structured briefing you can scan in 5 minutes before your first meeting.

## Invocation

```
/weekly-briefing
```

Or with options:
```
/weekly-briefing --channels #leadership,#io-team --days 5 --include-email
```

## Configuration

Create `config.json` in this directory:

```json
{
  "slack_channels": [
    "#hog-io",
    "#leadership", 
    "#your-team-channel"
  ],
  "notion_databases": [
    "Projects & Initiatives",
    "OKRs Q2 FY26"
  ],
  "calendar_id": "primary",
  "lookback_days": 7,
  "lookahead_days": 5,
  "include_email": true,
  "email_labels": ["STARRED", "IMPORTANT"],
  "output_format": "markdown"
}
```

## Output Format

### The Week Ahead
| Day | Key Meetings | Prep Needed |
|-----|--------------|-------------|
| Mon | Leadership sync, 1:1 w/ Sarah | Review Q2 metrics |
| Tue | Board prep, All-hands | Slides due |
| ... | ... | ... |

### Decisions Pending
- **[Channel]** Topic — who's waiting, how long it's been open
- **[Channel]** Topic — context snippet

### Active Initiatives Status
| Initiative | Status | Owner | Next Milestone |
|------------|--------|-------|----------------|
| Project A | On Track | @name | May 15 |
| Project B | At Risk | @name | Blocker: waiting on X |

### Needs Your Attention
- [ ] Email from X (3 days) — RE: Partnership proposal
- [ ] Slack thread in #channel — Decision needed on Y
- [ ] Prep for Thursday board meeting

### Hot Topics This Week
Summary of high-activity threads and emerging themes from monitored channels.

---

## How It Works

### Step 1: Calendar Scan
```
Fetch events for the next {lookahead_days} days from {calendar_id}.
For each event:
- Flag if it has no agenda/doc attached
- Flag if it's with external stakeholders
- Flag prep time needed based on event type
```

### Step 2: Slack Digest
```
For each channel in {slack_channels}:
- Fetch messages from last {lookback_days} days
- Identify threads with:
  - Questions directed at you (@mentions)
  - Unresolved decision requests
  - High reply counts (>10 replies)
  - Threads with no resolution after 48+ hours
- Extract key themes and sentiment
```

### Step 3: Notion Status Pull
```
For each database in {notion_databases}:
- Query for items where Status != "Complete"
- Pull: Title, Status, Owner, Next Milestone, Blockers
- Flag items that are:
  - Past due
  - Marked "At Risk" or "Blocked"
  - Missing updates in 7+ days
```

### Step 4: Email Triage
```
If {include_email}:
- Fetch threads matching {email_labels}
- Prioritize by:
  - Age (older = more urgent)
  - External sender
  - Reply chain length
- Extract subject, sender, days waiting
```

### Step 5: Assembly
```
Combine all sources into structured briefing.
Apply formatting based on {output_format}.
Highlight items requiring immediate attention.
```

---

## Audience Variants (Stretch Goal)

The skill can generate different cuts of the same data:

### For You (Default)
Full briefing with all details, action items, and context.

### For Your Team (`--audience team`)
- Removes personal calendar details
- Focuses on shared initiatives
- Highlights cross-functional dependencies

### For Leadership (`--audience leadership`)
- Executive summary only
- Status by initiative (not by source)
- Decisions needed with recommendations
- Risks and mitigations

---

## Example Output

```markdown
# Weekly Briefing — Week of April 6, 2026

## The Week Ahead

| Day | Key Meetings | Prep Needed |
|-----|--------------|-------------|
| Mon | I/O Onsite Day 1 | Workshop prompts ready ✓ |
| Tue | I/O Onsite Day 2, Leadership sync | Demo prep |
| Wed | 1:1 w/ Scott, Q2 Planning | Review OKR draft |
| Thu | Board prep session | Slides by EOD Wed |
| Fri | Team retro | Gather feedback |

**Conflicts:** None  
**Missing agendas:** Board prep session (add agenda)

## Decisions Pending (3)

1. **#hog-io** (2 days) — Repo access model for contractors
   > "Should contractors get write access or PR-only?"
   > Waiting on: Security review

2. **#leadership** (4 days) — Q2 headcount allocation
   > 3 roles approved, need to assign to teams
   > Waiting on: Finance sign-off

3. **#product-roadmap** (1 day) — Feature flag rollout timing
   > 50% vs 100% rollout decision
   > Waiting on: Eng capacity confirmation

## Active Initiatives

| Initiative | Status | Owner | Next Milestone |
|------------|--------|-------|----------------|
| Claude Code Rollout | On Track | Matt G | Onsite workshop Apr 7 |
| Q2 GTM Planning | At Risk | Annie M | Draft due Apr 10 — blocked on metrics |
| Partner Portal V2 | On Track | Brian M | Beta launch Apr 15 |

**Blockers:**
- GTM Planning waiting on finalized ARR numbers from Finance

## Needs Your Attention

- [ ] **Email** (3 days) — RE: Anthropic partnership next steps
- [ ] **Slack** #hog-io — Approve repo collaborator list
- [ ] **Notion** — Update OKR progress for Q1 close-out
- [ ] **Calendar** — Add agenda to Thursday board prep

## Hot Topics

- **Claude Code adoption** — High engagement in #hog-io, team excited about onsite
- **Q2 planning** — Multiple threads about resource constraints
- **Contractor policy** — Security review pending, blocking 2 workstreams
```

---

## Customization Ideas

- Add Jira integration for engineering teams
- Add Granola for meeting notes from last week
- Add Google Docs for doc review queue
- Integrate with daily-briefing skill for shorter daily version
- Add Lattice for performance review deadlines

---

## Files in This Skill

```
skills/weekly-briefing/
├── SKILL.md          # This file
├── config.json       # Your personal configuration
└── templates/
    ├── default.md    # Standard briefing template
    ├── team.md       # Team-facing variant
    └── leadership.md # Executive summary variant
```
