"""
Minimal FastAPI application for TruthTrace (Step 2).

Run from the backend/ directory:
    uvicorn app.main:app --reload
"""
import logging

from fastapi import FastAPI
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError

from app.api.routes import router as api_router
from app.services.db import DATABASE_URL, check_database

logger = logging.getLogger("truthtrace.health")

app = FastAPI(title="TruthTrace API", version="0.2.0")

app.include_router(api_router)


@app.get("/health")
def health() -> JSONResponse:
    """Report API and MySQL status. Runs SELECT 1 on every call."""
    try:
        database_ok = check_database()
    except SQLAlchemyError:
        # Full error goes to the log only, so credentials and hosts are not exposed.
        logger.exception("Health check failed: could not reach MySQL at %s", _safe_target())
        database_ok = False

    if database_ok:
        return JSONResponse(
            status_code=200,
            content={"status": "ok", "database": "connected", "query": "SELECT 1"},
        )
    return JSONResponse(
        status_code=503,
        content={"status": "error", "database": "unreachable", "query": "SELECT 1"},
    )


def _safe_target() -> str:
    """Return the database host and name without the username or password."""
    host_part = DATABASE_URL.split("@", 1)[-1]
    return host_part
