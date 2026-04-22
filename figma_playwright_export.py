#!/usr/bin/env python3
"""Figma → Desktop PDF exporter via Playwright browser automation.
Bypasses API rate limits by driving the real Figma web UI.
Run: python3 figma_playwright_export.py
"""

import asyncio, json, os, re
from pathlib import Path
from playwright.async_api import async_playwright, TimeoutError as PlaywrightTimeout

OUT_DIR = Path.home() / "Desktop" / "figma_exports"
SESSION_FILE = Path.home() / ".figma_playwright_session.json"
FIGMA_TOKEN = os.environ.get("FIGMA_TOKEN", "")  # set FIGMA_TOKEN in your environment

FILES = [
    ("KcvpRaACoqtXUHj2MdQucn", "12 Common 401(k) Compliance Mistakes"),
    ("1kzVQc9Lhmiodz8bV5QzGg", "401(k) + Payroll One Sheeter"),
    ("Yo99fjlalTz2MtGhAAxQt5", "401(k) plans after an asset vs a stock sale"),
    ("JwAwGcaQFohzj4c6K2SKks", "401(k) v 403(b)"),
    ("tbInGVITOL7mcANR5ooo4f", "401(k) v SIMPLE IRA"),
    ("zF4DOF7x4R1PEg8QTHU8To", "401k Checklist"),
    ("5Ji2zXhol6HJEJUM0B0Tzw", "401k Overview Slide Deck Graphics"),
    ("4DUJQocgwPiP2CrcFyff19", "A 401(k) that checks all the boxes"),
    ("5WQIKT44lT4altHbn1Arvl", "California, it's time to offer a 401(k)"),
    ("S18LIZv1SeN1adNwFlG9Fs", "Collateral 2.0"),
    ("Pi4SUG4HQFY4PCAe38S2Wr", "Collateral Design System"),
    ("cQqeQKzLJCshnb3sPlN5Hu", "Conversion FAQ"),
    ("Sv2Owa3RQCM9fQl7DevPpI", "Conversion Plan Timeline"),
    ("ZnN0vkTGdPBvrur1jLKyzr", "DEPRECATED - The reliable 401(k) for growing franchises"),
    ("gsiaPOTYD6yfarwb5SEKEX", "Direct Mail Gusto"),
    ("SXmvN3ypgjSbLEyqPgjMe3", "EOY One Sheeter"),
    ("BWVR1qiYufSqohC0kEl9VK", "Effortless 401(k) compliance, at your fingertips"),
    ("O0AoFrqxLgxqTJFFwNSWDm", "Employee Census & Payroll Setup Instructions"),
    ("0ACabOctqmBlrJSft4jbMk", "Find the right 401(k) for your business"),
    ("96qV4ZdEoI1P5RgslrP5uv", "GPro - Partner & Client Resources"),
    ("gEcsCpBBNhHCtRlThef6Qi", "Guide to State Mandates"),
    ("mBVgKbg5LUrdbWHsEDj6DI", "Guide to evaluating 401(k) providers"),
    ("iSYEVIp0Hm4gtF6xoqWgXa", "Guideline Brochure"),
    ("yItnCuO1YNELX9jrrG6MRN", "Guideline Competitor Comparison Chart"),
    ("bXkB34HpcGI1N9HGYBiD5E", "Guideline Pro Overview One Sheeter"),
    ("veyjGn0zPMbuFb1oSzmQ52", "Guideline Safe Harbor One Sheeter"),
    ("q3gacSU6aCw4CbXVrig7nN", "Gusto Lettersized Direct Mail Q3 2023"),
    ("kDBq3tD4nfcOEs3dSGRAYZ", "Help your clients open a Guideline 401(k)"),
    ("NIkTuWZQBZ70qYzXfk4cJs", "How a 401(k) can help your business scale"),
    ("7XWsMeC88AwDe7Qyq3fo8w", "Key Benefits One Sheeter"),
    ("ZlBGhP8ohm0ugSDFwu2Vk3", "Legally Related Groups FAQ"),
    ("GsXspKiTNJbIUMoBZCnWMX", "Meet Starter: a simplified retirement plan"),
    ("eaRRx0MiUxfkELrtWH8fEP", "Multiple Employer Plan (MEP) Conversions"),
    ("ogQBhqIf3PMM5P5ZdUdf0m", "NAPA Advisor One-sheeter"),
    ("WXM0h7rvrkwmilP4erYcFk", "New Comparability Case Studies"),
    ("xtQ8CtN7x2FnirCfS0q4mC", "One sheeter: CA mandate"),
    ("30A7oV1uPsIw5l0lyyX566", "One sheeter: CA mandate (FOR SUPERSIDE)"),
    ("QC466Bkdlyeh5ZFpdIdAfX", "Participant Onboarding Guide"),
    ("dyA2Tv24m2lEXQoQlMUkzZ", "Participant Perks One Sheeter"),
    ("AqoybRgnOCFgdHTdHesua0", "Plan Design"),
    ("ZvaB8HPnY5XZPAUeuanArI", "Plan Setup Guide"),
    ("CI5VTEnwcOAOoxAA9WWgY8", "Reserves Saver collateral"),
    ("MgSaZhvmuvIjOFUIdtDxjg", "Retirement Plan Tax Credits"),
    ("gPZJZloeJhmkfnQuy9KK6O", "SEI vs. W-2 Compensation"),
    ("KfQTo1m76LVSZBaJIsiy71", "Safe Harbor formulas"),
    ("von8LBw89PVG0SwzCrLE0i", "Safe Harbor plans: Traditional vs QACA"),
    ("V5gg6YuBzB0cM2sS4vee8E", "Secure 2.0, explained"),
    ("0iYvGN8sVdLMIhHTUoFbMh", "State Mandate Direct Mail (CA & OR)"),
    ("XlvbNZq2FEpDNBOsb8od1j", "State Mandate One Sheeters"),
    ("0r7X8cqqkJkxNxdJp80NH9", "State retirement programs, explained"),
    ("8PWSlMXbJUSfEESKVgs9m3", "Switch to Gusto 401(k)"),
    ("nblXhJYICnihdbODSyw1wm", "The Actual Cost of Non-Compliance"),
    ("mIHDmJDGxIC1OVCLlTMXKw", "The Tri-State way to 401(k)"),
    ("JmTYhoFjYlFglMBwRIszh1", "The case for part-time employees"),
    ("exqvIu2KunubKk109FKwCi", "The extra AUM fees you can (and should) avoid"),
    ("6mE6HVgXV2YuEmNnQqOgjq", "The modern 401(k) for the self-employed"),
    ("k9SKHw6DV6xOhxSthBkiLK", "The modern 401(k) your team will love"),
    ("Ptxc7mt0UDtVw6OgkUTw6Z", "The power of automatic enrollment"),
    ("48GbUgkplSmohJgetltXMb", "Unlock value for you and your clients"),
    ("C7CbkzaXLj8fotsuKgaVom", "What is compliance testing?"),
    ("3D0fn2IS663JGAzmA5EbEr", "Your road to retirement starts here"),
]


