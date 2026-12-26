import re
import secrets
import string
import time
from typing import Optional

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models.ishanya import IshanyaMember, IshanyaTeam
from app.schemas.ishanya import (
    IshanyaAdminStatusRequest,
    IshanyaAdminUpdateTeamRequest,
    IshanyaMemberUpdateRequest,
    IshanyaPaymentRequest,
    IshanyaRegisterRequest,
)
from app.services.auth import get_current_admin
from app.services.email_service import send_status_email

router = APIRouter()


def _clean_event_id(raw: Optional[str]) -> str:
    cleaned = re.sub(r"[^a-z0-9-]+", "-", (raw or "ishanya").strip().lower()).strip("-")
    return cleaned or "ishanya"


def _clean_prefix(raw: Optional[str], event_id: str) -> str:
    source = (raw or "").strip().upper()
    if not source:
        source = re.sub(r"[^A-Z0-9]", "", event_id.upper())[:3] or "ISH"
    cleaned = re.sub(r"[^A-Z0-9]", "", source)[:6]
    return cleaned or "ISH"


def _generate_registration_id(db: Session, prefix: str = "ISH") -> str:
    charset = string.ascii_uppercase + string.digits
    for _ in range(100):
        code = f"{prefix}-" + "".join(secrets.choice(charset) for _ in range(4))
        existing = (
            db.query(IshanyaTeam).filter(IshanyaTeam.registration_id == code).first()
        )
        if not existing:
            return code
    raise HTTPException(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        detail="Could not generate unique registration ID",
    )


def _team_to_dict(team: IshanyaTeam, members: list, include_whatsapp: bool = False) -> dict:
    event_id = getattr(team, "event_id", None) or "ishanya"
    result = {
        "event_id": event_id,
        "event_title": getattr(team, "event_title", None) or "",
        "event_date": getattr(team, "event_date", None) or "",
        "event_time": getattr(team, "event_time", None) or "",
        "event_venue": getattr(team, "event_venue", None) or "",
        "team_size": getattr(team, "team_size", None) or (len(members) + 1),
        "registration_id": team.registration_id,
        "team_name": team.team_name,
        "leader_name": team.leader_name,
        "leader_roll_no": getattr(team, "leader_roll_no", "") or "",
        "leader_dept": getattr(team, "leader_dept", "") or "",
        "leader_sec": getattr(team, "leader_sec", "") or "",
        "leader_year": getattr(team, "leader_year", "") or "",
        "leader_email": team.leader_email,
        "leader_phone": team.leader_phone,
        "amount": team.amount if team.amount is not None else 0,
        "utr_number": team.utr_number,
        "has_screenshot": bool(team.payment_screenshot),
        "status": team.status,
        "admin_notes": team.admin_notes,
        "created_at": team.created_at,
        "updated_at": team.updated_at,
        "members": [
            {
                "name": m.name,
                "roll_no": getattr(m, "roll_no", "") or "",
                "department": getattr(m, "department", "") or "",
                "section": getattr(m, "section", "") or "",
                "year": getattr(m, "year", "") or "",
                "email": getattr(m, "email", "") or "",
                "phone": m.phone,
            }
            for m in members
        ],
    }
    if include_whatsapp and team.status == "accepted":
        wa = (getattr(team, "whatsapp_link", None) or "").strip()
        if not wa and event_id == "ishanya":
            wa = (settings.ISHANYA_WHATSAPP_GROUP_LINK or "").strip()
        if wa:
            result["whatsapp_link"] = wa
    return result


# ---------------------------------------------------------------------------
# Public Endpoints
# ---------------------------------------------------------------------------

