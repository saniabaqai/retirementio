# Google Apps Script HTML Host

Give any HTML file a permanent, shareable URL using Google Apps Script — no redeployment needed to update it.

## Skills

### `google-apps-script-html-host`
Walks you through setting up a Google Apps Script web app that serves an HTML file. The URL is permanent — to update the page, just paste new HTML into `index.html` in the Apps Script editor and save. No redeployment needed.

**Use when:** You want to share a Claude artifact, dashboard, or internal HTML tool with teammates via a stable link.

## How updates work

### Via UI
1. Open your project at [script.google.com](https://script.google.com)
2. Click `index.html` → select all → paste new HTML → Save
3. Everyone refreshing the URL sees the new version immediately

### Via CLI (clasp)
1. Edit `index.html` locally
2. Run `npx @google/clasp push --force`
3. Everyone refreshing the URL sees the new version immediately

## CLI Alternative (clasp)

For automation or command-line workflows, use Google's official [clasp CLI](https://github.com/google/clasp):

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
