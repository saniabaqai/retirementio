# gusto-formatter

Gusto brand standards for presentations, charts, tables, and HTML dashboards — enforced automatically whenever Claude creates or updates visual content.

## What It Does

Ensures any slide deck, chart, or dashboard built by Claude follows Gusto's visual standards: correct colors, fonts, number formatting, and layout.

## Triggers

Activates automatically when Claude is:
- Creating or updating a slide deck or presentation
- Building charts or tables programmatically
- Creating an interactive HTML dashboard
- Formatting financial tables, P&L statements, or ARR breakdowns

## Standards Covered

- **Brand colors** — Primary (Teal/Coral), extended data visualization palette, semantic mapping (positive/negative/variance)
- **Typography** — Song Myung for headlines, Proxima Nova (Nunito Sans fallback) for body
- **Slide layout** — 10.0" × 5.62" (16:9), content zones, folio requirements
- **Number formatting** — `$857m`, `(6%)`, `+25% YoY`, `%pp`, `bps` conventions
- **Tables** — General and dense financial styles, standard P&L columns
- **Charts** — No gridlines, no Y-axis (use data labels), legend below, dual-axis rules
- **Variance formatting** — `#B7E1CD` / `#F4C7C3` cell fills

## Tool Cookbooks

Full copy-paste-ready code for:
- Google Slides API (JavaScript / Apps Script)
- PptxGenJS (JavaScript / Node.js)
- python-pptx (Python)
- HTML dashboards with Chart.js (CSS + JS)

## Source

Full skill definition available at: https://github.com/Gusto/fbos-claude-code/blob/main/plugins/gusto-formatter/skills/gusto-formatter/SKILL.md

To get the complete 100KB+ SKILL.md with all code cookbooks, run:
```bash
curl -sL https://raw.githubusercontent.com/Gusto/fbos-claude-code/main/plugins/gusto-formatter/skills/gusto-formatter/SKILL.md > skills/gusto-formatter/skills/gusto-formatter/SKILL.md
```
