---
name: gusto-formatter
description: Use when creating, updating, or formatting any Gusto output — presentations, slide decks, charts, tables, interactive HTML dashboards, reports, or any visual artifact. Covers brand colors, typography, layout, number formatting, and tool-specific code for Google Slides API, PptxGenJS, python-pptx, and HTML/CSS/JS dashboards.
---

# Gusto Formatter

Authoritative reference for Gusto formatting standards. Ensures any output — slide decks, charts, tables, dashboards, reports — meets Gusto brand and finance team standards.

## When to Use

- Creating a new presentation or slide deck
- Updating an existing deck with new data
- Building charts or tables programmatically
- Formatting financial tables, P&L statements, ARR breakdowns
- Any task involving Gusto slides, charts, or presentation visuals

## Brand Colors

### Primary Brand Colors

| Name | Hex | Usage |
|------|-----|-------|
| Guava 500 (Coral) | `#F45D48` | Accent, highlights, negative indicators |
| Kale 500 (Teal) | `#0A8080` | Primary brand, positive indicators, header fills |
| Salt 1000 (Charcoal) | `#222525` | Heading text |
| White | `#FFFFFF` | Text on dark backgrounds, slide backgrounds |
| Guava 200 (Peach) | `#FEEFE8` | Warm background |
| Parsnip 200 (Linen) | `#F8F5F2` | Light background |
| Ginger 200 (Cream) | `#FFF2DF` | Caution/highlight background |

### Data Visualization Palette

| Color | Hex | Usage |
|-------|-----|-------|
| Kale 500 | `#0A8080` | Primary data series |
| Guava 500 | `#F45D48` | Secondary/accent series |
| Eggplant 500 | `#5B3F87` | Third series |
| Ginger 500 | `#D9A514` | Fourth series |
| Kale 300 | `#5ABFBF` | Light variant |
| Guava 300 | `#F9A093` | Light variant |

### Semantic Colors

| Meaning | Fill | Text |
|---------|------|------|
| Positive/Good | `#B7E1CD` | `#137333` |
| Negative/Bad | `#F4C7C3` | `#A93226` |
| Neutral | `#F3F3F3` | `#666666` |

## Typography

| Element | Font | Size | Weight |
|---------|------|------|--------|
| Slide titles | Song Myung | 28pt | Bold |
| Section headers | Proxima Nova | 18pt | Semibold |
| Body text | Proxima Nova | 12pt | Regular |
| Table headers | Proxima Nova | 11pt | Semibold |
| Table data | Proxima Nova | 10pt | Regular |
| Footnotes | Proxima Nova | 8pt | Regular |

**Web fallback:** Nunito Sans (Google Fonts)

## Number Formatting

| Type | Format | Example |
|------|--------|--------|
| Currency (millions) | `$Xm` | `$857m` |
| Currency (thousands) | `$Xk` | `$450k` |
| Percentages | `X%` | `25%` |
| Negative percentages | `(X%)` | `(6%)` |
| Year-over-year | `+X% YoY` | `+25% YoY` |
| Percentage points | `X%pp` | `2.5%pp` |
| Basis points | `Xbps` | `150bps` |

## Charts

- **No gridlines** — clean background
- **No Y-axis** — use data labels instead
- **Legend below** chart, not to the side
- **Dual-axis:** left axis primary, right axis secondary (clearly labeled)
- **Bar charts:** horizontal preferred for categories
- **Line charts:** use for time series

## Tables

- Header row: Kale 500 background, white text
- Alternating rows: white / Parsnip 200
- Right-align numbers, left-align text
- Variance columns: use semantic fill colors

## Slide Layout (16:9)

- Dimensions: 10.0" × 5.62"
- Title zone: top 15%
- Content zone: middle 70%
- Folio zone: bottom 15% (page number, date, confidentiality)

## Full Reference

For complete code cookbooks (Google Slides API, PptxGenJS, python-pptx, Chart.js), see the full skill at:
https://github.com/Gusto/fbos-claude-code/blob/main/plugins/gusto-formatter/skills/gusto-formatter/SKILL.md
