# figma-export skill

Exports all files in a Figma project folder to PDFs on the Desktop using Playwright browser automation. Handles login, rate limits, CAPTCHAs, and resuming interrupted exports.

## Usage

In Claude Code, just say:
- "Export this Figma folder to PDF: [paste URL]"
- "Download all the Figma collateral from [URL]"
- `/figma-export`

Claude will ask for the project URL, any files to skip, and the output folder name — then run the export automatically.

## Requirements (one-time setup per machine)

```bash
pip3 install playwright --break-system-packages
playwright install chromium
```

Google Chrome must be installed at `/Applications/Google Chrome.app`.

## What it produces

A folder on `~/Desktop/` with one PDF per Figma file, named after the file title.

## Files

- `skills/figma-export/SKILL.md` — instructions Claude follows when the skill is invoked
- `references/troubleshooting.md` — common errors and fixes
- `figma_playwright_export.py` (repo root) — the actual export script
