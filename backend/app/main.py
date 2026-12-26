from contextlib import asynccontextmanager
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
import socketio

from app.config import settings
from app.database import Base, SessionLocal, get_engine
import app.models  # Ensure all SQLAlchemy models are registered
from app.routes.admin import router as admin_router
from app.routes.contact import router as contact_router
from app.routes.ishanya import router as ishanya_router
from app.routes.player import router as player_router
from app.routes.recruitment import router as recruitment_router
from app.services.auth import seed_super_admin
from app.socketio_app import sio


def _run_migrations(engine):
    statements = [
        "ALTER TABLE registration ALTER COLUMN year DROP NOT NULL",
        "ALTER TABLE ishanya_team ADD COLUMN IF NOT EXISTS event_id VARCHAR(80) NOT NULL DEFAULT 'ishanya'",
        "ALTER TABLE ishanya_team ADD COLUMN IF NOT EXISTS event_title VARCHAR(160)",
        "ALTER TABLE ishanya_team ADD COLUMN IF NOT EXISTS event_date VARCHAR(120)",
        "ALTER TABLE ishanya_team ADD COLUMN IF NOT EXISTS event_time VARCHAR(120)",
        "ALTER TABLE ishanya_team ADD COLUMN IF NOT EXISTS event_venue VARCHAR(200)",
        "ALTER TABLE ishanya_team ADD COLUMN IF NOT EXISTS whatsapp_link VARCHAR(300)",
        "ALTER TABLE ishanya_team ADD COLUMN IF NOT EXISTS team_size INTEGER NOT NULL DEFAULT 3",
        "ALTER TABLE ishanya_team ADD COLUMN IF NOT EXISTS leader_year VARCHAR(10)",
        "ALTER TABLE ishanya_member ADD COLUMN IF NOT EXISTS year VARCHAR(10)",
        "DROP INDEX IF EXISTS uq_ishanya_team_name",
        "DROP INDEX IF EXISTS uq_ishanya_team_utr",
        "CREATE UNIQUE INDEX IF NOT EXISTS uq_event_team_name ON ishanya_team (event_id, LOWER(team_name)) WHERE status != 'deleted'",
        "CREATE UNIQUE INDEX IF NOT EXISTS uq_event_team_utr ON ishanya_team (event_id, LOWER(utr_number)) WHERE utr_number IS NOT NULL AND utr_number != '' AND status != 'deleted'",
    ]
    with engine.connect() as conn:
        for sql in statements:
            try:
                conn.execute(text(sql))
                conn.commit()
            except Exception:
                conn.rollback()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    engine = get_engine()
    Base.metadata.create_all(bind=engine)
    _run_migrations(engine)
    with SessionLocal() as db_session:
        seed_super_admin(db_session)
    yield


app = FastAPI(
    title="AARNA Website & Event Registration API",
    lifespan=lifespan,
)

app.add_middleware(GZipMiddleware, minimum_size=256)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API Routers
app.include_router(contact_router, tags=["Contact & Inbox"])
app.include_router(player_router, prefix="/api/games", tags=["Flipcard Player"])
app.include_router(player_router, prefix="/api/game", tags=["Flipcard Player (Legacy)"])
app.include_router(player_router, prefix="/api", tags=["Flipcard Player (Root Alias)"])
app.include_router(admin_router, prefix="/api/admin", tags=["Flipcard Admin"])
app.include_router(recruitment_router, tags=["Recruitment & Portal Admin"])
app.include_router(ishanya_router, prefix="/api/ishanya", tags=["Event Registrations"])

# Mount Socket.IO app
app.mount("/socket.io", socketio.ASGIApp(sio))

# Mount Frontend Static Files (if present)
frontend_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend")
if os.path.exists(frontend_path):
    class CustomStaticFiles(StaticFiles):
        def is_not_modified(self, response_headers, req_headers) -> bool:
            response_headers["Cache-Control"] = "max-age=3600"
            return super().is_not_modified(response_headers, req_headers)

    app.mount("/games", CustomStaticFiles(directory=frontend_path, html=True), name="games_frontend")
    app.mount("/flipcard", CustomStaticFiles(directory=frontend_path, html=True), name="flipcard_frontend")
    app.mount("/", CustomStaticFiles(directory=frontend_path, html=True), name="frontend")
