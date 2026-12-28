"""
Database engine, session factory, and connectivity helper for TruthTrace.

The URL is read from backend/.env (via python-dotenv) or from the
DATABASE_URL environment variable. If neither is set, the local XAMPP
default is used.
"""
import os
from collections.abc import Iterator
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.engine import Engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

# backend/app/services/db.py -> parents[2] is backend/
BACKEND_DIR = Path(__file__).resolve().parents[2]
# Existing OS environment variables take precedence over the .env file.
load_dotenv(BACKEND_DIR / ".env")

DEFAULT_DATABASE_URL = "mysql+mysqlconnector://root:@localhost:3306/truthtrace"
DATABASE_URL: str = os.getenv("DATABASE_URL") or DEFAULT_DATABASE_URL

# pool_pre_ping validates pooled connections before use.
# pool_recycle avoids holding connections past MySQL's wait_timeout.
engine: Engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_recycle=3600,
)

SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


class Base(DeclarativeBase):
    """Declarative base shared by all ORM models in app.services.models."""


def get_db() -> Iterator[Session]:
    """FastAPI dependency that yields a session and always closes it."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def check_database() -> bool:
    """
    Run SELECT 1 against MySQL.

    Returns True when the server answers with 1. Connection and driver
    errors are raised as SQLAlchemy exceptions for the caller to handle.
    """
    with engine.connect() as connection:
        result = connection.execute(text("SELECT 1")).scalar()
    return result == 1
