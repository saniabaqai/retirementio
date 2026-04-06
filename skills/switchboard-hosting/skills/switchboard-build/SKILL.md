---
name: switchboard-build
description: >
  Switchboard Python Backend project conventions for Claude Code. Use when
  building a new app, dashboard, or tool that will be hosted on Gusto's
  Switchboard platform. Use when starting a Python backend project for Gusto
  internal use. Triggers on: "build for Switchboard", "new Switchboard project",
  "internal dashboard", "Python backend".
allowed-tools: [Read, Write, Edit, Bash, Glob, Grep]
---

# Switchboard Build Conventions

When you create a project in Switchboard using the "Python Backend Experimental" template, it generates a GitHub repo pre-loaded with the full project scaffold — Dockerfile, CI/CD pipeline, Helm charts, Kubernetes config, and more. **Do not modify or recreate these auto-generated files.**

Your job is to write your application code within this existing structure. Follow these conventions exactly.

## Project Structure

Switchboard generates this full layout. The files you will primarily work in are marked with `<< YOUR CODE`:

```
{project-name}/
├── .buildkite/                # AUTO-GENERATED — do not modify
│   ├── docker/
│   │   └── compose.yml
│   ├── pipelines/
│   │   └── {project-name}/
│   │       └── pipeline.rb
│   └── pipeline.yml
├── _gusto/                    # AUTO-GENERATED — do not modify
│   └── dart/
│       ├── deployment.yaml
│       ├── kubernetes.yaml
│       └── udp.yaml
├── helm/                      # AUTO-GENERATED — do not modify
│   └── {project-name}/
│       ├── values.yaml
│       └── values/
│           ├── staging.yaml
│           └── production.yaml
├── src/                       # << YOUR CODE
│   └── app/
│       ├── __init__.py
│       ├── main.py            # FastAPI app definition
│       ├── asgi.py            # ASGI entry point
│       └── routers/
│           └── healthcheck.py # Required — do not remove
├── tests/                     # << YOUR CODE
│   ├── conftest.py            # Shared fixtures (TestClient)
│   └── test_main.py           # Tests
├── static/                    # << YOUR CODE (if needed)
│   ├── index.html
│   ├── app.js
│   └── styles.css
├── bin/                       # Pre-generated scripts
│   ├── dev                    # Run dev server
│   ├── test                   # Run tests with coverage
│   ├── lint                   # Run type checker + linter
│   └── format                 # Auto-format code
├── .gitignore
├── AGENTS.md                  # << UPDATE with your project's instructions
├── README.md                  # << UPDATE with your project's info
├── catalog-info.yaml          # AUTO-GENERATED — Backstage service catalog
├── deployment.yml             # AUTO-GENERATED — DART config
├── Dockerfile
├── compose.yaml
├── pyproject.toml             # << ADD your dependencies here
└── uv.lock
```

Load `references/project-scaffold.md` for reference contents of config files (AGENTS.md, README.md template, bin/ scripts) and `references/tooling.md` for pyproject.toml and Dockerfile details.

## FastAPI Application Setup

Load `references/fastapi-patterns.md` for complete code templates.

Key rules:
- App defined in `src/app/main.py` with `redirect_slashes=False`
- ASGI entry point in `src/app/asgi.py` exports the app
- Routers go in `src/app/routers/` as separate modules, included via `app.include_router()`
- Health check endpoints at `/health-check/` and `/health-check/ready` are **required** — Kubernetes uses them
- Static files mounted via `app.mount("/static", StaticFiles(directory=static_dir), name="static")`
- Type hints on every function parameter and return value

## Tooling & Dependencies

Load `references/tooling.md` for pyproject.toml template, Dockerfile, and script contents.

Key rules:
- **uv** is the package manager — not pip, not poetry
- Python **3.14+** required
- Dependencies: `fastapi[standard]` + `hypercorn`
- Dev dependencies: `coverage`, `mypy`, `pytest`, `ruff`
- `uv.lock` must be committed to git
- mypy runs in **strict** mode
- ruff handles both linting and formatting (replaces black, isort, flake8)

## Commands

| Task | Command |
|------|---------|
| Run dev server | `bin/dev` or `uv run -- fastapi dev src/app/main.py` |
| Run tests | `bin/test` or `uv run pytest` |
| Type check | `uv run mypy src` |
| Lint | `uv run ruff check src` |
| Format | `uv run ruff format src` |
| Run in Docker | `docker compose up --build` |

## Security — CRITICAL

- **NEVER** hardcode secrets, API keys, or tokens in code
- **NEVER** commit `.env` files or any file containing credentials
- Use environment variables for all secrets
- If the project needs external secrets or API keys: tell the user to reach out in **#platform-orchestration** to get them configured securely on the AWS backend
- Always add `.env` and any credential files to `.gitignore`

## Frontend Pattern

When building a UI:
- Use vanilla HTML + JavaScript — no frameworks required
- Serve via FastAPI static file mounting
- Gusto brand colors: Coral `#F45D48`, Teal `#0A8080`
- Use Proxima Nova font family
- Mobile-responsive layouts with CSS grid

## AGENTS.md

Every project must include an AGENTS.md with these sections:

```markdown
# Instructions for Agents

## Testing instructions
- Run `uv run pytest` to run all of the py.test tests.
- Fix any test errors until the whole suite is green.
- Run `uv run mypy src` to run the type checker.
- Fix any type errors.
- Run `uv run ruff check src` to run the linter.
- Fix any lint errors.
- Run `uv run ruff format src` to run the formatter.

## PR instructions
- Always run `uv run ruff check src`, `uv run ruff format src`, `uv run mypy src`, and `uv run pytest` before committing.
```
