# io-data-governance

I/O data governance for Claude Code projects. Keeps secrets out of GitHub, routes data to Google Drive, and helps set up new projects correctly.

## What it does

**Hook (automatic):** Intercepts `git add` commands in Claude Code and:
- **Blocks** commits of secrets (`.env` files, API keys, certificates, credentials)
- **Warns** on data files (`.xlsx`, `.csv`, `.tsv`, `.parquet`, databases) with guidance to use Google Drive instead

**Skill (on demand):** Run `/io-data-governance` to:
- Set up a new project with standard `.gitignore` and `.env`
- Create or connect a Google Drive folder for data storage
- Get guidance on where any file type should be stored

## The Three-Bucket Rule

| What | Where | Why |
|------|-------|-----|
| Code, scripts, tools, dashboards | GitHub | Version controlled, collaborative |
| Data (spreadsheets, exports, reports) | Google Drive | Proper per-person permissions |
| Secrets (API keys, tokens, credentials) | `.env` files (never committed) | Not exposed to repo viewers |

## Why this matters

GitHub's permissions model is built for code — everyone with repo access sees everything in the repo. There's no per-document or per-person permissions like Google Drive has. Sensitive financial data, API keys, and credentials must not live in GitHub.
