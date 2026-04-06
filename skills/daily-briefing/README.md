# daily-briefing

Your morning command center. Pulls from all your data sources and compiles a structured briefing so you know exactly what needs attention today.

## What it produces

1. **Today's Schedule** — all calendar events with conflict callouts and prep flags
2. **Priority Actions** — tiered by urgency (due today → needs response → overdue → horizon)
3. **Slack Triage** — DMs, mentions, and key channel highlights needing attention
4. **Meeting Notes Recap** — action items from recent meetings you may have missed
5. **Draft Responses** — queued Slack drafts for messages needing your reply
6. **Sources Status** — which sources returned data vs. had errors

## Trigger phrases

- "brief me"
- "catch me up"
- "morning briefing"
- "what's on my plate"
- "today's priorities"
- "start my day"

## Configuration

Edit `references/config.md` to set:
- Your Slack channels to monitor
- Notion task database IDs
- Gmail search filters
- Briefing preferences

## First-time setup

1. Copy `references/config-template.md` to `references/config.md`
2. Fill in your Slack channel IDs and Notion database IDs
3. Run `/daily-briefing` to test
