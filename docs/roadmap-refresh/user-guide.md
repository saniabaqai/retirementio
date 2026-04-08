# Roadmap Refresh User Guide

A non-technical guide to using the roadmap refresh tools.

## What Are These Tools?

We've built some automation to make the quarterly roadmap refresh easier:

| Tool | What It Does | When to Use It |
|------|-------------|----------------|
| **Roadmap Transcriber** | Takes your planning doc and fills in the Notion template for you | When you have a planning doc ready to submit |
| **Dependency Mapper** | Looks at your initiatives and flags which other teams you might need | After entering initiatives, before finalizing |
| **Roadmap Explorer** | Search and filter the roadmap | Anytime you want to find information |

## Using the Roadmap Transcriber

### Step 1: Have Your Planning Doc Ready

Your planning doc can be in any format — Google Doc, Slides, Notion page, etc. It just needs to contain the information we need:
- Your top initiatives for the next 6 months
- Who's responsible (DRIs)
- Rough timelines
- Any dependencies on other teams
- Key assumptions and risks

### Step 2: Run the Transcriber

In Claude Code, type:
```
/roadmap-transcriber
```

Claude will ask you for:
1. The URL of your planning doc
2. Your team name
3. The planning period (e.g., "H1 FY27")

### Step 3: Review the Results

The transcriber will populate your team's planning page in Notion. Review it to:
- Make sure initiatives transferred correctly
- Fill in any fields the transcriber couldn't determine
- Add any missing details

## Using the Dependency Mapper

### When to Use It

After you've entered your initiatives, run the dependency mapper to catch dependencies you might have missed.

### How to Run It

```
/dependency-mapper
```

Claude will ask:
1. Which team to analyze (or "all" for everyone)
2. Whether to just suggest dependencies or automatically create them

**Tip:** Start with "suggest" mode to review before creating records.

### Understanding the Results

The mapper will show you a table like:

| Initiative | Detected Domain | Suggested Dependency | Confidence |
|------------|-----------------|---------------------|------------|
| Launch Instant Pay | Payments | Money team | High |
| New Hire Checklist | Onboarding | Hiring & Onboarding | Medium |

- **High confidence** — Very likely a real dependency
- **Medium confidence** — Probably real, worth checking
- **Low confidence** — Might be a false positive

## Using the Roadmap Explorer

*(Coming soon)*

This will be a web interface where you can:
- Search for initiatives by keyword
- Filter by team, quarter, or status
- See what's releasing soon
- View dependency relationships

## Getting Help

Slack: `#io-claude-help`

## FAQ

**Q: What if the transcriber gets something wrong?**
A: Just edit the Notion page directly. The transcriber is a starting point, not the final word.

**Q: Can I run the transcriber again on the same team?**
A: Yes, but it might create duplicate entries. Best to run it once and then edit directly.

**Q: What if my team isn't in the list?**
A: Let us know in #io-claude-help and we'll add it to the team registry.

**Q: How do I update the domain ownership data?**
A: The file is in GitHub at `projects/roadmap-refresh/data/domain-ownership.json`. Ask in #io-claude-help if you need to update it.
