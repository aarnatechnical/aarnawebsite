from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from app.config import settings

Base = declarative_base()

_engine = None
_SessionLocal = None


def get_engine():
    global _engine
    if _engine is None:
        db_url = settings.resolved_database_url
        if db_url.startswith("sqlite"):
            raise RuntimeError(
                "SQLite URLs are disabled. Set DATABASE_URL to your PostgreSQL database."
            )
        _engine = create_engine(db_url, pool_pre_ping=True)
    return _engine


def get_session_local():
    global _SessionLocal
    if _SessionLocal is None:
        _SessionLocal = sessionmaker(
            autocommit=False, autoflush=False, bind=get_engine()
        )
    return _SessionLocal


# Backward-compatible helpers for existing callers
def SessionLocal():
    return get_session_local()()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