@router.post("/register")
def register_team(req: IshanyaRegisterRequest, db: Session = Depends(get_db)):
    event_id = _clean_event_id(req.event_id)
    team_size = req.team_size if (req.team_size and req.team_size >= 1) else settings.ISHANYA_MEMBER_COUNT
    if team_size > 12:
        raise HTTPException(status_code=400, detail="Team size cannot exceed 12")
    expected_members = team_size - 1
    prefix = _clean_prefix(req.id_prefix, event_id)
    amount = req.amount if req.amount is not None else (settings.ISHANYA_REGISTRATION_FEE if event_id == "ishanya" else 0)
    if amount < 0:
        raise HTTPException(status_code=400, detail="Fee amount cannot be negative")

    clean_team_name = req.team_name.strip()
    if not clean_team_name:
        raise HTTPException(status_code=400, detail="Team name is required")
    if not req.leader_name.strip() or not req.leader_email.strip() or not req.leader_phone.strip():
        raise HTTPException(status_code=400, detail="Leader name, email, and phone are required")
    if len(req.members) != expected_members:
        raise HTTPException(
            status_code=400,
            detail=f"Exactly {expected_members} additional member(s) required",
        )
    for i, m in enumerate(req.members):
        if not m.name.strip() or not m.phone.strip():
            raise HTTPException(status_code=400, detail=f"Member {i + 2}: name and phone are required")

    if req.max_teams and req.max_teams > 0:
        active_count = (
            db.query(func.count(IshanyaTeam.id))
            .filter(
                IshanyaTeam.event_id == event_id,
                IshanyaTeam.status != "deleted",
            )
            .scalar()
            or 0
        )
        if active_count >= req.max_teams:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Registration is full for this event.",
            )

    existing_team = (
        db.query(IshanyaTeam)
        .filter(
            IshanyaTeam.event_id == event_id,
            IshanyaTeam.team_name.ilike(clean_team_name),
            IshanyaTeam.status != "deleted",
        )
        .first()
    )
    if existing_team:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Team name '{clean_team_name}' is already taken for this event. Please choose another team name.",
        )

    reg_id = _generate_registration_id(db, prefix=prefix)
    now_ms = int(time.time() * 1000)

    try:
        team = IshanyaTeam(
            event_id=event_id,
            event_title=(req.event_title or "").strip() or None,
            event_date=(req.event_date or "").strip() or None,
            event_time=(req.event_time or "").strip() or None,
            event_venue=(req.event_venue or "").strip() or None,
            whatsapp_link=(req.whatsapp_link or "").strip() or None,
            team_size=team_size,
            registration_id=reg_id,
            team_name=clean_team_name,
            leader_name=req.leader_name.strip(),
            leader_roll_no=(req.leader_roll_no or "").strip(),
            leader_dept=(req.leader_dept or "").strip(),
            leader_sec=(req.leader_sec or "").strip(),
            leader_year=(req.leader_year or "").strip(),
            leader_email=req.leader_email.strip(),
            leader_phone=req.leader_phone.strip(),
            amount=amount,
            status="pending",
            created_at=now_ms,
            updated_at=now_ms,
        )
        db.add(team)
        db.flush()

        for m in req.members:
            db.add(
                IshanyaMember(
                    team_id=team.id,
                    name=m.name.strip(),
                    roll_no=(m.roll_no or "").strip(),
                    department=(m.department or "").strip(),
                    section=(m.sec or m.section or "").strip(),
                    year=(m.year or "").strip(),
                    email=(m.email or "").strip(),
                    phone=m.phone.strip(),
                    created_at=now_ms,
                )
            )

        db.commit()
        db.refresh(team)
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Registration failed: {str(e)}")

    return {
        "success": True,
        "registration_id": reg_id,
        "event_id": event_id,
        "amount": amount,
        "message": (
            "Team registered successfully! Please complete payment."
            if amount > 0
            else "Team registered successfully!"
        ),
    }


@router.post("/payment")
def submit_payment(req: IshanyaPaymentRequest, db: Session = Depends(get_db)):
    team = (
        db.query(IshanyaTeam)
        .filter(IshanyaTeam.registration_id == req.registration_id.strip().upper())
        .first()
    )
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    clean_utr = req.utr_number.strip()
    if not clean_utr:
        raise HTTPException(status_code=400, detail="UTR number is required")

    team_event_id = getattr(team, "event_id", None) or "ishanya"
    duplicate_utr = (
        db.query(IshanyaTeam)
        .filter(
            IshanyaTeam.event_id == team_event_id,
            IshanyaTeam.utr_number.ilike(clean_utr),
            IshanyaTeam.registration_id != team.registration_id,
            IshanyaTeam.status != "deleted",
        )
        .first()
    )
    if duplicate_utr:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"This UTR number has already been submitted by team '{duplicate_utr.team_name}'.",
        )

    team.utr_number = clean_utr
    if req.screenshot_base64:
        team.payment_screenshot = req.screenshot_base64
    team.updated_at = int(time.time() * 1000)

    db.commit()

    return {"success": True, "message": "Payment details submitted successfully"}


