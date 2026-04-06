# Troubleshooting

Common issues and how to fix them.

---

## "I accidentally committed my .env file"

**Fix:**
```bash
git rm --cached .env
git commit -m "Remove .env from tracking"
git push
```

Then rotate any API keys that were exposed.

---

## "check-setup.sh says my remote is wrong"

**Symptom:** Script warns you're pushing to personal GitHub instead of Gusto.

**Fix:**
```bash
git remote set-url origin https://github.com/Gusto/io-claude-base.git
```

---

## "Permission denied when running check-setup.sh"

**Fix:**
```bash
chmod +x check-setup.sh
./check-setup.sh
```

---

## "Claude can't find my Google Drive folder"

**Possible causes:**
1. Google Drive MCP not connected — check your MCP settings
2. Folder ID not in `.env` — run `/io-data-governance` to set it up
3. You don't have access to the folder — ask the folder owner to share it

---

## "I see 'BLOCKED' when trying to commit"

**This is the data governance hook working correctly!**

It blocks:
- `.env` files and secrets
- Data files (xlsx, csv, etc.)
- `git add .` (too broad)

**To fix:** Follow the guidance in the block message. Usually:
- Secrets → add to `.env`
- Data files → upload to Google Drive instead
- Use `git add filename.py` instead of `git add .`

---

## "I don't know what a term means"

See [GLOSSARY.md](GLOSSARY.md) for definitions of technical terms.

---

## Still stuck?

- Slack: `#io-claude-help`
- Grab 15 min with someone who's set up
