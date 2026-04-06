# Weekly Briefing

Stop spending Monday morning piecing together what matters from 6 different tabs.

**Problem:** You check Slack, scan email, open your calendar, pull up Notion, and try to hold it all in your head. That's 30-45 minutes before you've done anything.

**Fix:** One command pulls it all, formats it for scanning, and flags what actually needs you.

## Quick Start

```
/weekly-briefing
```

That's it. Copy `config.template.json` to `config.json`, fill in your channels and databases, run it.

---

## What You Get

### Your Week
What's on the calendar, what needs prep, what's missing an agenda.

### Decisions Waiting
Threads where someone asked a question and it's still open. Sorted by how long it's been sitting.

### Project Status
One table. Initiative, status, owner, next milestone. Red/yellow/green without the meeting.

### Your Action List
The stuff that's actually on you. Emails to reply to, threads to close, docs to review.

### What's Hot
High-activity threads. What people are talking about that you should know.

---

## Configuration

Copy `config.template.json` → `config.json`:

```json
{
  "slack_channels": ["#your-team", "#cross-functional"],
  "notion_databases": ["Projects", "OKRs"],
  "lookback_days": 7,
  "lookahead_days": 5,
  "include_email": true,
  "email_labels": ["STARRED"]
}
```

**Slack channels:** Where your work actually happens. Start with 2-3, not 10.

**Notion databases:** Where you track initiatives. Skip if you use Jira — swap the connector.

**Lookback/lookahead:** 7 days back catches stragglers. 5 days forward covers the week.

**Email:** Optional. Turn off if inbox zero isn't your thing.

---

## How It Works

1. **Calendar** — Next 5 days. Flags meetings with no docs attached, external attendees, or back-to-backs.

2. **Slack** — Scans your channels for threads where:
   - You're mentioned and haven't replied
   - A question was asked and no answer landed
   - Reply count is high (people care about this)
   - It's been open 48+ hours

3. **Notion** — Queries your project database for anything not marked complete. Flags overdue items and stale updates.

4. **Email** — Pulls starred/important threads. Sorts by age. Older = you're the bottleneck.

5. **Assembly** — Combines into one doc. Dedupes. Prioritizes by "needs you" vs "FYI."

---

## Example Output

```markdown
# Weekly Briefing — April 6

## The Week
| Day | Meetings | Prep |
|-----|----------|------|
| Mon | Team sync, 1:1 w/ Jamie | None |
| Tue | Partner call, Planning | Send agenda |
| Wed | All-hands, Design review | Review mocks |
| Thu | Board prep | Slides due Wed EOD |
| Fri | Retro | Gather feedback |

Missing agenda: Partner call, Board prep

## Decisions Waiting (3)
1. **#ops** (3 days) — Contractor access model. Waiting on security input.
2. **#product** (2 days) — Launch timing. Need eng capacity check.
3. **#team** (1 day) — Offsite venue. Two options, need tiebreaker.

## Projects
| Initiative | Status | Owner | Next |
|------------|--------|-------|------|
| Platform migration | On track | Chen | Beta Apr 15 |
| Q2 planning | At risk | Priya | Blocked: metrics |
| Partner launch | On track | Marcus | Docs due Apr 10 |

Blocked: Q2 planning — waiting on finance for ARR numbers

## On You
- [ ] Reply: Vendor contract (4 days, external)
- [ ] Close: #ops contractor thread
- [ ] Review: Q2 OKR draft in Notion
- [ ] Add agenda: Partner call, Board prep

## Hot This Week
- Platform migration getting lots of questions in #eng
- Offsite planning thread active in #team
- New competitor mentioned 3x in #product
```

---

## Make It Yours

### Different Role? Swap the Sources.

**Eng lead:** Drop email, add Jira + GitHub PRs.
```json
{
  "slack_channels": ["#eng", "#incidents"],
  "jira_project": "PLATFORM",
  "github_repos": ["core-api"],
  "include_email": false
}
```

**Sales/GTM:** Add pipeline, drop Notion projects.
```json
{
  "slack_channels": ["#sales", "#deals"],
  "salesforce_views": ["My Pipeline"],
  "include_email": true
}
```

**Ops:** Add more channels, focus on cross-functional.
```json
{
  "slack_channels": ["#ops", "#cx", "#eng", "#product"],
  "notion_databases": ["Programs", "Escalations"]
}
```

### Different Audience? Change the Cut.

Same data, different depth:

```
/weekly-briefing                    # Full version, for you
/weekly-briefing --audience team    # Skip your calendar, focus on shared work  
/weekly-briefing --audience exec    # Summary only, status + decisions + risks
```

---

## Connectors Used

| Connector | What It Pulls |
|-----------|---------------|
| Calendar | Events, attendees, attached docs |
| Slack | Messages, threads, mentions, reactions |
| Notion | Database rows, status fields, dates |
| Gmail | Threads matching labels, age, sender |

Swap Notion → Jira if that's where your projects live. Add Granola if you want last week's meeting notes folded in.

---

## Why This Exists

Monday prep is invisible work. Nobody sees it, but everyone feels it when you show up without context.

This skill doesn't replace thinking. It replaces tab-switching, copy-pasting, and trying to remember what thread that decision was in.

Run it Sunday night or Monday morning. Scan it in 5 minutes. Walk into your first meeting ready.

---

## Files

```
skills/weekly-briefing/
├── SKILL.md              # This doc
├── config.template.json  # Copy and customize
└── config.json           # Your config (gitignored)
```