@router.get("/status/{registration_id}")
def get_status(registration_id: str, db: Session = Depends(get_db)):
    clean_id = registration_id.strip().upper()
    team = (
        db.query(IshanyaTeam)
        .filter(IshanyaTeam.registration_id == clean_id)
        .first()
    )
    if not team or team.status == "deleted":
        raise HTTPException(status_code=404, detail="Team not found")

    members = (
        db.query(IshanyaMember)
        .filter(IshanyaMember.team_id == team.id)
        .order_by(IshanyaMember.id.asc())
        .all()
    )
    return _team_to_dict(team, members, include_whatsapp=True)


@router.put("/members/{registration_id}")
def update_members(
    registration_id: str,
    req: IshanyaMemberUpdateRequest,
    db: Session = Depends(get_db),
):
    clean_id = registration_id.strip().upper()
    team = (
        db.query(IshanyaTeam)
        .filter(IshanyaTeam.registration_id == clean_id)
        .first()
    )
    if not team or team.status == "deleted":
        raise HTTPException(status_code=404, detail="Team not found")
    if team.status != "pending":
        raise HTTPException(
            status_code=400, detail="Members can only be edited when status is pending"
        )

    expected_members = max(0, (getattr(team, "team_size", None) or settings.ISHANYA_MEMBER_COUNT) - 1)
    if len(req.members) != expected_members:
        raise HTTPException(
            status_code=400,
            detail=f"Exactly {expected_members} additional member(s) required",
        )
    for i, m in enumerate(req.members):
        if not m.name.strip() or not m.phone.strip():
            raise HTTPException(
                status_code=400, detail=f"Member {i + 2}: name and phone are required"
            )

    now_ms = int(time.time() * 1000)
    db.query(IshanyaMember).filter(IshanyaMember.team_id == team.id).delete()
    for m in req.members:
        db.add(
            IshanyaMember(
                team_id=team.id,
                name=m.name.strip(),
                roll_no=(m.roll_no or "").strip(),
                department=(m.department or "").strip(),
                section=(m.sec or m.section or "").strip(),
                year=(m.year or "").strip(),
                email=(m.email or "").strip(),
                phone=m.phone.strip(),
                created_at=now_ms,
            )
        )

    team.updated_at = now_ms
    db.commit()

    return {"success": True, "message": "Members updated successfully"}


# ---------------------------------------------------------------------------
# Admin Endpoints (JWT/HMAC token protected)
# ---------------------------------------------------------------------------

