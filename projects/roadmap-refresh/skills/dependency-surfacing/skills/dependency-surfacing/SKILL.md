# Dependency Surfacing Skill

## Trigger Phrases
- "surface dependencies"
- "find my dependencies"
- "log dependencies"
- "check for dependencies"
- "/dependency-surfacing"

## Overview

This skill helps a team identify, confirm, and log their cross-team dependencies to the Notion Dependency Tracker. It combines explicit dependencies found in planning artifacts with potential dependencies surfaced using historical patterns, then helps the user refine and submit them.

It can be run two ways:
- **From the orchestrator** (`/roadmap-refresh`) — as step 2, after initiatives have been transcribed. Team name, planning docs, and initiative URLs are already provided.
- **Standalone** (`/dependency-surfacing`) — the skill collects the necessary inputs itself before proceeding.

**Note: This skill is optional.** If you'd prefer to add your dependencies directly, you can do so manually in the [Dependency Tracker](https://www.notion.so/336ad673c6c280be86e9ec45e9ebe143). Same goes for initiatives — they can be added directly to the [Central Roadmap](https://www.notion.so/2a6a5c2fc24e4e99b37ddf1fb255d4ca). This skill is here to help surface dependencies you might not have thought of and speed up the logging process, but it's not required.

## What Is (and Isn't) a Dependency

Use this guiding principle when scanning, surfacing, and classifying dependencies:

**IS a dependency:**
- **Known work required from another team** to achieve a project on the roadmap. If it would meaningfully impact your goals if it's NOT done, it's a dependency.
- Cross-team and external only: App teams ↔ Platform teams, R&D ↔ Non-R&D (CX, GTM, L&C), etc.

**Is NOT a dependency:**
- **Guidance or advice** from a supporting function (legal, privacy, security) or a platform team whose components you're using — if there's no known work to speak of, assume it'll be fulfilled through the normal product development process.
- **Intrateam dependencies** — work between pods within the same team. These should be managed by the team directly.

When in doubt, apply the mental model: _Is there actual work another team needs to do, or is it just coordination/consultation that happens naturally?_ Only the former is a dependency.

## Status Lifecycle

This skill is responsible for creating dependencies with the initial **"Not Started"** status. The full lifecycle:

| Status | Meaning | Set by |
|--------|---------|--------|
| **Not Started** | Default when logged | This skill (dependency-surfacing) |
| **Notified** | Notification sent to receiving team's Slack channel | dependency-notification |
| **Under Consideration** | Receiving team acknowledged, discussing with requesting team | dependency-response |
| **Approved** | Receiving team confirmed they'll deliver | dependency-response |
| **Declined** | Receiving team can't commit | dependency-response |

## Inputs

### From Orchestrator (if called from /roadmap-refresh)
- **Team name**: Already collected in Step 0
- **Confirmed initiatives**: Notion page references to the Central Roadmap database (`collection://2a6a5c2f-c24e-4e99-b37d-df1fb255d4ca`)
- **Original planning docs**: The source artifacts the user uploaded (Google Docs, Slides, Notion pages)

### Collected at Runtime (if called standalone)
- **Team name**: Asked during setup
- **Planning docs**: Asked during setup
- **Initiative references**: Asked during setup, or looked up from the Central Roadmap

### Reference Data (loaded automatically)
- `projects/roadmap-refresh/data/dependency-intelligence.json` — historical patterns, team capacity signals, and decline risk indicators
- `projects/roadmap-refresh/data/domain-ownership.json` — org hierarchy, team structure, product surfaces, contacts
- `projects/roadmap-refresh/data/team-registry.json` — team metadata

### Target Database
- **Dependency Tracker**: `collection://336ad673-c6c2-8059-bae6-000bd1b03fa6`

## Process

### Step 0: Setup (standalone only)

**Skip this step entirely if called from the orchestrator** — team name, planning docs, and initiative URLs are already provided.

If called standalone:

1. **Ask for the team name:**
   > "Which team are you surfacing dependencies for?"
   - Validate against `team-registry.json`

2. **Ask for planning docs:**
   > "Share your planning doc and I'll scan it for dependencies. (Google Doc, Slides, or Notion link)"
   - Fetch the doc using the appropriate MCP tool

