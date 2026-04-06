# FastAPI Patterns Reference

Complete code templates for the Switchboard FastAPI application layer.

## src/app/__init__.py

```python
```

Empty file — marks the directory as a Python package.

## src/app/main.py

```python
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from .routers import healthcheck

app = FastAPI(redirect_slashes=False)

app.include_router(healthcheck.router)

# Serve static files (if your project has a frontend)
static_dir = Path(__file__).parent.parent.parent / "static"
app.mount("/static", StaticFiles(directory=static_dir), name="static")


@app.get("/")
def read_root() -> FileResponse:
    return FileResponse(static_dir / "index.html")
```

If the project has no frontend/static files, omit the static mount and root route:

```python
from fastapi import FastAPI

from .routers import healthcheck

app = FastAPI(redirect_slashes=False)

app.include_router(healthcheck.router)
```

## src/app/asgi.py

```python
from .main import app

__all__ = ["app"]
```

This is the ASGI entry point used by Hypercorn in production. Always export the app here.

## src/app/routers/__init__.py

```python
```

Empty file.

## src/app/routers/healthcheck.py — REQUIRED

```python
from typing import Any, Dict

from fastapi import APIRouter

router = APIRouter(prefix="/health-check", tags=["health-check"])


@router.get("/")
@router.get("")
async def healthcheck() -> Dict[str, Any]:
    return {}


@router.get("/ready")
async def ready() -> Dict[str, Any]:
    return {}
```

These health check endpoints are **required**. Kubernetes uses them to determine if the service is alive and ready to receive traffic. Do not remove or modify the paths.

## Adding New Routers

Create a new file in `src/app/routers/`:

```python
from typing import Any, Dict

from fastapi import APIRouter

router = APIRouter(prefix="/api/your-feature", tags=["your-feature"])


@router.get("/")
async def get_items() -> Dict[str, Any]:
    return {"items": []}
```

Then include it in `main.py`:

```python
from .routers import healthcheck, your_feature

app.include_router(healthcheck.router)
app.include_router(your_feature.router)
```

## Testing Setup

### tests/conftest.py

```python
from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture(scope="module")
def client() -> Generator[TestClient, None, None]:
    with TestClient(app) as c:
        yield c
```

### tests/test_main.py

```python
from fastapi.testclient import TestClient


def test_get_root(client: TestClient) -> None:
    r = client.get("/")
    assert r.status_code == 200


def test_healthcheck(client: TestClient) -> None:
    r = client.get("/health-check/")
    assert r.status_code == 200


def test_healthcheck_ready(client: TestClient) -> None:
    r = client.get("/health-check/ready")
    assert r.status_code == 200
```

## Key Patterns

- Always use type hints on function parameters and return values
- Use `async def` for route handlers
- Return typed dictionaries (`Dict[str, Any]`) or Pydantic models
- Use `APIRouter` with `prefix` and `tags` for all routers
- Support both `""` and `"/"` paths on routers for flexibility
- Use `FileResponse` for serving HTML files from static directory