@router.get("/admin/teams")
def admin_list_teams(
    event_id: Optional[str] = Query(None),
    current_admin=Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    query_obj = db.query(IshanyaTeam)
    if event_id and event_id.strip().lower() != "all":
        query_obj = query_obj.filter(IshanyaTeam.event_id == _clean_event_id(event_id))

    teams = query_obj.order_by(IshanyaTeam.id.desc()).all()
    result = []
    for team in teams:
        members = (
            db.query(IshanyaMember)
            .filter(IshanyaMember.team_id == team.id)
            .order_by(IshanyaMember.id.asc())
            .all()
        )
        result.append(_team_to_dict(team, members, include_whatsapp=True))

    event_ids = sorted(
        {
            row[0]
            for row in db.query(IshanyaTeam.event_id).distinct().all()
            if row and row[0]
        }
    )

    return {
        "teams": result,
        "count": len(result),
        "event_ids": event_ids,
        "whatsapp_group_link": settings.ISHANYA_WHATSAPP_GROUP_LINK,
    }


@router.put("/admin/teams/{registration_id}/status")
def admin_update_status(
    registration_id: str,
    req: IshanyaAdminStatusRequest,
    background_tasks: BackgroundTasks,
    current_admin=Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    if req.status not in ("accepted", "rejected", "pending"):
        raise HTTPException(
            status_code=400, detail="Status must be 'accepted', 'rejected', or 'pending'"
        )

    team = (
        db.query(IshanyaTeam)
        .filter(IshanyaTeam.registration_id == registration_id.strip().upper())
        .first()
    )
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    team.status = req.status
    if req.notes is not None:
        team.admin_notes = req.notes
    if req.event_title is not None:
        team.event_title = req.event_title.strip() or team.event_title
    if req.event_date is not None:
        team.event_date = req.event_date.strip() or team.event_date
    if req.event_time is not None:
        team.event_time = req.event_time.strip() or team.event_time
    if req.event_venue is not None:
        team.event_venue = req.event_venue.strip() or team.event_venue
    if req.whatsapp_link is not None:
        team.whatsapp_link = req.whatsapp_link.strip() or team.whatsapp_link
    team.updated_at = int(time.time() * 1000)
    db.commit()

    if req.status == "accepted":
        event_id = getattr(team, "event_id", None) or "ishanya"
        wa_link = (getattr(team, "whatsapp_link", None) or "").strip()
        if not wa_link and event_id == "ishanya":
            wa_link = settings.ISHANYA_WHATSAPP_GROUP_LINK

        background_tasks.add_task(
            send_status_email,
            to=team.leader_email,
            team_name=team.team_name,
            registration_id=team.registration_id,
            status=req.status,
            whatsapp_link=wa_link,
            event_title=getattr(team, "event_title", None) or event_id.replace("-", " ").title(),
            event_date=getattr(team, "event_date", None) or "",
            event_time=getattr(team, "event_time", None) or "",
            event_venue=getattr(team, "event_venue", None) or "",
        )

    members = (
        db.query(IshanyaMember)
        .filter(IshanyaMember.team_id == team.id)
        .order_by(IshanyaMember.id.asc())
        .all()
    )
    return {
        "success": True,
        "message": f"Team {team.registration_id} has been {req.status}",
        "team": _team_to_dict(team, members, include_whatsapp=True),
    }


@router.put("/admin/teams/{registration_id}")
def admin_update_team(
    registration_id: str,
    req: IshanyaAdminUpdateTeamRequest,
    current_admin=Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    team = (
        db.query(IshanyaTeam)
        .filter(IshanyaTeam.registration_id == registration_id.strip().upper())
        .first()
    )
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    team_event_id = getattr(team, "event_id", None) or "ishanya"

    if req.team_name is not None:
        new_name = req.team_name.strip()
        if new_name:
            dup_team = (
                db.query(IshanyaTeam)
                .filter(
                    IshanyaTeam.event_id == team_event_id,
                    IshanyaTeam.team_name.ilike(new_name),
                    IshanyaTeam.registration_id != team.registration_id,
                    IshanyaTeam.status != "deleted",
                )
                .first()
            )
            if dup_team:
                raise HTTPException(
                    status_code=400,
                    detail=f"Team name '{new_name}' is already in use by another team for this event.",
                )
            team.team_name = new_name
    if req.leader_name is not None:
        team.leader_name = req.leader_name.strip()
    if req.leader_roll_no is not None:
        team.leader_roll_no = req.leader_roll_no.strip()
    if req.leader_dept is not None:
        team.leader_dept = req.leader_dept.strip()
    if req.leader_sec is not None:
        team.leader_sec = req.leader_sec.strip()
    if req.leader_year is not None:
        team.leader_year = req.leader_year.strip()
    if req.leader_email is not None:
        team.leader_email = req.leader_email.strip()
    if req.leader_phone is not None:
        team.leader_phone = req.leader_phone.strip()
    if req.amount is not None:
        team.amount = req.amount
    if req.utr_number is not None:
        new_utr = req.utr_number.strip()
        if new_utr:
            dup_utr = (
                db.query(IshanyaTeam)
                .filter(
                    IshanyaTeam.event_id == team_event_id,
                    IshanyaTeam.utr_number.ilike(new_utr),
                    IshanyaTeam.registration_id != team.registration_id,
                    IshanyaTeam.status != "deleted",
                )
                .first()
            )
            if dup_utr:
                raise HTTPException(
                    status_code=400,
                    detail=f"UTR number '{new_utr}' is already assigned to team '{dup_utr.team_name}'.",
                )
        team.utr_number = new_utr or None
    if req.status is not None:
        team.status = req.status
    if req.admin_notes is not None:
        team.admin_notes = req.admin_notes

    if req.members is not None:
        now_ms = int(time.time() * 1000)
        db.query(IshanyaMember).filter(IshanyaMember.team_id == team.id).delete()
        for m in req.members:
            if m.name.strip():
                db.add(
                    IshanyaMember(
                        team_id=team.id,
                        name=m.name.strip(),
                        roll_no=(m.roll_no or "").strip(),
                        department=(m.department or "").strip(),
                        section=(m.section or m.sec or "").strip(),
                        year=(m.year or "").strip(),
                        email=(m.email or "").strip(),
                        phone=(m.phone or "").strip(),
                        created_at=now_ms,
                    )
                )

    team.updated_at = int(time.time() * 1000)
    db.commit()

    members = (
        db.query(IshanyaMember)
        .filter(IshanyaMember.team_id == team.id)
        .order_by(IshanyaMember.id.asc())
        .all()
    )
    return {
        "success": True,
        "message": f"Team {team.registration_id} updated successfully",
        "team": _team_to_dict(team, members, include_whatsapp=True),
    }


@router.delete("/admin/teams/trash/purge")
def admin_purge_trash(
    current_admin=Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    deleted_teams = db.query(IshanyaTeam).filter(IshanyaTeam.status == "deleted").all()
    count = len(deleted_teams)
    for t in deleted_teams:
        db.query(IshanyaMember).filter(IshanyaMember.team_id == t.id).delete()
        db.query(IshanyaTeam).filter(IshanyaTeam.id == t.id).delete()
    db.commit()

    return {
        "success": True,
        "message": f"Permanently removed {count} team(s) from trash",
        "purged_count": count,
    }


@router.delete("/admin/teams/{registration_id}")
def admin_soft_delete_team(
    registration_id: str,
    current_admin=Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    team = (
        db.query(IshanyaTeam)
        .filter(IshanyaTeam.registration_id == registration_id.strip().upper())
        .first()
    )
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    team.status = "deleted"
    team.updated_at = int(time.time() * 1000)
    db.commit()

    return {"success": True, "message": f"Team {team.registration_id} moved to trash"}


@router.post("/admin/teams/{registration_id}/restore")
def admin_restore_team(
    registration_id: str,
    current_admin=Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    team = (
        db.query(IshanyaTeam)
        .filter(IshanyaTeam.registration_id == registration_id.strip().upper())
        .first()
    )
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    team.status = "pending"
    team.updated_at = int(time.time() * 1000)
    db.commit()

    members = (
        db.query(IshanyaMember)
        .filter(IshanyaMember.team_id == team.id)
        .order_by(IshanyaMember.id.asc())
        .all()
    )
    return {
        "success": True,
        "message": f"Team {team.registration_id} restored to pending",
        "team": _team_to_dict(team, members, include_whatsapp=True),
    }


@router.delete("/admin/teams/{registration_id}/permanent")
def admin_permanent_delete_team(
    registration_id: str,
    current_admin=Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    team = (
        db.query(IshanyaTeam)
        .filter(IshanyaTeam.registration_id == registration_id.strip().upper())
        .first()
    )
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    db.query(IshanyaMember).filter(IshanyaMember.team_id == team.id).delete()
    db.query(IshanyaTeam).filter(IshanyaTeam.id == team.id).delete()
    db.commit()

    return {
        "success": True,
        "message": f"Team {team.registration_id} permanently removed from database",
    }


@router.get("/admin/teams/{registration_id}/screenshot")
def admin_get_screenshot(
    registration_id: str,
    current_admin=Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    team = (
        db.query(IshanyaTeam)
        .filter(IshanyaTeam.registration_id == registration_id.strip().upper())
        .first()
    )
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    return {"screenshot": team.payment_screenshot}


@router.post("/admin/init-db")
def admin_init_db(current_admin=Depends(get_current_admin)):
    try:
        from app.database import Base, get_engine

        Base.metadata.create_all(bind=get_engine())
        return {"success": True, "message": "Database tables verified/created successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database initialization failed: {str(e)}")