def safe_name(name):
    return re.sub(r'[^\w\s\-\(\)&,\+\.]', '', name).strip()


async def handle_captcha_if_present(page):
    """If a CAPTCHA is detected, pause and wait up to 3 minutes for manual solve."""
    captcha_indicators = [
        'iframe[src*="recaptcha"]',
        'iframe[src*="hcaptcha"]',
        '[class*="captcha"]',
        '[id*="captcha"]',
        'text="I am not a robot"',
        'text="Verify you are human"',
    ]
    for sel in captcha_indicators:
        try:
            await page.wait_for_selector(sel, timeout=1_000)
            print("\n    CAPTCHA detected — please solve it in the browser window. Waiting up to 3 minutes...", flush=True)
            # Wait for CAPTCHA to disappear (user solved it)
            await page.wait_for_selector(sel, state="hidden", timeout=180_000)
            print("    CAPTCHA solved, continuing...", flush=True)
            return
        except PlaywrightTimeout:
            continue


async def wait_for_figma(page):
    """Wait for the Figma editor canvas to be ready."""
    await handle_captcha_if_present(page)
    await page.wait_for_selector("canvas", timeout=90_000)
    # Wait for any loading spinner to clear
    for sel in ['[class*="loading"]', '[class*="spinner"]']:
        try:
            await page.wait_for_selector(sel, state="hidden", timeout=15_000)
        except PlaywrightTimeout:
            pass
    await asyncio.sleep(8)


