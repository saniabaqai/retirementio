# I/O Claude Base

Claude Code skills and governance for the I/O team at Gusto.

> ⚠️ **Important**: Make sure you cloned this from `Gusto/io-claude-base`, not a personal fork. Run `git remote -v` to verify your remote points to the Gusto org.

## Quick Start

See [QUICKSTART.md](QUICKSTART.md) for the 5-minute setup guide.

For a more detailed walkthrough, see [SETUP-GUIDE.md](SETUP-GUIDE.md).

## The Three-Bucket Rule

| What | Where | Why |
|------|-------|-----|
| **Code & skills** | GitHub | Version controlled, collaborative |
| **Data** (spreadsheets, exports, reports) | Google Drive | Per-person permissions |
| **Secrets** (API keys, tokens, passwords) | `.env` file (never committed) | Not exposed to repo viewers |

GitHub's permissions model is built for code — everyone with repo access sees everything. Google Drive has per-person permissions for sensitive data.

## Included Skills

| Skill | What it does |
|-------|-------------|
| `io-data-governance` | Blocks secrets, warns on data files, enforces three-bucket rule |
| `gusto-formatter` | Gusto brand colors, fonts, slide/chart standards |
| `token-optimizer` | Audit projects for token waste and cost savings |
| `quick-connect` | Schedule meetings by checking calendars + posting to Slack |
| `switchboard-hosting` | Deploy apps on Gusto's Switchboard platform |

## Documentation

- [QUICKSTART.md](QUICKSTART.md) — 5-minute setup
- [SETUP-GUIDE.md](SETUP-GUIDE.md) — Detailed step-by-step walkthrough
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md) — Common errors and fixes
- [GLOSSARY.md](GLOSSARY.md) — Terms explained for non-engineers
- [DATA-STORAGE.md](DATA-STORAGE.md) — Google Drive folder link

## Getting Help

- Slack: `#io-claude-help`

## Validation

Run the setup checker to verify your configuration:

```bash
./check-setup.sh
```
