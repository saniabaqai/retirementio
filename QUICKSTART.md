# Quick Start Guide

Get up and running with I/O Claude Base in 5 minutes.

## Step 1: Clone the Repo

```bash
git clone https://github.com/Gusto/io-claude-base.git
cd io-claude-base
```

## Step 2: Create Your .env File

```bash
cp .env.example .env
```

Open `.env` in any text editor and fill in your values. See the comments in the file for where to find each value.

## Step 3: Set Up Google Drive Data Folder

Ask Claude:
```
/io-data-governance
```

This will walk you through creating or connecting a Google Drive folder for your data files.

## Step 4: Verify Setup

```bash
./check-setup.sh
```

This checks that:
- ✅ `.env` file exists
- ✅ Google Drive folder is configured
- ✅ Git remote points to Gusto org (not personal)

## Step 5: Start Using Skills

The repo's `.claude/settings.json` automatically enables all I/O skills when you open the project in Claude Code. Try these commands:

| Command | What it does |
|---------|-------------|
| `/io-data-governance` | Set up project governance |
| `/gusto-formatter` | Apply Gusto brand standards |
| `/token-optimizer` | Audit for token efficiency |
| `/quick-connect` | Schedule a meeting |
| `/daily-briefing` | Morning briefing from Calendar, Gmail, Slack |
| `/meeting-prep` | Prepare context for upcoming meetings |
| `/action-tracker` | View all open action items |
| `/channel-digest` | Summarize Slack channel activity |
| `/cycle-doc` | Create GTM cycle documents |
| `/interview-debrief` | Convert interview notes to scorecards |
| `/switchboard-hosting` | Deploy apps on Switchboard |

## Common First-Time Issues

See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) if you hit any snags.

## Need Help?

- Slack: `#io-claude-help`
- Pair with a teammate who's already set up