async def try_export_via_menu(page, out_path):
    """
    Trigger 'Export frames to PDF' via Figma's Quick Actions or main menu.
    Tries multiple strategies in order of reliability.
    """
    # Click the canvas first to ensure the editor has focus
    try:
        canvas = page.locator("canvas").first
        await canvas.click(timeout=5_000)
    except Exception:
        await page.mouse.click(400, 400)
    await asyncio.sleep(0.5)

    # Strategy 1: Quick Actions via Cmd+/ or Cmd+P
    for shortcut in ["Meta+/", "Meta+p"]:
        await page.keyboard.press(shortcut)
        await asyncio.sleep(1.0)
        input_sel = 'input[placeholder*="Search"], input[placeholder*="search"], input[placeholder*="Quick"], [class*="quickActions"] input, [class*="CommandPalette"] input'
        try:
            await page.wait_for_selector(input_sel, timeout=2_500)
            await page.keyboard.type("Export frames to PDF")
            await asyncio.sleep(1.0)
            async with page.expect_download(timeout=45_000) as dl_info:
                await page.keyboard.press("Enter")
            download = await dl_info.value
            await download.save_as(out_path)
            return True
        except PlaywrightTimeout:
            await page.keyboard.press("Escape")
            await asyncio.sleep(0.3)
            continue
        except Exception:
            await page.keyboard.press("Escape")
            await asyncio.sleep(0.3)
            continue

    # Strategy 2: Click hamburger at top-left corner, navigate File > Export frames to PDF
    await page.mouse.click(12, 12)
    await asyncio.sleep(0.8)
    for label in ["Export frames to PDF", "Export frames to PDF…", "Export all frames to PDF"]:
        try:
            async with page.expect_download(timeout=45_000) as dl_info:
                await page.get_by_text(label, exact=False).first.click(timeout=3_000)
            download = await dl_info.value
            await download.save_as(out_path)
            return True
        except Exception:
            continue

    # If hamburger opened a menu but didn't find export directly, try File submenu
    try:
        await page.get_by_text("File", exact=True).first.click(timeout=2_000)
        await asyncio.sleep(0.4)
        async with page.expect_download(timeout=45_000) as dl_info:
            await page.get_by_text("Export frames to PDF", exact=False).first.click(timeout=3_000)
        download = await dl_info.value
        await download.save_as(out_path)
        return True
    except Exception:
        pass

    await page.keyboard.press("Escape")
    raise Exception("Export menu item not found — Figma UI may have changed")


async def try_export_via_api(context, key, out_path):
    """
    Fall back: use Playwright's context.request (shares browser cookies, bypasses CSP)
    to call Figma's API directly. If that gets a 403, retry with the personal token.
    """
    import subprocess

    extra_headers = {}
    resp = await context.request.get(f"https://api.figma.com/v1/files/{key}?depth=1")
    if resp.status == 403 and FIGMA_TOKEN:
        # Session cookies didn't authorize this file — try personal token
        extra_headers = {"X-Figma-Token": FIGMA_TOKEN}
        resp = await context.request.get(
            f"https://api.figma.com/v1/files/{key}?depth=1",
            headers=extra_headers,
        )
    if not resp.ok:
        raise Exception(f"API error {resp.status} on files endpoint")
    data = await resp.json()

    if "document" not in data:
        raise Exception(f"Unexpected API response: {data.get('err', data)}")

    page_ids = [p["id"] for p in data["document"]["children"]]
    ids_str = ",".join(page_ids)

    resp2 = await context.request.get(
        f"https://api.figma.com/v1/images/{key}?ids={ids_str}&format=pdf",
        headers=extra_headers,
    )
    if not resp2.ok:
        raise Exception(f"API error {resp2.status} on images endpoint")
    result = await resp2.json()

    images = result.get("images", {})
    if not images:
        raise Exception("API fallback: no images returned")

    page_paths = []
    for j, (pid, url) in enumerate(images.items()):
        if not url:
            continue
        tmp = OUT_DIR / f"_tmp_{key}_{j}.pdf"
        dl_resp = await context.request.get(url)
        tmp.write_bytes(await dl_resp.body())
        page_paths.append(tmp)

    if not page_paths:
        raise Exception("API fallback: no pages downloaded")

    if len(page_paths) == 1:
        page_paths[0].rename(out_path)
    else:
        try:
            subprocess.run(
                ["pdfunite"] + [str(p) for p in page_paths] + [str(out_path)],
                check=True, capture_output=True,
            )
            for p in page_paths:
                p.unlink(missing_ok=True)
        except (FileNotFoundError, subprocess.CalledProcessError):
            for j, p in enumerate(page_paths):
                p.rename(str(out_path).replace(".pdf", f"_page{j+1}.pdf"))

    return True


