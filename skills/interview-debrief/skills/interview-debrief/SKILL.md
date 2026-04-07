---
name: interview-debrief
description: |
  Structured interview debrief skill that converts raw interview notes into a Greenhouse-ready scorecard tied directly to role criteria. Use this skill any time the user mentions "debrief," "interview debrief," "interview notes," "candidate writeup," "interview writeup," "scorecard," "post-interview," or wants to structure feedback from an interview they conducted. Also trigger when the user says they just finished an interview and want to write it up, references Greenhouse, or pastes raw interview notes and wants them cleaned up. This skill handles the full flow: collecting role context from a SPOT doc, identifying the user's specific interview, and transforming rough notes into a polished, bias-reduced scorecard formatted for Greenhouse.
---

# Interview Debrief Skill

## What This Skill Does

When you start the skill, share a brief intro with the user so they know what to expect. Something like:

> **Interview Debrief**
>
> This will help you turn your interview notes into a polished, Greenhouse-ready scorecard. Here's what it does:
>
> You share what stood out to you — even just a few words per theme — and your raw notes from the conversation. I'll take that and build out a complete scorecard: adding concrete examples, tying every strength and watchout directly to the role criteria from the SPOT doc, writing targeted follow-ups for the next interviewer, and cleaning up your notes for the record.
>
> The goal is to reduce bias by anchoring everything to what we're actually hiring for, and to make your debriefs consistent and comparable across candidates.
>
> **First, let's set up the role context.** I'll need:
> 1. The **SPOT doc link** for the role
> 2. Which **interview** you led (e.g., "R&D Operations," "Culture Add")
>
> This only needs to happen once per role — after that, each new candidate is quick.

---

## How to Run This Skill

### Step 1: Set Up the Role Context

Every debrief needs to be anchored to the role's hiring criteria. This is what separates a structured debrief from a subjective opinion. The role context is a one-time setup — once it's loaded, it applies to every candidate you debrief for this role.

**If this is the first candidate for a role**, ask the user for:

1. The link to the SPOT doc
2. Which specific interview in the panel they led

Do NOT ask for the candidate's name yet. Get the role context confirmed first, then move to the candidate.

Note: SPOT docs may have multiple tabs. If the fetch returns content that doesn't look like a SPOT (e.g., interview notes for a specific candidate, or a job description), ask the user which tab contains the SPOT. Use the `list_tabs` and `fetch_tab` tools to read the correct tab.

Then read the SPOT doc and extract:
- **Role Overview** — the description of the role's purpose, operating model, and what the team is looking for
- **Ideal Attributes** — the key attributes (may be labeled P0/P1, or listed without priority tiers) with descriptions
- **The user's specific interview Focus Areas** — the focus areas, case study, evaluation criteria, and strong/weak signals for the interview the user identified

Important: SPOT docs contain multiple interviews for a full panel. Only extract the focus areas, case study, and signals for the specific interview the user identified. The role overview and ideal attributes apply broadly, but the interview-specific sections are what matter most for anchoring the debrief.

Confirm the role context with the user before proceeding. This context applies to all candidates for this role until the user explicitly says they're switching to a new role.

**If the user has already set up a role in this conversation**, confirm which role and proceed to Step 2.

### Step 2: Collect Candidate Information

Once the role context is confirmed, ask for the candidate's name and their notes. The prompts should be warm and approachable — many users will be doing this for the first time. Something like:

> **Great, role context is set. Now let's debrief your candidate.**
>
> **Who did you interview?** (Candidate's name)
>
> Then share these four things — you can send them all at once or piece by piece:
>
> 1. **Your overall take** — In a sentence or two, what's your recommendation? Strong hire, worth advancing with caveats, not the right fit? Just your gut read.
>
> 2. **What stood out positively?** — What were the strengths? Even just a few words per theme is fine (e.g., "strong systems thinker," "real AI fluency," "great stakeholder instincts"). I'll build these out with examples and tie them to the role criteria.
>
> 3. **What concerned you?** — What were the watchouts or development areas? Same deal — share the themes and any examples, and I'll turn them into a more thorough write-up with follow-ups for the next interviewer.
>
> 4. **Your full notes from the conversation** — These can be rough. Handwritten notes you type up, a transcript from Granola or Brightire, or just what you jotted down during the interview. The more raw material I have, the better the output.

The user's notes will often be rough — typos, shorthand, incomplete sentences. That's expected and fine. Notes may come from a live transcript tool (like Granola or Brightire), from hand-typed notes during the interview, or from memory after the fact. The skill's job is to structure the substance, not to judge the polish of the input.

When the user comes back for a **new candidate on the same role**, skip the role setup entirely. Just ask:

> **Next candidate — who did you interview?**

Then collect their notes using the same four prompts above.

### Step 3: Generate the Scorecard

Transform the user's input into the structured format below. Every strength and watchout must be tied to the role's hiring criteria (P0/P1 attributes and interview focus areas).

**Important principles:**
- **Pull only from what the interviewer provided.** Never speculate, infer, or add information that isn't in the notes. If something is unclear, say so rather than filling in gaps.
- **Tie everything to role criteria.** Each strength and watchout should connect to a specific P0 or P1 attribute or interview focus area. This reduces subjectivity.
- **Case study examples carry the most weight.** When the interview includes a case study, aim for roughly half of the strength examples to come from the case, because it tests the exact capabilities the role requires.
- **Incomplete is better than inaccurate.** If the notes are thin on an area, don't manufacture signal.
- **Each candidate is independent.** Never reference, compare to, or carry over content from a previous candidate's debrief. Every scorecard starts from scratch.

---

## Output Format

The output is a single block of formatted text that the user pastes directly into Greenhouse. It must retain its formatting on paste.

```
**TL;DR**
[Concise 2–3 sentence summary. State the recommendation clearly. Reference the most important role criteria the candidate aligns or misaligns with. Keep it decision-oriented — help the panel know whether to advance and what to probe next.]

---

**Strengths**

- **[Strength Topic — Tied to Role Criteria]**: [One-sentence description grounded in what the role requires.]
  - Example – [One concrete, outcome-oriented sentence from the interview. No parentheses. Start with the situation or action, end with the result or insight.]

- **[Next Strength — Tied to Role Criteria]**: [One-sentence description.]
  - Example – [Outcome-oriented example.]

---

**Watchouts**

- **[Watchout Topic — Tied to Role Criteria]**: [One-sentence description of the concern, framed against what the role needs.]
  - **Follow-Up for Next Interview:** [A specific, thematic probe for the next interviewer. Frame as an action: "Ask her to...", "Present a scenario where...", "Probe for..."]

- **[Next Watchout — Tied to Role Criteria]**: [One-sentence description.]
  - **Follow-Up for Next Interview:** [Specific, thematic probe.]

---

**Full Notes**

[The user's raw interview notes, cleaned up for readability but preserving all original content. Organize under clear section headers. Keep direct quotes in quotation marks. Do not remove or editorialize any content — this is the source record.]
```

### Formatting Rules

- **Bold** the section headers: TL;DR, Strengths, Watchouts, Full Notes
- **Bold** each strength and watchout topic name
- **Bold** "Follow-Up for Next Interview" labels
- Indent examples as sub-bullets under each strength
- Indent follow-ups as sub-bullets under each watchout
- Use an em dash (—) to connect the topic to the role criteria in headers
- No parentheses in examples — rewrite to integrate context naturally
- Keep it focused: typically 4–6 strengths and 2–4 watchouts, only the most decision-relevant points
- Use a horizontal rule (---) between sections
- The Full Notes section should clean up the user's raw notes into readable prose with section headers, but preserve all original content and direct quotes

### How to Tie to Role Criteria

For each strength or watchout, map it to a P0 or P1 attribute from the role overview. The topic name should make the connection clear. Examples:

- Candidate showed strong diagnosis-first thinking → **Strategic Systems Thinker — Diagnosis Before Solutioning** (maps to P0)
- Candidate described building automation that ran without them → **Ownership + Altitude Agility — Systems That Scale Without the Builder** (maps to P0)
- Candidate's AI usage was surface-level → **AI-Native Systems Builder — Depth of Impact** (maps to P0, flags a gap)

Don't force-fit. If something doesn't map cleanly to a specific attribute, name it descriptively.

### How to Write Follow-Ups

Follow-ups are for the next interviewer in the panel. They should be thematic and targeted to a specific capability gap so the next person can probe it without needing your full context.

Good follow-ups:
- Name the capability being tested (e.g., "diagnosis and context gathering," "systems design," "AI implementation," "executive partnership," "change adoption")
- Give a concrete action: "Present a new ambiguous scenario and evaluate how she structures initial discovery" or "Ask her to design a zero-based future-state operating model"
- Connect to what was observed: if the watchout is about jumping to solutions, the follow-up should test whether that pattern holds in a different context

### How to Handle Full Notes

The Full Notes section preserves the interviewer's complete record. When formatting:
- Organize under clear section headers (e.g., "Candidate Background & Experience," "Case Study Response," "AI Usage & Operating Systems," "Key Traits Observed")
- Clean up obvious typos and shorthand for readability
- Keep all direct quotes in quotation marks
- Preserve all factual content — do not remove, summarize, or editorialize
- Use bullet points and sub-bullets to maintain structure

### Step 4: Present and Confirm

Share the complete scorecard in the conversation and ask:

> **Here's the scorecard for [Candidate Name]. Ready to paste into Greenhouse — want me to adjust anything?**

---

## Switching Between Candidates and Roles

**New candidate, same role:** Skip Step 1 entirely — the role context is already loaded. Just ask "Next candidate — who did you interview?" and collect their notes. Do not reference any previous candidate's notes, strengths, watchouts, or examples. Each scorecard is completely independent.

**New role:** Start over at Step 1. Clear the previous role context entirely and collect the new SPOT doc and interview assignment.

**The user tells you they're switching:** Always ask explicitly whether this is a new candidate for the same role or a new role entirely. Don't assume.

---

## Example Output

Below is an example of a completed scorecard for reference. This shows the quality bar and formatting standard.

**TL;DR**
Keely is a very strong candidate with a proven track record of entering organizations running on heroics and tribal knowledge and replacing them with durable operating systems. She brings deep cross-functional program leadership experience from PayPal and Attentive, genuine AI fluency backed by real implementations she personally built, and the CX/benefits domain familiarity needed to ramp quickly. The primary watchout is whether her polished, framework-forward approach masks a tendency to solution before fully diagnosing — she jumped straight into a plan in the case study without asking clarifying questions, which is the specific failure mode the interview was designed to screen against.

---

**Strengths**

- **Cross-Functional Program Leadership — Building Operating Systems That Replace Heroics**: Consistent pattern of entering orgs with fragmented coordination and building durable frameworks with clear ownership, visibility, and decision hygiene across teams.
  - Example – At Attentive, she diagnosed three core issues in a 60-person marketing org — wrong planning altitude, undocumented processes, and siloed teams — then built a single source of truth, standardized work units with single owners, and implemented lightweight weekly dependency reviews that eliminated manual reconciliation across Jira, Sheets, and SmartSheet.

- **AI-Native Systems Builder — Real Implementations With Measurable Outcomes**: Goes beyond AI vocabulary — has personally built integrations and led AI-driven transformation programs, with clear articulation of what was automated, what stayed human, and why.
  - Example – At Attentive, she built an OpenAI API integration directly with Jira that inferred title, description, subtasks, and priority from incoming requests, cutting ticket creation time by 40% while eliminating variation across team members.

- **Strategic Systems Thinker — Stakeholder Alignment Through Co-Design**: Strong instinct for making stakeholders co-authors rather than approvers, framing problems around shared priorities so competing teams can see themselves in the solution.
  - Example – At PayPal, she tackled an authentication friction crisis affecting 1M+ users and costing approximately $5M annually across five teams with competing priorities. She framed the narrative around company-level goals of reducing churn and growing net new actives, facilitated hard conversations upfront, and had resistant stakeholders listen to painful customer calls to build shared urgency.

- **Domain Expertise and Customer-Centricity — CX and Benefits Familiarity**: Brings both benefits-world context from working with Paylocity and Delta Dental as clients and deep CX functional expertise from owning customer support channels and strategy at PayPal.
  - Example – In the case study, she proactively included customer signals analysis — NPS, CSAT, churn, retention — as inputs to the diagnostic phase, demonstrating natural instinct to anchor operating decisions in customer outcomes.

- **Ownership + Altitude Agility — From Annual Planning to Rolling Operating Cadence**: Demonstrated ability to move between strategic redesign and week-to-week mechanics, with a bias toward making systems that run continuously rather than as point-in-time exercises.
  - Example – At Attentive, she shifted the org from annual "moment-in-time" planning to a rolling planning rhythm with continuous adjustment, designing the operating cadence to make the transition real rather than just aspirational.

---

**Watchouts**

- **Diagnosis Before Solutioning — Jumped Straight Into Framework in the Case**: In the case study, she moved directly into a structured "diagnose, align, improve" methodology without asking clarifying questions about the current state, constraints, or team dynamics. This is the specific failure mode the interview was designed to screen against — the pause matters, and she skipped it.
  - **Follow-Up for Next Interview:** Present a new ambiguous scenario with deliberately incomplete information and evaluate whether she asks clarifying questions before proposing anything. Specifically watch for whether she seeks to understand constraints, team dynamics, and what's already been tried before outlining an approach.

- **Roll-Up-Sleeves Depth — Polished Framing vs. Ground-Level Execution**: Answers were articulate and framework-forward, using the right language throughout. The flag is whether the polish reflects genuine comfort getting into the weeds or a pattern of operating at the narrative layer while others execute the details.
  - **Follow-Up for Next Interview:** Ask her to walk through a specific moment where she personally got stuck in the details — something that broke, a manual workaround she had to build herself, or a time when the framework didn't work and she had to improvise at the ground level. Listen for specificity and candor about friction.

- **Motivation and Role Fit — IC Pivot After Leadership Tenure**: Moving from Chief of Staff to CMO at Attentive back into a non-people-manager role is a meaningful shift. She gave the right answer about being excited about the pivot, but the long-term sustainability of that motivation is worth validating.
  - **Follow-Up for Next Interview:** Probe what a great week looks like in this role versus her Attentive role. Ask what she'd miss most about having a team, and what would make her want to leave within 12 months. Listen for whether her energy comes from building systems or from the people leadership she'd be stepping back from.

---

**Full Notes**

### Candidate Background & Experience
- Started as Product Manager at small boutique agency designing websites/apps
  - Built custom apps and e-commerce platforms with checkout flows
  - Paylocity and Delta Dental as clients — deep familiarity with benefits regulations and ACA compliance requirements
- 7 years at Venmo/PayPal (joined 2017 during explosive growth phase)
  - Joined as program manager when Venmo transitioned from P2P payment app to full financial services platform
  - Scaled support teams handling fraud escalations and risk as they launched Venmo debit/credit cards, business profiles, cryptocurrency
  - Transitioned to CX strategy role — owned customer support channels including IVR, chatbot, and help center
  - Led CX transformation at PayPal focused on reducing ticket volume for easy-to-self-serve but high-volume tickets
  - Moved from rules-based NLP to LLM architecture for customer support automation
- Most recent: Chief of Staff to CMO at Attentive
  - Built operating model and framework connecting 60-person marketing org with go-to-market partners
  - Created operating cadence to reduce coordination overhead between teams
- Consistent pattern: enters organizations running on heroics and tribal knowledge, replaces with systems and frameworks that create clarity, ownership, and momentum

### Key Accomplishments
- Comprehensive operating system redesign at Attentive
  - Diagnosed three core issues: wrong planning altitude creating rework, undocumented processes with tribal knowledge, siloed teams with no visibility
  - Standardized work units with single owners, clear definitions of done, visible cross-team dependencies
  - Created single source of truth eliminating manual reconciliation across Jira, Sheets, SmartSheet
  - Implemented lightweight weekly 30-minute dependency reviews
  - Shifted from annual planning to rolling planning rhythm
- PayPal authentication friction crisis resolution
  - 1M+ users unable to sign in due to authentication gates preventing account takeover
  - Problem cost close to $5M annually in support costs across five teams with competing priorities
  - Became expert through data: listened to call transcripts, read chat/emails, analyzed app ratings, built pivot charts and SQL queries
  - Framed narrative around company priorities so all teams could see themselves in the solution
  - Made stakeholders co-authors, facilitated hard conversations upfront

### AI and Automation
- Built OpenAI API integration directly with Jira at Attentive — cut ticket creation time by 40%
- Philosophy: AI removes low-value manual work while preserving human judgment for critical decisions
- At PayPal: brought support reps along as co-authors in AI implementation, focused on freeing reps for complex work

### Case Study Response
- Structured "diagnose, align, improve" methodology
- Comprehensive diagnostic: listening sessions across BenOps, CX, Product, Engineering
- Co-design approach with actual users for intake, prioritization, cross-functional visibility
- Success metrics: fewer escalations, faster decisions, better alignment, stronger customer outcomes
- Automation strategy: humans update in single location, automated rollup eliminates manual reconciliation
- Gap: jumped directly into framework without asking clarifying questions about current state
