# Host HTML on Apps Script

Share any HTML file with a permanent link using Google Apps Script. Update the page anytime — the URL stays the same.

## Skills

### `host-html-on-appscript`
Turn an HTML file into a shareable link. Update it anytime without changing the URL.

**Use when:** You want to share a Claude artifact, dashboard, or internal HTML tool with teammates.

## How updates work

### Via UI
1. Open your project at [script.google.com](https://script.google.com)
2. Click `index.html` → select all → paste new HTML → Save
3. Everyone refreshing the URL sees the new version immediately

### Via CLI (clasp)
1. Edit `index.html` locally
2. Run `npx @google/clasp push --force`
3. Done — the URL serves the updated HTML immediately

## Quick Start (CLI)

```bash
# One-time setup
npx @google/clasp login --no-localhost
# Enable API at: https://script.google.com/home/usersettings

# Create and deploy
mkdir my-project && cd my-project
npx @google/clasp create-script --type standalone --title "My Page"
# Add your Code.js, index.html, appsscript.json files
npx @google/clasp push --force
npx @google/clasp create-deployment --description "Initial"
npx @google/clasp open-web-app <deployment-id>
```

See SKILL.md for full details.

## Support

- Questions: Ask in **#people-using-ai** on Slack
- Originally built by the People Team I&O group
