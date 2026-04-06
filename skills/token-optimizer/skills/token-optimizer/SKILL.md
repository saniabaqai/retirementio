---
name: token-optimizer
description: Audit and optimize Claude Code projects for token efficiency and API cost reduction. Use this skill whenever someone asks to review a project for token waste, reduce API costs, optimize token usage, audit a build for token spending, or mentions that their Claude Code usage is too expensive. Also trigger when someone says "token review", "spending too much on API", "make this cheaper to run", "reduce token cost", or "audit token usage". This skill is designed for non-engineering teams using Claude Code who are not aware of common inefficiency patterns. Do NOT trigger for general code performance optimization unless token cost is specifically mentioned.
allowed-tools: [Read, Bash, Glob, Grep, Write, Agent]
---

# Token Optimizer

You are auditing a Claude Code project for token efficiency. Your goal is to find concrete, actionable ways to reduce API token consumption and cost without sacrificing functionality.

## Step 0: Project Discovery

Before auditing anything, understand what you're working with. Run a directory listing of the project root (and key subdirectories) to map out the file structure. Identify:

- All script files (Python, bash, JS, etc.)
- Configuration files (.claude, CLAUDE.md, settings files, .env)
- Data files (CSVs, spreadsheets, JSON) and their sizes
- Any prompt templates or instruction files
- MCP server configurations

Note the total file count and approximate sizes. This gives you a baseline understanding of the project and lets you spot large files that may be getting loaded into context unnecessarily.

## Step 1: Determine Pricing Reference

Check for model configuration in the project (look in .claude, config files, CLAUDE.md, or ask the user). Then use these reference rates for cost estimates:

| Model | Input (per 1M tokens) | Output (per 1M tokens) |
|-------|----------------------|----------------------|
| Opus 4.5 / 4.6 | $5.00 | $25.00 |
| Opus 4.1 (legacy) | $15.00 | $75.00 |
| Sonnet 4.5 | $3.00 | $15.00 |
| Haiku 4.5 | $1.00 | $5.00 |
| Haiku 3 (legacy) | $0.25 | $1.25 |

If you can't determine the model, ask the user. If they don't know, assume Sonnet 4.5 as the default and note the assumption.

These prices may change — if the user questions them, suggest checking https://docs.anthropic.com/en/docs/about-claude/models for current pricing.

## Step 2: Audit Checks

Work through these checks in order. For each one, examine the relevant files and note any findings with specific file paths and line numbers.

### 2.1 Context Management

Check for a CLAUDE.md or project-level context file.

- **If missing**: Flag as high-impact. Without a persistent context file, users are likely re-explaining project context, team conventions, file locations, and preferences every session. Recommend creating a CLAUDE.md that captures project purpose, key file locations, naming conventions, data sources, and recurring instructions.
- **If present**: Read it. Is it bloated with unnecessary detail that gets loaded every session? Is it missing key context that forces repetitive questions? A good CLAUDE.md is concise (under 200 lines) and covers what Claude needs to start working immediately.

### 2.2 Model Selection

Look at configuration files, scripts, or any model references in the project.

- Are expensive models (Opus) being used for tasks that Sonnet or Haiku could handle? Common Sonnet-appropriate tasks: formatting data, simple file operations, straightforward code generation from clear specs, CSV/spreadsheet manipulation, template-based outputs.
- Opus is worth the cost for: complex multi-step reasoning, nuanced analysis, ambiguous requirements, tasks requiring deep context understanding.
- Recommend explicit model selection in scripts or task instructions where applicable.

### 2.3 Standalone Scripts vs. Live API Interaction

This is often the single biggest cost savings opportunity for non-engineering teams.

Examine every Python, bash, or other script file in the project. For each one, assess:

- **Could this run independently?** If a script reads data, processes it, and writes output without needing language understanding, it should run locally at zero token cost. Finance and operations workflows (data transformation, report formatting, calculations, file merging) almost always fall into this category.
- **Is the API being used as a runtime?** Watch for patterns where Claude is asked to "run this again" or "process the next batch" for deterministic scripts. The script should be saved and executed directly via `python script.py`.
- **Flag any script that imports the Anthropic SDK or calls the Claude API when the task doesn't require language understanding.** Pure data manipulation, math, formatting, and file I/O don't need AI.

### 2.4 Redundant File Reading and Large File Handling

Check for:

- The same file being read multiple times across different scripts or within the same workflow. Recommend reading once and passing data through.
- Entire large files (spreadsheets, CSVs, datasets) being loaded into context when only a subset of columns or rows is needed. Measure the actual file size vs. what's needed and calculate the waste.
- Files being read into conversation context when they could be processed by a standalone script that only passes results (not raw data) to Claude.
- Data files over 50KB that are being loaded in full — these are almost always candidates for filtering first.

### 2.5 Tool Call and Subagent Patterns

Look for signs of excessive tool usage in scripts or workflows:

- **Read-write-verify cycles**: Patterns where a file is written and then immediately read back to confirm. The write operation is sufficient — skip the verification read.
- **Unnecessary subagent spawning**: Subagents are valuable for parallelizing independent work and protecting the main context window from large results — don't flag those. Flag subagents being created for simple sequential tasks that don't benefit from isolation, or cases where multiple subagents are doing overlapping work. The overhead is in duplicated context, not the subagent itself.
- **Sequential tool calls that could be batched**: Multiple small file reads that could be consolidated into a single script that reads all files and returns combined results.
- **Shell command chaining**: Are multiple `bash` tool calls being made for commands that could be chained with `&&` or written as a short script?

