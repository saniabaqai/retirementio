---
name: figma-export
description: >
  Exports all files in a Figma project folder to PDFs on the user's Desktop.
  Use when someone says "export Figma files", "download Figma collateral",
  "export Figma folder to PDF", or pastes a Figma project URL.
  Handles authentication, rate limits, and resuming interrupted exports automatically.
allowed-tools: [Read, Write, Edit, Bash, Glob]
---

# Figma Export Skill

Exports every file in a Figma project folder to PDFs saved on the Desktop, using Playwright browser automation (bypasses API rate limits).

## What to collect from the user

Ask for these before starting. All except the project URL are optional.

| Input | How to ask | Default |
|-------|-----------|---------|
| **Figma project URL** | "Paste the URL of the Figma project folder you want to export" | Required |
| **Files to skip** | "Any files you want to exclude? (paste names or leave blank)" | None |
| **Output folder name** | "What should the Desktop folder be called?" | `figma_exports` |

## Step-by-step

### Step 1 — Discover files in the project

Use the Figma API to list all files in the project. Extract the project ID from the URL:
- URL format: `https://www.figma.com/files/[team_id]/project/[project_id]?...`
- Or: `https://www.figma.com/design/[file_key]` for individual files

Run this to get the file list (uses the token in `figma_export.py` or `FIGMA_TOKEN` env var):

```bash
python3 - <<'EOF'
import urllib.request, json, os
TOKEN = os.environ.get("FIGMA_TOKEN", "")  # set FIGMA_TOKEN in your .env
PROJECT_ID = "REPLACE_WITH_PROJECT_ID"
req = urllib.request.Request(
    f"https://api.figma.com/v1/projects/{PROJECT_ID}/files",
    headers={"X-Figma-Token": TOKEN}
)
with urllib.request.urlopen(req) as r:
    data = json.loads(r.read())
for f in data.get("files", []):
    print(f'("{f["key"]}", "{f["name"]}"),')
EOF
```

Copy the output into the `FILES` list in `figma_playwright_export.py`.

### Step 2 — Update the export script

Open `figma_playwright_export.py` in the project root and:

1. **Replace the `FILES` list** with the files discovered in Step 1
2. **Remove any files** the user asked to skip
3. **Update `OUT_DIR`** if the user wants a different output folder name:
   ```python
   OUT_DIR = Path.home() / "Desktop" / "your_folder_name"
   ```

### Step 3 — Run the export

```bash
python3 figma_playwright_export.py
```

A Chrome window will open. If the user isn't logged in to Figma, the script waits automatically — they just log in and it continues. Session is saved so future runs skip the login.

### Step 4 — Handle failures

The script is resumable — re-run it and it skips already-downloaded files. Common failure modes:

| Error | Fix |
|-------|-----|
| `403 on files endpoint` | File is in a restricted org — try logging in as the right Figma account |
| `429 on files endpoint` | API rate limit on the fallback — wait 10 min and re-run, or export manually in Figma with Cmd+/ → "Export frames to PDF" |
| CAPTCHA | Script pauses and prints a message — solve it in the browser window |
| `Export menu item not found` | Figma UI changed — try the manual Cmd+/ approach in Figma |

### Step 5 — Report back

Tell the user:
- How many files downloaded successfully
- Which (if any) failed and why
- Location: `~/Desktop/[folder_name]/`

## Notes for the next person

- **Script location:** `figma_playwright_export.py` in the repo root
- **Saved session:** `~/.figma_playwright_session.json` — delete this if you need to log in as a different account
- **Dependencies:** `pip3 install playwright --break-system-packages` + `playwright install chromium` (already done on Sania's machine)
- **The script uses real Chrome** (`channel="chrome"`) to avoid bot detection / CAPTCHAs
- See `references/troubleshooting.md` for more detailed failure scenarios
