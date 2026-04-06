---
name: switchboard-host
description: >
  Step-by-step walkthrough for hosting an app on Gusto's Switchboard platform.
  Use when the user wants to host, deploy, or publish their app, dashboard, or
  tool on Switchboard. Use when the user says "get this live", "share this with
  the team", "deploy this", or "host this". Triggers on: "host on Switchboard",
  "deploy to Switchboard", "get this hosted", "make this live".
allowed-tools: [Read, Write, Edit, Bash, Glob, Grep]
---

# Host on Switchboard

Walk the user through each step below **one at a time**. Confirm completion of each step before moving to the next. Do not skip steps.

## Step 1: GitHub SSH Setup

Ask the user:
> "Is GitHub connected to your computer with SSH? Can you push to Gusto repos from your terminal?"

- If **yes**: Move to Step 2.
- If **no** or **unsure**: Direct them here and wait for confirmation:
  > "You'll need GitHub Enterprise access and SSH set up. Follow this guide to get connected: https://gustohq.atlassian.net/wiki/spaces/ED/pages/298582961/GitHub+Access+SSH+Setup
  >
  > Let me know once you're set up."

Do not proceed until the user confirms.

## Step 2: Switchboard Access

Ask the user:
> "Can you access Switchboard? Try opening it from Okta — search for 'Switchboard'."

- If **yes**: Move to Step 3.
- If **no access at all**: "Request access through GeekBot. Let me know once you have it."
- If **they see an error after logging in**: They need to be added to the org catalog. Direct them:
  > "You need to be added to the org catalog. Either:
  > 1. Reach out in **#switchboard-help** on Slack, or
  > 2. Follow this guide to add yourself: https://docs.google.com/document/d/1G5Vys5gpLS3fej8MDdDEhfEfHAj2FCVwB2PFbkAqKlM/edit?tab=t.0#heading=h.2d2n0ace7pqc
  >
  > Let me know once you can see the Switchboard homepage."

Do not proceed until the user confirms.

## Step 3: Create Your Project in Switchboard

Walk the user through:
> "Now let's create your project in Switchboard:
> 1. Go to Switchboard (from Okta)
> 2. Click **'Create'** in the left navigation bar
> 3. Scroll down to **'Python Backend Experimental'** and select it
> 4. Give it a name — this will be your GitHub repo name AND the first part of your URL
>
> For example, if you name it `my-dashboard`, your live URL will be: `https://my-dashboard.poc.staging.zp-int.com/`
>
> Once it's created, paste the GitHub repo URL here (e.g., `https://github.com/Gusto/my-dashboard`)."

Wait for the user to provide the GitHub repo URL.

## Step 4: Push Your Code

### 4a: Security Check — CRITICAL

Before pushing ANY code, scan the project for secrets:
- Search for hardcoded API keys, tokens, passwords, or credentials
- Check for `.env` files or any files containing sensitive values
- Look for database connection strings with embedded credentials

If ANY secrets or API keys are found:
> "**STOP — I found sensitive credentials in your code.** These must NEVER be pushed to GitHub.
>
> Remove all secrets from the code and reach out in **#platform-orchestration** on Slack — they'll walk you through getting secrets configured securely on the AWS backend.
>
> Let me know once you've talked to them and I'll continue."

Do not proceed until secrets are resolved.

### 4b: Clone and Push

1. Clone the repo the user created in Switchboard — it comes pre-loaded with the full project scaffold (Dockerfile, CI/CD, Helm charts, etc.)
2. Copy the user's application code into the existing scaffold structure — place code in `src/app/`, tests in `tests/`, static files in `static/`
3. Add any project-specific dependencies to `pyproject.toml` and run `uv lock`
4. Ensure health check endpoints at `/health-check/` and `/health-check/ready` are not removed — Kubernetes needs them
5. Update `AGENTS.md` and `README.md` with project-specific details
6. Do NOT modify auto-generated files: `.buildkite/`, `_gusto/`, `helm/`, `catalog-info.yaml`, `deployment.yml`
7. Run `uv run pytest`, `uv run mypy src`, `uv run ruff check src`, and `uv run ruff format src` before pushing
8. Push to the `main` branch

## Step 5: Post-Deploy — What to Expect

After pushing, tell the user:

> "Your code is pushed! Here's what happens next:
>
> **Deployment takes 10-15 minutes.** Don't worry if it's not live immediately.
>
> **Your live URL will be:**
> `https://{project-name}.poc.staging.zp-int.com/`
>
> **Track your deployment in two places:**
> 1. **Buildkite** — `https://buildkite.com/gusto/{project-name}` (if you don't have access, request it through GeekBot)
> 2. **Switchboard** — Go to your service → click the **'Deployments'** tab
>
> **Future updates** also take 10-15 minutes to go live after pushing to main. You can always track progress in Buildkite and Switchboard.
>
> **If the build fails:** Rerun the failed steps in Buildkite. If it keeps failing, reach out in **#platform-orchestration**.
>
> **If the build succeeds but deployment doesn't appear:** Go to your service in Switchboard → **'Commits'** tab → manually trigger a deployment to staging."
