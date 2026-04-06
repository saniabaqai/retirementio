# I/O Claude Base

Claude Code skills and governance for the I/O team at Gusto.

> ⚠️ **Important**: Make sure you cloned this from `Gusto/io-claude-base`, not a personal fork. Run `git remote -v` to verify your remote points to the Gusto org.

## Quick Start

See [QUICKSTART.md](QUICKSTART.md) for the 5-minute setup guide.

For a more detailed walkthrough, see [SETUP-GUIDE.md](SETUP-GUIDE.md).

## The Three-Bucket Rule

| What | Where | Why |
|------|-------|-----|
| **Code & skills** | GitHub | Version controlled, collaborative |
| **Data** (spreadsheets, exports, reports) | Google Drive | Per-person permissions |
| **Secrets** (API keys, tokens, passwords) | `.env` file (never committed) | Not exposed to repo viewers |

GitHub's permissions model is built for code — everyone with repo access sees everything. Google Drive has per-person permissions for sensitive data.

## Included Skills

### Daily Productivity

| Skill | What it does | Trigger |
|-------|-------------|---------|
| `daily-briefing` | Morning roundup: calendar, email, Slack, tasks, meeting notes | "brief me", "catch me up" |
| `meeting-prep` | Context and talking points for any meeting | "prep me for [meeting]" |
| `action-tracker` | Unified view of everything you owe people | "my action items", "what's outstanding" |
| `channel-digest` | Summarize Slack channel activity | "catch me up on #channel" |

### Planning & Documents

| Skill | What it does | Trigger |
|-------|-------------|---------|
| `cycle-doc` | Create GTM cycle lookback/plan documents | "create cycle doc" |
| `gusto-formatter` | Gusto brand standards for slides, charts, dashboards | Auto-triggers on visual output |

### Infrastructure & Governance

| Skill | What it does | Trigger |
|-------|-------------|---------|
| `io-data-governance` | Blocks secrets, routes data to G Drive | Auto-enforced on git operations |
| `token-optimizer` | Audit projects for token waste and cost | "audit tokens", "reduce costs" |
| `quick-connect` | Schedule meetings via calendar + Slack | "schedule meeting with..." |
| `switchboard-hosting` | Deploy apps on Switchboard | "host on Switchboard" |

## Documentation

- [QUICKSTART.md](QUICKSTART.md) — 5-minute setup
- [SETUP-GUIDE.md](SETUP-GUIDE.md) — Detailed step-by-step walkthrough
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md) — Common errors and fixes
- [GLOSSARY.md](GLOSSARY.md) — Terms explained for non-engineers
- [DATA-STORAGE.md](DATA-STORAGE.md) — Google Drive folder link

## First-Time Configuration

Some skills need personalization before first use:

| Skill | Config needed |
|-------|---------------|
| `daily-briefing` | Slack channels, Notion databases |
| `cycle-doc` | Notion template, metrics doc, Slack channels |

See each skill's `references/config-template.md` for setup instructions.

## Getting Help

- Slack: `#io-claude-help`

## Validation

Run the setup checker to verify your configuration:

```bash
./check-setup.sh
```
