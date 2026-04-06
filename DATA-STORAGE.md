# Data Storage

Project data lives in Google Drive, not in this repo.

**Folder:** [Not yet configured — run `/io-data-governance` to set up]

## Why?

GitHub doesn't have per-file permissions. Everyone with repo access can see everything. Google Drive lets you control who sees what.

## How to Use

- Ask Claude to save data files → they go to the Drive folder
- Use `mcp__gdrivegusto__fetch_file` to read data in scripts
- Never commit `.xlsx`, `.csv`, `.tsv`, or `.parquet` files to this repo

## Setting Up

Run `/io-data-governance` and Claude will walk you through:
1. Creating a new Google Drive folder, or
2. Connecting an existing folder

Once configured, the folder link will appear above.
