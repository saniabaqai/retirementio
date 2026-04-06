# token-optimizer

Audit and optimize Claude Code projects for token efficiency and API cost reduction.

## What it does

Walks Claude through a structured 5-step audit of any Claude Code project to find concrete token waste and estimate dollar savings. Checks context management, model selection, standalone script opportunities, redundant file reads, tool call patterns, MCP efficiency, prompt bloat, output waste, context window growth, and session patterns. Produces a prioritized report with severity tiers and dollar estimates.

## When to use

Install this skill when you need to:
- Review a project for token waste or API cost
- Reduce spending on Claude API calls
- Audit a build for token efficiency
- Help non-engineering teams use Claude Code more cost-effectively
- Compare token usage over time (creates a baseline snapshot)

## Audit checks

1. Context management (CLAUDE.md presence and quality)
2. Model selection (Opus vs Sonnet vs Haiku)
3. Standalone scripts vs live API interaction
4. Redundant file reading and large file handling
5. Tool call and subagent patterns
6. MCP server efficiency
7. Prompt and instruction bloat
8. Output waste
9. Context window growth
10. Session and conversation patterns

## Author

Greg Mendez
