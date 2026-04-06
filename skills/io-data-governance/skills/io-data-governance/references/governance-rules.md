# I/O Data Governance Rules

## The Three-Bucket Rule

Everything you create falls into one of three buckets:

| Bucket | Storage | Examples |
|--------|---------|----------|
| **Code & Tools** | GitHub | Python scripts, bash scripts, HTML dashboards, SQL queries, config files, README, CLAUDE.md |
| **Data** | Google Drive | Spreadsheets (.xlsx), CSVs, TSVs, Parquet files, exports, reports, financial data |
| **Secrets** | `.env` file (never committed) | API keys, tokens, passwords, credentials, certificates (.pem, .key) |

## Why Not GitHub for Data?

GitHub's permissions model is built for code. Everyone with repository access sees everything in the repo — there's no per-document or per-person permissions like Google Drive has.

Google Drive lets you:
- Share specific files with specific people
- Set view-only vs. edit permissions per person
- Revoke access without affecting the repo
- Keep sensitive financial data visible only to those who need it

## Secrets: .env Files

**Never commit secrets to GitHub.** Not even to "private" repos — Gusto org repos are visible to large org-level groups.

### Setup

1. Create a `.env` file in your project root:
```
# .env — NEVER commit this file
API_KEY=your_key_here
SLACK_TOKEN=********
```

2. Add `.env` to `.gitignore`:
```
echo '.env' >> .gitignore
```

3. Reference in code:

**Python:**
```python
import os
from dotenv import load_dotenv

load_dotenv()
token = ********['API_KEY']
```

**Node.js:**
```javascript
require('dotenv').config();
const token = ********;
```

**Bash:**
```bash
source .env
echo $API_KEY
```

## Data: Google Drive via MCP

Store data files in a Google Drive folder. Claude Code can create and manage Drive files through MCP.

### Create a project data folder
```
Use mcp__gdrivegusto__create_folder to create "Project Name — Data" in your Drive
```

### Upload data to Drive
```
Use mcp__gdrivegusto__create_file to upload spreadsheets, CSVs, or reports
```

### Read data from Drive in your scripts
```
Use mcp__gdrivegusto__fetch_file to pull data when your script needs it
```

### Project config file
Save your Drive folder link in `DATA-STORAGE.md` at the project root so Claude always knows where to put data.

## Standard .gitignore

Copy this into your project's `.gitignore`:

```gitignore
# Secrets
.env
.env.*
*.pem
*.key
*.p12
*.pfx

# Data files
data/
exports/
reports/
output/
downloads/
*.xlsx
*.csv
*.tsv
*.parquet
*.sqlite
*.db

# Standard
node_modules/
__pycache__/
*.pyc
.DS_Store
.venv/
```

## FAQ

**Q: My CSV is just a small lookup table, not sensitive data. Can I keep it in the repo?**
A: Yes. Small, non-sensitive reference data (lookup tables, enum mappings, test fixtures) is fine in GitHub. The rule is about financial data, PII, and anything you wouldn't want all repo members to see.

**Q: What about JSON files?**
A: Config files like `package.json`, `tsconfig.json`, and `plugin.json` are fine — they're code config, not data. JSON files containing data exports, API responses, or financial data should go to Google Drive.

**Q: My script needs data to run. How do I access it from Google Drive?**
A: Your script (code) lives in GitHub. The data it reads lives in Google Drive. Use the Google Drive MCP tools (`mcp__gdrivegusto__fetch_file`) to pull data at runtime.

**Q: What if I don't have Google Drive MCP set up?**
A: Create a folder in Google Drive manually, then paste the link when setting up your project with `/io-data-governance`. You can also ask in #io-claude-help for assistance getting MCP configured.
