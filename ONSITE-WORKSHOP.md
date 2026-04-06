# I/O Team Onsite Workshop: Build Your First Skill

**April 7-8, 2026**

Build something that solves a real problem you face. These prompts map to our team charter pillars: Communication, Operating Systems, Program Execution, and Stakeholder Partnership.

**Self-starters:** Arrived with your own idea? Go for it — just be ready to demo it, name the problem it solves, and show which connectors you wired up.

> **Start here:** See [`skills/weekly-briefing/`](skills/weekly-briefing/SKILL.md) for a fully worked example of Prompt 1 (Lanes B+D). It shows the structure, config pattern, output format, and audience variants.

---

## Prompt 1: The Recurring Rhythm Automator

> "Build something that eliminates prep tax on a workflow that runs on a cadence."

Pick something you do every week, every cycle, or every quarter — a standing sync, a status rollup, a cycle review doc, a leadership brief. Build a skill that preps it automatically: pulls context from where work actually lives (Jira, Notion, Slack, Google Docs), assembles it into something scannable, and drafts the comms that go with it.

**The trigger is the calendar — this runs on a clock.**

### Requirements

Your build should:
- Connect at least 2 connectors (Slack + Jira, Notion + Docs, Calendar + Slack, etc.)
- Produce an output your leader or partner team could actually use Monday morning
- Save you at least 30 minutes of manual assembly you currently do by hand

### Stretch Goal

Make the output audience-aware — what does the team need to see vs. what does leadership need to see? Same data, different cut.

### Lanes (pick one)

| Lane | Focus | Examples |
|------|-------|----------|
| **A. Meeting Intelligence** | Automate the before/after of a recurring meeting | Pre-meeting brief, post-meeting action tracker, 1:1 prep assembler |
| **B. Status & Reporting** | Turn scattered project data into a stakeholder-ready update | Weekly rollup, cross-functional dependency flagger, hiring pipeline digest |
| **C. Cycle Doc Scaffolding** | Pre-populate the docs you build every quarter | Cycle review pre-populator, QBR outline builder, planning kickoff generator |
| **D. Recurring Comms** | Automate the updates that go out on a schedule | All-hands scaffolder, weekly team digest, calendar hygiene auditor |

---

## Prompt 2: The Event-Driven Workflow Builder

> "Build something that fires when something happens — and cascades the right next steps automatically."

Pick something that gets triggered by an event — a new workstream kicks off, a request lands in your inbox, someone goes on leave, a decision needs to get made. Build a skill that takes that event and cascades everything that should follow: creates the right docs, routes to the right people, packages the right context.

**The trigger is the event — this runs when something changes.**

### Requirements

Your build should:
- Connect at least 2 connectors to pull real data (not mock data)
- Live in the shared repo as a skill others can invoke
- Handle a real event your team deals with — not a hypothetical

### Stretch Goal

Pair up with someone whose workflow touches yours. Connect your tools — one person's output becomes the other's input.

### Lanes (pick one)

| Lane | Focus | Examples |
|------|-------|----------|
| **A. Workstream Setup & Launch** | New initiative kicks off → channels, trackers, docs, and kickoff comms get created automatically | Workstream launcher, onboarding orchestrator, program standup scaffolder |
| **B. Request Intake & Routing** | Request lands → it gets categorized, prioritized, and routed to the right owner | Cross-functional request router, escalation packager, decision request formatter |
| **C. Change & Stakeholder Comms** | Something changes → the right people get the right message at the right altitude | Change comms generator, stakeholder prep packet, exec summary translator |
| **D. Knowledge & Handoff Packaging** | Transition event occurs → institutional knowledge gets packaged and made portable | Handoff packager, leader context file builder, team playbook generator |

---

## Bonus Challenge: Connect the Clock to the Event

Wire a recurring rhythm into an event-driven workflow:
- Your weekly rollup flags a blocker → that auto-triggers the escalation packager
- Your cycle doc scaffolder surfaces a gap → that kicks off the decision request formatter
- One output feeds the next

---

## Demo Expectations

When you present, be ready to show:
1. **The problem** — What manual work does this eliminate?
2. **The connectors** — Which 2+ data sources did you wire up?
3. **The output** — Show a real example (not mock data)
4. **The trigger** — Is it clock-based or event-based?
5. **Time saved** — Roughly how much prep does this eliminate?

---

## Getting Started

1. **Study the example:** Read [`skills/weekly-briefing/SKILL.md`](skills/weekly-briefing/SKILL.md) to see a complete skill
2. **Review other skills** in `skills/` for additional patterns
3. **Pick your lane** and identify your connectors
4. **Start minimal** — get one connector working, then add the second
5. **Commit early** so others can learn from (and build on) your work

### Skill Structure

```
skills/your-skill-name/
├── SKILL.md              # What it does, how to invoke, configuration
├── config.template.json  # Template for personal config (gitignored when filled)
└── templates/            # Optional: output templates for different audiences
```

### Available Connectors

| Connector | Good For |
|-----------|----------|
| **Slack** | Channel digests, thread monitoring, DM summaries |
| **Gmail** | Email triage, response drafting, thread summaries |
| **Google Calendar** | Meeting prep, schedule analysis, conflict detection |
| **Google Drive/Docs** | Doc assembly, template population, content aggregation |
| **Google Sheets** | Data pulls, metrics assembly, tracker updates |
| **Notion** | Project status, OKR tracking, database queries |
| **Jira** | Sprint status, ticket summaries, blocker detection |
| **Confluence** | Doc search, page creation, knowledge base queries |
| **Granola** | Meeting transcripts, action item extraction |
| **GitHub** | PR summaries, issue triage, repo activity |
