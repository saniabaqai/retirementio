# Dependency Mapper

A Claude Code skill that reads initiative details and automatically flags which teams might need to be involved based on domain ownership data.

## What It Does

1. Reads initiative details from the Central Roadmap or a planning page
2. Analyzes the description, looking for domain keywords and patterns
3. Looks up domain ownership from `data/domain-ownership.json`
4. Suggests dependencies that should be flagged
5. Optionally populates the dependency tracking database

## Usage

```
/dependency-mapper
```

The skill will prompt you for:
- Which initiatives to analyze (team name, or specific initiative URL)
- Whether to auto-populate dependencies or just suggest them

## How It Works

See `skills/dependency-mapper/references/dependency-patterns.md` for the matching logic.
