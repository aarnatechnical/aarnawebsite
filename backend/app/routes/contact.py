from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.contact import ContactMessage
from app.services.auth import get_current_admin

router = APIRouter()


class ContactMessageCreate(BaseModel):
    name: str
    email: str
    subject: Optional[str] = "Website Inquiry"
    message: str
    source: Optional[str] = "contact"


class ContactMessagePatch(BaseModel):
    is_read: bool


def _serialize(msg: ContactMessage) -> dict:
    return {
        "id": msg.id,
        "name": msg.name,
        "email": msg.email,
        "subject": msg.subject,
        "message": msg.message,
        "source": msg.source,
        "is_read": bool(msg.is_read),
        "created_at": msg.created_at,
    }


@router.get("/api/health")
def health_check():
    return {"ok": True, "service": "aarna-backend"}


@router.post("/api/contact", status_code=201)
def create_contact_message(req: ContactMessageCreate, db: Session = Depends(get_db)):
    name = (req.name or "").strip()
    email = (req.email or "").strip()
    subject = (req.subject or "Website Inquiry").strip() or "Website Inquiry"
    message = (req.message or "").strip()
    source = (req.source or "contact").strip() or "contact"

    if not name or not email or not message:
        raise HTTPException(
            status_code=400, detail="Name, email, and message are required."
        )

    entry = ContactMessage(
        name=name,
        email=email,
        subject=subject,
        message=message,
        source=source,
        is_read=False,
        created_at=datetime.now(timezone.utc).isoformat(),
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return {"ok": True, "id": entry.id, "message": "Message sent successfully."}


@router.get("/api/admin/stats")
def admin_inbox_stats(
    current_admin=Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    total = db.query(func.count(ContactMessage.id)).scalar() or 0
    unread = (
        db.query(func.count(ContactMessage.id))
        .filter(ContactMessage.is_read.is_(False))
        .scalar()
        or 0
    )
    today_prefix = datetime.now(timezone.utc).date().isoformat()
    today = (
        db.query(func.count(ContactMessage.id))
        .filter(ContactMessage.created_at.like(f"{today_prefix}%"))
        .scalar()
        or 0
    )
    return {
        "total_messages": total,
        "unread_messages": unread,
        "read_messages": total - unread,
        "today_messages": today,
    }


@router.get("/api/admin/messages")
def admin_list_messages(
    filter: str = Query("all"),
    q: str = Query(""),
    current_admin=Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    query_obj = db.query(ContactMessage)

    status_filter = (filter or "all").lower()
    if status_filter == "unread":
        query_obj = query_obj.filter(ContactMessage.is_read.is_(False))
    elif status_filter == "read":
        query_obj = query_obj.filter(ContactMessage.is_read.is_(True))

    search = (q or "").strip()
    if search:
        like = f"%{search}%"
        query_obj = query_obj.filter(
            or_(
                ContactMessage.name.ilike(like),
                ContactMessage.email.ilike(like),
                ContactMessage.subject.ilike(like),
                ContactMessage.message.ilike(like),
            )
        )

    rows = query_obj.order_by(ContactMessage.id.desc()).all()
    total = db.query(func.count(ContactMessage.id)).scalar() or 0
    unread = (
        db.query(func.count(ContactMessage.id))
        .filter(ContactMessage.is_read.is_(False))
        .scalar()
        or 0
    )

    return {
        "messages": [_serialize(r) for r in rows],
        "stats": {"total": total, "unread": unread, "read": total - unread},
    }


@router.patch("/api/admin/messages/{msg_id}")
def admin_update_message(
    msg_id: int,
    req: ContactMessagePatch,
    current_admin=Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    entry = db.query(ContactMessage).filter(ContactMessage.id == msg_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Message not found")
    entry.is_read = bool(req.is_read)
    db.commit()
    return {"ok": True, "id": msg_id, "is_read": bool(entry.is_read)}


@router.delete("/api/admin/messages/{msg_id}")
def admin_delete_message(
    msg_id: int,
    current_admin=Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    entry = db.query(ContactMessage).filter(ContactMessage.id == msg_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Message not found")
    db.delete(entry)
    db.commit()
    return {"ok": True, "id": msg_id}
