# Complete Setup Guide

A detailed walkthrough for getting started with I/O Claude Base. If you're in a hurry, see [QUICKSTART.md](QUICKSTART.md) instead.

---

## Before You Start

### What You'll Need

- [ ] **A computer with a terminal** — Mac Terminal, iTerm, or VS Code terminal all work
- [ ] **Claude Code installed** — If not, ask in `#io-claude-help` for access
- [ ] **Git installed** — Run `git --version` to check. If not installed: `xcode-select --install` on Mac
- [ ] **Gusto GitHub access** — You should be able to see https://github.com/Gusto. If not, request access via GeekBot

### Time Required

- First-time setup: ~15 minutes
- If you hit issues: add 10-15 minutes for troubleshooting

---

## Step 1: Open Your Terminal

**On Mac:**
- Press `Cmd + Space`, type "Terminal", hit Enter
- Or use VS Code: `Cmd + `` ` (backtick)

You should see a prompt like:
```
yourusername@your-mac ~ %
```

---

## Step 2: Choose Where to Put the Project

Pick a folder where you want to keep this project. Common choices:

```bash
# Option A: In your home folder
cd ~

# Option B: In a dedicated projects folder
mkdir -p ~/projects && cd ~/projects

# Option C: In Documents
cd ~/Documents
```

---

## Step 3: Clone the Repository

Copy and paste this command:

```bash
git clone https://github.com/Gusto/io-claude-base.git
```

You should see output like:
```
Cloning into 'io-claude-base'...
remote: Enumerating objects: 50, done.
...
```

Then move into the folder:

```bash
cd io-claude-base
```

---

## Step 4: Verify You're in the Right Place

Run:
```bash
pwd
```

You should see something like:
```
/Users/yourname/io-claude-base
```

And:
```bash
ls
```

Should show files like `README.md`, `CLAUDE.md`, `skills/`, etc.

---

## Step 5: Create Your .env File

The `.env` file stores your personal settings and any API keys. It never gets shared or uploaded.

```bash
cp .env.example .env
```

Now open it in a text editor:

**Option A: VS Code**
```bash
code .env
```

**Option B: TextEdit (Mac)**
```bash
open -a TextEdit .env
```

**Option C: nano (terminal-based)**
```bash
nano .env
```

You'll see something like:
```
# I/O Team Environment Variables
SLACK_MEMBER_ID=
GDRIVE_DATA_FOLDER_ID=
```

For now, you can leave these blank. We'll fill them in as needed.

**Save and close the file.**

---

## Step 6: Run the Setup Checker

This script verifies everything is configured correctly:

```bash
chmod +x check-setup.sh   # Make it executable (first time only)
./check-setup.sh
```

You should see:
```
🔍 Checking I/O Claude Base setup...

✅ .env file exists
✅ .env is in .gitignore
✅ .env is not tracked by git
✅ Git remote points to Gusto org
⚠️  Google Drive folder not configured — run /io-data-governance to set up

⚠️  1 warning(s) — setup works but could be improved
```

The Google Drive warning is fine for now — we'll set that up when you need it.

---

## Step 7: Open Claude Code

Navigate to your project folder in Claude Code, or start Claude Code from the terminal:

```bash
claude
```

Claude Code should now see your project with all the I/O skills available.

---

## Step 8: Test a Skill

Try running the data governance skill:

```
/io-data-governance
```

Claude will walk you through:
1. Checking your `.gitignore` is set up correctly
2. Optionally creating a Google Drive folder for data
3. Explaining the three-bucket rule (code → GitHub, data → Drive, secrets → .env)

---

## Understanding the Skills

### `/io-data-governance`
**Use when:** Setting up a new project, storing data files, or if Claude warns you about committing something you shouldn't.

**What it does:** Keeps secrets out of GitHub, routes data to Google Drive.

### `/gusto-formatter`
**Use when:** Creating slides, charts, dashboards, or any visual output.

**What it does:** Applies Gusto brand colors, fonts, and formatting standards.

### `/token-optimizer`
**Use when:** You want to reduce Claude API costs or audit a project for efficiency.

**What it does:** Analyzes your project and finds ways to reduce token usage.

### `/quick-connect`
**Use when:** You need to schedule a meeting with colleagues.

**What it does:** Checks calendars, finds available times, posts to Slack.

### `/switchboard-build` and `/switchboard-host`
**Use when:** Building an app or dashboard you want to host internally at Gusto.

**What it does:** Guides you through Switchboard's project structure and deployment.

---

## The Three-Bucket Rule

This is the most important concept to understand:

| What | Where | Why |
|------|-------|-----|
| **Code** (scripts, dashboards, queries) | GitHub | Version controlled, collaborative |
| **Data** (spreadsheets, exports, CSVs) | Google Drive | Per-person permissions |
| **Secrets** (API keys, tokens) | `.env` file | Never committed, never shared |

**Why this matters:** GitHub shows everything to everyone with repo access. If you put sensitive data or API keys in GitHub, anyone at Gusto with repo access can see it.

---

## Common Workflows

### Starting a New Project

1. Run `/io-data-governance` to set up proper structure
2. Claude will create `.gitignore`, `.env`, and optionally a Google Drive folder
3. Start building!

### Creating a Presentation or Dashboard

1. Describe what you want to Claude
2. Claude will automatically apply Gusto formatting via `/gusto-formatter`
3. If you want to host it, use `/switchboard-host`

### Scheduling a Meeting

1. Run `/quick-connect`
2. Tell Claude who you're meeting with and when
3. Claude checks calendars and posts availability to Slack

---

## Keeping Your Setup Updated

When the team updates the repo with new skills or fixes:

```bash
cd ~/path/to/io-claude-base
git pull
```

Your `.env` file won't be affected — it's ignored by git.

---

## Getting Help

- **Slack:** `#io-claude-help`
- **Troubleshooting:** See [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
- **Glossary:** See [GLOSSARY.md](GLOSSARY.md) for term definitions
- **Pair with a teammate:** Ask someone who's already set up

---

## Next Steps

Once you're set up:

1. **Try each skill** to see what they do
2. **Set up Google Drive** when you have data to store (run `/io-data-governance`)
3. **Ask questions** in `#io-claude-help` — no question is too basic