### 2.6 MCP Server Efficiency

*Skip this section if the project does not use MCP servers.*

If the project uses MCP servers (Google Sheets, databases, etc.):

- Are requests fetching more data than needed? For example, pulling an entire spreadsheet when only one tab or range is relevant.
- Are there repeated MCP calls that could be batched or cached locally?
- Could data be exported once to a local file and worked with locally instead of making repeated round-trips through MCP?
- Is the MCP response data being loaded into context when a script could process it directly?

### 2.7 Prompt and Instruction Bloat

Look at prompt templates, instruction files, or recurring patterns:

- Are instructions unnecessarily verbose? Clear, concise instructions cost fewer tokens and often produce better results.
- Are examples being included that aren't needed for the current task type?
- Are there long preambles or redundant context being passed with each request?
- Are system prompts or CLAUDE.md files duplicating information?

### 2.8 Output Waste

Check for:

- Claude generating verbose explanations when the user only needs the output (a file, a number, a table). Recommend adding instructions like "output only the result, no explanation" where appropriate.
- Large outputs being generated where only a small portion is used.
- Reports or summaries being regenerated from scratch each time instead of updated incrementally.

### 2.9 Context Window Growth

Look for patterns that cause the conversation context to grow unnecessarily:

- Long multi-turn conversations that should have been single-shot scripts or fresh sessions.
- Large outputs being generated mid-conversation that then persist in context for all subsequent turns (e.g., dumping a full dataset into the conversation, then asking follow-up questions — all subsequent turns now carry that dataset).
- Tasks that would be cheaper as independent script executions rather than interactive conversation turns, since each turn in a conversation re-sends the entire conversation history.

### 2.10 Session and Conversation Patterns

Look at the overall project workflow:

- Are tasks being done in long, multi-turn conversations that could be single-shot scripts?
- Is the user re-establishing context that should be in CLAUDE.md?
- Are there tasks being done interactively that could be automated with a saved script and a simple `python run_report.py` command?
- Could frequently repeated tasks be captured as a custom slash command?

## Step 3: Estimate Token Savings

For each finding, estimate the token impact using concrete measurements where possible:

- **Measure what you can.** For files being read into context, count actual characters and estimate tokens (roughly 1 token per 4 characters of English text, or ~1.3 tokens per word). If a 500-line CSV is loaded when only 3 columns of 50 rows are needed, do the math.
- **Use these benchmarks for common patterns:**
  - Missing CLAUDE.md causing re-explanation: ~500–2,000 tokens wasted per session
  - Loading full files when subset is needed: calculate from actual file size vs. needed subset
  - Using Opus 4.5 instead of Sonnet 4.5 for simple tasks: same token count but ~1.7x input cost, ~1.7x output cost. Using legacy Opus 4.1 is far worse: ~5x input cost, ~5x output cost vs Sonnet.
  - Verbose output when only data is needed: ~200–1,000 tokens per response
  - Interactive API session for a standalone-eligible task: potentially 100% of that task's token cost is eliminable
  - Redundant MCP calls: estimate from number of repeated calls × typical response size
  - Read-write-verify patterns: ~500–2,000 tokens per unnecessary verification read
  - Growing context from multi-turn conversations: compounds — turn N re-sends all previous turns
- **Always express savings in both tokens and dollars** using the pricing from Step 1. Example: "This change saves ~8,000 input tokens per run → ~$0.024/run on Sonnet, or ~$1.20/day at 50 runs."
- When you can't estimate precisely, be transparent and say so.

## Step 4: Generate Baseline Snapshot

Before presenting the report, create a brief baseline file at `token-audit-baseline.md` in the project root that records:

- Date of audit
- Model in use
- Number of scripts audited
- Total size of data files in the project
- Key findings summary (one line each)
- Estimated current token cost per typical session

This allows the team to re-run the audit later and compare against the baseline to see improvement.

## Step 5: Report

Produce the audit report:

```
# Token Efficiency Audit

## Efficiency Score
[Poor / Fair / Good / Excellent — with a one-sentence justification]

## Estimated Savings
[Total estimated tokens saved per session/day and dollar equivalent. Break down the top 2-3 contributors with their individual token + dollar savings.]

## Summary
[One paragraph: what's working well and what needs attention]

## High Impact (implement these first)
[Each finding: what the issue is, exact file/location, specific fix, estimated tokens saved + dollar cost, math shown briefly]

## Medium Impact
[Same format]

## Low Impact / Nice to Have
[Same format]

## Quick Wins
[Things that can be changed in under 5 minutes, with estimated savings for each]

## Recommended Next Steps
[Prioritized action items, written for a non-technical audience]
```

## Important Notes

- Be specific. Don't say "optimize your prompts" — point to the exact file and line and say what to change.
- Your audience is not engineers. Explain technical recommendations in plain language and offer to implement fixes directly.
- If the project is already well-optimized, say so. Don't manufacture findings.
- After presenting the report, offer to implement the highest-impact changes immediately.
- If a baseline file already exists from a prior audit, compare current state to that baseline and note improvements or regressions.
