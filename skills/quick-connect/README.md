# Quick Connect

A Claude Code skill for scheduling meetings by checking calendar availability and coordinating via Slack.

## What it does

- Parses meeting requests from Slack (attendees, date range, meeting name)
- Looks up colleague profiles and email addresses
- Checks Google Calendar availability for all attendees
- Posts available time slots to Slack
- Creates calendar holds for selected slots
- Cleans up unused holds when final time is confirmed

## Setup

1. Create a Slack channel for your scheduling requests (e.g., `#quick-connect`)
2. Connect your Google Calendar and Slack MCP servers
3. Invoke with `/quick-connect` or ask Claude to schedule a meeting

## Usage

Post a message like:
```
Stripe, @wyatt, next 3 days
```

Or just tell Claude:
```
Schedule a meeting with @john and @sarah for next week
```

### Request Format

- **Meeting name** (optional): "Stripe", "Team Sync", etc.
- **Attendees** (optional): `@slack-handles` or "just me"
- **Date range** (required): "next 2 days", "March 20-25", "this week"

### Examples

| Request | Result |
|---------|--------|
| `Stripe, @wyatt, next 3 days` | Find times for you + Wyatt for Stripe meeting |
| `@john @sarah, next week` | Coordinate 3 calendars |
| `just me, tomorrow` | Check only your availability |
| `tomorrow` | Quick solo availability check |

## Features

- **Override detection**: When calendars are packed, shows which meetings could be moved
- **Continuous monitoring**: Watches Slack for responses and updates
- **Multi-timezone support**: Detects timezones from Slack profiles
- **Hold management**: Creates/deletes calendar holds automatically

## Requirements

- Google Calendar MCP server (gcalgusto)
- Slack MCP server (slackgusto or slackgustoofficialmcp)

## Author

Devesh Verma (devesh.verma@gusto.com)
