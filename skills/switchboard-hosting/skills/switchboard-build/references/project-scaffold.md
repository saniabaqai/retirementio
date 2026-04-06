# Switchboard Project Scaffold Reference

Complete file templates for a Switchboard Python Backend Experimental project. Replace `{project-name}` with the actual project name throughout.

## AGENTS.md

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

## README.md Template

```markdown
# {project-name}

![Status: Experimental](https://img.shields.io/badge/status-experimental-orange)
![Prototype Only](https://img.shields.io/badge/prototype-only-lightgrey)
![Prod Use Prohibited](https://img.shields.io/badge/prod-use%20prohibited-red)

## Development

> ### Warning — Experimental Only — Not for Production
> **Status:** Experimental. **Support:** No official support.
> **Purpose:** Staging prototypes and internal demos only.
> **Not allowed:** Customer-facing use; integration with ZP/HI or other production systems; promotion to production.
> **Lifecycle:** May be removed from Switchboard at any time.
> **Limitations:** Database creation is not currently supported.
> **Feedback:** Post in #platform-orchestration and/or open an issue in this repo.

For local development, you will need [uv](https://docs.astral.sh/uv/)
installed. It is recommended to install it via Homebrew with
`brew install uv`.

Run the server (using `fastapi dev`):
```sh
bin/dev
```

Run the tests:
```sh
bin/test
```

Run the linters:
```
bin/lint
```

Run the formatters:
```
bin/format
```

If you need to run arbitrary Python, prefixing with `uv run` will ensure
dependencies are kept in sync with the environment.

Run inside of a Docker container locally:
```sh
docker compose up --build
```

## Build

Builds will be triggered when you push or merge changes to the `main` branch.

You can find builds in Buildkite: https://buildkite.com/gusto/{project-name}

## Deploy

After a successful build, your service will be deployed to the staging environment.

You can find deployments under the "Deployments" tab for your service in Switchboard: https://switchboard.zp-int.com/catalog/default/component/{project-name}/deployment

You can access your service in staging at the following URL: https://{project-name}.poc.staging.zp-int.com/
```

## compose.yaml

```yaml
services:
  app:
    build: .
    ports:
      - 8000:80
```

## bin/dev

```bash
#!/usr/bin/env bash
exec uv run -- fastapi dev src/app/main.py
```

## bin/test

```bash
#!/usr/bin/env bash
set -ex
uv run coverage run --source="app" -m pytest
uv run coverage report --show-missing
uv run coverage html --title "${@-coverage}"
```

## bin/lint

```bash
#!/usr/bin/env bash
set -ex
uv run mypy src
uv run ruff check src
uv run ruff format src --check
```

## bin/format

```bash
#!/usr/bin/env bash
set -ex
uv run ruff check src tests --fix
uv run ruff format src tests
```

All bin/ scripts must be made executable: `chmod +x bin/*`