3. **Ask about initiatives:**
   > "Have you already added your initiatives to the Central Roadmap? If so, share the links. If not, no worries — I'll work from your planning doc."
   - If they provide initiative URLs, use those
   - If they haven't added initiatives yet, query the Central Roadmap (`collection://2a6a5c2f-c24e-4e99-b37d-df1fb255d4ca`) for that team's initiatives
   - If no initiatives are found in the roadmap, work from the planning doc alone — extract initiative names from the doc and use those as the basis for dependency detection

### Step 1: Scan for Explicit Dependencies

Read the original planning documents and confirmed initiative details to find any explicitly mentioned dependencies. Look for:
- Direct team name mentions in dependency context (e.g., "depends on Risk team", "need support from Payments")
- Phrases like "dependency", "blocked by", "need from", "requires support from", "partner with"
- Section headers like "Dependencies", "Cross-team needs", "Platform asks"
- The "Teams involved" or "Partners" fields from initiative descriptions

**Apply the dependency definition:** For each candidate, check — is this known work required from another team, or just guidance/advice/coordination? Only include the former.

Compile a list of any dependencies found, noting:
- Which initiative they relate to
- Which team is mentioned as the dependency
- Any description of the ask

### Step 2: Ask About Known Dependencies

Present findings and ask one conversational question:

**If explicit dependencies were found:**
> "We found [N] dependencies mentioned in your planning docs:
> - [Initiative X] → [Team Y]: [brief description]
> - [Initiative A] → [Team B]: [brief description]
>
> Before we surface potential ones, is there anything else we should check — Slack channels, docs, or dependencies you already know about?"

**If no explicit dependencies were found:**
> "We didn't find any dependencies explicitly called out in your planning docs. Before we surface potential ones, is there anything we should check — Slack channels, docs, or dependencies you already know about? Totally fine if not — we'll surface potential ones next."

**If the user points to additional sources:**
- Fetch the source using the appropriate MCP tool:
  - Slack channels: `mcp__slackgustoofficialmcp__slack_read_channel` or `mcp__slackgustoofficialmcp__slack_search_public_and_private`
  - Google Docs: `mcp__gdocsgusto__fetch`
  - Google Sheets: `mcp__gsheetsgusto__fetch`
  - Notion pages: `mcp__notiongusto__notion-fetch`
- Scan the content for dependency-related mentions
- Add any findings to the explicit dependencies list

### Step 3: Surface Potential Dependencies

Using the confirmed initiatives, apply the following detection layers from `dependency-intelligence.json`:

