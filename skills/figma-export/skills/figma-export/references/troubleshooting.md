# Figma Export — Troubleshooting Reference

## Setup (first time on a new machine)

```bash
pip3 install playwright --break-system-packages
playwright install chromium
```

Verify Chrome is installed at `/Applications/Google Chrome.app` — the script uses your real Chrome to avoid bot detection.

## The script found 0 files / FILES list is empty

The Figma API token may be expired or the project ID is wrong.
- Re-check the project URL. The project ID is the number after `/project/` in the URL.
- Generate a new personal token at figma.com → Settings → Personal access tokens.
- Update `FIGMA_TOKEN` in `figma_playwright_export.py`.

## 403 errors on the API fallback

The Figma account logged into the browser doesn't have API access to those files.
- They may be in a different Figma org/team.
- Try logging into the correct Figma account in the Chrome window.
- Or export those files manually: open in Figma → Cmd+/ → type "Export frames to PDF" → Enter.

## 429 (rate limit) errors

The personal API token is being rate-limited on the fallback path.
- Wait 10–15 minutes and re-run (the script will skip already-downloaded files).
- The UI export path (Quick Actions) doesn't hit rate limits — if it's working for most files, the 429s only affect files where the UI path also failed.

## "Export menu item not found" on many files

The Figma editor didn't fully load before the script tried to export, or Figma updated their UI.
- Increase `await asyncio.sleep(8)` to `12` or `15` in `wait_for_figma()`.
- Make sure the Chrome window is in the foreground and not minimized.
- Check that the Figma file actually loads when you open it manually.

## CAPTCHA keeps appearing

- Make sure `channel="chrome"` is set in the `browser = await p.chromium.launch(...)` line.
- If it still appears, solve it once manually — the session is saved and it usually won't reappear.
- Delete `~/.figma_playwright_session.json` and log in fresh if CAPTCHAs persist.

## Script crashes mid-run

Just re-run it — already-downloaded PDFs are skipped automatically. No data is lost.

## Files download but are 0 KB or corrupt

The PDF render timed out on Figma's side. Re-run; they'll usually succeed on retry.
If a specific file keeps producing corrupt output, open it in Figma and check if it renders correctly in the browser.

## Switching to a different Figma account

Delete the saved session file and restart:
```bash
rm ~/.figma_playwright_session.json
python3 figma_playwright_export.py
```
The browser will open to Figma login — log in as the new account.
