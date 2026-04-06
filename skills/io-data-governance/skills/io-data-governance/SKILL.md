---
name: io-data-governance
description: >
  I/O data governance for Claude Code projects. Use when setting up a new project,
  storing data or credentials, configuring .gitignore or .env files, or when someone
  asks where to put files. Triggers on: "set up project", "new repo", "where should
  I store", "save my data", "store credentials", "gitignore", "api key", "push to
  GitHub", "env file", "Google Drive setup". Also activates when Claude detects a
  user is about to put data or secrets in the wrong place. Covers project setup wizard,
  data routing, Google Drive integration, and .env configuration.
allowed-tools: [Read, Write, Bash, Glob, Grep, mcp__gdrivegusto__create_folder, mcp__gdrivegusto__create_file, mcp__gdrivegusto__update_file, mcp__gdrivegusto__search, mcp__gdrivegusto__list_folder, mcp__gdrivegusto__fetch_file]
---

# I/O Data Governance

Help I/O team members store files in the right places: code in GitHub, data in Google Drive, secrets in .env files.

## Reference

Load `references/governance-rules.md` for the full rules, .gitignore template, .env setup instructions, Google Drive MCP commands, and FAQ.

## Mode A: Project Setup Wizard

When the user is setting up a new project or asks for help with project structure, walk through these steps:

### Step 1: .gitignore

Check if the project has a `.gitignore`. If not, create one using the standard template from `references/governance-rules.md`. If one exists, check that it covers the critical patterns (`.env`, data file extensions, data directories) and offer to add any missing ones.

### Step 2: .env File

Ask if the project needs any API keys, tokens, or credentials. If yes:
1. Create a `.env` file with placeholder entries for each secret
2. Verify `.env` is listed in `.gitignore` (add it if not)
3. Show how to reference env vars in their language (Python: `os.environ`, Node: `process.env`, Bash: `source .env`)

If no secrets needed, skip this step.

### Step 3: Google Drive Data Folder

Ask: **"Do you have a Google Drive folder for this project's data? If so, paste the link. If not, I can create one for you."**

- **User provides link:** Save it to `DATA-STORAGE.md` in the project root with this format:

```markdown
# Data Storage

Project data lives in Google Drive, not in this repo.

**Folder:** [link]

## Why?
GitHub doesn't have per-file permissions. Google Drive lets you control who sees what.

## How to use
- Ask Claude to save data files → they go to this Drive folder
- Use mcp__gdrivegusto__fetch_file to read data in scripts
- Never commit .xlsx, .csv, .tsv, or .parquet files to this repo
```

- **User wants a new folder:** Check if Google Drive MCP is available.
  - If available: Create folder via `mcp__gdrivegusto__create_folder` with name "[Project Name] — Data". Save link to `DATA-STORAGE.md`.
  - If not available: Tell user: "I don't have Google Drive MCP access in this session. Create a folder in Google Drive manually, then paste the link here and I'll save it to your project config."

### Step 4: Orientation

Print the three-bucket rule:

> **Where things go at I/O:**
> - **Code & tools** → GitHub (scripts, dashboards, queries, configs)
> - **Data** → Google Drive (spreadsheets, CSVs, exports, reports)
> - **Secrets** → `.env` file, never committed (API keys, tokens, passwords)
>
> GitHub's permissions model is built for code — everyone with repo access sees everything. Google Drive has per-person permissions for sensitive data.

## Mode B: "Where Does This Go?" Router

When the user asks Claude to store, save, or export something — or when Claude is about to write a file that looks like data — route it:

| If the content is... | Then... |
|---|---|
| An API key, token, password, or credential | Add to `.env`, verify `.gitignore` covers `.env` |
| A spreadsheet, CSV, TSV, Parquet, or data export | Upload to Google Drive via `mcp__gdrivegusto__create_file`. Check `DATA-STORAGE.md` for the folder link. If no folder configured, run Step 3 from Mode A first. |
| A financial report, Pigment export, or Snowflake dump | Same as above — Google Drive |
| Code, a script, a tool, an HTML dashboard | GitHub — normal workflow |
| A SQL query, reference doc, or config file | GitHub — normal workflow |

**If Google Drive MCP is not available:** Save the file locally and tell the user: "I saved this locally at [path]. Please upload it to your Google Drive data folder manually. Don't commit it to GitHub."

## Mode C: Always-On Awareness

Even when not explicitly invoked, if you notice the user is about to:
- Commit a data file to GitHub
- Put an API key directly in a script
- Store sensitive information in a place that will be pushed to GitHub

Remind them of the governance rules and redirect to the right storage location. The pre-git-guard hook will also catch these at `git add` time, but proactive guidance is better than reactive blocking.
