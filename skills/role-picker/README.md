# role-picker

Set the advisory role Claude should play for a task or conversation. Includes Gusto-grounded reference files so depth roles carry real domain weight.

## What it does

1. **Presents a role picker** — user selects one or more roles from depth roles (domain expertise) and skillset roles (framing/approach)
2. **Loads role-specific context** — for depth roles, reads a reference file with Gusto-specific context, craft best practices, and external benchmarks
3. **Confirms and proceeds** — states the role in one line, then applies that lens consistently

## Depth roles (with reference files)

- **HR Business Partner** — People strategy, retention risk, reorgs, performance, org health. Grounded in Gusto People Partner wiki and Employee Lifecycle model.
- **Financial Analyst** — Budgets, headcount models, cost analysis, ROI, unit economics. Grounded in FBOS priorities and key metrics.
- **Researcher** — Deep dives, benchmarking, landscape scans, data synthesis. Grounded in Gusto Data org evolution.
- **Comms Expert** — Drafting clear, logical, empathetic communications. 8 non-negotiable rules grounded in real Gusto Slack examples.
- **IO / Chief of Staff / BizOps** — Cross-functional coordination, operating mechanisms, strategic program management. Grounded in SMB I&O charter and competencies.

## Skillset roles (no reference files)

- Business Operations Analyst
- Corporate Strategist
- Board Member / C-Suite
- Thought Partner
- Feedback Provider
- AI Expert
- Admin

## Trigger phrases

- "role", "hat", "act as", "be my", "as a"
- "put on your", "switch to"
- "HRBP mode", "analyst mode", "strategist mode", "researcher mode", "comms mode"
- "help me draft", "write this announcement"

## Usage

Invoke the skill or say any trigger phrase. The role picker will present options via AskUserQuestion.
