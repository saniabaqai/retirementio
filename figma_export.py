#!/usr/bin/env python3
"""
Figma Collateral → Google Drive PDF exporter.
Run: python3 figma_export.py

Requirements: pip install requests google-auth google-auth-oauthlib google-api-python-client
Or with no extras: script falls back to urllib + manual Drive upload instructions.
"""

import json, os, re, subprocess, sys, time, urllib.request, urllib.error
from pathlib import Path

FIGMA_TOKEN = os.environ.get("FIGMA_TOKEN", "")  # set FIGMA_TOKEN in your environment
OUT_DIR = Path("./figma_exports")
DELAY_BETWEEN_API_CALLS = 30  # seconds — keeps us under Figma rate limit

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
    ("vS6JMe73jLiBQhm9Bxbq0p", "Safe Harbor 2023 Collateral"),
    ("KfQTo1m76LVSZBaJIsiy71", "Safe Harbor formulas"),
    ("von8LBw89PVG0SwzCrLE0i", "Safe Harbor plans: Traditional vs QACA"),
    ("3qXNCrvJMlNTPOIYOSb7Rt", "Sales Deck Competitive Analysis"),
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


def figma_get(path, retries=4):
    for attempt in range(retries):
        req = urllib.request.Request(
            f"https://api.figma.com{path}",
            headers={"X-Figma-Token": FIGMA_TOKEN}
        )
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read())
        except urllib.error.HTTPError as e:
            if e.code == 429:
                wait = 60 * (attempt + 1)
                print(f"    rate limited, waiting {wait}s before retry {attempt+1}/{retries}...")
                time.sleep(wait)
            else:
                raise
    raise Exception("Figma rate limit: max retries exceeded")


def safe_name(name):
    return re.sub(r'[^\w\s\-\(\)&,\+\.]', '', name).strip()


def merge_pdfs(page_paths, out_path):
    """Merge multiple single-page PDFs into one using pdfunite if available."""
    if len(page_paths) == 1:
        Path(page_paths[0]).rename(out_path)
        return
    try:
        subprocess.run(["pdfunite"] + page_paths + [str(out_path)], check=True, capture_output=True)
        for p in page_paths:
            Path(p).unlink(missing_ok=True)
    except (FileNotFoundError, subprocess.CalledProcessError):
        # pdfunite not available — keep pages as separate files
        for j, p in enumerate(page_paths):
            dest = str(out_path).replace(".pdf", f"_page{j+1}.pdf")
            Path(p).rename(dest)
        print(f"    (pdfunite not found — saved as separate page files)")


def export_file(key, name, out_dir):
    fname = safe_name(name)
    out_path = out_dir / f"{fname}.pdf"
    if out_path.exists():
        return "skip", out_path

    # Get page IDs
    data = figma_get(f"/v1/files/{key}?depth=1")
    if "document" not in data:
        raise Exception(f"unexpected response: {data.get('err', data)}")
    page_ids = [p["id"] for p in data["document"]["children"]]
    time.sleep(DELAY_BETWEEN_API_CALLS)

    # Request PDF export URLs
    exp = figma_get(f"/v1/images/{key}?ids={','.join(page_ids)}&format=pdf")
    if "images" not in exp:
        raise Exception(f"export failed: {exp.get('err', exp)}")
    time.sleep(DELAY_BETWEEN_API_CALLS)

    # Download pages
    page_paths = []
    for j, pid in enumerate(page_ids):
        url = exp["images"].get(pid)
        if not url:
            continue
        tmp = out_dir / f"_tmp_{key}_{j}.pdf"
        urllib.request.urlretrieve(url, str(tmp))
        page_paths.append(str(tmp))

    if not page_paths:
        raise Exception("no pages returned")

    merge_pdfs(page_paths, out_path)
    return "ok", out_path


def main():
    OUT_DIR.mkdir(exist_ok=True)
    print(f"Output directory: {OUT_DIR.resolve()}")
    print(f"Total files: {len(FILES)}\n")

    success, skipped, failed = [], [], []

    for i, (key, name) in enumerate(FILES):
        fname = safe_name(name)
        out_path = OUT_DIR / f"{fname}.pdf"
        if out_path.exists():
            print(f"[{i+1:2}/{len(FILES)}] SKIP  {name}")
            skipped.append(name)
            continue

        print(f"[{i+1:2}/{len(FILES)}] {name} ...", end=" ", flush=True)
        try:
            status, path = export_file(key, name, OUT_DIR)
            kb = path.stat().st_size // 1024 if path.exists() else 0
            print(f"OK ({kb}KB)")
            success.append(name)
        except Exception as e:
            print(f"FAIL — {e}")
            failed.append((name, str(e)))

        time.sleep(5)  # small buffer between files on top of per-call delays

    print(f"\n{'='*60}")
    print(f"Done: {len(success)} exported, {len(skipped)} skipped, {len(failed)} failed")
    print(f"PDFs saved to: {OUT_DIR.resolve()}")
    if failed:
        print("\nFailed files:")
        for n, e in failed:
            print(f"  - {n}: {e}")
    print(f"\nNext step: drag the '{OUT_DIR}' folder into your 'Visual Designs' Google Drive folder.")


if __name__ == "__main__":
    main()
