# Glossary

Technical terms explained in plain language.

---

## Git & GitHub

**Repository (repo)** — A folder that Git tracks. Contains your code, skills, and history of changes.

**Clone** — Download a copy of a repo to your computer. Like "Save As" for an entire project.

**Commit** — Save a snapshot of your changes. Like hitting "Save" but with a note about what you changed.

**Push** — Upload your commits to GitHub so others can see them.

**Pull** — Download the latest changes from GitHub to your computer.

**Branch** — A separate version of the code. Like making a copy to experiment on without affecting the original.

**Main (or master)** — The primary branch. The "official" version of the code.

**Remote** — The GitHub server where your repo lives online. "Origin" is the default name.

**Fork** — Your own copy of someone else's repo. Changes to your fork don't affect the original.

---

## Files & Configuration

**.env file** — A file that stores secrets (API keys, passwords). Never committed to GitHub.

**.gitignore** — A list of files Git should ignore. Keeps secrets and data out of GitHub.

**API key** — A password that lets code access a service (like Slack, Google, etc.).

**Environment variable** — A value stored outside your code, usually in `.env`. Keeps secrets out of code.

---

## Claude Code

**Skill** — A reusable prompt/workflow that Claude can run. Invoked with `/skill-name`.

**MCP (Model Context Protocol)** — How Claude connects to external services (Google Drive, Slack, etc.).

**Hook** — Code that runs automatically when something happens (like before a commit).

**Token** — A unit of text for AI models. More tokens = more cost.

**Context window** — How much text Claude can "see" at once. Has limits.

---

## Data & Storage

**Three-bucket rule** — Code goes to GitHub, data goes to Google Drive, secrets go to `.env`.

**Google Drive folder ID** — The unique identifier in a Drive URL. The part after `/folders/`.

---

## Still confused?

Ask in `#io-claude-help` — no question is too basic!
