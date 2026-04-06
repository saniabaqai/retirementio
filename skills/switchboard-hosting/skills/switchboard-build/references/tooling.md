# Tooling Reference

Complete configuration templates for Switchboard project tooling.

## pyproject.toml

```toml
[project]
name = "{project-name}"
version = "0.1.0"
requires-python = ">=3.14"
dependencies = [
    "fastapi[standard]>=0.116.1",
    "hypercorn>=0.17.3",
]

[dependency-groups]
dev = [
    "coverage>=7.10.5",
    "mypy>=1.17.1",
    "pytest>=8.4.1",
    "ruff>=0.12.10",
]

[build-system]
requires = ["uv_build>=0.8.13,<0.9.0"]
build-backend = "uv_build"

[tool.uv.build-backend]
module-name = "app"

[tool.mypy]
strict = true
exclude = ["venv", ".venv"]
```

Note: `requires-python = ">=3.14"` and the `python:3.14-slim` Docker images match what Switchboard's Python Backend Experimental template generates. This is what their infrastructure runs — do not downgrade the version.

Add additional dependencies as needed. Always use `>=` version constraints. Run `uv lock` after modifying dependencies to update `uv.lock`.

## Dockerfile

```dockerfile
FROM python:3.14-slim AS base

WORKDIR /app

RUN apt-get update \
    && apt-get upgrade -y openssl libssl3 \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

COPY --from=ghcr.io/astral-sh/uv:0.8.13 /uv /uvx /bin/

COPY uv.lock pyproject.toml ./

FROM base AS ci

RUN uv sync --no-install-project --dev --frozen

FROM base AS builder

RUN uv sync --no-install-project --no-dev --no-editable

COPY . .

RUN uv sync --frozen --no-dev --no-editable

FROM python:3.14-slim AS release

WORKDIR /app

RUN apt-get update \
    && apt-get upgrade -y openssl libssl3 \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/.venv /app/.venv
COPY --from=builder /app /app
COPY --from=builder /bin/uv /bin/uvx /bin/

CMD ["uv", "run", "--", "hypercorn", "app.asgi:app", "--bind", "0.0.0.0:80"]
```

### Build stages:
- **base** — Python 3.14-slim with uv installed, copies lockfile
- **ci** — For CI/CD: installs all deps including dev (tests, linting)
- **builder** — Production build: installs only production deps, copies source
- **release** — Final minimal image: copies built artifacts, runs Hypercorn on port 80

## .gitignore

Ensure these are always in `.gitignore`:

```
.venv/
__pycache__/
*.pyc
.env
.env.*
*.egg-info/
dist/
build/
htmlcov/
.coverage
.mypy_cache/
.pytest_cache/
.ruff_cache/
.DS_Store
.superpowers/
```
