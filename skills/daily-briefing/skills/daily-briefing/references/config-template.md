# Daily Briefing Configuration

Copy this file to `config.md` and fill in your personal settings.

---

## Slack Channels to Monitor

Add the channels you want included in your daily briefing.
Format: `#channel-name` followed by the channel ID in parentheses.

### Work Channels (high priority)
```
#your-team-channel (C0XXXXXXXX)
#your-project-channel (C0XXXXXXXX)
```

### Info Channels (scan for highlights)
```
#announcements (C0XXXXXXXX)
#your-department (C0XXXXXXXX)
```

### Optional: AI/Tech Channels
```
#claude-community (C0XXXXXXXX)
#ai-tool-share (C0XXXXXXXX)
```

**How to find channel IDs:**
1. Right-click the channel name in Slack
2. Click "View channel details"
3. Scroll to the bottom — the ID starts with C

---

## Notion Databases

Add your task/project databases. Format: Name followed by collection ID.

### Tasks Database
```
My Tasks: collection://XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX
```

### Meeting Notes Database (optional)
```
Meeting Notes: collection://XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX
```

**How to find collection IDs:**
1. Open the database in Notion
2. The URL contains the database ID after the workspace name
3. Format it as `collection://[id]`

---

## Gmail Filters

Customize which emails get flagged as action-required.

### Action-required keywords
```
action required, please review, need your input, by EOD, urgent, ASAP, deadline
```

### Senders to always include
```
your-manager@gusto.com
important-stakeholder@gusto.com
```

### Labels to check
```
INBOX, IMPORTANT, Action-Required
```

---

## Preferences

### Briefing time window
- Slack lookback: 24 hours
- Email lookback: 48 hours
- Meeting notes lookback: 3 days

### Draft responses
- Auto-draft Slack responses: yes
- Tone: professional but friendly

### Output
- Save briefings to file: yes
- Briefings folder: briefings/