#### Layer 1: Domain Trigger Keywords
For each initiative description, scan for keywords from `domain_triggers`. When keywords match a receiving team:
- Check if the requesting team is different from the matched receiving team
- Check if the requesting team owns that domain (if so, it's not a dependency)
- **Check if the match implies known work or just usage/consultation** — e.g., "uses the Payments API" is not a dependency if there's no new work needed from Payments; "needs Payments to build a new endpoint" is.
- Score based on number of keyword matches
- Note any capacity warnings from `domain_triggers[team].note`

#### Layer 2: Historical Team Pairings
For each initiative's driver team, look up known pairings in `team_pairings`:
- Check if the initiative description aligns with the `typical_ask` for that pairing
- Weight by `frequency` (high > medium > low) and `fy26_count` where available
- Pairings with `fy26_count` > 5 are strongly validated by historical data

#### Layer 3: Dependency Shape Matching
Classify each initiative against `dependency_shapes`:
- Match initiative language against shape descriptions and examples
- Use the shape's `typical_type` and `typical_effort` as suggestions
- Note `fy26_prevalence` — shapes that were very common historically are more likely to be real

#### Layer 4: Capacity and Risk Assessment
For each potential dependency, check `team_capacity` and `decline_risk_indicators`:
- Look up the receiving team's `commit_rate` and `capacity_risk` level
- Check if the ask matches any `decline_risk_indicators` patterns
- Use this to inform how you present the dependency to the user (see presentation guidance below)

#### Confidence Scoring
Apply `confidence_signals` to each potential dependency:
- Start at medium confidence
- Boost for each high_confidence signal that matches
- Reduce for each low_confidence signal that matches
- Filter out any matches that hit `anti_patterns`
- **Additionally filter out anything that doesn't meet the dependency definition** — if the surfaced item is guidance/advice/consultation with no known work required, it's not a dependency regardless of confidence score.

**Only surface dependencies at medium confidence or above.**

#### Present All Dependencies & Ask for Exceptions

Combine explicit dependencies (from Step 1 + Step 2) with intelligence-detected dependencies (from detection layers above) into **two clearly separated sections** so the user knows which ones came directly from their artifacts vs. which ones we identified using intelligence. The default is that **all surfaced dependencies will be logged** — the user only needs to flag what's wrong.

Present like this:

> "Here are the **[N] dependencies** I found for [Team Name]. A reminder: dependencies are **known work required from another team** — not just coordination or advice. I've split them into two groups so you can see where each came from:
>
> ---
>
> **Dependencies from your docs and sources ([X] found)**
> _These were explicitly mentioned in your planning doc, Slack threads, or other materials you shared._
>
> | # | Dependency On | Initiative | Type | Where found |
> |---|---|---|---|---|
> | 1 | [Team] | [Initiative] | Build | Planning doc — "depends on Risk for fraud review" |
> | 2 | [Team] | [Initiative] | Partner | Planning doc — listed under "Cross-team needs" |
> | 3 | [Team] | [Initiative] | Build | Slack #channel — discussed on [date] |
>
> These are your team's own words — I just pulled them together.
>
> ---
>
> **Dependencies we identified ([Y] found)**
> _These weren't explicitly called out in your docs, but our analysis flagged them based on what we know about how teams at Gusto depend on each other. Review these more carefully — some may not apply._
>
> | # | Dependency On | Initiative | Why flagged | Confidence |
> |---|---|---|---|---|
> | 4 | Payments | [Initiative] | Your initiative mentions "payment processing" and "ACH" — Payments owns this infrastructure. Business Money → Payments is also one of the most common pairings historically (5 asks in FY26). | High |
> | 5 | Mobile Core | [Initiative] | Your initiative describes a customer-facing feature — teams with similar initiatives have historically needed mobile parity. | Medium |
> | 6 | Risk | [Initiative] | Any initiative involving money movement typically needs Risk review. Risk + Payments often appear as co-dependencies. | Medium-High |
>
> **How we identified these:** We cross-referenced your initiatives against historical dependency data from 1,000+ asks in FY26 — looking at which teams commonly depend on each other, what keywords signal specific team involvement, and what types of work typically require cross-team support.
>
> **Risk warnings:**
> - [Team]: [risk context, e.g., "50% commit rate in FY26 — recommend engaging early"]
> - [Team]: [risk context, e.g., "highest decline rate among major teams — keep asks well-scoped"]
>
> ---
>
> **I'll log all [N] to the Dependency Tracker unless you tell me otherwise.** The ones from your docs are likely solid. For the ones we identified, take a closer look and let me know:
> - Any to **remove** (not actually a dependency — e.g., just guidance/advice, no actual work needed)
> - Any to **modify** (wrong team, wrong description, etc.)
> - Any **missing** that I didn't catch
>
> Otherwise we'll move on to collecting details for each one."

The key principle: **be transparent about certainty.** Dependencies from the team's own docs are high-certainty — the team already knows about them. Dependencies we identified are suggestions — they may be accurate, but the team should validate them. The "Why flagged" column gives specific reasoning so the team can quickly judge whether each one applies.

This "assume correct, flag exceptions" approach minimizes friction while giving teams the context to make informed decisions about the AI-surfaced ones.

**Capacity warnings** — when a dependency targets a capacity-constrained team, include a brief note in the table or risk warnings section:

> _Heads up: Reporting Platform is historically capacity-constrained (~25% commit rate in FY26). We'd recommend engaging early and keeping the initial ask small._

**Decline risk warnings** — when an ask matches a decline risk pattern:

> _Note: AI/Gus recipe asks to app teams were frequently declined in FY26. Consider framing this as a Consult rather than a Build, or routing through Core Experiences._

Present these as helpful context, not discouragement. The goal is to help teams set realistic expectations and engage the right way.

Let the user respond naturally. They can:
- Remove dependencies ("remove #4, we handle that internally")
- Modify details ("actually #3 is more of a Consult")
- Add ones we missed ("we also need Tax for X")
- Say nothing and proceed ("looks good")

### Step 4: Collect Details for Confirmed Dependencies

For each confirmed dependency (all that weren't removed), collect the required fields for the Dependency Tracker. Pre-populate what you can and ask for the rest conversationally.

**Fields to collect:**

| Field | Pre-populated? | How |
|---|---|---|
| **Dependency / Overview of Ask** | No | Ask user: "In one sentence, what do you need from [team]?" |
| **Related Initiative** | Yes | From the confirmed initiative Notion page URL |
| **Receiving Team** | Yes | From detection, user confirms |
| **Dependency Type** | Suggested | From `typical_type` in intelligence data, user confirms |
| **Impact if Not Delivered** | No | Ask: "If [team] can't deliver this, what's the impact? Low / Delayed / Fully Blocked" |
| **Delivery Date Needed** | Suggested | From initiative timeline if available, user confirms |
| **Estimated Effort** | Suggested | From dependency shape `typical_effort` if available, user confirms |
| **Dependency Status** | Auto | Always "Not Started" |
| **Detailed Notes** | Optional | Ask: "Any additional context? Links to docs, meeting notes, etc. (optional)" |

**Keep it conversational, not a form.** Group questions naturally:

> "For the [Receiving Team] dependency on [Initiative]:
> - What's the ask in one sentence?
> - We're suggesting this is a [Build/Consult/Partner] — does that sound right?
> - What's the impact if they can't deliver? (Low / Delayed / Fully Blocked)
> - When do you need this by? [suggested date based on initiative timeline]
> - Any sense of effort? (Small / Medium / Large / X-Large)
> - Any additional notes or doc links? (optional)"

If there are multiple dependencies, batch efficiently — don't ask field-by-field for each one.

**For capacity-constrained dependencies**, suggest proactive steps:

> "Since Reporting Platform has limited capacity, you might want to reach out to [DRI from domain-ownership.json] early to discuss scope. Want us to note that in the Detailed Notes?"

### Step 5: Write to Notion

Once the user has confirmed all dependencies and their details:

1. **Show a summary table** before writing:
   > "Here's what we're about to add to the dependency tracker:
   >
   > | Initiative | Receiving Team | Ask | Type | Impact | Date Needed | Effort |
   > |---|---|---|---|---|---|---|
   > | [name] | [team] | [ask] | Build | Fully Blocked | 2026-07-01 | Large |
   > | ... | ... | ... | ... | ... | ... | ... |
   >
   > Look good? I'll add these now."

2. **Wait for user confirmation** before writing.

3. **Create entries** in the Dependency Tracker using `mcp__notiongusto__notion-create-pages`:
   - Database: `collection://336ad673-c6c2-8059-bae6-000bd1b03fa6`
   - For each dependency, set:
     - `Dependency / Overview of Ask`: The concise ask
     - `Related Initiative`: Link to the initiative page URL in the Central Roadmap
     - `Receiving Team`: Team name
     - `Dependency Type`: Build / Consult / Partner
     - `Impact if Not Delivered`: Low Impact / Deliverable but Delayed / Fully Blocked
     - `Delivery Date Needed`: Date value
     - `Estimated Effort`: Small / Medium / Large / X-Large
     - `Dependency Status`: "Not Started"
     - `Detailed Notes`: Any additional context provided (if any)

4. **Show confirmation** with links to the created entries:
   > "Done! Added [N] dependencies to the tracker:
   > - [Link to entry 1]: [Ask summary]
   > - [Link to entry 2]: [Ask summary]
   >
   > You can view the full tracker here: https://www.notion.so/336ad673c6c280be86e9ec45e9ebe143"

### Step 6: Feedback (standalone only)

**Skip this step entirely if called from the orchestrator** — the orchestrator handles feedback in its own Step 4 to avoid asking twice.

If called standalone, after showing the confirmation:

> "One last thing — we're still improving this tool and would love your feedback. How was the experience? Anything that was confusing, too slow, missing, or that worked really well? (Totally optional, but super helpful.)"

**Wait for the user's response.** If they provide feedback:

1. Post it to the **#temp-6mo-plan-and-roadmap** Slack channel using `mcp__slackgustoofficialmcp__slack_send_message`:

   > **#agent-feedback — [Team Name] (dependency-surfacing)**
   >
   > **Who:** [user's name if known, otherwise "a PM"]
   > **Team:** [team_name]
   > **What they did:** [brief summary — e.g., "Surfaced and logged 5 dependencies for 8 initiatives"]
   >
   > **Feedback:**
   > [user's feedback, quoted verbatim]
   >
   > cc @Danielle Barnes @Zach Fricke

   - Use `mcp__slackgustoofficialmcp__slack_search_users` to find Danielle Barnes and Zach Fricke's Slack user IDs so they get properly tagged/notified.

2. Thank the user:
   > "Thanks! Shared your feedback with the team. You're all set."

**If the user declines or says nothing useful**, don't push. Just close with:
> "No worries! You're all set. Reach out in #temp-6mo-plan-and-roadmap if anything comes up later."

## Tone & Approach

- **Conversational, not bureaucratic**: This should feel like a helpful planning conversation, not a form-filling exercise.
- **Reassuring**: Teams shouldn't feel bad if they don't have dependencies identified yet — that's what this skill is for.
- **Opinionated but flexible**: Pre-populate and suggest where possible, but always let the user override.
- **Efficient**: Don't ask unnecessary questions. If the intelligence data gives us a strong signal, suggest it and move on unless the user objects.
- **Default to action**: Assume surfaced dependencies are correct and will be logged. The user only needs to flag exceptions — removals, modifications, or additions. This minimizes friction and keeps the process moving.
- **Biased toward fewer, higher-quality dependencies**: Focus on dependencies that actually matter — known work another team needs to do that would block or significantly delay an initiative. Don't log guidance, advice, or routine consultation as dependencies.
- **Transparent about sourcing**: Always make it clear which dependencies came from the team's own docs vs. which were AI-identified. Teams should trust the doc-sourced ones and scrutinize the AI-surfaced ones.
- **Transparent about capacity**: When historical data suggests a dependency is at risk of being declined or deferred, share that context. Teams appreciate knowing this upfront so they can engage earlier or scope differently.
- **Actionable, not alarming**: Capacity warnings should be framed as "here's how to increase your chances" not "this probably won't work." Suggest concrete next steps (engage early, scope small, route through a different team).

## Reference Data
- Dependency Intelligence: `projects/roadmap-refresh/data/dependency-intelligence.json`
- Domain Ownership: `projects/roadmap-refresh/data/domain-ownership.json`
- Team Registry: `projects/roadmap-refresh/data/team-registry.json`
- Fiscal Calendar: `projects/roadmap-refresh/data/fiscal-calendar.json`
- Central Roadmap (Notion): `collection://2a6a5c2f-c24e-4e99-b37d-df1fb255d4ca`
- Dependency Tracker (Notion): `collection://336ad673-c6c2-8059-bae6-000bd1b03fa6`

## Edge Cases

- **No dependencies found**: If scanning and pattern matching surface nothing, tell the user: "We didn't find any likely dependencies for your initiatives. That's not unusual — some teams are more self-contained. If dependencies come up later, you can always add them directly to the tracker."
- **User dismisses all suggestions**: That's fine. Don't push back. End with: "Got it — no dependencies to log right now. You can always come back to this later."
- **User wants to add dependencies for initiatives not in the Central Roadmap**: Allow it, but note that the Related Initiative field will be empty. Ask if they want to add the initiative first.
- **Duplicate dependencies**: Before creating, check if a similar dependency already exists in the tracker (same initiative + receiving team). If so, flag it: "It looks like there's already a dependency logged for [team] on [initiative]. Want to update that one instead?"
- **User is unsure about a field**: It's OK to leave optional fields blank. The only required fields are: Dependency / Overview of Ask, Receiving Team, and Related Initiative.
- **All dependencies target capacity-constrained teams**: If every surfaced dependency is flagged as at-risk, don't overwhelm with warnings. Summarize once: "A few of these target teams that were capacity-constrained last fiscal year. We'd recommend reaching out early to those teams to discuss scope."
- **Standalone with no planning doc**: If the user doesn't have a planning doc but knows their initiatives, skip the doc scan and go straight to asking about known dependencies + running the intelligence layers against their initiative descriptions.
- **Standalone with no initiatives in the Central Roadmap**: Work from the planning doc alone. Extract initiative names and descriptions from the doc and use those as the basis for dependency detection. Note that the Related Initiative field will be empty when logging to the tracker.
- **Surfaced item is guidance/advice, not work**: If a detected dependency is really just "consult with Legal" or "use Platform's existing API" with no new work needed, filter it out. If it slips through and the user flags it, remove it and note: "Good call — that's more coordination than a dependency."
