---
name: google-apps-script-html-host
description: >
  Host HTML files with a permanent, shareable link using Google Apps Script.
  Use this skill whenever someone wants to host an HTML file, share a live link with teammates,
  or maintain a stable URL they can update by pasting in new HTML — without redeploying.
  Trigger proactively whenever someone says "host my HTML", "share a link to my page",
  "give my team a link", wants to update a live page by pasting new HTML, or asks how to
  make an HTML artifact accessible via a permanent URL using Google Apps Script.
  Supports both UI (manual) and CLI (clasp) workflows.
---

# Host HTML via Google Apps Script

This skill walks you through setting up a **permanent, shareable URL** for an HTML page using
Google Apps Script. To update what people see, you simply paste new HTML into the `index.html`
file in the Apps Script editor — no redeployment needed.

---

## How It Works

The Apps Script project contains two files:
- **`Code.gs`** — a tiny server function that serves your HTML page
- **`index.html`** — the HTML you want to host (paste your content here to update)

The web app URL is permanent. When you paste updated HTML into `index.html` and save, everyone
refreshing the URL sees the new version immediately.

---

## Step 1: Create the Apps Script Project

1. Go to [script.google.com](https://script.google.com) and click **New Project**
2. Give it a name (e.g. `People Team AI Fluency`)

---

## Step 2: Set Up `Code.gs`

Replace the default code in `Code.gs` with:

```javascript
function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Your Page Title')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
```

> Change `'Your Page Title'` to whatever you want as the browser tab title.

---

## Step 3: Add `index.html`

1. In the left sidebar, click the **+** next to Files → select **HTML**
2. Name it `index` (Apps Script will save it as `index.html`)
3. **Paste your full HTML** into this file and save

Your project should now show two files: `Code.gs` and `index.html`

---

## Step 4: Deploy as a Web App

1. Click **Deploy → New deployment**
2. Click the gear icon ⚙️ next to "Type" → select **Web app**
3. Set:
   - **Execute as**: Me
   - **Who has access**: Anyone (public) or Anyone within [your org] (internal)
4. Click **Deploy** and authorize permissions when prompted
5. Copy the **Web app URL** — this is the permanent link to share 🎉

---

## Updating the Page

To update what people see:

1. Open the Apps Script project at [script.google.com](https://script.google.com)
2. Click on `index.html` in the left sidebar
3. **Select all → paste your new HTML** → Save (Cmd/Ctrl+S)
4. ✅ Done — everyone refreshing the URL sees the new version immediately

> **No redeployment needed** after the initial setup. The `doGet()` function reads
> `index.html` fresh on every request.

---

## Caveats & Limitations

| Feature | Status |
|---|---|
| Basic HTML + CSS | ✅ Works great |
| Inline `<script>` tags | ✅ Works |
| External CDN libraries (Tailwind, Chart.js, etc.) | ✅ Works |
| `<iframe>` embeds | ⚠️ May be blocked by Apps Script sandbox |
| Cookies / localStorage | ⚠️ Limited by Apps Script sandbox |
| Server-side logic / APIs | ❌ Not supported via this method |
| Custom domain | ❌ URL will be a `script.google.com` URL |

---

## Quick Reference

| Task | Where |
|---|---|
| Edit / update HTML | Open project at [script.google.com](https://script.google.com) → `index.html` |
| Find your URL | Deploy → Manage deployments |
| Redeploy | Only needed if you change `Code.gs` — not for HTML updates |

---

## CLI Alternative: clasp

For automation or command-line workflows, use Google's official [clasp CLI](https://github.com/google/clasp) instead of the web UI.

### One-Time Setup

1. **Login to clasp** (opens browser for OAuth):
   ```bash
   npx @google/clasp login --no-localhost
   ```
   After authorizing, copy the redirect URL from your browser and paste it back into the terminal.

2. **Enable the Apps Script API**:
   Visit https://script.google.com/home/usersettings and toggle **Google Apps Script API** to ON.

### Create a Project

1. **Create project directory with required files**:
   ```
   my-project/
   ├── appsscript.json
   ├── Code.js
   └── index.html
   ```

2. **appsscript.json** (manifest):
   ```json
   {
     "timeZone": "America/Los_Angeles",
     "dependencies": {},
     "webapp": {
       "access": "DOMAIN",
       "executeAs": "USER_DEPLOYING"
     },
     "exceptionLogging": "STACKDRIVER",
     "runtimeVersion": "V8"
   }
   ```
   > Change `"access": "DOMAIN"` to `"ANYONE"` for public access.

3. **Code.js**:
   ```javascript
   function doGet() {
     return HtmlService.createHtmlOutputFromFile('index')
       .setTitle('Your Page Title')
       .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
   }
   ```

4. **index.html**: Your HTML content.

### Deploy

```bash
cd my-project

# Create the Apps Script project
npx @google/clasp create-script --type standalone --title "My Page Title"

# Push local files to Google
npx @google/clasp push --force

# Deploy as web app
npx @google/clasp create-deployment --description "Initial deployment"

# Get the web app URL
npx @google/clasp list-deployments
npx @google/clasp open-web-app <deployment-id>
```

### Update the Page

```bash
# Edit index.html locally, then:
npx @google/clasp push --force
```

No redeployment needed — the URL serves the updated HTML immediately.

### CLI Quick Reference

| Task | Command |
|---|---|
| Login | `npx @google/clasp login --no-localhost` |
| Create project | `npx @google/clasp create-script --type standalone --title "Name"` |
| Push changes | `npx @google/clasp push --force` |
| Deploy | `npx @google/clasp create-deployment --description "desc"` |
| List deployments | `npx @google/clasp list-deployments` |
| Open web app | `npx @google/clasp open-web-app <deployment-id>` |
| Open in editor | `npx @google/clasp open-script` |