async def export_file(page, context, key, name):
    fname = safe_name(name)
    out_path = OUT_DIR / f"{fname}.pdf"

    if out_path.exists():
        return "skip", out_path

    # Navigate to the Figma file, with up to 3 retries for network errors
    loaded = False
    for attempt in range(3):
        for url_base in [f"https://www.figma.com/design/{key}", f"https://www.figma.com/file/{key}"]:
            try:
                await page.goto(url_base, wait_until="domcontentloaded", timeout=60_000)
                await wait_for_figma(page)
                loaded = True
                break
            except PlaywrightTimeout:
                continue
            except Exception as nav_err:
                if "DISCONNECTED" in str(nav_err) or "NETWORK" in str(nav_err) or "NAME_NOT_RESOLVED" in str(nav_err):
                    print(f"\n    network error, retrying in 10s (attempt {attempt+1}/3)...", end=" ", flush=True)
                    await asyncio.sleep(10)
                    break
                raise
        if loaded:
            break
    if not loaded:
        raise Exception("Page failed to load after 3 attempts")

    # Try UI menu first, then API fallback
    try:
        await try_export_via_menu(page, out_path)
    except Exception as ui_err:
        print(f"\n    UI export failed ({ui_err}), trying API fallback...", end=" ", flush=True)
        await try_export_via_api(context, key, out_path)

    return "ok", out_path


async def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    print(f"Output: {OUT_DIR}\nTotal files: {len(FILES)}\n")

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=False, channel="chrome", args=["--start-maximized"])

        ctx_kwargs = {"accept_downloads": True, "viewport": None}
        if SESSION_FILE.exists():
            ctx_kwargs["storage_state"] = str(SESSION_FILE)

        context = await browser.new_context(**ctx_kwargs)
        page = await context.new_page()

        # Verify login
        await page.goto("https://www.figma.com/files/recents-and-sharing", timeout=30_000)
        await asyncio.sleep(2)

        if "login" in page.url or "auth" in page.url:
            print("A browser window has opened. Please log in to Figma — the script will continue automatically once you're in.")
            # Wait up to 5 minutes for the user to log in (URL leaves login/auth)
            await page.wait_for_url(
                lambda url: "login" not in url and "auth" not in url,
                timeout=300_000,
            )
            await asyncio.sleep(2)
            await context.storage_state(path=str(SESSION_FILE))
            print(f"Session saved to {SESSION_FILE} — won't need to log in again.\n")
        else:
            print("Logged in via saved session.\n")

        success, skipped, failed = [], [], []
        total = len(FILES)

        for i, (key, name) in enumerate(FILES):
            fname = safe_name(name)
            if (OUT_DIR / f"{fname}.pdf").exists():
                print(f"[{i+1:2}/{total}] SKIP  {name}")
                skipped.append(name)
                continue

            print(f"[{i+1:2}/{total}] {name} ...", end=" ", flush=True)
            try:
                status, out_path = await export_file(page, context, key, name)
                kb = out_path.stat().st_size // 1024 if out_path.exists() else 0
                print(f"OK ({kb} KB)")
                success.append(name)
            except Exception as e:
                print(f"FAIL — {e}")
                failed.append((name, str(e)))
                await page.keyboard.press("Escape")
                await asyncio.sleep(1)

        print(f"\n{'=' * 60}")
        print(f"Done: {len(success)} exported, {len(skipped)} skipped, {len(failed)} failed")
        print(f"PDFs saved to: {OUT_DIR}")
        if failed:
            print("\nFailed files:")
            for n, e in failed:
                print(f"  - {n}: {e}")

        await browser.close()


if __name__ == "__main__":
    asyncio.run(main())
